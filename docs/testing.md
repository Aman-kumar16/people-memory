# Developer testing guide

For a code change, run the automated checks and test the affected features on a device. For a release, complete the full device checklist and [export both native bundles](development-workflow.md#continuous-integration).

## Automated checks

After [setting up the project](../README.md#run-locally), run `npm run check` from the project root. This runs TypeScript, ESLint and both test suites. Use `npm test` to run just the tests.

| Suite | What it checks |
| --- | --- |
| [Core](../tests/core.test.ts) | SQLite constraints, upgrades with existing data, rollback, persistence, search, tags, PIN retry delays, encrypted transfers, invalid files and legacy data |
| [Interface](../tests/ui.test.ts) | Form validation, navigation, contact permissions, picker cancellation and long press confirmations |

The core tests run the Drizzle Expo driver with a Node SQLite adapter. The interface tests use mock native controls. Check system dialogs, permissions and gestures on a phone.

## Safe local testing

Local and hosted versions can share the same notebook and PIN. Before switching versions, [export an encrypted backup](../README.md#privacy-and-backups), save the recovery key separately and keep the original installation. Clearing Expo Go storage can erase the notebook.

Use fictional contacts, notes and photos. **Run restore, wipe and failed PIN tests only in a disposable notebook** on a separate test device or clean emulator.

## V1 device results

The maintainer tested People Memory on a physical iPhone using Expo Go. Both platform bundles passed [release checks](v1.md#v1-verification).

On an Android phone, Expo Go reported `Remote update request not successful` before the notebook opened. The same issue occurred with the Beta 1 preview. The hosted Android manifest and bundle were verified separately. The cause of the device error remains unconfirmed.

For a retest, record the Expo Go version, Android version and whether the hosted preview opens with Metro stopped. Keep device logs and personal screenshots out of Git.

## 1.0.1 device checks

- [ ] With Metro stopped, scan the [1.0.1 hosted QR](v1.0.1.md) on iPhone. Check the version in Settings, confirm the existing notebook and PIN still work, and dictate and save a fictional note.
- [ ] Repeat the hosted check on Android with a fictional notebook. Record any Expo Go loading errors here.

## Device checklist

Record the platform, Expo Go version, app version and results for each device. Run `npm start` for the local version. Use the [hosted preview](distribution.md#hosted-preview) for release checks.

### Launch and navigation

- [ ] Connect the phone and computer to the same trusted Wi-Fi. Scan the terminal QR code and verify that the app reloads.
- [ ] Stop Metro, open the hosted QR code and check the version in Settings. Disconnect from the network and verify that records can still be read and edited.
- [ ] Check that controls remain visible around screen edges and with larger text. Test screen reader navigation, keyboard dismissal and back gestures.

### People and conversations

- [ ] Confirm that the contacts permission prompt appears only after tapping import. Test denial, limited access, full access, cancellation and Open Settings.
- [ ] Add a person with a name, phone number and description. Import a fictional contact and check that its name and phone number fill the form. Check duplicate warnings, select a photo and star the profile. Restart the app and confirm the changes are still there.
- [ ] Add conversations out of order. Check timestamps, previews, search results, sorting and tag filters. Rename and remove tags and confirm the notes remain intact.
- [ ] In Expo Go on iPhone and Android, dictate a fictional note using the keyboard microphone. Edit the resulting text, save the note, and reopen it to check the saved text.
- [ ] Cancel photo removal, then confirm it. Test delete buttons and long presses. Verify that deleting a fictional profile preserves unrelated profiles and shared tags.

### PIN and app switching

- [ ] Change the PIN, close and reopen the app, then test manual locking and switching apps. Check the lock screen behavior after returning from contact, image, date, file and sharing dialogs.
- [ ] In a disposable notebook, enter five incorrect PINs. Restart the app and confirm the retry delay still applies.

### Restore and wipe

Use a disposable notebook and synthetic backups for every check in this section.

- [ ] Cancel a restore and try a wrong key, a truncated file and an unsupported backup version. Confirm the notebook stays unchanged.
- [ ] Restore a backup from the other platform. Verify photos, timestamps, tags and the destination device's PIN.
- [ ] Restore [Beta 1](beta-1.md) data in V1. Confirm that legacy details stay hidden. Export from V1 and restore into a disposable Beta 1 notebook to verify that the details survived.
- [ ] Cancel a wipe and check that the notebook is intact. Confirm a wipe and restart. Verify that the notebook is empty, the PIN is cleared and the external backup still exists.
