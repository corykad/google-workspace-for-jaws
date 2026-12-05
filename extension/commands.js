(() => {
  "use strict";

  const controls = 'button, [role="button"], [role="menuitem"], [role="menuitemcheckbox"], [role="link"], a[href]';
  const message = '[data-message-id], [data-legacy-message-id]';
  const threadItem = '[role="listitem"][aria-expanded]';
  const body = '.a3s';
  const editor = '[contenteditable="true"][role="textbox"], [contenteditable="true"][g_editable="true"], [contenteditable="true"][aria-label="Message Body" i], textarea[name="body"]';
  const defaults = {
    enabled: true, automaticList: true, automaticBody: true, firstMessage: "unread",
    afterRemove: "list", confirmations: true, compact: false,
    order: "unread,sender,subject,date,details", quotes: false, diagnostics: false,
    listExit: "Escape", listOpen: "Enter", showCommandsButton: false,
  };

  function visible(node) {
    return Boolean(node?.getClientRects().length && !node.closest('[hidden], [inert], [aria-hidden="true"]') &&
      getComputedStyle(node).visibility === "visible");
  }

  function name(node) {
    return (node.getAttribute("aria-label") || node.getAttribute("data-tooltip") ||
      node.getAttribute("title") || node.innerText || "").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")
      .replace(/\s+/g, " ").trim();
  }

  function control(root, pattern) {
    if (!root) return undefined;
    return [...root.querySelectorAll(controls)].find(node =>
      visible(node) && !node.closest(body + ", #gfj-controls, #gfj-dialog") &&
      !node.disabled && node.getAttribute("aria-disabled") !== "true" && pattern.test(name(node)));
  }

  function waitFor(find, timeout = 7000, watchFocus = false) {
    return new Promise(resolve => {
      const existing = find();
      if (existing) { resolve(existing); return; }
      const check = () => {
        const result = find();
        if (result) done(result);
      };
      const observer = new MutationObserver(check);
      const timer = setTimeout(() => done(undefined), timeout);
      function done(value) {
        observer.disconnect();
        clearTimeout(timer);
        if (watchFocus) {
          document.removeEventListener("focusin", check);
          window.removeEventListener("focus", check);
        }
        resolve(value);
      }
      observer.observe(document.body, { subtree: true, childList: true, attributes: true });
      if (watchFocus) {
        document.addEventListener("focusin", check);
        window.addEventListener("focus", check);
      }
    });
  }

  function focus(node) {
    if (!visible(node)) return false;
    if (!node.hasAttribute("tabindex") && node.tabIndex < 0) {
      node.tabIndex = -1;
      node.addEventListener("blur", () => node.removeAttribute("tabindex"), { once: true });
    }
    node.focus();
    return document.activeElement === node;
  }

  function messages(root) {
    if (!root) return [];
    const result = new Map();
    const shells = [...root.querySelectorAll(threadItem)].filter(node => visible(node) &&
      !node.closest(body) && !node.parentElement?.closest(threadItem) &&
      (node.matches(".h7, .kv") || node.querySelector(message + ", [email], .a3s")));
    const nodes = shells.length ? shells : [...root.querySelectorAll(message)]
      .filter(node => visible(node) && !node.closest(body));
    for (const [position, node] of nodes.entries()) {
      const marker = node.matches(message) ? node : node.querySelector(message);
      const id = marker?.getAttribute("data-legacy-message-id") || marker?.getAttribute("data-message-id") ||
        (shells.length ? "slot:" + position : "");
      if (!id) continue;
      const container = shells.length ? node : node.closest(".adn, .kv") || node;
      const messageBody = [...container.querySelectorAll(body)].find(visible);
      const sender = [...container.querySelectorAll("[email]")].find(item => !item.closest(body));
      const time = container.querySelector("time, .g3");
      const unread = container.getAttribute("data-unread") === "true" ||
        node.getAttribute("data-unread") === "true" || container.getAttribute("aria-label")?.startsWith("Unread");
      const header = control(container, /^(?:expand|show)(?: this)? message$/i) ||
        (node.getAttribute("aria-expanded") === "false" ? node : undefined) ||
        [...container.querySelectorAll(".kv, .gE")].find(visible);
      const copy = {
        id, container, body: messageBody, header, unread,
        sender: sender && (sender.getAttribute("name") || name(sender) || sender.getAttribute("email")),
        date: time && (time.getAttribute("title") || time.textContent.trim()),
      };
      if (!result.has(id) || messageBody) result.set(id, copy);
    }
    return [...result.values()];
  }

  function composeEditors() {
    return [...document.querySelectorAll(editor)].filter(node => visible(node) && !node.closest(body));
  }

  function recipientField(region) {
    return [...(region?.querySelectorAll('input:not([type="hidden"]), [contenteditable="true"][role="combobox"]') ?? [])]
      .find(node => visible(node) && isRecipientField(node));
  }

  function isRecipientField(node) {
    return Boolean(node?.matches('input:not([type="hidden"]), [contenteditable="true"][role="combobox"]') &&
      (/^(?:to|cc|bcc|recipients?)$/i.test(node.getAttribute("name") || "") ||
       /^(?:(?:to|cc|bcc)(?: recipients?)?|recipients?)$/i.test(node.getAttribute("aria-label") || "")));
  }

  function composeRoot(edit) {
    const dialog = edit?.closest('[role="dialog"]');
    if (dialog && [...dialog.querySelectorAll(editor)].filter(visible).length === 1) return dialog;
    const boundary = edit?.closest('[role="dialog"], .M9, form, [role="main"], main') || document.body;
    for (let node = edit?.parentElement; node && node !== document.body; node = node.parentElement) {
      const editors = [...node.querySelectorAll(editor)].filter(visible);
      if (editors.length !== 1 || editors[0] !== edit) break;
      if (control(node, /^discard draft(?: \(.*\))?$/i)) return node;
      if (node === boundary) break;
    }
    return boundary.matches('[role="dialog"], .M9, form') ? boundary :
      edit?.closest('.ip, .aoI') || edit?.parentElement;
  }

  function folders() {
    const result = new Map();
    for (const link of document.querySelectorAll('nav a[href], [role="navigation"] a[href]')) {
      if (!visible(link)) continue;
      const target = new URL(link.href, location.href);
      if (target.origin !== location.origin || target.pathname !== location.pathname || !target.hash ||
          !/^#(?:inbox|sent|drafts|trash|spam|all|starred|snoozed|imp|label\/|category\/)/.test(target.hash)) continue;
      result.set(target.hash, link);
    }
    return [...result.values()];
  }

  function attachments(entry) {
    if (!entry) return [];
    const nodes = entry.container.querySelectorAll('.aQH .aZo, [data-attachment-id], [aria-label^="Preview attachment " i]');
    const tiles = [...nodes].filter(node => visible(node) && !node.closest(body)).map(node =>
      node.closest(".aZo, [data-attachment-id]") || node);
    return [...new Set(tiles)].filter(node => !tiles.some(parent => parent !== node && parent.contains(node)));
  }

  function bindDialogDismiss(dialog, button) {
    button.dataset.gfjDismiss = "";
    dialog.addEventListener("cancel", event => {
      event.preventDefault();
      button.click();
    });
  }

  function dialogDismissButton() {
    return document.querySelector("#gfj-dialog[open] button[data-gfj-dismiss]");
  }

  function picker(title, entries, guidance, options = {}) {
    const dialog = document.createElement("dialog");
    dialog.id = "gfj-dialog";
    dialog.setAttribute("aria-label", title);
    const heading = document.createElement("h2");
    heading.textContent = title;
    dialog.append(heading);
    if (guidance) {
      const instructions = document.createElement("p");
      instructions.id = "gfj-dialog-instructions";
      instructions.textContent = guidance;
      dialog.setAttribute("aria-describedby", instructions.id);
      dialog.append(instructions);
    }
    const previous = document.activeElement;
    const filter = options.search ? document.createElement("input") : undefined;
    if (filter) {
      filter.type = "search";
      filter.id = "gfj-command-search";
      filter.setAttribute("aria-label", "Find a Gmail command");
      filter.autocomplete = "off";
      dialog.append(filter);
    }
    const matches = document.createElement("div");
    dialog.append(matches);
    const buttons = entries.map(({ label, run, key }) => {
      const element = document.createElement("button");
      element.textContent = label;
      if (key && options.search) {
        element.dataset.gfjKey = key;
        element.textContent += " (" + key.toUpperCase().split("").join(" then ") + ")";
      }
      element.type = "button";
      element.addEventListener("click", () => { dialog.close("selected"); run(); });
      matches.append(element);
      return element;
    });
    const close = document.createElement("button");
    close.textContent = options.closeLabel || "Close";
    close.type = "button";
    close.onclick = () => dialog.close();
    bindDialogDismiss(dialog, close);
    dialog.append(close);
    buttons.push(close);
    if (filter) filter.addEventListener("input", () => {
      const query = filter.value.trim().toLowerCase();
      entries.forEach(({ label }, index) => { buttons[index].hidden = !label.toLowerCase().includes(query); });
    });
    let prefixUntil = 0;
    dialog.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
      const available = buttons.filter(button => !button.hidden);
      if (filter && event.target === filter) {
        if (event.key === "Enter" && available[0] !== close) {
          event.preventDefault();
          event.stopPropagation();
          available[0].click();
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          available[0].focus();
        }
        return;
      }
      if (filter && event.key === "." && !event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        prefixUntil = performance.now() + 3500;
        return;
      }
      const key = (prefixUntil > performance.now() ? "." : "") + event.key.toLowerCase();
      prefixUntil = 0;
      const shortcut = filter && available.find(button => button.dataset.gfjKey === key);
      if (shortcut && !event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        shortcut.click();
        return;
      }
      if (filter && event.key === "/") {
        event.preventDefault();
        filter.focus();
        return;
      }
      const index = available.indexOf(document.activeElement);
      const steps = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: available.length - 1 };
      if (!Object.hasOwn(steps, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      available[(steps[event.key] + available.length) % available.length].focus();
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      if (options.onDismiss && dialog.returnValue !== "selected") options.onDismiss();
      else if (document.activeElement === document.body && visible(previous)) previous.focus();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    (buttons[options.initialIndex ?? 0] || buttons[0]).focus();
    return dialog;
  }

  function folderPicker(entries) {
    const groups = new Map();
    for (const entry of entries) {
      const parent = entry.hash.startsWith("#label/") ? entry.hash.slice(0, entry.hash.lastIndexOf("/")) : "";
      const key = parent.startsWith("#label/") && entries.some(item => item.hash === parent) ? parent : "";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(entry);
    }
    const tree = document.createElement("div");
    tree.setAttribute("role", "tree");
    tree.setAttribute("aria-label", "Folders and labels");
    const dialog = picker("Folders and labels", [], "Use Up and Down to move, Left and Right to collapse and expand, and Enter to open.");
    const close = dialog.querySelector("button");
    dialog.insertBefore(tree, close);
    function add(parent, key, depth) {
      for (const entry of groups.get(key) ?? []) {
        const wrapper = document.createElement("div");
        wrapper.setAttribute("role", "none");
        const item = document.createElement("button");
        item.type = "button";
        item.textContent = entry.label;
        item.setAttribute("role", "treeitem");
        item.setAttribute("aria-level", String(depth));
        item.tabIndex = -1;
        item.onclick = () => {
          dialog.close();
          entry.run();
        };
        wrapper.append(item);
        if (groups.has(entry.hash)) {
          const children = document.createElement("div");
          children.setAttribute("role", "group");
          children.hidden = true;
          item.setAttribute("aria-expanded", "false");
          add(children, entry.hash, depth + 1);
          wrapper.append(children);
        }
        parent.append(wrapper);
      }
    }
    add(tree, "", 1);
    tree.addEventListener("focusin", event => {
      for (const item of tree.querySelectorAll('[role="treeitem"]')) item.tabIndex = item === event.target ? 0 : -1;
    });
    tree.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) return;
      const item = event.target.closest('[role="treeitem"]');
      if (!item) return;
      const available = [...tree.querySelectorAll('[role="treeitem"]')].filter(visible);
      const children = item.nextElementSibling;
      const index = available.indexOf(item);
      const positions = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: available.length - 1 };
      if (Object.hasOwn(positions, event.key)) {
        available[Math.max(0, Math.min(available.length - 1, positions[event.key]))]?.focus();
      } else if (event.key === "ArrowRight" && children) {
        if (children.hidden) {
          children.hidden = false;
          item.setAttribute("aria-expanded", "true");
        } else children.querySelector('[role="treeitem"]')?.focus();
      } else if (event.key === "ArrowLeft") {
        if (children && !children.hidden) {
          children.hidden = true;
          item.setAttribute("aria-expanded", "false");
        } else item.parentElement.parentElement.previousElementSibling?.focus();
      } else return;
      event.preventDefault();
      event.stopPropagation();
    });
    tree.querySelector('[role="treeitem"]')?.focus();
  }

  function settings(current, save) {
    const dialog = document.createElement("dialog");
    dialog.id = "gfj-dialog";
    dialog.setAttribute("aria-label", "Gmail for JAWS settings");
    const form = document.createElement("form");
    form.method = "dialog";
    const fields = [
      ["enabled", "Enable custom Gmail navigation"], ["automaticList", "Focus lists after opening folders or searching"],
      ["showCommandsButton", "Show the Gmail commands button"],
      ["automaticBody", "Focus the message body when opening"], ["compact", "Concise conversation summaries"],
      ["quotes", "Show quoted text when reading"], ["confirmations", "Confirm archive and trash actions"],
      ["diagnostics", "Log navigation events without email details"],
      ["firstMessage", "First message to read", { unread: "Newest unread, then newest", newest: "Newest", oldest: "Oldest" }],
      ["afterRemove", "After archive or trash while reading", { list: "Return to list", next: "Open next conversation" }],
      ["order", "Summary order", { "unread,sender,subject,date,details": "Status, sender, subject, date, details",
        "subject,sender,date,unread,details": "Subject, sender, date, status, details",
        "sender,subject,date,unread,details": "Sender, subject, date, status, details" }],
      ["listOpen", "Open conversation key", { Enter: "Enter", " ": "Space" }],
      ["listExit", "Leave list key", { Escape: "Escape", none: "Use Tab and Recovery button" }],
    ];
    const inputs = new Map();
    for (const [key, title, options] of fields) {
      const label = document.createElement("label");
      const input = document.createElement(options ? "select" : "input");
      if (options) {
        for (const [value, caption] of Object.entries(options)) input.add(new Option(caption, value));
        input.value = current[key];
      } else {
        input.type = "checkbox";
        input.checked = current[key];
      }
      label.append(input, document.createTextNode(" " + title));
      form.append(label);
      inputs.set(key, input);
    }
    for (const [caption, value] of [["Save settings", "save"], ["Cancel", "cancel"]]) {
      const button = document.createElement("button");
      button.textContent = caption;
      button.value = value;
      form.append(button);
      if (value === "cancel") bindDialogDismiss(dialog, button);
    }
    dialog.append(form);
    const previous = document.activeElement;
    dialog.addEventListener("close", () => {
      if (dialog.returnValue === "save") save(Object.fromEntries([...inputs].map(([key, input]) =>
        [key, input.type === "checkbox" ? input.checked : input.value])));
      dialog.remove();
      if (visible(previous)) previous.focus();
    }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
  }

  globalThis.Gfj = { defaults, visible, name, control, waitFor, focus, messages, composeEditors, composeRoot,
    isRecipientField, recipientField, folders, attachments, picker, folderPicker, settings, dialogDismissButton };
})();
