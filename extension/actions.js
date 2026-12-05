(() => {
  "use strict";

  const api = globalThis.Gfj;
  const { attachments, composeEditors, composeRoot, control, focus, folders, messages, name, picker, visible, waitFor } = api;

  api.actions = function actions(context) {
    const { main, report, selected, selectAll, toggleRow, navigate, route, read, settings, preferences, returnToList, removing } = context;
    const entry = (label, run) => ({
      label, run: () => Promise.resolve().then(run).catch(() => report("Gmail could not complete the command.")),
    });

    function extensionReady() {
      try {
        return Boolean(chrome.runtime?.id && chrome.runtime.getManifest().version);
      } catch {
        return false;
      }
    }

    async function nativeCommand(command) {
      if (!extensionReady()) return { status: "stale" };
      try {
        return await chrome.runtime.sendMessage({ command });
      } catch {
        return { status: extensionReady() ? "unavailable" : "stale" };
      }
    }

    function refreshMessage() {
      report("Refresh this Gmail tab to finish loading the updated extension. No messages were moved by this command.");
    }

    function invoke(label, root, matches) {
      const target = control(root, matches);
      if (!target) {
        report(label + " is unavailable in this Gmail context.");
        return false;
      }
      target.click();
      return true;
    }

    function confirm(label, run) {
      picker(label, [{ label, run }], undefined, { closeLabel: "Cancel" });
    }

    async function activateFocusedAction(target, stillCurrent, command) {
      if (!target || !visible(target) || !stillCurrent()) return false;
      if (!extensionReady() || !focus(target)) return false;
      const result = await nativeCommand(command);
      if (result?.status === "activated") return true;
      if (result?.status === "stale" || document.activeElement !== target ||
          !document.hasFocus() || !stillCurrent() || !visible(target)) return false;
      target.click();
      return true;
    }

    function closeDraft(edit) {
      const original = route();
      const root = composeRoot(edit);
      const isCurrent = () => route() === original && visible(edit) && composeRoot(edit) === root;
      const finish = async discard => {
        if (!isCurrent()) return report("The draft changed. Reopen the draft dialog.");
        const pattern = discard ? /^discard draft(?: \(.*\))?$/i :
          /^save (?:&|and) close(?: \(.*\))?$|^close(?: compose)?$/i;
        const target = control(root, pattern);
        if (!target) {
          if (!discard && context.keepInlineDraft(edit)) return;
          report(discard ? "Gmail's Discard draft button was unavailable. The draft is still open." :
            "Gmail's Save and close button was unavailable. The draft is still open.");
          focus(edit);
          return;
        }
        if (discard) {
          if (!await activateFocusedAction(target, isCurrent, "activateDraftDiscard")) {
            report("Gmail’s Discard draft button could not be activated.");
            return;
          }
        } else target.click();
        const closed = await waitFor(() => route() !== original || !visible(edit));
        if (closed) {
          context.restoreAfterDraft(original);
          report(discard ? "Draft closed." : "Draft saved and closed.");
        }
        else report("Gmail did not close the draft. Check the editor before trying again.");
      };
      picker("Save this draft?", [
        entry("Save draft", () => finish(false)),
        entry("Discard draft", () => finish(true)),
      ], "Save keeps your draft. Discard permanently removes it. Escape keeps editing.", { closeLabel: "Keep editing" });
    }

    async function compose(label, pattern, root, preferredControl) {
      const old = new Set(composeEditors());
      const mailbox = location.pathname;
      if (preferredControl && visible(preferredControl)) preferredControl.click();
      else if (!invoke(label, root, pattern)) return;
      const edit = await waitFor(() => mailbox === location.pathname &&
        composeEditors().find(node => !old.has(node)), 7000, true);
      if (!edit) {
        if (api.isRecipientField(document.activeElement) || composeEditors().some(node => composeRoot(node)?.contains(document.activeElement))) return;
        report(label + " editor could not be located.");
        return;
      }
      const region = composeRoot(edit);
      const recipient = api.recipientField(region);
      if (document.activeElement === document.body || document.activeElement?.closest("#gfj-controls") ||
          region?.contains(document.activeElement)) {
        focus((label === "Compose" || label === "Forward") && recipient ? recipient : edit);
      }
      report(label + " editor. " + recipientSummary(region));
    }

    function replyPattern(label) {
      return {
        Reply: /^reply(?: \(.*\))?$/i,
        "Reply all": /^reply all(?: \(.*\))?$/i,
        Forward: /^forward(?: \(.*\))?$/i,
      }[label];
    }

    function replyTarget(label, current, items) {
      const pattern = replyPattern(label);
      return control(current?.container, pattern) ||
        ((items.length <= 1 || current === items.at(-1)) ? control(main(), pattern) : undefined);
    }

    async function reply(label, current, items) {
      const direct = replyTarget(label, current, items);
      if (direct) return compose(label, replyPattern(label), undefined, direct);
      const more = control(current?.container, /^more(?: message options)?(?: \(.*\))?$/i);
      if (!more) return report(label + " is unavailable for this message.");
      const originalRoute = route();
      const menus = () => [...document.querySelectorAll('[role="menu"]')].filter(visible);
      const before = new Set(menus());
      more.click();
      const action = await waitFor(() => route() === originalRoute && menus().filter(menu => !before.has(menu))
        .map(menu => control(menu, replyPattern(label))).find(Boolean), 2500);
      if (action && route() === originalRoute && !composeEditors().length) {
        return compose(label, replyPattern(label), undefined, action);
      }
      report(label + " is unavailable in this Gmail menu.");
    }

    function recipientSummary(region) {
      const values = [...(region?.querySelectorAll('[email], input[name="to"], input[name="cc"], input[name="bcc"]') ?? [])]
        .filter(node => visible(node) && !node.closest(".a3s, [contenteditable]"))
        .map(node => node.value || node.getAttribute("email")).filter(Boolean);
      return values.length ? "Recipients: " + [...new Set(values)].join(", ") : "Check recipients before sending.";
    }

    const sendPattern = /^send(?: \(.*\))?$/i;

    function confirmSend(edit) {
      const original = route();
      focus(edit);
      picker("Send this draft?", [
        entry("Send message", () => {
          if (route() !== original || !visible(edit)) return report("The draft changed. Reopen the Send dialog.");
          invoke("Send", composeRoot(edit), sendPattern);
        }),
      ], recipientSummary(composeRoot(edit)), { closeLabel: "Cancel" });
    }

    function composeCommands(edit) {
      const root = composeRoot(edit);
      return [
        entry("Focus message body", () => focus(edit)),
        entry("Check recipients", () => report(recipientSummary(root))),
        entry("Read subject", () => report(root?.querySelector('input[name="subjectbox"]')?.value || "No subject available.")),
        entry("Focus subject", () => focus(root?.querySelector('input[name="subjectbox"]'))),
        entry("Read draft", () => picker("Draft text", [], edit.innerText || edit.value || "The message body is empty.")),
        entry("Add CC", () => invoke("CC", root, /^cc$/i)),
        entry("Add BCC", () => invoke("BCC", root, /^bcc$/i)),
        entry("Attach a file", () => invoke("Attach files", root, /^attach files?(?: \(.*\))?$/i)),
        entry("Draft attachments", () => attachmentPicker([...attachFromCompose(root)])),
        entry("Close and keep draft", () => closeDraft(edit)),
        entry("Save or discard draft", () => closeDraft(edit)),
        entry("Send", () => confirmSend(edit)),
        entry("Discard draft", () => closeDraft(edit)),
      ];
    }

    function attachFromCompose(root) {
      return [...(root?.querySelectorAll('[data-attachment-id], .dL') ?? [])].filter(visible);
    }

    function attachmentPicker(items) {
      picker(items.length + (items.length === 1 ? " attachment" : " attachments"), items.map(node =>
        entry(attachmentName(node), () => {
          const actions = [
            ["Preview", /^(?:preview|open)(?: attachment| .+)?$/i],
            ["Download", /^download(?: attachment| .+)?$/i],
          ].filter(([, pattern]) => control(node, pattern));
          const entries = actions.map(([label, pattern]) => entry(label, () => {
            if (label === "Preview") context.rememberPreview();
            invoke(label, node, pattern);
          }));
          const previewLink = node.matches('a[href]') ? node : node.querySelector("a.aQy[href]");
          if (!entries.some(item => item.label === "Preview") && visible(previewLink)) {
            entries.unshift(entry("Preview", () => {
              if (!visible(previewLink)) return;
              context.rememberPreview();
              previewLink.click();
            }));
          }
          picker(attachmentName(node), entries);
        })));
    }

    function attachmentName(node) {
      const filename = node.getAttribute("download") || node.getAttribute("data-filename") ||
        node.querySelector(".aV3")?.textContent.trim() || name(node).replace(/^preview attachment\s+/i, "");
      const size = node.getAttribute("data-size") || node.querySelector(".SaH2Ve")?.textContent.trim();
      return [filename || "Attachment", size].filter(Boolean).join(". ");
    }

    async function showMessage(id, source) {
      const active = () => route() === source && context.canUseThread();
      if (!active()) return;
      if (!id) return report("No message in that direction.");
      const target = await waitFor(() => active() && messages(main()).find(item => item.id === id && item.body), 1500);
      if (!active()) return;
      if (target && visible(target.body)) context.readThreadMessage(target.body, id);
      else report("Gmail did not expose the selected message body.");
    }

    const expandAll = /^expand all(?: messages)?$/i;
    let threadExpansion;

    async function expandThread(source) {
      const active = () => route() === source && context.canUseThread();
      if (!active()) return;
      const expand = () => control(main(), expandAll);
      const groups = () => [...(main()?.querySelectorAll(".bh > .kQ.adv") ?? [])].filter(visible);
      const initial = messages(main());
      if (!initial.length) return;
      // Gmail can show several hidden messages as one numbered button.
      const minimum = initial.length + groups().reduce((count, group) => {
        const label = group.querySelector('button, [role="button"]')?.textContent.trim() ?? "";
        return count + (/^\d+$/.test(label) ? Number(label) : 0);
      }, 0);
      const complete = () => {
        if (!active() || groups().length) return;
        const items = messages(main());
        if (items.length >= minimum && items.every(item => item.body && !item.id.startsWith("slot:"))) return items;
      };
      let items = complete();
      if (items) return items;

      const button = expand() || await waitFor(expand, 500);
      if (button && active()) {
        button.click();
        items = await waitFor(complete, 700);
        if (items || !active()) return items;
        const focused = document.activeElement;
        const nativeButton = expand();
        if (nativeButton && focus(nativeButton) && active()) {
          await nativeCommand("activateThreadExpand");
          items = await waitFor(complete, 3500);
          if (!items && active() && document.activeElement === nativeButton) focus(focused);
          if (items || !active()) return items;
        }
      }

      if (!active() || groups().length) return;
      for (const item of messages(main())) {
        if (!item.body && visible(item.header)) item.header.click();
      }
      return waitFor(complete, 1500);
    }

    async function withFullThread(run, restoreFocus = true) {
      const source = route();
      const previous = context.currentMessage();
      if (threadExpansion?.source !== source) {
        const promise = expandThread(source).finally(() => {
          if (threadExpansion?.promise === promise) threadExpansion = undefined;
        });
        threadExpansion = { source, promise };
      }
      const items = await threadExpansion.promise;
      if (route() !== source || !context.canUseThread()) return;
      const current = previous && messages(main()).find(item => item.id === previous.id && item.body);
      if (current && (restoreFocus || !items) && !current.body.contains(document.activeElement)) {
        read(current.body, current.id);
      }
      if (!items) return report("Gmail could not expand every message in this conversation.");
      return run(items, current, source);
    }

    function showThread(onDismiss) {
      return withFullThread((items, current, source) => {
        const options = items.map((item, index) =>
          entry([index + 1, item.unread && "Unread", item.sender, item.date].filter(Boolean).join(". "),
            () => showMessage(item.id, source)));
        const initialIndex = Math.max(0, items.findIndex(item => item.id === current?.id));
        const dismiss = onDismiss && (() => {
          if (route() === source) onDismiss();
        });
        picker("Messages in this conversation", options, undefined, { initialIndex, onDismiss: dismiss });
      });
    }

    function moveWithinThread(step) {
      return withFullThread((items, current, source) => {
        const index = items.findIndex(item => item.id === current?.id);
        if (index < 0) return report("Choose a message in this conversation first.");
        const next = items[index + step];
        if (!next && !current.body.contains(document.activeElement)) read(current.body, current.id);
        return showMessage(next?.id, source);
      }, false);
    }

    function readThreadEnd(index) {
      return withFullThread((items, current, source) => showMessage(items.at(index).id, source), false);
    }

    async function showConversationAttachments() {
      if (!messages(main()).length) return report("Open a conversation to list its attachments.");
      return withFullThread(items => attachmentPicker([...new Set(items.flatMap(attachments))]));
    }

    function threadCommands(items, current) {
      const root = main();
      const currentRoot = current?.container;
      return [
        entry("Read next message", () => moveWithinThread(1)),
        entry("Read previous message", () => moveWithinThread(-1)),
        entry("Read first message", () => readThreadEnd(0)),
        entry("Read last message", () => readThreadEnd(-1)),
        entry("Choose a message", showThread),
        entry("Expand all messages", () => withFullThread(items => report(items.length + " messages expanded."))),
        entry("Collapse all messages", () => invoke("Collapse all", root, /^collapse all(?: messages)?$/i)),
        entry("Expand or collapse current message", () => {
          if (current?.header && visible(current.header)) current.header.click();
          else report("Message header unavailable.");
        }),
        entry("Conversation information", () => withFullThread(full => {
          const position = full.findIndex(item => item.id === current?.id);
          report((position >= 0 ? "Message " + (position + 1) + " of " : "") + full.length + " messages. " +
            [current?.unread && "Unread", current?.sender, current?.date].filter(Boolean).join(". "));
        })),
        entry("Read conversation in order", () => readThreadEnd(0)),
        entry("Read quoted content", () => {
          const quote = current?.body?.querySelector('.gmail_quote, blockquote[type="cite"]');
          if (quote) {
            quote.removeAttribute("data-gfj-quote-hidden");
            focus(quote);
          } else invoke("Show quoted content", currentRoot, /^show (?:trimmed|quoted) content$/i);
        }),
        entry("Attachments", showConversationAttachments),
        entry("Download all attachments", () => invoke("Download all attachments", currentRoot, /^download all attachments$/i)),
        entry("Reply", () => reply("Reply", current, items)),
        entry("Reply all", () => reply("Reply all", current, items)),
        entry("Forward", () => reply("Forward", current, items)),
        entry("Return to message list", returnToList),
      ];
    }

    function management(row, current, instant = false) {
      const toolbars = () => [...document.querySelectorAll('[gh="mtb"], [role="toolbar"]')].filter(node =>
        visible(node) && !node.closest(".a3s, [role=dialog], [contenteditable]"));
      const itemRoot = current?.container || row?.row;
      const findToolbar = pattern => toolbars().map(node => control(node, pattern)).find(Boolean) || control(main(), pattern);
      const findForever = () => findToolbar(/^delete forever(?: \(.*\))?$/i);
      const findDiscard = () => findToolbar(/^discard drafts?(?: \(.*\))?$/i);
      const operate = (label, pattern, options = {}) => {
        const { rowOnly, removes, allowSelect } = options;
        const confirmedIds = row ? (selected().length ? selected().map(item => item.id) : [row.id]) : [];
        const originalRoute = route();
        const run = async () => {
          if (route() !== originalRoute) return report("The Gmail view changed. Open the command menu again.");
          const liveRow = row && context.resolveRow(row.id);
          if (row && !liveRow) return report("That conversation is no longer in this list.");
          if (label === "Trash" && liveRow) {
            if (!extensionReady()) return refreshMessage();
            context.quietTrashSelection();
            const focused = document.activeElement;
            const quiet = await nativeCommand("quietTrashFocus");
            if (quiet?.status === "stale") return refreshMessage();
            const currentIds = selected().map(item => item.id);
            if (route() !== originalRoute || document.activeElement !== focused ||
                (currentIds.length && (currentIds.length !== confirmedIds.length ||
                  currentIds.some(id => !confirmedIds.includes(id))))) return;
          }
          if (row && !rowOnly && !selected().length && allowSelect) {
            const current = context.resolveRow(row.id);
            if (!current) return report("That conversation is no longer in this list.");
            toggleRow(current, true);
            if (!selected().length) await waitFor(() => route() === originalRoute && selected().length, 700);
            if (route() !== originalRoute) return report("The Gmail view changed before the action could finish.");
          }
          const selectedIds = selected().map(item => item.id);
          if (row && !rowOnly && !selectedIds.length) return report("Gmail did not select the focused conversation. No messages were moved.");
          if (row && removes && (selectedIds.length !== confirmedIds.length ||
              selectedIds.some(id => !confirmedIds.includes(id)))) return report("Gmail selection changed. Open the command again.");
          const find = () => rowOnly ? control(liveRow?.row || itemRoot, pattern) : findToolbar(pattern);
          const destructive = label === "Trash";
          const getAction = () => {
            const reversible = find();
            const permanent = destructive && findForever();
            const discard = destructive && context.inDrafts() && findDiscard();
            return reversible || permanent || discard ? { reversible, permanent, discard } : undefined;
          };
          const available = getAction() || (row && allowSelect ?
            await waitFor(() => route() === originalRoute && getAction(), 2000) : undefined);
          if (route() !== originalRoute) return report("The Gmail view changed before the action could finish.");
          const target = available?.reversible;
          if (destructive && (!target && (available?.permanent || available?.discard) || target && context.inDrafts())) {
            const action = target ? { label: "Delete draft", find, command: "activateTrash" } :
              available.permanent ? { label: "Delete forever", find: findForever, command: "activatePermanentDelete" } :
                { label: "Permanently discard", find: findDiscard, command: "activateDraftDiscard" };
            const count = confirmedIds.length || 1;
            const stillCurrent = () => {
              if (route() !== originalRoute) return false;
              if (!row) return !current || context.currentMessage()?.id === current.id;
              const now = selected().map(item => item.id);
              return now.length === confirmedIds.length && now.every(id => confirmedIds.includes(id));
            };
            picker(action.label === "Permanently discard" ? "Discard selected drafts?" : "Permanently delete " + count +
              (count === 1 ? " item?" : " items?"), [entry(action.label, async () => {
                if (!stillCurrent()) return report("The selection changed. Nothing was permanently deleted.");
                const button = action.find();
                if (!await activateFocusedAction(button, stillCurrent, action.command)) {
                  return report("Gmail’s " + action.label + " button could not be activated.");
                }
                const removed = await waitFor(() => route() !== originalRoute ||
                  (confirmedIds.length && confirmedIds.every(id => !context.resolveRow(id))), 3500);
                if (removed) report(count === 1 ? (action.command === "activateDraftDiscard" ? "Draft discarded." : "Permanently deleted.") : count + " items permanently deleted.");
                else report("Gmail hasn’t confirmed removal. Check the current list or Gmail’s confirmation.");
              })], "Gmail cannot recover these items afterward.", { closeLabel: "Cancel" });
            return;
          }
          if (!target && label === "Trash" && row && route() === originalRoute && context.inDrafts()) {
            const now = selected().map(item => item.id);
            if (now.length === 1 && confirmedIds.length === 1 && now[0] === confirmedIds[0]) {
              return context.openDraftForDiscard(now[0]);
            }
            return report("Gmail does not offer Trash for these drafts. Open a draft to save or discard it.");
          }
          if (!target || !visible(target)) {
            return report(destructive ? "Gmail did not display a Delete or Delete forever button for this selection." :
              label + " is unavailable in this Gmail view.");
          }
          if (row && removes) {
            const finalIds = selected().map(item => item.id);
            if (finalIds.length !== confirmedIds.length || finalIds.some(id => !confirmedIds.includes(id))) {
              return report("Gmail selection changed. Open the command again.");
            }
          }
          if (label === "Trash" && row) {
            const restore = context.captureTrashReturn(liveRow, confirmedIds, target);
            const originalFocus = document.activeElement;
            const invokeResult = await nativeCommand("invokeTrash");
            if (invokeResult?.status === "stale") return report("The extension was reloaded. Refresh Gmail and check the message before retrying.");
            if (invokeResult?.status === "activated") {
              context.restoreAfterTrash(restore);
              return;
            }
            const beforeFocus = selected().map(item => item.id);
            if (restore.cancelled || route() !== originalRoute || !document.hasFocus() ||
                document.activeElement !== originalFocus || beforeFocus.length !== confirmedIds.length ||
                beforeFocus.some(id => !confirmedIds.includes(id))) return;
            if (!focus(target)) return report("Gmail’s Delete button could not receive focus.");
            const result = await nativeCommand("activateTrash");
            if (result?.status === "stale") return report("The extension was reloaded. Refresh Gmail and check the message before retrying.");
            if (result?.status !== "activated") {
              const remaining = selected().map(item => item.id);
              if (route() !== originalRoute || !document.hasFocus() || document.activeElement !== target ||
                  remaining.length !== confirmedIds.length || remaining.some(id => !confirmedIds.includes(id))) {
                return report("The Gmail selection changed before Trash could finish.");
              }
              target.click();
            }
            context.restoreAfterTrash(restore);
          } else target.click();
          if (removes && current) removing(preferences().afterRemove === "next");
        };
        if (removes && preferences().confirmations && !instant) {
          const count = selected().length || 1;
          confirm(label + " " + count + (count === 1 ? " conversation" : " conversations"), run);
        } else return run();
      };
      return [
        entry("Archive", () => operate("Archive", /^archive(?: \(.*\))?$/i, { removes: true, allowSelect: true })),
        entry("Trash", () => operate("Trash", /^(?:delete|move to trash)(?: \(.*\))?$/i, { removes: true, allowSelect: true })),
        entry("Mark read", () => operate("Mark read", /^mark as read(?: \(.*\))?$/i, { allowSelect: true })),
        entry("Mark unread", () => operate("Mark unread", /^mark as unread(?: \(.*\))?$/i, { allowSelect: true })),
        entry("Star or unstar", () => operate("Star or unstar", /^(?:star|unstar|add star|remove star|not starred|starred)(?: \(.*\))?$/i, { rowOnly: true })),
        entry("Toggle importance", () => operate("Importance", /^mark as (?:important|not important)(?: \(.*\))?$/i, { rowOnly: true })),
        entry("Move to", () => operate("Move to", /^move to(?: \(.*\))?$/i, { allowSelect: true })),
        entry("Labels", () => operate("Labels", /^labels?(?: \(.*\))?$/i, { allowSelect: true })),
        entry("Report spam", () => confirm("Report spam", () =>
          operate("Report spam", /^report spam(?: \(.*\))?$/i))),
        entry("Snooze", () => operate("Snooze", /^snooze(?: \(.*\))?$/i, { allowSelect: true })),
      ];
    }

    function open(searchMode, editAtLaunch, keyboard = false) {
      const items = messages(main());
      const current = context.currentMessage(items);
      const row = context.activeRow();
      const editors = composeEditors();
      const edit = editors.includes(editAtLaunch) ? editAtLaunch : editors.length === 1 ? editors[0] : undefined;
      const title = edit ? "Compose commands" : current ? "Reading commands" :
        searchMode ? "Search commands" : row ? "Message list commands" : "Gmail commands";
      const help = edit ? "Use Tab and Shift+Tab to move through the native draft. Use Gmail commands to check recipients, open attachments, or send with confirmation." :
        current ? "Use normal JAWS reading keys. Escape returns to the list you came from." :
        "Use arrow keys, Home, End, Page Up and Page Down to move. Shift plus Up or Down selects a range. Open and leave keys are in Settings.";
      const common = [
        entry("Focus message list", context.focusMessageList),
        entry("Compose", () => compose("Compose", /^compose(?: \(.*\))?$/i, document)),
        entry("Search mail", context.search),
        entry("Clear search and return", context.clearSearch),
        entry("Inbox", () => navigate("#inbox")),
        entry("Folders and labels", showFolders),
        entry("Undo Gmail action", () => {
          const notification = [...document.querySelectorAll('[role="alert"], [role="status"]')]
            .filter(visible).find(node => control(node, /^undo$/i));
          invoke("Undo", notification, /^undo$/i);
        }),
        entry("Restore standard Gmail", context.restoreStandard),
        entry("Settings", settings),
        entry("Keyboard help", () => picker(title + " help", [],
          help + " Command dialogs use Tab or arrow keys, Enter to activate, and Escape to close.")),
      ];
      const specific = edit ? composeCommands(edit) : current ? [
        ...threadCommands(items, current), ...management(undefined, current),
      ] : row ? [
        entry("Toggle selection", () => toggleRow(row)),
        entry("Select a range from this conversation", context.chooseRange),
        entry("Select all loaded conversations", () => selectAll(true)),
        entry("Clear loaded conversation selection", () => selectAll(false)),
        ...management(row),
      ] : [];
      if (!edit && editors.length > 1) specific.unshift(entry("Choose a draft", () =>
        picker("Open drafts", editors.map((editor, index) => {
          const label = composeRoot(editor)?.querySelector('input[name="subjectbox"]')?.value || "Draft " + (index + 1);
          return entry(label, () => open(false, editor));
        }))));
      const commonKeys = {
        "Focus message list": ".l", "Compose": ".c", "Search mail": ".s", "Inbox": ".i",
        "Clear search and return": ".x", "Folders and labels": ".g", "Undo Gmail action": ".u",
        "Restore standard Gmail": ".v", "Settings": ".o", "Keyboard help": ".k", "Choose a draft": ".9",
        "Mark read": ".q", "Mark unread": ".w", "Star or unstar": ".t", "Toggle importance": ".j",
        "Move to": ".m", "Labels": ".b", "Report spam": ".p", "Snooze": ".z",
      };
      const shortcuts = edit ? {
        "Focus message body": "b", "Check recipients": "r", "Add CC": "c", "Add BCC": "d",
        "Attach a file": "a", "Send": "s", "Save or discard draft": "v", "Focus subject": "u",
        "Read subject": ".f", "Read draft": ".y", "Draft attachments": ".h", "Close and keep draft": ".r",
        "Discard draft": ".d",
      } : current ? {
        "Reply": "r", "Reply all": "a", "Forward": "f", "Attachments": "h",
        "Choose a message": "m", "Read next message": "n", "Read previous message": "p",
        "Read quoted content": "q", "Return to message list": "l", "Archive": "e", "Trash": "d",
        "Read first message": ".1", "Read last message": ".2", "Expand all messages": ".3",
        "Collapse all messages": ".4", "Expand or collapse current message": ".5", "Conversation information": ".6",
        "Read conversation in order": ".7", "Download all attachments": ".8",
      } : {
        "Focus message list": "l", "Compose": "c", "Search mail": "s", "Inbox": "i",
        "Folders and labels": "g", "Archive": "e", "Trash": "d", "Select a range from this conversation": "r",
        "Select all loaded conversations": "a", "Clear loaded conversation selection": "x", "Undo Gmail action": "u",
        "Toggle selection": "t",
      };
      const entries = [...specific, ...common].map(item => ({ ...item, key: shortcuts[item.label] || commonKeys[item.label] }));
      picker(title, entries, keyboard ? "Press the displayed keys to run a command, or slash to search. Period starts a two-key shortcut." : undefined,
        { search: keyboard });
    }

    function showFolders() {
      const items = folders().map(link => [name(link), new URL(link.href).hash]);
      const existing = new Set(items.map(([, hash]) => hash));
      const builtIns = [["Inbox", "#inbox"], ["Sent", "#sent"], ["Drafts", "#drafts"], ["Trash", "#trash"],
        ["Spam", "#spam"], ["All Mail", "#all"], ["Starred", "#starred"], ["Snoozed", "#snoozed"], ["Important", "#imp"]];
      api.folderPicker([...items, ...builtIns.filter(([, hash]) => !existing.has(hash))].map(([label, hash]) =>
        ({ ...entry(label, () => navigate(hash)), hash })));
    }
    return {
      open,
      closeDraft,
      confirmSend,
      showFolders,
      showThread: onDismiss => showThread(onDismiss).catch(() => report("The conversation could not be expanded.")),
      moveWithinThread: step => moveWithinThread(step).catch(() => report("The thread message could not be opened.")),
      markRead: (row, message) => management(row, message).find(item => item.label === "Mark read").run(),
      outlookReply: label => {
        const items = messages(main());
        const current = context.currentMessage(items);
        return reply(label, current, items).catch(() => report(label + " could not be opened."));
      },
      manageByName: (label, row, message) => {
        const command = management(row, message, true).find(item => item.label === label);
        if (command) command.run();
      },
      sendButton: edit => control(composeRoot(edit), sendPattern),
      replyKey(key) {
        const items = messages(main());
        const current = context.currentMessage(items);
        const label = key === "r" ? "Reply" : "Forward";
        const target = replyTarget(label, current, items);
        if (!target) return false;
        entry(label, () => compose(label, replyPattern(label), undefined, target)).run();
        return true;
      },
      trash: row => management(row, undefined, true).find(item => item.label === "Trash").run(),
      archive: row => management(row, undefined, true).find(item => item.label === "Archive").run(),
      showAttachments: () => showConversationAttachments().catch(() => report("Attachments could not be loaded.")),
      composeNew: () => compose("Compose", /^compose(?: \(.*\))?$/i, document),
    };
  };
})();
