# Implementation and acceptance

## Safe local testing

The maintainer completed physical acceptance of the V1 stabilization changes on iPhone. The checklist below is reusable for future releases. Local and hosted Expo Go sessions can share the database and PIN. A different QR or Git branch does not guarantee isolation.

Keep the original installation intact. Export an encrypted backup in Beta 1, keep its key separately in a password manager and keep the PIN too. Use a separate test device or clean Android emulator with synthetic contacts and records only. If none is available, stick to the automated checks. Never clear Expo Go storage or restore over a real notebook for testing.

In Windows CMD on the stabilization branch run npm ci if needed, then npm start. Scan the Metro QR on the test device. If any real data appears, stop without making changes. Use only a synthetic Beta 1 backup for restore tests.

[Beta 1](beta-1.md) was published on 19 December 2026 for testing in Expo Go on iOS and Android. See the [release audit](development-workflow.md#verified-release) for the verified QR and CI results.

- [x] Reference review, Expo SDK configuration, strict TypeScript and Router.
- [x] Normalized schema, migrations, CRUD, contacts picker and image processing.
- [x] Search, sorting, history, shared vocabulary and detail screens.
- [x] SecureStore PIN, encrypted export, transactional restore and confirmed wipe.
- [x] Local checks, CI workflow and platform bundle validation.
- [x] Test on-disk reopen, cross-database recovery, empty restore guard and failed import rollback.
- [ ] From native Windows, run npm start and verify both phones can load the local QR and receive a Metro reload on trusted Wi-Fi.
- [x] V1 stabilization acceptance on iPhone, reported by the maintainer.
- [ ] Android hardware acceptance with synthetic data.
- [x] Publish `v1.0.0-beta.1` on `expo-go-test` and verify both hosted bundles and all 49 asset hashes.
- [ ] Scan hosted QR on iPhone and Android with Metro stopped. Verify a fresh launch.
- [x] Confirm that GitHub Actions passed for the tagged release commit (`d8fc54d`) and main (`4399093`).

The Node test runner exercises the Drizzle Expo driver with a small node:sqlite statement adapter, including migration from populated v1, constraints, rollback, CRUD, search, PIN delays, wrong keys and tampering. The editor test renders with mocked native controls using react-test-renderer (deprecated). UI tests also cover permission changes, picker cancellation and long press confirmations. These tests do not execute device APIs, validate layouts or constitute a security audit.

## Physical checklist

- [ ] Scan QR, cold launch, inspect safe areas, font scaling, screen reader controls, keyboard dismissal and back gestures. After loading, exercise storage with connectivity off.
- [ ] Check for no prompt before import. Deny, limit, grant and cancel contact access. Check Open Settings when blocked, device restrictions where available and manual entry. Import a selected contact, review duplicate warnings, add a photo, edit, star, restart and verify persistence.
- [ ] Record two conversations out of order. Change date and time, add multiple tags, open full text and verify latest preview, search across all fields and each sort order.
- [ ] Reuse, rename and delete tags without losing notes. Restore a synthetic Beta 1 backup and check that legacy details and labels are absent from profiles, settings and search.
- [ ] Read the password manager warning. Enable, change and disable PIN. Verify cold launch, five wrong attempts, timeout across restart, manual lock and app switcher. Return from image, contact, date, file and share dialogs with PIN enabled.
- [ ] Save an encrypted file and key separately. Cancel restore and try wrong key, truncated data and unknown version. Verify unchanged data. Restore a valid file across platforms and verify pictures, times, tags and destination PIN. Check hidden facts by restoring a fresh export into a disposable Beta 1 installation.
- [ ] Cancel and confirm photo and tag removal. Test normal taps and long presses on people and conversations. Cancel both prompts, then confirm and check that unrelated profiles and shared tags survive. Repeat via the existing delete buttons. Cancel erase, then confirm and restart. Check empty records, no PIN, and external backup still available.
