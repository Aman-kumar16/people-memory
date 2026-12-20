# People Memory 1.0.0-beta.1

Historical release notes for the test branch. See [V1.0.0](v1.md) for the stable preview and current release procedure.

- [Source tag](https://github.com/Aman-kumar16/people-memory/tree/v1.0.0-beta.1)
- [Expo Go QR](https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&groupId=de1dddad-28a8-4fe0-9663-cbf9a8bb06d5)

This is the first numbered testing release. Settings shows the package version. The Expo app version and runtime stay at 1.0.0 to maintain compatibility with the SDK 58 preview. Project identity, memory.db, schema version 2, the device PIN record and PM1 backup format remain unchanged. A QR for an older group always opens that snapshot.

The MVP includes contacts, photos, conversation history, reusable tags and facts, search, favourites, app locking and encrypted backup. Beta 1 adds a record count comparison before restore, checks for invalid relationships, and prevents replacing a populated notebook with an empty file. User-confirmed deletion remains available separately.

## Choosing a recovery path

| Scenario | Approach | Evidence or limitation |
| --- | --- | --- |
| Upgrade within one installation | Retain app identifiers and storage path. Apply ordered migrations transactionally. | Tested migration from v1 and close/reopen of a populated database. Physical upgrade pending. |
| Different Expo Go projects, a new phone or a standalone installation | Export in the original environment. Save the recovery key separately. Restore in the destination and set a device PIN. | Tested PM1 decryption from the previous code and transfer between independent SQLite databases. Native file sharing still needs testing. |
| Device backup | Treat as a possible fallback only. | OS policy and container identity vary. Android backup is disabled for standalone builds. |
| Account-based sync | Excluded from this offline MVP. | Would require service infrastructure and a separate privacy decision. |

Local and hosted sessions for this project may share storage. If a notebook appears empty, keep Expo Go installed and preserve the original device and development environment (including any previous WSL profile). Reopen the original project and check its counts. If the original used an anonymous project identity, a newly linked local server can use a different identity too. An empty screen alone cannot prove deletion. There is no guaranteed recovery without the original storage or a working backup and key.

## Before moving real records

1. Export from the populated notebook and save the key separately. Keep the original untouched.
2. In the destination, export existing data first. Restore replaces the whole notebook and does not merge changes.
3. Compare the incoming counts with the original. Cancel if unexpected. After restoring, check photos, notes, details, labels and tags. Restart and check again.
4. Retain the original until the device checks in [testing](testing.md) pass. Verify backup size stays under the 16 MiB binary limit. A PIN locks the interface only.
