# Known Issues & Limitations (`1.5.0-dev.1`)

**Updated:** January 1, 2027

## Active Open Items & Verification Gaps (`1.5.0-dev.1`)

1. **Google Drive remaining live acceptance (`DRIVE_TEST_MATRIX.csv`, 15/30 Pass, 15 Not tested, 0 Fail):**
   - File preview auto-VPC (`DRV-11`) is implemented and compiled, awaiting live testing on disposable PDF/text/Office files across variable load latency.
   - Destructive/mutating Drive flows (`DRV-14` Delete repeat guard & focus restore, `DRV-15` Trash permanent delete confirm, `DRV-16` Copy/Cut/Paste, `DRV-19` Download, `DRV-20` Copy Link positive URL verification + clipboard preservation, `DRV-21` Upload dialogs) await explicitly authorized disposable fixture testing.
   - `DRV-09` (`Alt+Shift+B`), `DRV-17` (multi-select), `DRV-23` (`JAWSKey+F1` context help), `DRV-25` (`Ctrl+Alt+Shift+G` from Drive), `DRV-26` (`Alt+Shift+L` suspend/timer cancel), `DRV-27` (`Ctrl+Alt+Shift+D` double-tap), and `DRV-28` (Address Bar / unrelated site isolation) await live physical-key verification.
2. **Google Chat `1.5.0-dev.1` live smoke:** `Run-LiveSmokeTests.ps1 -IncludeChat` could not run because no signed-in Google Chat tab was open in Chrome during the Jan 1 run (offline compile + static checks passed; prior `1.4.0` live acceptance was 16/20 Pass).
3. **Prior untested workspace cases (carried forward transparently, non-blocking):** `KEY-033`/`KEY-069` (spam — requires disposable spam fixture), `CONT-11` (enterprise read-only directory), `CHAT-11`/`CHAT-13`/`CHAT-14`/`CHAT-15` (disposable delete/join, org multi-space preview, embedded Gmail `#chat`). Historical `SRCH-03` is superseded by `SRCH-21` and is not a new failure.
4. **Environments not live-tested on this machine:** JAWS 2024–2025 runtime (not active on build machine; JAWS 2026 & 2027 native `scompile.exe` verified), JAWS 2026 live browser runtime, Microsoft Edge live browser pass, physical laptop keyboard pass, and tactile Braille display (deferred by user request).
5. **HA Green bug report `#LNUY` (user question, not a defect):** A tester on `1.4.11-dev.7` asked how to read senders/recipients inside a Gmail message (`Alt+1`–`Alt+5` in the native reader); `stalls=0, fallbacks=0`.

## Historical Notes (Resolved in `1.4.x` / `1.5.0-dev.1`)

- Historical `READ-06`, `HELP-02`, `SEND-01`, `GFJ-BUG-CAL-CTRLN-FOCUS`, `GFJ-BUG-CON-HELP-H`, rapid-delete silent drops (`#8VHN`), double-DOM thread freezes (`#MEQL`), and Chrome Address Bar `GcalPrevPeriod`/`GcalNextPeriod` unknown script calls were resolved in `1.4.0`–`1.4.12` (see `BUG_TRACKER.md` and `TEST_RESULTS.md`).
- Historical `drive.google.com` -> `Google Docs` `ConfigNames.ini` collision, `GdriveInDialog()` false positive blocking `Backspace`/`Alt+Enter`, sidebar `TreeItem` non-navigation, `F2`/`Alt+Enter` first-letter collisions, `Ctrl+Shift+N` menu chatter & `Escape` landing on `New` button, `Home`/`End` list edges, `Alt+Shift+C` conflict (rebound to `Ctrl+Shift+L`), and `Bump-AllVersions` overly broad recursion were all resolved in `1.5.0-dev.1`.
