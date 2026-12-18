import http from 'node:http';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BRIDGE_SCRIPT = path.join(__dirname, 'JawsBridge.ps1');
const STDIO_MODE = process.argv.includes('--stdio');
const HOST = '127.0.0.1';
const PORT = Number.parseInt(process.env.GFJ_MCP_PORT || '8765', 10);
const PROTOCOL_VERSION = '2025-03-26';

const TOOLS = [
  {
    name: 'jaws_preflight',
    description: 'Check Windows desktop (WinSta0\\Default vs isolated), UIA window visibility, JAWS JFWUI2 handle, FreedomSci.JawsApi connectivity, open Chrome Gmail windows, and installed Gmail standalone script version.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'jaws_activate_gmail',
    description: 'Bring the open Chrome Gmail window to the foreground on WinSta0\\Default and return its current UIA focus.',
    inputSchema: {
      type: 'object',
      properties: {
        waitMs: { type: 'integer', minimum: 0, maximum: 5000, default: 600, description: 'Milliseconds to wait after activating Chrome.' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'jaws_activate_window',
    description: 'Bring an open Chrome/Edge/desktop window matching titlePattern (e.g. "Google Contacts", "Google Calendar", "Gmail") to the foreground on WinSta0\\Default and return its current UIA focus.',
    inputSchema: {
      type: 'object',
      properties: {
        titlePattern: { type: 'string', description: 'Substring of the target window title (e.g. "Google Contacts", "Google Calendar", "Gmail").' },
        windowHandle: { type: 'integer', minimum: 1, description: 'Existing window handle from preflight, used to disambiguate matching titles.' },
        waitMs: { type: 'integer', minimum: 0, maximum: 5000, default: 600, description: 'Milliseconds to wait after activating the window.' }
      },
      required: ['titlePattern'],
      additionalProperties: false
    }
  },
  {
    name: 'jaws_get_focus',
    description: 'Read the currently focused UI Automation element (window title, ControlType, Name, AutomationId, ClassName, ToggleState, ancestors).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'jaws_run_script',
    description: 'Clear JAWS Speech History, invoke a JAWS script by name via FreedomSci.JawsApi.RunScript (e.g. GfjProfileCheck, GfjInbox, GfjPlainDown, Enter, GfjBack, GfjFolders), poll UIA focus timeline, and return actual JAWS Speech History.',
    inputSchema: {
      type: 'object',
      properties: {
        scriptName: { type: 'string', description: 'Exact JAWS script name to dispatch via FreedomSci.JawsApi.RunScript.' },
        waitMs: { type: 'integer', minimum: 200, maximum: 15000, default: 1000, description: 'Milliseconds to poll UIA focus changes after dispatch.' },
        captureSpeech: { type: 'boolean', default: true, description: 'Clear and capture JAWS Speech History around the step.' },
        activateGmail: { type: 'boolean', default: false, description: 'Bring Chrome Gmail to the foreground before dispatching.' }
      },
      required: ['scriptName'],
      additionalProperties: false
    }
  },
  {
    name: 'jaws_send_keys',
    description: 'Send real Windows OS-level SendInput keyboard events on WinSta0\\Default so JAWS intercepts actual Gmail.jkm key bindings (e.g. "Down", "Up", "Enter", "Escape", "Alt+2", "Ctrl+Shift+I", "Ctrl+Shift+V", "Ctrl+Space", "Insert+Q", "h", "b"), and return UIA focus timeline + actual JAWS Speech History.',
    inputSchema: {
      type: 'object',
      properties: {
        keys: { type: 'string', description: 'Key or chord such as "Down", "Ctrl+Shift+F12", "Alt+2", "Shift+Down", "Insert+Q", "Enter", "Escape".' },
        expectedWindowHandle: { type: 'integer', minimum: 1, description: 'Verified foreground window handle from application-tab selection. Refuse dispatch if foreground changes or a modifier is already held.' },
        expectedTitlePattern: { type: 'string', description: 'Optional regular expression for the focused application or dialog title. Refuse dispatch when the title does not match.' },
        waitMs: { type: 'integer', minimum: 200, maximum: 15000, default: 1000, description: 'Milliseconds to poll UIA focus changes after sending keys.' },
        captureSpeech: { type: 'boolean', default: true, description: 'Clear and capture JAWS Speech History around the keypress.' },
        activateGmail: { type: 'boolean', default: false, description: 'Bring Chrome Gmail to the foreground before sending keys.' }
      },
      required: ['keys'],
      additionalProperties: false
    }
  },
  {
    name: 'jaws_select_dialog',
    description: 'Safely interact with a focused JAWS modal dialog (e.g. Gmail folders and labels, Close this Gmail draft?, Discard this Gmail draft?) without deadlocking UIA, returning dialog items, post-action focus, and JAWS Speech History.',
    inputSchema: {
      type: 'object',
      properties: {
        itemPattern: { type: 'string', description: 'Regex matching the list item to select before confirming (e.g. "Discard draft", "Save draft", "Permanently discard"). Leave empty to press Enter or Cancel.' },
        action: { type: 'string', enum: ['OK', 'Cancel'], default: 'OK', description: 'OK to confirm selection via Enter, or Cancel via UpALevel.' },
        waitMs: { type: 'integer', minimum: 300, maximum: 15000, default: 1200 }
      },
      additionalProperties: false
    }
  },
  {
    name: 'jaws_get_inbox_rows',
    description: 'Read-only UIA inspection of visible Gmail message rows in the currently focused DataGrid (classes zE/yO/x7/btb, selection state, draft flag, short label).',
    inputSchema: {
      type: 'object',
      properties: {
        maxRows: { type: 'integer', minimum: 1, maximum: 50, default: 15 }
      },
      additionalProperties: false
    }
  },
  {
    name: 'jaws_read_speech_history',
    description: 'Capture JAWS Speech History via CopySpeechHistoryToClipboard (preserving your prior clipboard) without sending any keys or scripts.',
    inputSchema: {
      type: 'object',
      properties: {
        clearAfter: { type: 'boolean', default: false, description: 'Clear JAWS Speech History after reading it.' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'jaws_run_audit',
    description: 'Run the full existing jaws-only/Run-GmailAudit.ps1 live JAWS audit on WinSta0\\Default (temporarily tests reversible mail actions with Undo verification and deletes its own unique test draft) and return the step summary and log path.',
    inputSchema: {
      type: 'object',
      properties: {
        skipDraftTest: { type: 'boolean', default: false, description: 'Pass -SkipDraftTest to Run-GmailAudit.ps1.' },
        skipReversibleListActions: { type: 'boolean', default: false, description: 'Pass -SkipReversibleListActions to Run-GmailAudit.ps1.' }
      },
      additionalProperties: false
    }
  }
];

const TOOL_TO_CMD = {
  jaws_preflight: 'preflight',
  jaws_activate_gmail: 'activate_gmail',
  jaws_activate_window: 'activate_window',
  jaws_get_focus: 'get_focus',
  jaws_run_script: 'run_script',
  jaws_send_keys: 'send_keys',
  jaws_select_dialog: 'select_jaws_dialog',
  jaws_get_inbox_rows: 'get_inbox_rows',
  jaws_read_speech_history: 'read_speech_history',
  jaws_run_audit: 'run_audit'
};

class PowerShellBridge {
  constructor() {
    this.proc = null;
    this.rl = null;
    this.nextId = 1;
    this.pending = new Map();
    this.queue = Promise.resolve();
  }

  ensureStarted() {
    if (this.proc && !this.proc.killed && this.proc.exitCode === null) return;
    this.proc = spawn('powershell.exe', [
      '-NoProfile',
      '-ExecutionPolicy', 'Bypass',
      '-File', BRIDGE_SCRIPT
    ], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });

    this.rl = readline.createInterface({ input: this.proc.stdout });
    this.rl.on('line', (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let msg;
      try {
        msg = JSON.parse(trimmed);
      } catch {
        return;
      }
      const entry = this.pending.get(msg.id);
      if (!entry) return;
      this.pending.delete(msg.id);
      clearTimeout(entry.timer);
      if (msg.ok) entry.resolve(msg.result);
      else entry.reject(new Error(msg.error || 'PowerShell bridge error'));
    });

    this.proc.stderr.on('data', (chunk) => {
      if (!STDIO_MODE) process.stderr.write(`[JawsBridge stderr] ${chunk}`);
    });

    this.proc.on('exit', (code) => {
      for (const [id, entry] of this.pending.entries()) {
        clearTimeout(entry.timer);
        entry.reject(new Error(`JawsBridge exited unexpectedly (code ${code})`));
        this.pending.delete(id);
      }
      this.proc = null;
      this.rl = null;
    });
  }

  call(cmd, args = {}, timeoutMs = 30000) {
    const run = () => new Promise((resolve, reject) => {
      this.ensureStarted();
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.close();
        reject(new Error(`JawsBridge command '${cmd}' timed out after ${timeoutMs}ms (worker recycled)`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      const payload = JSON.stringify({ id, cmd, args }) + '\n';
      this.proc.stdin.write(payload, 'utf8');
    });
    const chained = this.queue.then(run, run);
    this.queue = chained.catch(() => {});
    return chained;
  }

  close() {
    if (this.proc && !this.proc.killed) {
      try { this.proc.stdin.end(); } catch {}
      try { this.proc.kill(); } catch {}
    }
  }
}

const bridge = new PowerShellBridge();

async function handleJsonRpc(msg) {
  if (!msg || typeof msg !== 'object') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
  }
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;

  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return null;
  }

  try {
    if (method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'jaws-live-test', version: '0.1.0' }
        }
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    }

    if (method === 'tools/call') {
      const name = params?.name;
      const args = params?.arguments || {};
      const cmd = TOOL_TO_CMD[name];
      if (!cmd) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: `Unknown tool: ${name}` }
        };
      }
      const timeoutMs = name === 'jaws_run_audit' ? 300000 : 30000;
      const data = await bridge.call(cmd, args, timeoutMs);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
          isError: false
        }
      };
    }

    if (isNotification) return null;
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  } catch (err) {
    if (isNotification) return null;
    if (method === 'tools/call') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: `Error: ${err.message}` }],
          isError: true
        }
      };
    }
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err.message }
    };
  }
}

