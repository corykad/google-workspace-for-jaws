chrome.runtime.onMessage.addListener((request, sender, reply) => {
  if (!["enterFormsMode", "activateTrash", "invokeTrash", "quietTrashFocus", "activateDraftDiscard", "activatePermanentDelete", "activateThreadExpand"].includes(request?.command) || sender.frameId !== 0 ||
      !sender.tab || !sender.url?.startsWith("https://mail.google.com/mail/")) return;
  chrome.windows.get(sender.tab.windowId).then(window => {
    if (!window.focused || !sender.tab.active) return { status: "background" };
    return chrome.runtime.sendNativeMessage("com.gmail_for_jaws.forms", { command: request.command });
  }).then(result => reply(result), () => reply({ status: "unavailable" }));
  return true;
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (!command.startsWith("gmail-")) return;
  try {
    const active = tab || (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
    if (active?.id != null) await chrome.tabs.sendMessage(active.id, { gmailShortcut: command });
  } catch {
    // The active tab has no Gmail content script.
  }
});
