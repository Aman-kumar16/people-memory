# Testing People Memory

## V1 verification

The [release commit](https://github.com/Aman-kumar16/people-memory/commit/3f85fb5e500af511ffa2f436590220e64c33fbd1) passed [main CI](https://github.com/Aman-kumar16/people-memory/actions/runs/50631879929) and [tag CI](https://github.com/Aman-kumar16/people-memory/actions/runs/50631880314). Windows checks and Ubuntu CI passed for both native exports. The maintainer completed physical acceptance of the stabilization changes on iPhone.

Run `npm run check` with Node 26 for strict application type checking, ESLint and the 11 V1 tests. Run `npm test` for the tests alone.

| Suite | Coverage |
| --- | --- |
| [Core](../tests/core.test.ts) | SQLite constraints, populated migrations, rollback, persistence, search, tags, PIN retry delays, encrypted transfer, invalid files and legacy data |
| [Interface](../tests/ui.test.ts) | Form validation, navigation, contact permission changes, picker cancellation and long press confirmations |

The core suite runs the Drizzle Expo driver with a Node SQLite adapter. The UI suite renders React components with mocked native controls. Use the device checklist for operating system dialogs and gestures.

## Safe local testing

Local and hosted sessions may use the same notebook and PIN. Export a backup from the original installation before switching. Keep the recovery key separate and preserve the original installation. See [running locally](../README.md#run-locally).

On a phone that already contains records, use fictional profiles for add, search and delete tests. Reserve restore, full wipe and failed PIN tests for a disposable notebook on a clean emulator or separate test device. Never clear Expo Go storage as a troubleshooting shortcut.

## Physical checklist

Use this checklist for each release. Record the platform, client and tested version separately. Android hardware acceptance and a fresh launch of the hosted V1 group are separate from CI and download verification.

- [ ] Scan the Metro QR on trusted Wi-Fi and verify reload. Stop Metro, open the hosted QR and check the version in Settings. After loading, try reading and writing offline.
- [ ] Check safe areas, font scaling, screen reader controls, keyboard dismissal and back gestures.
- [ ] Confirm import prompts only on tap. Try denial, limited access, full access, cancellation and Open Settings. Verify manual entry, duplicate warnings, photo selection, starring and restart.
- [ ] Enter conversations out of order. Check previews, timestamps, search, sort order and tag filtering. Rename and remove tags without losing notes.
- [ ] Cancel and confirm photo removal. Test taps and long presses, then confirm that deleting fictional records preserves unrelated profiles and shared tags.
- [ ] Test PIN changes, cold launch, manual lock and app switching. Return from contact, image, date, file and sharing dialogs. On a disposable notebook verify the delay after five failures across restart.
- [ ] With synthetic backups, test cancellation, wrong keys, truncated files, unknown versions and cross-platform restore. Check photos, timestamps, tags and destination PIN.
- [ ] Restore synthetic Beta 1 data. Confirm details stay hidden in V1 and survive a round trip back to a disposable Beta 1 notebook.
- [ ] On a disposable notebook, cancel a wipe, then confirm it. Restart and verify empty records, cleared PIN and retained external backup.
