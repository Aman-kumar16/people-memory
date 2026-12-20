# People Memory

**An offline relationship notebook for iPhone and Android.** Save a conversation, tag what mattered and pick up where you left off the next time you meet. The notebook lives on your phone and works without an account or backend.

| People | Profile and history | Record a conversation |
| :---: | :---: | :---: |
| ![People grouped by starred status with the latest note on each row](docs/screenshots/people-starred.jpeg) | ![Profile with a searchable conversation history](docs/screenshots/profile.jpeg) | ![Conversation editor with date, time, notes and tags](docs/screenshots/record-conversation.jpeg) |

[View all eight iPhone screenshots](docs/product.md#iphone-screenshots)

## Try it in Expo Go

<a href="https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&amp;branchId=01a293ab-0f3a-7ed0-9eb7-eb07be4b08de"><img src="docs/images/expo-go-stable.svg" width="200" alt="Scan to open the latest stable People Memory preview in Expo Go"></a>

Scan the code with the iPhone Camera or the Android [Expo Go](https://expo.dev/go) scanner. Use a client compatible with **Expo SDK 58**. The first download needs internet. Once loaded, you can add, edit and search records offline.

- [Enlarge the stable QR](https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&branchId=01a293ab-0f3a-7ed0-9eb7-eb07be4b08de) to open the latest stable release.
- [Open the V1.0.0 QR](https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&groupId=a179ec50-e47b-49b6-86c7-cc705b473599) to try the original release.
- Review the [release source](https://github.com/Aman-kumar16/people-memory/tree/v1.0.0) and [automated checks](https://github.com/Aman-kumar16/people-memory/actions/runs/50631880314).

## Find a conversation by what you remember

1. **Add a person.** Enter a name or import one selected contact. Review potential duplicates before saving, add a photo and star frequent contacts.
2. **Record a conversation.** Open the profile, tap **Record** and enter notes. Set the date and time, add an optional title and reuse tags across people.
3. **Find it again.** Search for a topic like `startup` to find the conversation even if you forget the person's name. Open the match to see the filtered history. Sort people by name, date added or last interaction.

A long press on a person or conversation opens a confirmation before deletion. Removing a tag keeps the conversations.

## Architecture

![Data flow from Expo Router through React context and the validated store to SQLite, with separate PIN and backup paths](docs/images/architecture.svg)

| Layer | Implementation |
| --- | --- |
| Interface | [Expo Router screens](app/) and [shared React Native controls](src/ui.tsx) written in TypeScript |
| State and search | [React context](src/context.tsx) refreshes a notebook snapshot after each write. [Search and sorting](src/search.ts) run in memory. |
| Persistence | [Store](src/store.ts) validates input with Zod and writes through Drizzle ORM to Expo SQLite. A note and its tag links commit together. |
| Device integration | [Contact import](src/contacts.ts) checks permission on demand. [Profile editing](app/edit.tsx) resizes selected photos before saving. |
| Access and portability | [PIN gate](src/gate.tsx) uses SecureStore. [Backup and restore](app/backup.tsx) uses authenticated encryption and a separate recovery key. |

### SQLite data model

The app creates `memory.db` on first launch and applies the [bundled migrations](src/migrations.json) in order. No database server or manual table setup is required.

```mermaid
erDiagram
    people ||--o{ notes : owns
    notes ||--o{ links : has
    tags ||--o{ links : categorizes
    people ||--o{ facts : retains
    labels ||--o{ facts : describes
```

| Table | Keys | Purpose |
| --- | --- | --- |
| `people` | `id` | Profile, contact fields, compressed photo, star and creation time |
| `notes` | `id`, `person → people.id` | Conversation title, body and timestamp |
| `tags` | `id` | Reusable names with a unique index on lowercase names |
| `links` | `(note, tag)` | Composite primary key linking a conversation to a tag once |
| `facts` | `id`, `person`, `label` | Preserved personal details from earlier notebooks |
| `labels` | `id` | Names referenced by preserved facts |

Deleting a person cascades to their notes, note links and facts. Shared tags survive. V1 keeps facts and labels in the database and backups while excluding them from the interface and search. See the [schema](src/schema.ts) and [storage design](docs/architecture.md).

### Privacy and backups

The optional six-digit PIN locks the interface. It does not encrypt SQLite. Save the PIN in a password manager because it cannot be recovered.

In **Settings → Encrypted backup and restore**, export a PM1 file and store its recovery key separately. Each export uses a fresh key and XChaCha20-Poly1305 encryption. A confirmed restore replaces the entire notebook in one transaction and keeps the device PIN.

## Run locally

Use Git, Node.js 26, npm 11 and an SDK 58 compatible Expo Go client. In VS Code, open Command Prompt on Windows. The same commands work on Linux.

```sh
git clone https://github.com/Aman-kumar16/people-memory.git
cd people-memory
npm ci
npm start
```

Keep Metro running and scan the terminal QR code on the same trusted Wi-Fi network. For the exact published source, run `git switch --detach v1.0.0` before `npm ci`.

Local and hosted sessions may share records and PIN state. Back up before switching and use fictional records for testing. See [network troubleshooting](docs/distribution.md) and [safe device testing](docs/testing.md).

## Development and delivery

| Command | What it does |
| --- | --- |
| `npm run check` | Runs strict TypeScript checks, ESLint and the Node test suite |
| `npm run generate` | Generates additive Drizzle migrations and rebuilds the bundled SQL after schema changes |
| `npx expo install --check` | Checks dependencies against the Expo SDK |
| `npx expo export --platform ios --platform android --max-workers 2` | Exports both platform bundles to `dist/` |

[GitHub Actions](.github/workflows/check.yml) runs on pushes and pull requests using Ubuntu and Node 26. It installs locked dependencies, verifies the migration bundle, runs checks and exports both platforms. Publishing to EAS Update is a separate manual step.

V1 passed **11 automated tests**, including rollback on a failed restore, database upgrades, encrypted backup transfer, permission changes and deletion confirmations.

## Project guides

- [Product decisions](docs/product.md)
- [Development workflow](docs/development-workflow.md)
- [Tests](tests/)
- [Release and rollback](docs/v1.md)

## Contact

For questions about People Memory, email [Aman Kumar](mailto:kumar.aman.developer@gmail.com) or connect on [LinkedIn](https://www.linkedin.com/in/aman-kumar-6a4554196/).
