# Implementation and acceptance

- [x] Reference review, Expo SDK configuration, strict TypeScript and Router.
- [x] Normalized schema, migrations, CRUD, contacts picker and image processing.
- [x] Search, sorting, history, shared vocabulary and detail screens.
- [x] SecureStore PIN, encrypted export, transactional restore and confirmed wipe.
- [x] Local checks, CI workflow and platform bundle validation.
- [x] Test on-disk reopen, cross-database recovery, empty restore guard and failed import rollback.
- [ ] Physical acceptance on iPhone and Android. Run with synthetic data.
- [x] Publish the SDK 58 test group and verify both hosted bundles and asset hashes.
- [ ] Scan hosted QR on iPhone and Android with Metro stopped. Verify a fresh launch.
- [x] Configure the private [people-memory repository](https://github.com/Aman-kumar16/people-memory) for GitHub Actions. Check both the release tag and main branch before distribution.

The Node test runner exercises the Drizzle Expo driver with a small node:sqlite statement adapter, including migration from populated v1, constraints, rollback, CRUD, search, PIN delays, wrong keys and tampering. The editor test renders with mocked native controls using react-test-renderer (deprecated). It checks whitespace validation and navigation. These tests do not execute device APIs, validate layouts or constitute a security audit.

## Physical checklist

- [ ] Scan QR, cold launch, inspect safe areas, font scaling, screen reader controls, keyboard dismissal and back gestures. After loading, exercise storage with connectivity off.
- [ ] Deny, limit, grant and cancel contact access. Import a selected contact, review duplicate warnings, add a photo, edit, star, restart and verify persistence.
- [ ] Record two conversations out of order. Change date and time, add multiple tags, open full text and verify latest preview, search across all fields and each sort order.
- [ ] Reuse, rename and delete tags without losing notes. Edit facts, reassign a used label, remove a default label and verify it stays removed after restart.
- [ ] Enable, change and disable PIN. Verify cold launch, five wrong attempts, timeout across restart, manual lock and app switcher. Return from image, contact, date, file and share dialogs with PIN enabled.
- [ ] Save an encrypted file and key separately. Cancel restore and try wrong key, truncated data and unknown version. Verify unchanged data. Restore a valid file across platforms and verify pictures, times, tags, facts and destination PIN.
- [ ] Delete a conversation then a person and verify cascades. Cancel erase, then confirm and restart. Check empty records, no PIN, no re-seeded labels, and external backup still available.