if (STDIO_MODE) {
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
      return;
    }
    const resp = await handleJsonRpc(parsed);
    if (resp) process.stdout.write(JSON.stringify(resp) + '\n');
  });
  rl.on('close', () => {
    bridge.close();
    process.exit(0);
  });
} else {
  const sessions = new Set();

  function isLocalHostHeader(hostHeader) {
    if (!hostHeader) return true;
    const host = String(hostHeader).split(':')[0].toLowerCase();
    return host === '127.0.0.1' || host === 'localhost' || host === '[::1]';
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let total = 0;
      req.on('data', (c) => {
        total += c.length;
        if (total > 1024 * 1024) {
          reject(new Error('Request body too large'));
          req.destroy();
          return;
        }
        chunks.push(c);
      });
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      req.on('error', reject);
    });
  }

  const server = http.createServer(async (req, res) => {
    if (!isLocalHostHeader(req.headers.host)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Forbidden host header' }));
      return;
    }

    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);

    if (req.method === 'GET' && url.pathname === '/health') {
      try {
        const pre = await bridge.call('preflight', {}, 15000);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, server: 'jaws-live-test', preflight: pre }, null, 2));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
      return;
    }

    if (url.pathname !== '/mcp') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found. Use /mcp or /health.' }));
      return;
    }

    if (req.method === 'DELETE') {
      const sid = req.headers['mcp-session-id'];
      if (sid) sessions.delete(String(sid));
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json', Allow: 'POST, DELETE' });
      res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST /mcp.' }));
      return;
    }

    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json', Allow: 'POST, DELETE' });
      res.end(JSON.stringify({ error: 'Method Not Allowed' }));
      return;
    }

    let raw;
    try {
      raw = await readBody(req);
    } catch (err) {
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
      return;
    }

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }));
      return;
    }

    const batch = Array.isArray(payload) ? payload : [payload];
    const responses = [];
    let newSessionId = null;

    for (const msg of batch) {
      const resp = await handleJsonRpc(msg);
      if (msg?.method === 'initialize' && resp?.result) {
        newSessionId = crypto.randomUUID();
        sessions.add(newSessionId);
      }
      if (resp) responses.push(resp);
    }

    if (responses.length === 0) {
      res.writeHead(202);
      res.end();
      return;
    }

    const headers = { 'Content-Type': 'application/json' };
    if (newSessionId) headers['Mcp-Session-Id'] = newSessionId;
    else if (req.headers['mcp-session-id']) headers['Mcp-Session-Id'] = String(req.headers['mcp-session-id']);

    const body = Array.isArray(payload) ? JSON.stringify(responses) : JSON.stringify(responses[0]);
    res.writeHead(200, headers);
    res.end(body);
  });

  server.listen(PORT, HOST, async () => {
    console.log(`jaws-live-test MCP server listening on http://${HOST}:${PORT}/mcp`);
    console.log(`Health endpoint: http://${HOST}:${PORT}/health`);
    try {
      const pre = await bridge.call('preflight', {}, 15000);
      console.log(`Desktop=${pre.winSta}\\${pre.desktop} Ready=${pre.ready} UIAWindows=${pre.uiaTopLevelWindows} JFWUI2=${pre.jfwHwnd} JawsApi=${pre.jawsApiClearSpeechOk} Script=${pre.installedScript}`);
    } catch (err) {
      console.error(`Preflight warning: ${err.message}`);
    }
  });

  const shutdown = () => {
    bridge.close();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
