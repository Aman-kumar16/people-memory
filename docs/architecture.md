# How People Memory stores a notebook

![Application architecture](images/architecture.svg)

## A write from screen to disk

1. [Expo Router](../app/_layout.tsx) renders the PIN gate around the data provider and screens. When a PIN is enabled, the initial unlock precedes opening the notebook.
2. [React context](../src/context.tsx) opens one connection to `memory.db` and exposes the current snapshot, the store and a shared save function.
3. [Store](../src/store.ts) validates person, conversation and vocabulary inputs using Zod. Drizzle sends the writes to Expo SQLite. For a conversation edit, updating the note, replacing previous tag links and inserting the selected links form a single transaction. An invalid tag rolls back the edit.
4. After a successful write, the provider reads a new snapshot and runs any navigation callback. [Search](../src/search.ts) filters this snapshot locally. Notes sort by descending timestamp, then descending ID to break ties.

The snapshot keeps reads simple for a personal notebook. It includes photos, so read and export memory use grows with the collection.

## Schema and upgrades

The [six-table schema](../src/schema.ts) uses integer IDs and foreign keys. A composite primary key prevents duplicate note and tag pairs. Deleting a tag removes its links and leaves notes intact. Deleting a person removes that person's notes, links and legacy facts. Referenced labels cannot be deleted while in use.

[Drizzle Kit](../drizzle.config.ts) generates SQL. [The bundler](../bundle.mjs) follows the migration journal and normalizes line endings for Metro. At startup the store enables foreign keys and secure deletion, then reads SQLite's `user_version`. It applies outstanding migrations and advances the version in one transaction. A newer unknown version stops initialization.

| Schema | Change |
| --- | --- |
| 1 | Six tables, constraints and lookup indexes. The store seeds three labels only on initial setup. |
| 2 | Adds the `recent` index on conversation time and ID. Both Beta 1 and V1 use this schema. |

V1 hides facts and labels from navigation, search and restore counts. The backup still includes both tables. Confirming a full restore replaces hidden records too.

## Native data

[Contact import](../src/contacts.ts) checks access only on request. The iOS module represents restricted and denied access together. If the OS cannot prompt again, users can open Settings or enter data manually. Limited access uses the system picker.

[Profile editing](../app/edit.tsx) copies the selected contact's name, first phone number and first email address into the draft. The photo picker runs separately. The app resizes photos to 320 by 320 pixels and stores each JPEG as Base64 in the profile so a restore can replace photos and notes in one transaction.

## PIN and backup protection

The [PIN gate](../src/gate.tsx) protects the interface at startup and when the app becomes inactive. SecureStore holds a salted SHA-256 verifier and retry state. Five failures start a persistent delay that increases up to five minutes. The PIN is never stored in plaintext or included in backups. It cannot be recovered. The SQLite database and photos remain unencrypted in the app sandbox, so use a device passcode.

[PM1](../src/security.ts) uses XChaCha20-Poly1305 from [Noble](https://github.com/paulmillr/noble-ciphers). Each export generates a fresh 256-bit key and 24-byte nonce with Expo Crypto. The file contains the `PM1.` prefix followed by Base64 of the nonce, ciphertext and authentication tag. The 64-character hexadecimal recovery key stays separate. The binary payload limit is 16 MiB before Base64 encoding.

[Restore](../app/backup.tsx) checks the file size, format, authentication, schema, IDs and relationships before displaying counts. An empty backup cannot replace a populated notebook. After confirmation, SQLite enforces constraints during transactional replacement. The destination PIN remains in place. A failed transaction preserves the previous notebook.

External backups survive a local wipe. Temporary files are cleaned up during normal operation, but interruption can leave cached files. SQLite secure deletion does not guarantee physical erasure or remove system backups.
