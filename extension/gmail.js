(() => {
  "use strict";

  const mainSelector = 'main, [role="main"]';
  const threadSelector = '[data-legacy-thread-id], [data-thread-id]';
  const rowSelector = 'tr, [role="row"]';
  // Gmail does not publish a DOM contract. Keep its body adapter isolated.
  const bodySelector = '[data-message-id] .a3s, [data-legacy-message-id] .a3s';
  const interactionSelector = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="dialog"], [role="menu"], dialog[open]';

  if (!/^\/mail\/(?:u\/\d+\/?)?$/.test(location.pathname)) return;
  const api = globalThis.Gfj;

  const controls = document.createElement("div");
  controls.id = "gfj-controls";
  controls.dataset.version = chrome.runtime.getManifest().version;
  const launch = button("Message list", enableList);
  const readBody = button("Read message body", () => adoptReading(true));
  const commands = button("Gmail commands", () => actions.open(location.hash.startsWith("#search"), lastEditor));
  commands.hidden = true;
  const reset = button("Restore standard Gmail", restoreStandard);
  const back = button("Return to message list", returnToList);
  const attachmentButton = button("Attachments", () => actions.showAttachments());
  const status = document.createElement("div");
  status.setAttribute("role", "status");
  const list = document.createElement("div");
  list.id = "gfj-list";
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-multiselectable", "true");
  list.setAttribute("aria-label", "Conversations");
  list.hidden = back.hidden = reset.hidden = readBody.hidden = attachmentButton.hidden = true;
  controls.append(launch, readBody, commands, reset, back, attachmentButton, status, list);
  document.body.prepend(controls);

  let rows = [];
  let active = 0;
  let origin;
  let pending;
  let reading;
  let threadChooserRoute;
  let listRoute;
  let previousFocus;
  let refreshFrame;
  let prefs = { ...api.defaults };
  let suspended = false;
  let searchOrigin;
  let searchStart;
  let lastEditor;
  let range;
  let focusNext;
  let pendingOrigin;
  let readerSuspended;
  let adoptedRoute;
  let knownEditors = new Set(api.composeEditors());
  let editorWithFormsRequest;
  let draftReturn;
  let previewReturn;
  let trashReturn;
  let trashFocusRepair;
  const quietSelectionTimers = new WeakMap();

  const actions = api.actions({
    main, route, report, read: setReading, settings: openSettings, returnToList,
    navigate, search, clearSearch, toggleRow, selectAll, selected, removing, focusMessageList, restoreStandard,
    keepInlineDraft, restoreAfterDraft, rememberPreview, chooseRange, captureTrashReturn, restoreAfterTrash, quietTrashSelection,
    preferences: () => prefs, inDrafts, openDraftForDiscard,
    resolveRow: id => mailRows().find(row => row.id === id),
    currentMessage,
    readThreadMessage: (body, id) => {
      threadChooserRoute = route();
      setReading(body, id);
    },
    canUseThread: () => prefs.enabled && !suspended && !blocked() && document.hasFocus(),
    activeRow: () => listRoute === route() && !list.hidden ? mailRows().find(row => row.id === rows[active]?.id) : undefined,
  });

  function focusMessageList() {
    if (api.composeEditors().length) return report("Close or save the draft before moving to the message list.");
    if (reading?.route === route() && canReturnToList()) returnToList();
    else if (!list.hidden && listRoute === route()) list.children[active]?.focus();
    else if (bodies().length) {
      if (canReturnToList()) {
        if (!reading) adoptReading(true);
        returnToList();
      }
    } else enableList();
  }

  function runShortcut(command) {
    if (document.querySelector("#gfj-dialog[open]")) return;
    if (command === "gmail-commands") {
      actions.open(location.hash.startsWith("#search"), lastEditor, true);
    } else if (command === "gmail-list") {
      focusMessageList();
    } else if (command === "gmail-attachments") {
      if (api.composeEditors().length) actions.open(false, lastEditor, true);
      else actions.showAttachments();
    } else if (command === "gmail-compose") {
      if (api.composeEditors().length) actions.open(false, lastEditor, true);
      else actions.composeNew().catch(() => report("Gmail could not open the compose window."));
    }
  }

  function runOutlookShortcut(code) {
    if (code === "KeyG") return runShortcut("gmail-commands");
    if (code === "KeyC") return runShortcut("gmail-compose");
    if (!prefs.enabled || suspended || blocked() || document.querySelector("#gfj-dialog[open]")) return;
    if (code === "KeyI") return navigate("#inbox");
    if (code === "KeyS") return search();
    if (code === "KeyB" || code === "KeyJ") {
      if (reading?.route === route() && !api.composeEditors().length) {
        actions.moveWithinThread(code === "KeyB" ? -1 : 1);
      }
      return;
    }
    if (code === "KeyT") {
      const target = focusedMailRow();
      if (target) actions.trash(target);
      return;
    }
    const current = reading?.route === route() ? currentMessage() : undefined;
    const replyAction = { KeyR: "Reply", KeyA: "Reply all", KeyF: "Forward" }[code];
    if (replyAction) {
      if (current || reading?.route === route()) actions.outlookReply(replyAction);
      else report("Open a message first.");
      return;
    }
    const row = focusedMailRow() || (!list.hidden && listRoute === route() ? rows[active] : undefined);
    const management = { KeyD: "Trash", KeyE: "Archive", KeyQ: "Mark read", KeyU: "Mark unread", KeyM: "Move to" }[code];
    if (management && (row || current)) actions.manageByName(management, row, current);
  }

  chrome.runtime.onMessage.addListener((request, sender) => {
    if (sender.id === chrome.runtime.id) runShortcut(request.gmailShortcut);
  });

  function currentMessage(items = api.messages(main())) {
    return items.find(item => item.id === reading?.id) || items.filter(item => item.body).at(-1);
  }

  function chooseRange() {
    if (list.hidden || listRoute !== route() || !rows[active]) return;
    const original = listRoute;
    const anchor = rows[active].id;
    api.picker("Select through", rows.map(({ id, summary }) => ({
      label: summary, run: () => {
        if (route() !== original || list.hidden) return;
        const destination = rows.findIndex(row => row.id === id);
        if (destination < 0 || !rows.some(row => row.id === anchor)) return;
        range = { anchor, original: new Set(selected().map(row => row.id)) };
        selectRange(destination);
        list.children[destination]?.focus();
      },
    })));
  }

  chrome.storage.local.get("preferences").then(({ preferences }) => {
    prefs = { ...api.defaults, ...preferences };
    commands.hidden = !prefs.showCommandsButton;
    if (prefs.enabled && prefs.automaticList && document.hasFocus() && document.activeElement === document.body) {
      begin("initial").source = route();
    }
    schedule();
  }).catch(() => {});

  function report(message) {
    status.textContent = message;
  }

  function openSettings() {
    api.settings(prefs, updated => {
      prefs = updated;
      commands.hidden = !prefs.showCommandsButton;
      chrome.storage.local.set({ preferences: prefs }).catch(() => report("Settings could not be saved."));
      if (!prefs.enabled) restoreStandard();
      else {
        suspended = false;
        if (reading) applyQuotes(reading.body);
        schedule();
      }
    });
  }

  function search() {
    const input = [...document.querySelectorAll('input[name="q"], [role="search"] input')].find(visible);
    if (!input) return report("Gmail search is unavailable.");
    if (!location.hash.startsWith("#search")) searchOrigin = location.hash || "#inbox";
    searchStart = route();
    input.focus();
  }

  function clearSearch() {
    navigate(searchOrigin || "#inbox");
    searchOrigin = searchStart = undefined;
  }

  function navigate(hash) {
    if (blocked()) return report("Close the active Gmail menu or editor first.");
    const oldRows = new Set(mailRows().map(row => row.row));
    threadChooserRoute = undefined;
    clearReading();
    origin = undefined;
    range = undefined;
    const operation = begin("navigate");
    operation.expected = location.pathname + location.search + hash;
    if (location.hash !== hash) operation.oldRows = oldRows;
    list.hidden = true;
    if (location.hash !== hash) location.hash = hash;
  }

  function removing(next) {
    if (!origin) return;
    focusNext = next;
    returnToList();
  }

  function checkbox(row) {
    return row?.row.querySelector('[role="checkbox"], input[type="checkbox"]');
  }

  function isChecked(node) {
    return node?.getAttribute("aria-checked") === "true" || node?.checked === true;
  }

  function toggleRow(row, value) {
    const node = checkbox(row);
    if (!visible(node)) return report("The Gmail selection control is unavailable.");
    if (value === undefined || isChecked(node) !== value) {
      node.click();
      schedule();
    }
  }

  function selected() {
    return mailRows().filter(row => isChecked(checkbox(row)));
  }

  function selectAll(value) {
    range = undefined;
    for (const row of mailRows()) toggleRow(row, value);
    schedule();
  }

  function selectRange(destination) {
    if (!range) range = { anchor: rows[active].id, original: new Set(selected().map(row => row.id)) };
    const live = mailRows();
    const anchor = live.findIndex(row => row.id === range.anchor);
    const target = live.findIndex(row => row.id === rows[destination].id);
    if (anchor < 0 || target < 0) { range = undefined; return; }
    for (const [index, row] of live.entries()) {
      toggleRow(row, range.original.has(row.id) || index >= Math.min(anchor, target) && index <= Math.max(anchor, target));
    }
  }

  function button(label, action) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    element.addEventListener("click", action);
    return element;
  }

  function visible(element) {
    return element?.getClientRects().length && !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
      getComputedStyle(element).visibility === "visible";
  }

  function main() {
    return [...document.querySelectorAll(mainSelector)].find(visible);
  }

  function route() {
    return location.pathname + location.search + location.hash;
  }

  function text(element) {
    return (element?.textContent ?? "").replace(/\s+/g, " ").trim();
  }

  function mailRows() {
    const region = main();
    if (!region || bodies().length) return [];
    const unique = new Map();
    for (const marker of region.querySelectorAll(threadSelector)) {
      const row = marker.closest(rowSelector);
      if (!visible(row)) continue;
      const subject = row.querySelector(".bog");
      const id = marker.getAttribute("data-legacy-thread-id") || marker.getAttribute("data-thread-id");
      if (!id || !visible(subject) || unique.has(id)) continue;
      const sender = [...row.querySelectorAll("[email]")]
        .map(node => node.getAttribute("name") || text(node) || node.getAttribute("email"))
        .filter(Boolean);
      const date = row.querySelector("time, td.xW [title], td:last-child [title]");
      const unread = row.classList.contains("zE") || row.getAttribute("data-unread") === "true";
      const star = row.querySelector('[aria-checked="true"][aria-label*="star" i], [title="Starred"]');
      const checked = isChecked(row.querySelector('[role="checkbox"], input[type="checkbox"]'));
      const attachment = row.querySelector('[aria-label="Attachment" i], [aria-label="Has attachment" i], [title="Has attachment" i], [data-attachment-id]');
      const count = text(row.querySelector(".bqe"));
      const important = row.querySelector('[aria-label="Important" i], [title="Click to mark as not important" i]');
      const labels = [...row.querySelectorAll(".at")].map(text).filter(Boolean);
      const fields = {
        unread: unread && "Unread", sender: [...new Set(sender)].join(", "), subject: text(subject),
        date: date?.getAttribute("title") || text(date),
        details: [checked && "Selected", !prefs.compact && attachment && "Attachment", !prefs.compact && star && "Starred",
          !prefs.compact && important && "Important", !prefs.compact && /^\d+$/.test(count) && count + " messages",
          !prefs.compact && labels.join(", ")].filter(Boolean).join(". "),
      };
      const summary = prefs.order.split(",").map(key => fields[key]).filter(Boolean).join(". ");
      unique.set(id, { id, summary, subject, subjectText: text(subject), row, checked,
        routeIds: [marker, subject, row].flatMap(node =>
          ["data-thread-id", "data-legacy-thread-id", "data-thread-perm-id"]
            .map(attribute => node.getAttribute(attribute)).filter(Boolean)),
      });
    }
    return [...unique.values()];
  }

  function focusedMailRow() {
    const focused = document.activeElement;
    if (!list.hidden && listRoute === route() && list.contains(focused)) {
      return mailRows().find(row => row.id === rows[active]?.id);
    }
    const nativeRow = focused?.closest(rowSelector);
    if (!nativeRow || focused?.closest(interactionSelector)) return;
    return mailRows().find(row => row.row === nativeRow);
  }

  function captureTrashReturn(row, ids, toolbar) {
    const ordered = mailRows();
    const index = ordered.findIndex(item => item.id === row.id);
    const saved = {
      route: route(), ids, toolbar, index, cancelled: false,
      neighbors: [...ordered.slice(index + 1), ...ordered.slice(0, index).reverse()]
        .filter(item => !ids.includes(item.id)).map(item => item.id),
    };
    trashReturn = saved;
    const toast = document.querySelector('.b8[role="alert"][aria-live="assertive"]');
    if (toast) {
      toast.setAttribute("aria-live", "off");
      setTimeout(() => {
        if (toast.getAttribute("aria-live") === "off") toast.setAttribute("aria-live", "assertive");
      }, 2000);
    }
    return saved;
  }

  function quietTrashSelection() {
    const announcements = [...document.querySelectorAll('body > div[aria-atomic="true"]')]
      .filter(node => node.style.position === "absolute" && node.style.top === "-1000px" &&
        (node.getAttribute("aria-live") === "polite" || quietSelectionTimers.has(node)) &&
        (!node.textContent.trim() || /\bselected\b/i.test(node.textContent)));
    for (const node of announcements) {
      clearTimeout(quietSelectionTimers.get(node));
      node.setAttribute("aria-live", "off");
      quietSelectionTimers.set(node, setTimeout(() => {
        quietSelectionTimers.delete(node);
        if (node.getAttribute("aria-live") === "off") node.setAttribute("aria-live", "polite");
      }, 2000));
    }
  }

  async function restoreAfterTrash(saved) {
    const completed = await api.waitFor(() => {
      if (saved.cancelled || trashReturn !== saved) return { moved: true };
      if (route() !== saved.route) return { moved: true };
      const live = mailRows();
      if (!live.length || live.some(row => saved.ids.includes(row.id)) || blocked() || !document.hasFocus()) return;
      return { live };
    }, 5000, true);
    if (trashReturn === saved) trashReturn = undefined;
    if (!completed) {
      if (document.activeElement === saved.toolbar && selected().some(row => saved.ids.includes(row.id))) {
        report("Gmail still shows the selected conversation. Press Enter on Gmail’s Delete button to finish moving it to Trash.");
      }
      return;
    }
    if (!completed.live || blocked() || !document.hasFocus() || saved.cancelled || suspended || !prefs.enabled) return;
    const live = completed.live;
    const neighbor = saved.neighbors.find(id => live.some(row => row.id === id));
    const destination = neighbor ? live.findIndex(row => row.id === neighbor) :
      Math.max(0, Math.min(saved.index, live.length - 1));
    const announcement = saved.ids.length === 1 ? "Message deleted." : saved.ids.length + " messages deleted.";
    trashFocusRepair = { route: saved.route, id: live[destination].id, until: performance.now() + 1500, announcement };
    listRoute = saved.route;
    list.hidden = reset.hidden = false;
    status.textContent = "";
    range = undefined;
    focusTrashResult(live, destination, trashFocusRepair);
  }

  function focusTrashResult(live, index, saved) {
    render(live, index, false);
    const option = list.children[index];
    option.setAttribute("aria-label", saved.announcement + " " + live[index].summary);
    option.addEventListener("blur", () => option.removeAttribute("aria-label"), { once: true });
    option.focus();
  }

  function repairTrashFocus() {
    if (!trashFocusRepair) return;
    const saved = trashFocusRepair;
    if (route() !== saved.route || performance.now() > saved.until || suspended || !prefs.enabled) {
      trashFocusRepair = undefined;
      return;
    }
    if (list.contains(document.activeElement) || blocked() || !document.hasFocus()) return;
    const live = mailRows();
    const index = live.findIndex(row => row.id === saved.id);
    if (index >= 0) {
      listRoute = saved.route;
      list.hidden = reset.hidden = false;
      focusTrashResult(live, index, saved);
    }
  }

  function bodies() {
    return [...(main()?.querySelectorAll(bodySelector) ?? [])].filter(visible);
  }

  function blocked() {
    return document.activeElement?.closest(interactionSelector) ||
      [...document.querySelectorAll('[role="dialog"], [role="menu"], dialog[open]')].some(visible);
  }

  function clearPending() {
    if (pending) clearTimeout(pending.timeout);
    pending = undefined;
  }

  function clearReading() {
    if (reading?.addedTabIndex) reading.body.removeAttribute("tabindex");
    if (reading?.addedDocumentRole) reading.body.removeAttribute("role");
    for (const quote of reading?.body.querySelectorAll("[data-gfj-quote-hidden]") ?? []) {
      quote.removeAttribute("data-gfj-quote-hidden");
    }
    reading?.body.removeAttribute("data-gfj-reading");
    reading = undefined;
    back.hidden = true;
  }

  function nativeBack() {
    return [...document.querySelectorAll('button[title^="Back to "], [role="button"][title^="Back to "]')]
      .find(node => visible(node) && !node.closest(".a3s, #gfj-controls"));
  }

  function directReturnHash(hash = location.hash) {
    const parts = hash.split("/");
    const folder = /^#(?:inbox|all|sent|starred|important|imp|snoozed|spam|trash)$/i.test(parts[0]);
    const collection = /^#(?:search|label|category)$/i.test(parts[0]);
    const id = parts.at(-1);
    if (!/^(?:[\w-]{16,}|thread(?:-[\w-]+|:[\w-]+))$/.test(id)) return;
    if ((folder && parts.length >= 2) || (collection && parts.length >= 3)) {
      return parts.slice(0, -1).join("/");
    }
  }

  function canReturnToList() {
    return Boolean(origin || directReturnHash() || nativeBack());
  }

  function restoreStandard() {
    clearPending();
    clearReading();
    threadChooserRoute = undefined;
    list.hidden = reset.hidden = true;
    list.replaceChildren();
    rows = [];
    origin = undefined;
    pendingOrigin = undefined;
    readerSuspended = undefined;
    draftReturn = undefined;
    previewReturn = undefined;
    range = undefined;
    focusNext = false;
    suspended = true;
    launch.textContent = "Enable Gmail for JAWS";
    status.textContent = "";
    (visible(previousFocus) && !controls.contains(previousFocus) ? previousFocus : launch).focus();
  }

  function enableList() {
    suspended = false;
    if (!prefs.enabled) {
      prefs.enabled = true;
      chrome.storage.local.set({ preferences: prefs }).catch(() => report("Settings could not be saved."));
    }
    launch.textContent = "Message list";
    if (bodies().length) {
      adoptReading(true);
      return;
    }
    showList();
  }

  function showList() {
    if (!prefs.enabled) return report("Custom navigation is disabled. Use Settings in Gmail commands to enable it.");
    if (blocked()) return;
    const next = mailRows();
    if (!next.length) {
      status.textContent = "No supported conversation list found. Gmail navigation is available.";
      return;
    }
    if (list.hidden) previousFocus = document.activeElement;
    suspended = false;
    clearPending();
    clearReading();
    origin = undefined;
    listRoute = route();
    status.textContent = "";
    reset.hidden = list.hidden = false;
    render(next, 0, true);
  }

  function applyQuotes(body) {
    for (const quote of body.querySelectorAll('.gmail_quote, blockquote[type="cite"]')) {
      quote.toggleAttribute("data-gfj-quote-hidden", !prefs.quotes);
    }
  }

  function setReading(body, id, move = true) {
    clearReading();
    readerSuspended = undefined;
    const addedTabIndex = !body.hasAttribute("tabindex");
    if (addedTabIndex) body.tabIndex = -1;
    const addedDocumentRole = !body.hasAttribute("role");
    if (addedDocumentRole) body.setAttribute("role", "document");
    reading = { body, id, addedTabIndex, addedDocumentRole, route: route(), repairUntil: move ? performance.now() + 1500 : 0 };
    body.dataset.gfjReading = "";
    applyQuotes(body);
    back.hidden = !canReturnToList();
    if (move) body.focus();
    const items = api.messages(main());
    const index = items.findIndex(item => item.id === id);
    if (index >= 0) {
      const item = items[index];
      const subject = text(main()?.querySelector("h2"));
      const count = api.attachments(item).length;
      report(["Message " + (index + 1) + " of " + items.length, item.unread && "Unread",
        item.sender, subject, item.date, count && (count + (count === 1 ? " attachment" : " attachments"))]
        .filter(Boolean).join(". "));
    }
  }

  function adoptReading(explicit = false) {
    if (!prefs.enabled || blocked()) return;
    const target = reading?.body || bodies().at(-1);
    if (!target) return;
    const focused = document.activeElement;
    const safeFocus = focused === document.body || (focused?.matches("h2") && main()?.contains(focused));
    if (!explicit && (!prefs.automaticBody || suspended || adoptedRoute === route() || !safeFocus || !document.hasFocus())) return;
    adoptedRoute = route();
    setReading(target, api.messages(main()).find(item => item.body === target)?.id);
  }

  function focusNewReply(editors) {
    const fresh = editors.filter(editor => !knownEditors.has(editor));
    knownEditors = new Set(editors);
    if (!prefs.enabled || suspended || !reading || reading.route !== route() ||
        fresh.length !== 1 || !document.hasFocus()) return;
    const edit = fresh[0];
    const focused = document.activeElement;
    if (!main()?.contains(edit) || (focused !== document.body && focused !== edit &&
        !reading.body.contains(focused) && !focused?.matches("h2"))) return;
    reading.repairUntil = 0;
    rememberDraftReader();
    if (focused !== edit) api.focus(edit);
    lastEditor = edit;
    requestFormsMode(edit);
  }

  function rememberDraftReader() {
    if (reading?.route !== route()) return;
    draftReturn = { route: reading.route, id: reading.id, body: reading.body };
  }

  function restoreNativeDraftFocus(editors) {
    if (!draftReturn) return;
    if (draftReturn.route !== route() || suspended || !prefs.enabled) {
      draftReturn = undefined;
      return;
    }
    if (editors.length || blocked() || !document.hasFocus()) return;
    const saved = draftReturn;
    draftReturn = undefined;
    const focused = document.activeElement;
    if (focused !== document.body && !(focused?.matches("h2") && main()?.contains(focused))) return;
    const body = visible(saved.body) ? saved.body : api.messages(main()).find(item => item.id === saved.id)?.body;
    if (body) setReading(body, saved.id);
  }

  function requestFormsMode(edit) {
    if (!prefs.enabled || suspended || editorWithFormsRequest === edit || document.activeElement !== edit) return;
    editorWithFormsRequest = edit;
    chrome.runtime.sendMessage({ command: "enterFormsMode" }).then(result => {
      if (result?.status !== "requested" && editorWithFormsRequest === edit) editorWithFormsRequest = undefined;
      if (prefs.diagnostics) console.info("[Gmail for JAWS] Forms Mode:", result?.status);
    }).catch(() => {
      if (editorWithFormsRequest === edit) editorWithFormsRequest = undefined;
    });
  }

  function editorForField(field) {
    if (!field) return;
    const editors = api.composeEditors();
    return editors.find(edit => edit.contains(field)) ||
      editors.find(edit => field.matches('input, [contenteditable="true"]') && api.composeRoot(edit)?.contains(field));
  }

  function keepInlineDraft(edit) {
    if (!reading || reading.route !== route() || !main()?.contains(edit) || !canReturnToList()) return false;
    if (edit.closest('[role="dialog"], .M9')) return false;
    launch.focus();
    returnToList();
    return true;
  }

  function restoreAfterDraft(original) {
    if (route() !== original || api.composeEditors().length || blocked()) return;
    draftReturn = undefined;
    if (inDrafts() && pendingOrigin?.route === route() && !list.hidden) {
      const live = mailRows();
      const index = live.findIndex(row => row.id === pendingOrigin.id);
      pendingOrigin = undefined;
      if (live.length) render(live, index < 0 ? active : index, true);
      return;
    }
    if (reading?.route === original && visible(reading.body)) {
      if (!reading.body.contains(document.activeElement)) setReading(reading.body, reading.id);
      return;
    }
    if (bodies().length) adoptReading(true);
  }

  function rememberPreview() {
    if (!reading || reading.route !== route()) return;
    previewReturn = { route: reading.route, body: reading.body, id: reading.id,
      started: performance.now(), seen: false };
  }

  function restoreAfterPreview() {
    if (!previewReturn) return;
    const current = previewReturn;
    if (!prefs.enabled || suspended || (route() !== current.route && !current.seen)) {
      previewReturn = undefined;
      return;
    }
    const preview = [...document.querySelectorAll('[role="dialog"], dialog[open]')]
      .some(node => node.id !== "gfj-dialog" && visible(node));
    if (preview) {
      current.seen = true;
      return;
    }
    if (!current.seen) {
      if (performance.now() - current.started > 5000) previewReturn = undefined;
      return;
    }
    if (route() !== current.route || blocked() || !document.hasFocus()) return;
    previewReturn = undefined;
    const body = visible(current.body) ? current.body : api.messages(main()).find(item => item.id === current.id)?.body;
    if (body && !body.contains(document.activeElement)) setReading(body, current.id);
  }

  function render(next, index, focus) {
    const reuse = rows.length === next.length && list.children.length === next.length &&
      next.every((row, index) => row.id === rows[index].id);
    rows = next;
    active = Math.max(0, Math.min(index, rows.length - 1));
    if (reuse) {
      rows.forEach((row, position) => {
        const option = list.children[position];
        if (option.textContent !== row.summary) option.textContent = row.summary;
        option.tabIndex = position === active ? 0 : -1;
        updateSelectionState(option, row.checked);
        option.toggleAttribute("data-gfj-current", position === active);
      });
      if (focus && list.children[active] !== document.activeElement) list.children[active]?.focus();
      return;
    }
    list.replaceChildren(...rows.map(({ id, summary, checked }, position) => {
      const rowButton = button(summary, () => open(id));
      rowButton.setAttribute("role", "option");
      updateSelectionState(rowButton, checked);
      rowButton.toggleAttribute("data-gfj-current", position === active);
      rowButton.tabIndex = position === active ? 0 : -1;
      rowButton.addEventListener("focus", () => {
        const previous = list.children[active];
        if (previous && previous !== rowButton) {
          previous.tabIndex = -1;
          previous.removeAttribute("data-gfj-current");
        }
        active = position;
        rowButton.tabIndex = 0;
        rowButton.setAttribute("data-gfj-current", "");
      });
      return rowButton;
    }));
    if (focus) list.children[active]?.focus();
  }

  function updateSelectionState(option, checked) {
    if (checked) option.setAttribute("aria-selected", "true");
    else option.removeAttribute("aria-selected");
  }

  function begin(kind) {
    clearPending();
    if (prefs.diagnostics) console.info("[Gmail for JAWS] Navigation started:", kind);
    const operation = { kind, userMoved: false, timeout: setTimeout(() => {
      if (pending !== operation) return;
      clearPending();
      back.hidden = !canReturnToList();
      if (kind !== "initial") report("Gmail did not finish this navigation. Use Return to message list or continue in Gmail.");
    }, 10000) };
    pending = operation;
    schedule();
    return operation;
  }

  function open(id, chooseThread = false) {
    if (blocked() || route() !== listRoute) return;
    const target = mailRows().find(row => row.id === id);
    if (!target) {
      reconcile();
      return;
    }
    if (inDrafts()) {
      openDraft(target);
      return;
    }
    threadChooserRoute = undefined;
    origin = { route: route(), id, index: active, order: rows.map(row => row.id) };
    const operation = begin("open");
    operation.chooseThread = chooseThread;
    operation.oldBodies = new Set(bodies());
    list.hidden = true;
    launch.focus();
    target.subject.click();
  }

  function inDrafts() {
    return /^#drafts(?:\/p\d+)?$/.test(location.hash);
  }

  function openDraft(target, discardPrompt = false) {
    if (!target || blocked()) return;
    const operation = begin("draft");
    operation.source = route();
    operation.editors = new Set(api.composeEditors());
    operation.discardPrompt = discardPrompt;
    pendingOrigin = { route: listRoute || route(), id: target.id };
    target.subject.click();
  }

  function openDraftForDiscard(id) {
    openDraft(mailRows().find(row => row.id === id), true);
  }

  function returnToList() {
    if (blocked() || pending?.kind === "return" || pending?.returnId) return;
    if (!origin) {
      const hash = directReturnHash();
      const native = nativeBack();
      if ((!hash && !native) || (reading?.route !== route() && adoptedRoute !== route())) return;
      const source = route();
      const region = main();
      const subject = text(region?.querySelector("h2.hP") || region?.querySelector("h2"));
      const operation = begin("navigate");
      operation.source = source;
      operation.returnId = source.split("/").at(-1);
      operation.returnSubject = subject;
      if (hash) {
        operation.expected = location.pathname + location.search + hash;
        location.hash = hash;
      } else {
        native.click();
      }
      return;
    }
    if (route().split("#")[0] !== origin.route.split("#")[0]) return;
    clearReading();
    begin("return");
    const hash = origin.route.match(/#.*$/)?.[0] ?? "";
    if (location.hash !== hash) location.hash = hash;
  }

  function readAdjacent(direction) {
    if (!reading || !canReturnToList() || blocked()) return;
    returnToList();
    if (pending?.kind === "return" || pending?.returnId) pending.readAdjacent = direction;
  }

  function showReturnedList(next, position, focus, adjacent) {
    if (adjacent && focus && position >= 0) {
      const neighbor = position + adjacent;
      if (next[neighbor]) {
        render(next, neighbor, false);
        open(next[neighbor].id);
        return;
      }
    }
    render(next, position, focus);
  }

  function reconcile() {
    repairTrashFocus();
    const editors = api.composeEditors();
    if (pending?.kind === "draft") {
      const edit = editors.find(node => !pending.editors.has(node));
      if (!edit) return;
      const { userMoved, discardPrompt, source } = pending;
      clearPending();
      if (route().split("#")[0].split("?")[0] !== source.split("#")[0].split("?")[0] || userMoved) return;
      lastEditor = edit;
      const focused = document.activeElement;
      if (!api.composeRoot(edit)?.contains(focused)) api.focus(edit);
      requestFormsMode(document.activeElement === edit || api.isRecipientField(document.activeElement) ? document.activeElement : edit);
      if (discardPrompt) actions.closeDraft(edit);
      return;
    }
    focusNewReply(editors);
    restoreNativeDraftFocus(editors);
    restoreAfterPreview();
    const availableBodies = bodies();
    readBody.hidden = !prefs.enabled || !availableBodies.length;
    attachmentButton.hidden = !prefs.enabled || suspended || !availableBodies.length ||
      !api.messages(main()).some(item => api.attachments(item).length);
    if (reading?.route === route()) back.hidden = !canReturnToList();
    if (adoptedRoute && adoptedRoute !== route()) adoptedRoute = undefined;
    if (pending?.kind === "initial" && availableBodies.length) clearPending();
    if (searchStart && route() !== searchStart && location.hash.startsWith("#search")) {
      const oldRows = new Set(rows.map(row => row.row));
      searchStart = undefined;
      if (prefs.enabled && prefs.automaticList && !suspended) {
        const operation = begin("navigate");
        operation.expected = route();
        operation.oldRows = oldRows;
      }
    }
    if (pending?.kind === "navigate" || pending?.kind === "initial") {
      if (pending.kind === "initial" && route() !== pending.source) { clearPending(); return; }
      if (pending.kind === "navigate" && pending.source === route()) return;
      if (pending.expected && route() !== pending.expected || blocked()) return;
      const next = mailRows();
      const searching = location.hash.startsWith("#search");
      if (searching && !next.length && [...(main()?.querySelectorAll('[role="status"], [role="alert"], h2') ?? [])]
        .some(node => visible(node) && /^no (?:conversations|results|messages)(?: found| matched your search)?[.!]?$/i.test(text(node)))) {
        clearPending();
        report("No matching conversations.");
        return;
      }
      if (!next.length || next.every(row => pending.oldRows?.has(row.row))) return;
      const focus = prefs.enabled && (prefs.automaticList || pending.returnId) && !suspended &&
        !pending.userMoved && document.hasFocus();
      const id = pending.returnId;
      const adjacent = pending.readAdjacent;
      let position = id ? next.findIndex(row => [row.id, ...row.routeIds].some(value =>
        value === id || value?.split(":").at(-1) === id)) : 0;
      if (position < 0 && pending.returnSubject) {
        const matches = next.map((row, index) => row.subjectText === pending.returnSubject ? index : -1)
          .filter(index => index >= 0);
        if (matches.length === 1) position = matches[0];
      }
      clearPending();
      if (!prefs.enabled || suspended) return;
      if (id) clearReading();
      listRoute = route();
      reset.hidden = list.hidden = false;
      range = undefined;
      showReturnedList(next, position, focus, adjacent);
      if (searching && !id) report(next.length + (next.length === 1 ? " conversation on this page." : " conversations on this page."));
      return;
    }
    if (pending?.kind === "open") {
      if (route().split("#")[0] !== origin.route.split("#")[0]) {
        clearPending();
        origin = undefined;
        return;
      }
      if (route() === origin.route || blocked()) return;
      const items = api.messages(main());
      const preferred = prefs.firstMessage === "oldest" ? items[0] :
        (prefs.firstMessage === "unread" && items.findLast(item => item.unread)) || items.at(-1);
      if (preferred && !preferred.body && preferred.header && !pending.userMoved && pending.expanding !== preferred.id) {
        pending.expanding = preferred.id;
        preferred.header.click();
        return;
      }
      const body = preferred?.body || bodies().filter(candidate => !pending.oldBodies.has(candidate)).at(-1);
      if (!body) return;
      const shouldFocus = prefs.automaticBody && !pending.userMoved && document.hasFocus();
      const chooseThread = pending.chooseThread && !pending.userMoved && document.hasFocus();
      clearPending();
      adoptedRoute = route();
      setReading(body, items.find(item => item.body === body)?.id, shouldFocus);
      if (chooseThread) actions.showThread(returnToList);
      return;
    }

    if (pending?.kind === "return") {
      if (route() !== origin.route || blocked()) return;
      const next = mailRows();
      if (!next.length) return;
      const fallback = [...origin.order.slice(origin.index + 1), ...origin.order.slice(0, origin.index).reverse()];
      const preferred = (focusNext ? fallback : [origin.id, ...fallback]).find(id => next.some(row => row.id === id));
      const index = preferred ? next.findIndex(row => row.id === preferred) : origin.index;
      const shouldFocus = !pending.userMoved && document.hasFocus();
      const reopen = focusNext && shouldFocus && preferred;
      const adjacent = pending.readAdjacent;
      focusNext = false;
      clearPending();
      listRoute = route();
      list.hidden = false;
      status.textContent = "";
      showReturnedList(next, index, shouldFocus, adjacent);
      if (reopen) open(preferred);
      return;
    }

    if (reading && (reading.route !== route() || !visible(reading.body))) {
      if (blocked()) {
        readerSuspended = { route: reading.route, id: reading.id };
      }
      clearReading();
    }
    if (readerSuspended?.route === route() && !blocked()) {
      const item = api.messages(main()).find(item => item.id === readerSuspended.id);
      if (item?.body) {
        readerSuspended = undefined;
        setReading(item.body, item.id);
      }
    }
    if (!reading && availableBodies.length) adoptReading();
    if (editors.length && !list.hidden && !pendingOrigin) pendingOrigin = { route: listRoute, id: rows[active]?.id };
    if (pendingOrigin && !editors.length) {
      const saved = pendingOrigin;
      pendingOrigin = undefined;
      if (saved.route === route() && !blocked() && !list.hidden) {
        const live = mailRows();
        const position = live.findIndex(row => row.id === saved.id);
        if (position >= 0 && [document.body, launch, commands].includes(document.activeElement)) render(live, position, true);
      }
    }
    if (list.hidden) return;
    if (listRoute !== route()) {
      const wasInList = list.contains(document.activeElement);
      list.hidden = reset.hidden = true;
      list.replaceChildren();
      rows = [];
      range = undefined;
      if (wasInList && availableBodies.length && prefs.automaticBody && document.hasFocus() && !blocked()) {
        adoptReading(true);
      }
      return;
    }
    const next = mailRows();
    if (!next.length) {
      list.hidden = reset.hidden = true;
      list.replaceChildren();
      rows = [];
      range = undefined;
      return;
    }
    if (next.length === rows.length && next.every((row, index) =>
      row.id === rows[index].id && row.summary === rows[index].summary)) {
      rows = next;
      return;
    }
    const index = next.findIndex(row => row.id === rows[active]?.id);
    render(next, index < 0 ? active : index, list.contains(document.activeElement));
  }

  function schedule() {
    if (refreshFrame) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = undefined;
      reconcile();
    });
  }

  function consume(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function recordUserMovement(event) {
    if (event.type === "keydown" && event.key === "Escape" &&
        (event.repeat || pending?.kind === "return" || pending?.returnId)) return;
    if (pending && event.isTrusted) pending.userMoved = true;
    if (reading && event.isTrusted) reading.repairUntil = 0;
    if (event.isTrusted) trashFocusRepair = undefined;
    if (trashReturn && event.isTrusted &&
        !(event.type === "keydown" && (["Alt", "Control", "Shift"].includes(event.key) ||
          (event.key === "Enter" && document.activeElement === trashReturn.toolbar))) &&
        !(event.type === "pointerdown" && trashReturn.toolbar.contains(event.target))) {
      trashReturn.cancelled = true;
    }
  }

  document.addEventListener("pointerdown", recordUserMovement, true);
  window.addEventListener("keydown", recordUserMovement, true);
  document.addEventListener("focusin", event => {
    if (trashFocusRepair && !list.contains(event.target)) schedule();
    if (event.target.id === "gfj-command-search") {
      requestFormsMode(event.target);
      return;
    }
    const candidate = reading;
    if (!candidate && event.target.matches("h2") && main()?.contains(event.target)) schedule();
    if (candidate?.repairUntil > performance.now() && event.target.matches("h2") && main()?.contains(event.target)) {
      requestAnimationFrame(() => {
        if (reading === candidate && candidate.repairUntil > performance.now() &&
            route() === candidate.route && document.activeElement === event.target && !blocked()) {
          candidate.repairUntil = 0;
          candidate.body.focus();
        }
      });
    }
    if (api.composeEditors().includes(event.target)) {
      lastEditor = event.target;
      rememberDraftReader();
      requestFormsMode(event.target);
    }
    else if (api.isRecipientField(event.target) && editorForField(event.target)) {
      lastEditor = editorForField(event.target);
      requestFormsMode(event.target);
    }
    else if (!controls.contains(event.target) && !api.composeEditors().some(edit => api.composeRoot(edit)?.contains(event.target))) {
      lastEditor = undefined;
      editorWithFormsRequest = undefined;
    }
  });

  document.addEventListener("click", event => {
    if (!event.isTrusted || !prefs.enabled || suspended || document.querySelector("#gfj-dialog[open]")) return;
    const button = event.target.closest?.('button, [role="button"]');
    if (!button || !/^send(?: \(.*\))?$/i.test(api.name(button))) return;
    const edit = api.composeEditors().find(editor => actions.sendButton(editor) === button);
    if (edit) {
      consume(event);
      actions.confirmSend(edit);
    }
  }, true);

  window.addEventListener("keydown", event => {
    const plainEscape = event.isTrusted && !event.defaultPrevented && !event.isComposing &&
      event.key === "Escape" && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey;
    if (plainEscape) {
      const dismiss = api.dialogDismissButton();
      if (dismiss) {
        consume(event);
        if (!event.repeat) dismiss.click();
        return;
      }
    }

    if (event.isTrusted && !event.defaultPrevented && !event.repeat && !event.isComposing &&
        event.ctrlKey && event.altKey && event.shiftKey && !event.metaKey &&
        ["KeyA", "KeyB", "KeyC", "KeyD", "KeyE", "KeyF", "KeyG", "KeyI", "KeyJ", "KeyM", "KeyQ", "KeyR", "KeyS", "KeyT", "KeyU"].includes(event.code)) {
      consume(event);
      runOutlookShortcut(event.code);
      return;
    }
    if (event.isTrusted && !event.defaultPrevented && !event.repeat && !event.isComposing &&
        event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey &&
        !document.querySelector("#gfj-dialog[open]")) {
      const shortcut = { KeyG: "gmail-commands", KeyL: "gmail-list", KeyH: "gmail-attachments", KeyC: "gmail-compose" }[event.code];
      if (shortcut) {
        consume(event);
        runShortcut(shortcut);
        return;
      }
    }
    if (event.isTrusted && !event.defaultPrevented && !event.isComposing &&
        prefs.enabled && !suspended && !blocked() && !event.altKey && !event.shiftKey && !event.metaKey && event.ctrlKey) {
      const focused = document.activeElement;
      const inList = listRoute === route() && list.contains(focused);
      const inMessage = reading?.route === route() && reading.body.contains(focused);
      if (inList && event.key.toLowerCase() === "a") {
        consume(event);
        if (!event.repeat) selectAll(true);
        return;
      }
      if (event.key.toLowerCase() === "d") {
        const target = focusedMailRow();
        if (target) {
          consume(event);
          if (!event.repeat) actions.trash(target);
          return;
        }
      }
      if (inList && event.code === "Space") {
        consume(event);
        if (!event.repeat) {
          range = undefined;
          toggleRow(rows[active]);
        }
        return;
      }
      if (inList && ["ArrowUp", "ArrowDown"].includes(event.key)) {
        consume(event);
        const destination = active + (event.key === "ArrowDown" ? 1 : -1);
        list.children[Math.max(0, Math.min(destination, rows.length - 1))]?.focus();
        return;
      }
      if ((inList || inMessage) && event.key.toLowerCase() === "q") {
        consume(event);
        if (!event.repeat) actions.markRead(inList ? rows[active] : undefined, inMessage ? currentMessage() : undefined);
        return;
      }
      if (inMessage && [",", "."].includes(event.key)) {
        consume(event);
        if (!event.repeat) readAdjacent(event.key === "." ? 1 : -1);
        return;
      }
    }
    if (event.isTrusted && !event.defaultPrevented && !event.repeat && !event.isComposing &&
        prefs.enabled && !suspended && !blocked() && event.altKey && !event.ctrlKey && !event.shiftKey && !event.metaKey) {
      const focused = document.activeElement;
      if ((!list.hidden && listRoute === route() && list.contains(focused)) ||
          (reading?.route === route() && reading.body.contains(focused))) {
        if (reading?.route === route() && reading.body.contains(focused) &&
            ["ArrowUp", "ArrowDown"].includes(event.key)) {
          consume(event);
          actions.moveWithinThread(event.key === "ArrowUp" ? -1 : 1);
          return;
        }
        const action = { "2": actions.showFolders, "3": () => adoptReading(true),
          "4": actions.showAttachments }[event.key];
        if (action) {
          if (event.key === "3" && !reading) return;
          consume(event);
          action();
          return;
        }
      }
    }
    if (event.isTrusted && !event.defaultPrevented && !event.repeat && !event.isComposing &&
        prefs.enabled && !suspended && event.key === "Enter" && event.ctrlKey &&
        !event.altKey && !event.shiftKey && !event.metaKey && !document.querySelector("#gfj-dialog[open]")) {
      const edit = editorForField(document.activeElement);
      if (edit && actions.sendButton(edit)) {
        consume(event);
        actions.confirmSend(edit);
        return;
      }
    }
    if (!event.isTrusted || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || !prefs.enabled || suspended) return;

    if (plainEscape) {
      if (pending?.kind === "return" || pending?.returnId) {
        consume(event);
        return;
      }
      if (event.repeat) return;
      const focused = document.activeElement;
      const editors = api.composeEditors();
      const editor = editors.find(edit => edit.contains(focused)) ||
        editors.find(edit => (focused?.matches('input[name="subjectbox"]') || api.isRecipientField(focused)) &&
          api.composeRoot(edit)?.contains(focused));
      const owners = [focused, focused?.closest('[role="combobox"]')].filter(Boolean);
      const popup = [...document.querySelectorAll('[role="menu"], [role="alertdialog"]')].some(visible) ||
        owners.some(owner => owner.getAttribute("aria-expanded") === "true" &&
          [owner.getAttribute("aria-controls"), owner.getAttribute("aria-owns")]
            .flatMap(value => (value || "").split(/\s+/)).filter(Boolean)
            .some(id => visible(document.getElementById(id))));
      if (editor && !popup) {
        consume(event);
        actions.closeDraft(editor);
        return;
      }
      const source = route();
      const fromThread = threadChooserRoute === source;
      if (!popup && !blocked() && (reading?.route === source || adoptedRoute === source) &&
          (fromThread || canReturnToList())) {
        consume(event);
        if (fromThread) actions.showThread(canReturnToList() ? returnToList : undefined);
        else returnToList();
        return;
      }
    }
    if (blocked()) return;

    if (!event.shiftKey && event.key === "Delete") {
      const target = focusedMailRow();
      if (target) {
        consume(event);
        if (!event.repeat) actions.trash(target);
        return;
      }
      if (reading?.route === route() && reading.body.contains(document.activeElement) &&
          !document.getSelection()?.toString()) {
        const message = currentMessage();
        if (message) {
          consume(event);
          if (!event.repeat) actions.manageByName("Trash", undefined, message);
          return;
        }
      }
    }

    if (!event.shiftKey && !event.repeat && (event.key === "r" || event.key === "f") &&
        reading?.route === route() && reading.body.contains(document.activeElement) &&
        !api.composeEditors().length && actions.replyKey(event.key)) {
      consume(event);
      return;
    }

    if (list.contains(document.activeElement) && listRoute === route()) {
      const destinations = {
        ArrowUp: active - 1, ArrowDown: active + 1, Home: 0, End: rows.length - 1,
        PageUp: active - 10, PageDown: active + 10,
      };
      if (Object.hasOwn(destinations, event.key)) {
        consume(event);
        const destination = Math.max(0, Math.min(destinations[event.key], rows.length - 1));
        if (event.shiftKey) selectRange(destination);
        else range = undefined;
        list.children[destination]?.focus();
      } else if (!event.shiftKey && (event.key === prefs.listOpen || event.key === "ArrowRight")) {
        consume(event);
        if (!event.repeat) open(rows[active].id, event.key === "ArrowRight");
      } else if (!event.shiftKey && event.key === " ") {
        consume(event);
        range = undefined;
        if (!event.repeat) toggleRow(rows[active]);
      } else if (!event.shiftKey && event.key === "e") {
        consume(event);
        if (!event.repeat) actions.archive(rows[active]);
      } else if (!event.shiftKey && event.key === prefs.listExit) {
        consume(event);
        restoreStandard();
      }
    }
  }, true);

  new MutationObserver(records => {
    if (records.some(record => !controls.contains(record.target))) schedule();
  }).observe(document.body, {
    childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ["class", "hidden", "aria-hidden", "aria-checked", "aria-expanded", "title", "contenteditable", "role", "data-unread", "data-message-id", "data-thread-id"],
  });
  window.addEventListener("hashchange", () => {
    if (threadChooserRoute !== route()) threadChooserRoute = undefined;
    schedule();
  });
  window.addEventListener("popstate", schedule);
  window.addEventListener("focus", schedule);
})();
