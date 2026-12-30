# Google Workspace for JAWS 1.4.8 — Release Notes

**Release Date:** December 30, 2026

## What's Fixed in 1.4.8 (Beta Feedback Fixes)

- **Fixed Rapid Back-to-Back Delete Jumping Focus / Deleting the Wrong Message (`GmailList.jss`):** Disabled blind `rapidDocDelete` when focus is temporarily off a verified message row (`wt_row`), and blocked premature repeat `Delete`/`Archive` presses while the previous delete or focus verification is still settling (or while focus is still on the just-deleted row ID).
- **Fixed `Escape` Prompting on Empty Accidental Compose Windows (`GmailActions.jss`):** Pressing `Escape` in a brand-new untouched Compose window (no recipients, blank Subject, blank Body) now discards and closes it immediately without nagging. Drafts with any text or recipients still prompt (`Keep editing / Save draft / Discard draft`).
- **Added "Remember My Choice" Option for Permanent Delete in Spam & Trash (`GmailList.jss`):** The permanent-deletion confirmation dialog now includes **`Delete forever and remember my choice`** (while keeping `Cancel` as the safe default).

---

## Checksums (SHA-256)
- `GoogleWorkspaceForJAWS-1.4.8-Setup.exe` (`2,369,527` bytes): `D58C8CCE0F64B243F27FB67FE105C7D0E41321FC357C2D73FB91CF1EC072C6B0`
- `GoogleWorkspaceForJAWS-1.4.8-Portable.zip` (`885,453` bytes): `ECDC0073056957FC3B857620C3DF893722FD17963182CF5E72B4C79EF29EC8AB`
