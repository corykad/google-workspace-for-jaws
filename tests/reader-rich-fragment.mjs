import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

// Diagnostic only. Use a local HTML parser that does not run scripts or fetch resources.
// The expected structure must be captured independently of the clipboard HTML.
const parse5 = process.env.GFJ_PARSE5
  ? await import(pathToFileURL(process.env.GFJ_PARSE5).href)
  : await import("parse5");

const tags = new Set(
  "a b blockquote br caption code div em h1 h2 h3 h4 h5 h6 hr i img li ol p pre s span strong sub sup table tbody td tfoot th thead tr u ul".split(" "),
);
const voidTags = new Set(["br", "hr"]);
const structural = new Set(
  "blockquote br caption div h1 h2 h3 h4 h5 h6 hr li ol p pre table tbody td tfoot th thead tr ul".split(" "),
);
const semantic = new Set("a blockquote caption h1 h2 h3 h4 h5 h6 img li ol table tbody td tfoot th thead tr ul".split(" "));
const containers = new Set("blockquote ol table tbody tfoot thead tr ul".split(" "));
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const compact = (text) => text.replace(/\s+/gu, " ").trim();

function safeLink(value) {
  if (typeof value !== "string" || /[\p{Cc}\p{Cf}\s]/u.test(value)) {
    throw new Error("Link destination is missing or contains unsafe spacing.");
  }
  if (/^#[A-Za-z][\w.:_-]*$/u.test(value)) return value;
  if (!/^https?:\/\//iu.test(value)) throw new Error("Unsupported link destination.");
  const url = new URL(value);
  if (url.username || url.password) throw new Error("Link contains credentials.");
  return value;
}

export function analyzeFragment(fragment, { expectedLocalLinks, sourceDocumentUrl } = {}) {
  if (typeof fragment !== "string" || fragment.length > 512 * 1024) {
    throw new Error("Clipboard fragment exceeds the diagnostic limit.");
  }
  const parseErrors = [];
  const document = parse5.parseFragment(fragment, { onParseError: ({ code }) => parseErrors.push(code) });
  if (parseErrors.length) throw new Error("Malformed clipboard HTML.");

  const elements = [];
  const anchors = new Map();
  const normalizedTargets = [];
  const source = sourceDocumentUrl ? new URL(safeLink(sourceDocumentUrl)) : null;
  if (source) source.hash = "";
  let blockedImages = 0;
  let visited = 0;
  function render(node, depth = 0, parent = null) {
    if (depth > 48 || ++visited > 6000) throw new Error("Clipboard structure exceeds the diagnostic limit.");
    if (node.nodeName === "#text") return { html: escape(node.value), text: node.value };
    if (node.nodeName === "#comment") return { html: "", text: "" };
    const tag = node.tagName;
    if (tag && (!tags.has(tag) || node.namespaceURI !== "http://www.w3.org/1999/xhtml")) {
      throw new Error("Clipboard contains an unsupported element.");
    }
    const attrs = new Map(node.attrs?.map(({ name, value }) => [name, value]));
    if (attrs.has("hidden") || attrs.get("aria-hidden")?.toLowerCase() === "true" ||
        /(?:display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse))/iu.test(attrs.get("style") ?? "")) {
      throw new Error("Clipboard contains hidden content.");
    }
    const entry = semantic.has(tag) ? { tag, parent } : null;
    const childParent = entry ? elements.length : parent;
    if (entry) elements.push(entry);
    if (tag === "img") {
      const alt = attrs.get("alt");
      if (alt === undefined) throw new Error("Image is missing alternative text.");
      entry.alt = alt;
      if (!attrs.has("src")) throw new Error("Image has no source.");
      blockedImages++;
      const label = alt ? `Image not loaded: ${alt}` : "Image not loaded";
      return { html: `<span role="img" aria-label="${escape(label)}">${escape(label)}</span>`, text: alt };
    }
    const children = (node.childNodes ?? []).map((child) => render(child, depth + 1, childParent));
    const text = children.map((child) => child.text).join("");
    const body = children.map((child) => child.html).join("");
    if (!tag) return { html: body, text };
    if (entry && !containers.has(tag)) entry.text = compact(text);
    const out = [];
    if (tag === "a") {
      entry.href = safeLink(attrs.get("href"));
      const expectedHref = expectedLocalLinks?.[childParent]?.href;
      if (source && expectedHref?.startsWith("#") && !entry.href.startsWith("#")) {
        const copied = new URL(entry.href);
        if (copied.hash === expectedHref) {
          copied.hash = "";
          if (copied.href === source.href) {
            entry.href = expectedHref;
            normalizedTargets.push(expectedHref.slice(1));
          }
        }
      }
      out.push(`href="${escape(entry.href)}"`);
    }
    const id = attrs.get("id");
    if (id && /^[A-Za-z][\w.:_-]*$/u.test(id)) {
      anchors.set(id, 1 + (anchors.get(id) ?? 0));
      out.push(`id="${id}"`);
    }
    for (const attr of ["colspan", "rowspan"]) {
      if (["td", "th"].includes(tag) && attrs.has(attr)) {
        const value = attrs.get(attr);
        if (!/^[1-9][0-9]{0,2}$/u.test(value)) throw new Error("Unsupported table span.");
        out.push(`${attr}="${value}"`);
        entry[attr] = Number(value);
      }
    }
    if (tag === "th" && attrs.has("scope")) {
      const value = attrs.get("scope");
      if (!["col", "row", "colgroup", "rowgroup"].includes(value)) throw new Error("Unsupported header scope.");
      out.push(`scope="${value}"`);
      entry.scope = value;
    }
    const opening = `<${tag}${out.length ? " " + out.join(" ") : ""}>`;
    return {
      html: voidTags.has(tag) ? opening : opening + body + `</${tag}>`,
      text: structural.has(tag) ? ` ${text} ` : text,
    };
  }
  const output = render(document);
  if (normalizedTargets.some((id) => anchors.get(id) !== 1)) {
    throw new Error("A normalized fragment does not resolve to exactly one target.");
  }
  const unresolvedLinks = elements.filter(({ href }) => href?.startsWith("#") && anchors.get(href.slice(1)) !== 1).length;
  return { html: output.html, text: compact(output.text), elements, blockedImages, unresolvedLinks,
    normalizedLinks: normalizedTargets.length };
}

export function verifyReaderFragment(fragment, expected, sourceDocumentUrl) {
  assert.ok(expected && typeof expected.text === "string" && Array.isArray(expected.elements),
    "An independent content and structure reference is required.");
  const candidate = analyzeFragment(fragment, { expectedLocalLinks: expected.elements, sourceDocumentUrl });
  const { text, elements } = candidate;
  if (text !== compact(expected.text) || !isDeepStrictEqual(elements, expected.elements)) {
    throw new Error("Clipboard rich content differs from its independent reference.");
  }
  // No image placeholder is accepted for an ordinary reader handoff.
  return { ...candidate, eligible: candidate.blockedImages === 0 && candidate.unresolvedLinks === 0 };
}

if (process.argv.includes("--stdin")) {
  try {
    const input = JSON.parse(readFileSync(0, "utf8"));
    const result = verifyReaderFragment(input.fragment, input.expected, input.sourceDocumentUrl);
    // Keep the mail body and URLs out of the diagnostic output.
    process.stdout.write(JSON.stringify({
      verified: true, eligible: result.eligible, blockedImages: result.blockedImages, unresolvedLinks: result.unresolvedLinks,
      normalizedLinks: result.normalizedLinks,
    }));
  } catch {
    process.stdout.write(JSON.stringify({ verified: false, eligible: false }));
    process.exitCode = 1;
  }
}
