import assert from "node:assert/strict";
import { resolve } from "node:path";

const { chromium } = await import(process.env.GFJ_PLAYWRIGHT || "playwright");
const extension = resolve("extension");
const context = await chromium.launchPersistentContext("", {
  channel: process.env.GFJ_BROWSER || "chromium",
  headless: true,
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
});
try {
  const page = context.pages()[0];
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  const fixture = `
    <nav><a href="#label/Projects">Projects</a><a href="#label/Projects/Current">Current</a></nav>
    <main></main>
    <script>
      const main = document.querySelector("main");
      let order = location.pathname.endsWith("/6/") ? ["a", "b", "c", "long", "stalled"] : ["a", "b", "c"];
      window.fixtureRemove = id => { order = order.filter(item => item !== id); };
      window.fixtureOpenDraft = (id, keepView = false) => {
        const dialog = document.createElement("div");
        dialog.setAttribute("role", "dialog");
        dialog.setAttribute("aria-label", "Compose: New Message");
        const header = document.createElement("header");
        const body = document.createElement("div");
        body.className = "M9";
        const recipient = document.createElement("input");
        recipient.setAttribute("aria-label", "To recipients");
        const editor = document.createElement("div");
        editor.contentEditable = "true";
        editor.setAttribute("role", "textbox");
        editor.setAttribute("aria-label", "Message Body");
        const close = (caption, result) => {
          const button = document.createElement("button");
          button.textContent = caption;
          button.onclick = () => {
            document.body.dataset.draft = result;
            dialog.remove();
            if (keepView && location.search.includes("compose=fixture")) {
              history.replaceState({}, "", location.pathname + location.hash);
            }
            if (result === "discarded") order = order.filter(item => item !== id);
            if (!keepView) render();
          };
          return button;
        };
        header.append(close("Save & close", "saved"));
        body.append(recipient, editor, close("Discard draft", "discarded"));
        dialog.append(header, body);
        document.body.append(dialog);
        recipient.focus();
      };
      function render() {
        main.dataset.fixtureView = location.hash;
        if (["#inbox/thread-long", "#inbox/thread-stalled"].includes(location.hash)) {
          const stalled = location.hash.endsWith("-stalled");
          const shell = (number, expanded) => '<div class="' + (expanded ? "h7" : "kv") +
            '" role="listitem" aria-expanded="' + expanded + '"><div class="Bk"><span email="fixture@example.invalid">Sender ' + number +
            '</span><time>Today</time>' + (expanded ? '<div class="adn" data-message-id="message-' + number +
              '"><div class="a3s">Thread body ' + number + '</div>' +
              (number === 2 ? '<div class="aQH"><span class="aZo" data-filename="older.txt"><a class="aQy" href="#preview">Preview file</a></span></div>' : '') + '</div>' : '') +
            '</div></div>';
          main.innerHTML = '<h2>Long conversation</h2><button id="expand-all">Expand all</button><div role="list" class="bh">' +
            shell(1, false) + '<div class="kQ adv"><button>6</button></div>' + shell(8, false) + shell(9, true) + '</div>';
          document.querySelector("#expand-all").onclick = event => {
            if (stalled || !event.isTrusted) return;
            document.querySelector("#expand-all").remove();
            main.querySelector('[role="list"]').innerHTML = Array.from({ length: 9 }, (_, index) => shell(index + 1, true)).join("");
          };
          return;
        }
        if (!location.hash.includes("/thread-")) {
          const inDrafts = location.hash === "#drafts";
          const permanent = ["#spam", "#trash"].includes(location.hash);
          const draftToolbar = window.fixtureBulkDraftToolbar ? '<div id="bulk-discard" role="button" tabindex="0" aria-label="Discard drafts">Discard drafts</div>' : '';
          const mailToolbar = permanent ? '<button id="forever">Delete forever</button>' :
            '<button id="trash">Delete</button><button id="archive">Archive</button>';
          main.innerHTML = '<div role="toolbar">' + (inDrafts ? draftToolbar : mailToolbar) + '</div><table><tbody>' + order.map(id =>
            '<tr class="zE"><td><input type="checkbox" aria-label="Select ' + id + '"><span email="fake@example.invalid">Sender ' + id +
            '</span></td><td><span class="bog" data-thread-id="thread-' + id + '" data-legacy-thread-id="' + id +
            '">Subject ' + id + '</span></td><td><time title="Today">9 am</time></td></tr>'
          ).join('') + '</tbody></table>';
          main.querySelectorAll(".bog").forEach(subject => subject.onclick = () => {
            if (inDrafts) { window.fixtureOpenDraft(subject.dataset.legacyThreadId); return; }
            location.hash += "/thread-" + subject.dataset.legacyThreadId;
          });
          const discard = document.querySelector("#bulk-discard");
          if (discard) discard.onclick = () => {
            const ids = [...main.querySelectorAll("tr")].filter(row => row.querySelector("input:checked"))
              .map(row => row.querySelector(".bog").dataset.legacyThreadId);
            document.body.dataset.discardedIds = ids.join(",");
            order = order.filter(id => !ids.includes(id));
            render();
          };
          const forever = document.querySelector("#forever");
          if (forever) forever.onclick = () => {
            const ids = [...main.querySelectorAll("tr")].filter(row => row.querySelector("input:checked"))
              .map(row => row.querySelector(".bog").dataset.legacyThreadId);
            document.body.dataset.permanentIds = ids.join(",");
            order = order.filter(id => !ids.includes(id));
            render();
          };
          const trash = document.querySelector("#trash");
          if (!trash) return;
          document.querySelector("#archive").onclick = () => {
            document.body.dataset.archivedIds = [...main.querySelectorAll("tr")].filter(row => row.querySelector("input:checked"))
              .map(row => row.querySelector(".bog").dataset.legacyThreadId).join(",");
          };
          trash.onclick = () => {
            document.body.dataset.trashed = "yes";
            document.body.dataset.trashedIds = [...main.querySelectorAll("tr")].filter(row => row.querySelector("input:checked"))
              .map(row => row.querySelector(".bog").dataset.legacyThreadId).join(",");
            if (document.body.dataset.removeAfterTrash === "true") {
              order = order.filter(id => !document.body.dataset.trashedIds.split(",").includes(id));
              render();
              const first = main.querySelector("tr");
              first.tabIndex = 0;
              first.focus();
              const placeholder = document.createElement("div");
              placeholder.tabIndex = 0;
              document.body.append(placeholder);
              setTimeout(() => {
                placeholder.focus();
                document.body.dataset.lateTrashFocus = document.body.dataset.trashedIds;
              }, 100);
            }
          };
        } else {
          main.innerHTML = '<button id="toolbar" title="Back to Inbox">Back</button><h2 tabindex="-1" id="native-title">Conversation</h2><div data-message-id="fixture">' +
            '<div class="a3s"><h2>Message body</h2><p><a href="#fixture-link">Link</a></p>' +
            '<table><tr><td>Cell</td></tr></table></div>' +
            '<button id="forward">Forward</button><button id="message-options" aria-label="More message options">More</button>' +
            '<div data-attachment-id="fixture-file" data-filename="sample.txt"><button id="preview">Preview attachment</button></div></div>';
          document.querySelector("#toolbar").focus();
          document.querySelector("#toolbar").onclick = () => { location.hash = "#inbox"; };
          document.querySelector("#forward").onclick = () => {
            document.body.dataset.composeAction = "forward";
            history.replaceState({}, "", location.pathname + "?compose=fixture" + location.hash);
            window.fixtureOpenDraft("fixture", true);
          };
          document.querySelector("#message-options").onclick = () => {
            const menu = document.createElement("div");
            menu.setAttribute("role", "menu");
            menu.innerHTML = '<button role="menuitem">Reply all</button>';
            menu.firstElementChild.onclick = () => {
              menu.remove();
              document.body.dataset.composeAction = "reply-all";
              window.fixtureOpenDraft("fixture", true);
            };
            main.append(menu);
          };
          document.querySelector("#preview").onclick = () => {
            const preview = document.createElement("dialog");
            preview.setAttribute("aria-label", "Attachment preview");
            preview.innerHTML = '<button type="button">Close preview</button>';
            preview.firstElementChild.onclick = () => preview.remove();
            document.body.append(preview);
            preview.showModal();
          };
          const title = document.querySelector("#native-title");
          setTimeout(() => { title.focus(); title.dataset.focusAttempted = "true"; }, 120);
        }
      }
      window.addEventListener("hashchange", () => setTimeout(render, 40));
      window.fixtureRender = render;
      document.addEventListener("keydown", event => {
        if (event.key !== "r" || event.target.isContentEditable || !location.hash.includes("/thread-")) return;
        const reply = document.createElement("div");
        reply.contentEditable = "true";
        reply.setAttribute("role", "textbox");
        reply.setAttribute("aria-label", "Reply body");
        const form = document.createElement("form");
        const closeDraft = (label, result) => {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = label;
          if (result === "discarded") button.setAttribute("aria-label", "Discard draft \u202a(Ctrl-Shift-D)\u202c");
          button.onclick = () => { document.body.dataset.draft = result; form.remove(); };
          return button;
        };
        const editorWrapper = document.createElement("div");
        editorWrapper.className = "aoI";
        editorWrapper.append(reply);
        form.append(editorWrapper, closeDraft("Save & close", "saved"), closeDraft("Discard draft", "discarded"),
          closeDraft("Send", "sent"));
        main.append(form);
      });
      render();
    </script>`;
  await context.route("https://mail.google.com/mail/**", route =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: fixture }));
  await page.goto("https://mail.google.com/mail/u/0/#inbox");
  const active = () => page.locator(":focus");
  const focusText = async expected => {
    await page.waitForFunction(value => document.activeElement !== document.body &&
      document.activeElement?.textContent.includes(value), expected);
  };
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  await focusText("Unread. Sender a. Subject a. Today");
  assert.equal(await page.getByRole("button", { name: "Gmail commands", exact: true }).count(), 0);
  await page.keyboard.press("Alt+Shift+G");
  await page.keyboard.press(".");
  await page.keyboard.press("o");
  const settingsDialog = page.getByRole("dialog", { name: "Gmail for JAWS settings" });
  await page.getByLabel("Show the Gmail commands button").check();
  await settingsDialog.getByRole("button", { name: "Cancel", exact: true }).evaluate(button => {
    button.addEventListener("click", () => { document.body.dataset.settingsCanceled = "true"; });
  });
  await page.keyboard.press("Escape");
  await settingsDialog.waitFor({ state: "hidden" });
  await focusText("Subject a");
  assert.equal(await page.locator("body").getAttribute("data-settings-canceled"), "true");
  assert.equal(await page.getByRole("button", { name: "Gmail commands", exact: true }).count(), 0);
  await page.keyboard.press("Alt+Shift+G");
  await page.keyboard.press(".");
  await page.keyboard.press("o");
  await page.getByLabel("Show the Gmail commands button").check();
  await page.getByRole("button", { name: "Save settings", exact: true }).click();
  await page.getByRole("button", { name: "Gmail commands", exact: true }).waitFor();
  await page.keyboard.press("Alt+Shift+G");
  await page.getByRole("dialog", { name: "Message list commands" }).waitFor();
  await page.keyboard.press("/");
  await page.getByRole("searchbox", { name: "Find a Gmail command" }).fill("Keyboard help");
  await page.keyboard.press("Enter");
  await page.getByRole("dialog", { name: "Message list commands help" }).waitFor();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+Alt+Shift+g");
  await page.getByRole("dialog", { name: "Message list commands" }).waitFor();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Alt+Shift+L");
  await page.locator('#gfj-list [data-gfj-current]:focus').waitFor();
  await page.keyboard.press("End");
  await focusText("Subject c");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  await focusText("Subject b");
  await page.keyboard.press("Shift+ArrowDown");
  await focusText("Subject c");
  await page.locator('#gfj-list [data-gfj-current][aria-selected="true"]').waitFor();
  assert.equal(await page.getByRole("checkbox", { name: "Select b" }).isChecked(), true);
  assert.equal(await page.getByRole("checkbox", { name: "Select c" }).isChecked(), true);
  await page.keyboard.press("Shift+ArrowUp");
  assert.equal(await page.getByRole("checkbox", { name: "Select b" }).isChecked(), true);
  assert.equal(await page.getByRole("checkbox", { name: "Select c" }).isChecked(), false);
  await page.keyboard.press("Shift+ArrowDown");
  await page.getByRole("button", { name: "Gmail commands", exact: true }).click();
  await page.getByRole("button", { name: "Trash", exact: true }).click();
  await page.getByRole("dialog", { name: "Trash 2 conversations" }).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("body").getAttribute("data-trashed"), null);
  await page.locator('#gfj-list [data-gfj-current]').press("Delete");
  await page.waitForFunction(() => document.body.dataset.trashed === "yes");
  await page.getByRole("button", { name: "Gmail commands", exact: true }).click();
  await page.getByRole("button", { name: "Clear loaded conversation selection", exact: true }).click();
  assert.equal(await page.getByRole("checkbox", { name: "Select b" }).isChecked(), false);
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  await page.keyboard.press("ArrowDown");
  await focusText("Subject b");
  await page.keyboard.press("ArrowRight");
  const thread = page.getByRole("dialog", { name: "Messages in this conversation" });
  await thread.getByRole("button", { name: "1", exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await focusText("Subject b");
  await page.keyboard.press("ArrowRight");
  await thread.getByRole("button", { name: "1", exact: true }).click();
  await focusText("Message body");
  await page.locator('#native-title[data-focus-attempted="true"]').waitFor();
  await focusText("Message body");
  await page.keyboard.press("r");
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Reply body");
  await page.keyboard.type("Synthetic reply");
  assert.equal(await page.getByRole("textbox", { name: "Reply body" }).textContent(), "Synthetic reply");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByRole("dialog", { name: "Send this draft?" }).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("body").getAttribute("data-draft"), null);
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Reply body");
  await page.keyboard.press("Escape");
  await page.getByRole("dialog", { name: "Save this draft?" }).waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Reply body");
  assert.equal(await page.locator("body").getAttribute("data-draft"), null);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await page.waitForFunction(() => document.body.dataset.draft === "saved");
  await page.waitForFunction(() => document.activeElement?.hasAttribute("data-gfj-reading"));
  await page.keyboard.press("r");
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Reply body");
  await page.keyboard.press("Escape");
  await page.getByRole("dialog", { name: "Save this draft?" }).getByRole("button", { name: "Discard draft", exact: true }).click();
  await page.waitForFunction(() => document.body.dataset.draft === "discarded");
  await page.waitForFunction(() => document.activeElement?.hasAttribute("data-gfj-reading"));
  await page.keyboard.press("r");
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Reply body");
  await page.getByRole("button", { name: "Save & close", exact: true }).click();
  await page.waitForFunction(() => document.activeElement?.hasAttribute("data-gfj-reading"));
  assert.equal(await active().getAttribute("class"), "a3s");
  assert.equal(await page.getByRole("link", { name: "Link" }).count(), 1);
  assert.equal(await page.getByRole("cell", { name: "Cell" }).count(), 1);
  await page.evaluate(() => {
    window.fixtureReturnFocus = [];
    document.addEventListener("focusin", event => {
      if (event.target.closest("#gfj-controls")) window.fixtureReturnFocus.push(event.target.textContent);
    });
  });
  await page.keyboard.press("Escape");
  await thread.locator("button:focus").filter({ hasText: /^1$/ }).waitFor();
  assert.equal(new URL(page.url()).hash, "#inbox/thread-b");
  await page.keyboard.press("Escape");
  await focusText("Subject b");
  assert.equal(new URL(page.url()).hash, "#inbox");
  await page.locator('#gfj-list [data-gfj-current]:focus').waitFor();
  const returnFocus = await page.evaluate(() => window.fixtureReturnFocus);
  assert.equal(returnFocus.length, 1);
  assert.match(returnFocus[0], /Subject b/);

  await page.keyboard.press("Enter");
  await focusText("Message body");
  await page.evaluate(() => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.innerHTML = '<input aria-label="Draft text">';
    document.body.append(dialog);
    dialog.querySelector("input").focus();
  });
  await page.keyboard.press("Escape");
  assert.match(page.url(), /thread-b$/);
  await page.evaluate(() => {
    document.querySelector('[role="dialog"]').remove();
    document.querySelector(".a3s").focus();
    window.fixtureRemove("b");
  });
  await page.keyboard.press("Escape");
  await focusText("Subject c");
  await page.keyboard.press("Escape");
  await focusText("Enable Gmail for JAWS");
  assert.equal(await page.getByRole("listbox").count(), 0);

  await page.goto("https://mail.google.com/mail/u/1/#search/example");
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await focusText("Message body");
  await page.locator("#native-title[data-focus-attempted]").waitFor();
  await page.locator("#toolbar").evaluate(button => button.focus());
  await page.keyboard.press("Escape");
  await focusText("Subject b");
  assert.match(page.url(), /u\/1\/#search\/example$/);
  await page.getByRole("button", { name: "Gmail commands", exact: true }).click();
  await page.getByRole("button", { name: "Folders and labels", exact: true }).click();
  await page.getByRole("treeitem", { name: "Projects", exact: true }).waitFor();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await focusText("Current");
  await page.keyboard.press("Enter");
  await focusText("Subject a");
  assert.equal(new URL(page.url()).hash, "#label/Projects/Current");
  await page.getByRole("button", { name: "Gmail commands", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Concise conversation summaries").check();
  await page.getByRole("button", { name: "Save settings", exact: true }).click();
  await page.getByRole("button", { name: "Gmail commands", exact: true }).click();
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  assert.equal(await page.getByLabel("Concise conversation summaries").isChecked(), true);
  await page.keyboard.press("Escape");

  await page.goto("https://mail.google.com/mail/u/0/#inbox/thread-b");
  await page.locator('[data-gfj-reading][role="document"]').waitFor();
  await focusText("Message body");
  assert.equal(await page.getByRole("button", { name: "Read message body", exact: true }).isVisible(), true);
  await page.locator(".a3s").evaluate(body => {
    const replacement = body.cloneNode(true);
    replacement.removeAttribute("data-gfj-reading");
    replacement.removeAttribute("role");
    replacement.removeAttribute("tabindex");
    body.replaceWith(replacement);
  });
  await page.getByRole("button", { name: "Return to message list", exact: true }).waitFor({ state: "hidden" });
  await page.keyboard.press("Escape");
  await focusText("Subject b");
  assert.equal(new URL(page.url()).hash, "#inbox");

  for (const base of ["#search/example", "#label/Projects/Current", "#starred"]) {
    await page.goto("https://mail.google.com/mail/u/0/" + base + "/thread-b");
    await page.locator('[data-gfj-reading]:focus').waitFor();
    await page.keyboard.press("Escape");
    const option = page.locator('#gfj-list [data-gfj-current]:focus');
    await option.waitFor();
    assert.match(await option.textContent(), /Subject b/);
    assert.equal(new URL(page.url()).hash, base);
  }

  await page.evaluate(() => {
    delete document.body.dataset.trashed;
    delete document.body.dataset.trashedIds;
    const nativeRow = document.querySelector('[data-legacy-thread-id="c"]').closest("tr");
    nativeRow.tabIndex = 0;
    nativeRow.focus();
  });
  await page.keyboard.press("Delete");
  await page.waitForFunction(() => document.body.dataset.trashedIds === "c");
  await page.evaluate(() => {
    delete document.body.dataset.trashedIds;
    document.querySelector('[data-legacy-thread-id="c"]').closest("tr").focus();
  });
  await page.keyboard.press("Control+Alt+Shift+t");
  await page.waitForFunction(() => document.body.dataset.trashedIds === "c");
  await page.evaluate(() => {
    for (const checkbox of document.querySelectorAll('tr input[type="checkbox"]')) checkbox.checked = false;
    document.body.dataset.removeAfterTrash = "true";
    const row = document.querySelector('[data-legacy-thread-id="b"]').closest("tr");
    row.tabIndex = 0;
    row.focus();
  });
  await page.keyboard.press("Delete");
  await page.waitForFunction(() => document.body.dataset.trashedIds === "b");
  const nextAfterTrash = page.locator('#gfj-list [data-gfj-current]:focus');
  await nextAfterTrash.waitFor();
  assert.match(await nextAfterTrash.textContent(), /Subject c/);
  assert.equal(await nextAfterTrash.getAttribute("aria-selected"), null);
  assert.match(await nextAfterTrash.getAttribute("aria-label"), /^Message deleted\..*Subject c/);
  await page.waitForFunction(() => document.body.dataset.lateTrashFocus === "b");
  await nextAfterTrash.waitFor();
  assert.match(await nextAfterTrash.textContent(), /Subject c/);
  assert.match(await nextAfterTrash.getAttribute("aria-label"), /^Message deleted\..*Subject c/);
  await page.evaluate(() => window.fixtureRender());
  await nextAfterTrash.waitFor();
  await page.keyboard.press("Delete");
  await page.waitForFunction(() => document.body.dataset.trashedIds === "c");
  await nextAfterTrash.waitFor();
  assert.match(await nextAfterTrash.textContent(), /Subject a/);
  assert.match(await nextAfterTrash.getAttribute("aria-label"), /^Message deleted\..*Subject a/);

  await page.goto("https://mail.google.com/mail/u/0/#drafts");
  await page.locator('main[data-fixture-view="#drafts"]').waitFor();
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog", { name: "Compose: New Message" }).waitFor();
  const recipient = page.getByRole("textbox", { name: "To recipients" });
  await recipient.press("Escape");
  await page.getByRole("button", { name: "Keep editing", exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "To recipients");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await page.waitForFunction(() => document.body.dataset.draft === "saved");
  await page.locator('#gfj-list [data-gfj-current]:focus').waitFor();
  await page.keyboard.press("Delete");
  const draftConfirmation = page.getByRole("dialog", { name: "Save this draft?" });
  await draftConfirmation.waitFor();
  assert.equal(await page.locator("body").getAttribute("data-draft"), "saved");
  await draftConfirmation.getByRole("button", { name: "Discard draft", exact: true }).click();
  await page.waitForFunction(() => document.body.dataset.draft === "discarded");

  await page.goto("https://mail.google.com/mail/u/3/#drafts");
  await page.locator('main[data-fixture-view="#drafts"]').waitFor();
  await page.evaluate(() => {
    window.fixtureBulkDraftToolbar = true;
    window.fixtureRender();
  });
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  await page.keyboard.press("Delete");
  let bulkConfirmation = page.getByRole("dialog", { name: "Discard selected drafts?" });
  await bulkConfirmation.waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("body").getAttribute("data-discarded-ids"), null);
  await page.locator('#gfj-list [data-gfj-current]').press("Delete");
  bulkConfirmation = page.getByRole("dialog", { name: "Discard selected drafts?" });
  await bulkConfirmation.getByRole("button", { name: "Permanently discard", exact: true }).click();
  await page.waitForFunction(() => document.body.dataset.discardedIds === "a");
  await page.waitForFunction(() => document.querySelector("#gfj-controls [role=status]")?.textContent === "Draft discarded.");

  await page.goto("https://mail.google.com/mail/u/1/#inbox/thread-a");
  await page.locator("[data-gfj-reading]:focus").waitFor();
  await page.keyboard.press("f");
  await page.waitForFunction(() => document.body.dataset.composeAction === "forward" &&
    document.activeElement?.getAttribute("aria-label") === "To recipients");
  await page.evaluate(() => {
    const other = document.createElement("div");
    other.id = "fixture-unrelated-listbox";
    other.setAttribute("role", "listbox");
    other.textContent = "Unrelated Gmail selector";
    document.body.append(other);
  });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await page.evaluate(() => document.querySelector("#fixture-unrelated-listbox").remove());
  await page.locator("[data-gfj-reading]:focus").waitFor();
  await page.keyboard.press("Alt+Shift+G");
  await page.keyboard.press("a");
  await page.waitForFunction(() => document.body.dataset.composeAction === "reply-all");
  await page.getByRole("textbox", { name: "Message Body" }).press("Escape");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await page.locator("[data-gfj-reading]:focus").waitFor();
  await page.keyboard.press("Alt+Shift+H");
  await page.getByRole("button", { name: "sample.txt", exact: true }).click();
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await page.getByRole("dialog", { name: "Attachment preview" }).getByRole("button", { name: "Close preview" }).click();
  await page.locator("[data-gfj-reading]:focus").waitFor();
  await page.keyboard.press("Escape");
  await page.locator('#gfj-list [data-gfj-current]:focus').waitFor();
  await page.keyboard.press("e");
  await page.waitForFunction(() => document.body.dataset.archivedIds === "a");

  await page.goto("https://mail.google.com/mail/u/6/#inbox");
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  await page.keyboard.press("End");
  await page.keyboard.press("ArrowUp");
  await focusText("Subject long");
  await page.keyboard.press("ArrowRight");
  // The fixture has no Windows host. Send the Enter it would send once the fallback focuses the button.
  await page.locator("#expand-all:focus").waitFor();
  assert.equal(await page.locator(".bh > [role=listitem]").count(), 3);
  await page.keyboard.press("Enter");
  const fullThread = page.getByRole("dialog", { name: "Messages in this conversation" });
  await fullThread.waitFor();
  assert.equal(await fullThread.getByRole("button", { name: /^\d+\./ }).count(), 9);
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowDown");
  assert.match(await page.locator("#gfj-dialog button:focus").textContent(), /^2\./);
  await page.evaluate(() => {
    const body = document.querySelector('[data-message-id="message-2"] .a3s');
    body.replaceWith(body.cloneNode(true));
  });
  await page.keyboard.press("Enter");
  await focusText("Thread body 2");
  await page.keyboard.press("Escape");
  await fullThread.locator("button:focus").filter({ hasText: /^2\./ }).waitFor();
  assert.equal(new URL(page.url()).hash, "#inbox/thread-long");
  await page.keyboard.press("Enter");
  await focusText("Thread body 2");
  await page.keyboard.press("Alt+ArrowDown");
  await focusText("Thread body 3");
  await page.keyboard.press("Alt+ArrowUp");
  await focusText("Thread body 2");
  await page.keyboard.press("Control+Alt+Shift+J");
  await focusText("Thread body 3");
  await page.keyboard.press("Control+Alt+Shift+B");
  await focusText("Thread body 2");
  await page.keyboard.press("Alt+Shift+G");
  await page.keyboard.press(".");
  await page.keyboard.press("6");
  await page.waitForFunction(() => document.querySelector("#gfj-controls [role=status]")?.textContent.startsWith("Message 2 of 9"));
  await page.keyboard.press("Alt+Shift+G");
  await page.keyboard.press(".");
  await page.keyboard.press("2");
  await focusText("Thread body 9");
  await page.keyboard.press("Alt+Shift+H");
  await page.getByRole("dialog", { name: "1 attachment" }).getByRole("button", { name: "older.txt" }).waitFor();
  await page.keyboard.press("Escape");
  await focusText("Thread body 9");
  await page.keyboard.press("Escape");
  await fullThread.locator("button:focus").filter({ hasText: /^9\./ }).waitFor();
  assert.equal(new URL(page.url()).hash, "#inbox/thread-long");
  await page.keyboard.press("Escape");
  await focusText("Subject long");
  await page.keyboard.press("Enter");
  await focusText("Thread body 9");
  await page.keyboard.press("Escape");
  await focusText("Subject long");
  await page.keyboard.press("Enter");
  await focusText("Thread body 9");
  await page.keyboard.press("Alt+ArrowUp");
  await page.locator("#expand-all:focus").waitFor();
  await page.keyboard.press("Enter");
  await focusText("Thread body 8");
  await page.keyboard.press("Escape");
  await fullThread.locator("button:focus").filter({ hasText: /^8\./ }).waitFor();
  await page.keyboard.press("Escape");
  await focusText("Subject long");
  await page.keyboard.press("ArrowDown");
  await focusText("Subject stalled");
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(() => document.querySelector("#gfj-controls [role=status]")?.textContent ===
    "Gmail could not expand every message in this conversation.");
  assert.equal(await fullThread.count(), 0);
  await focusText("Thread body 9");
  await page.keyboard.press("Escape");
  await focusText("Subject stalled");

  for (const [account, folder] of [[4, "spam"], [5, "trash"]]) {
    await page.goto("https://mail.google.com/mail/u/" + account + "/#" + folder);
    await page.locator('main[data-fixture-view="#' + folder + '"]').waitFor();
    await page.getByRole("button", { name: "Message list", exact: true }).click();
    await page.keyboard.press("Delete");
    const permanent = page.getByRole("dialog", { name: "Permanently delete 1 item?" });
    await permanent.waitFor();
    assert.equal(await page.locator("body").getAttribute("data-permanent-ids"), null);
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("body").getAttribute("data-permanent-ids"), null);
    await page.locator('#gfj-list [data-gfj-current]').press("Delete");
    await permanent.getByRole("button", { name: "Delete forever", exact: true }).click();
    await page.waitForFunction(() => document.body.dataset.permanentIds === "a");
  }

  await page.goto("https://mail.google.com/mail/u/2/#inbox");
  await page.getByRole("button", { name: "Message list", exact: true }).click();
  const worker = context.serviceWorkers().find(candidate => candidate.url().endsWith("/bridge.js"));
  assert.ok(worker, "The extension service worker is active before reloading");
  const workerClosed = worker.waitForEvent("close", { timeout: 10000 });
  await worker.evaluate(() => { setTimeout(() => chrome.runtime.reload(), 0); });
  await workerClosed;
  await page.keyboard.press("Delete");
  await page.waitForFunction(() => document.querySelector("#gfj-controls [role=status]")?.textContent.startsWith("Refresh this Gmail tab"));
  assert.equal(await page.getByRole("checkbox", { name: "Select a" }).isChecked(), false);

  await context.route("https://example.invalid/**", route => route.fulfill({ body: "Outside Gmail" }));
  await page.goto("https://example.invalid/");
  assert.equal(await page.locator("#gfj-controls").count(), 0);
  assert.deepEqual(failures, []);
  console.log("PASS: grouped threads, message identity and shortcut relays, navigation, Trash and archive, native HTML focus, search/labels, drafts and Send cancellation, Forward and Reply All, attachments, settings, stale reload, and origin isolation.");
} finally {
  await context.close();
}




