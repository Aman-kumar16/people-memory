# People Memory

**People Memory is an offline notebook that helps you pick up where you left off with someone.**

I built it with React Native, TypeScript and Expo. Profiles, photos and conversations live in SQLite on the device. You can search your notes without an account or a network connection.

[Try the Expo Go demo](#try-it-in-expo-go) or explore the [architecture](#architecture) and [database design](#sqlite-data-model).

## Why I built it

I love it when someone asks about something I mentioned once, weeks ago. It tells me they were listening and that what mattered to me stayed with them. I wanted to do that more often for the people in my life.

Imagine a friend tells you he's thinking about changing jobs. He gets home so late that his daughter saves her bedtime stories for the weekend. What he wants most from the new job is to be home in time to read to her.

Two months later, you're meeting for lunch. You remember the job search. A quick glance at your last note brings back the bedtime stories. When he tells you he took the job, you know what to ask next.

> Have you two been getting to read together on weeknights?

That's what I want to remember about the people I care about. A few words after a conversation help me hold on to why something mattered to them.

## Inside the app

| People | Profile and history | Record a conversation |
| :---: | :---: | :---: |
| ![People grouped by starred status with the latest note on each row](docs/screenshots/people-starred.jpeg) | ![Profile with a searchable conversation history](docs/screenshots/profile.jpeg) | ![Conversation editor with date, time, notes and tags](docs/screenshots/record-conversation.jpeg) |

[View all eight iPhone screenshots](docs/product.md#iphone-screenshots)

## Try it in Expo Go

I personally tested People Memory on my iPhone using Expo Go.

<a href="https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&amp;groupId=64d1429d-266b-464e-97b2-b626f46bb6ad"><img src="docs/images/expo-go-v1.0.1.svg" width="240" alt="Scan to open People Memory 1.0.1 in Expo Go"></a>

Open this page on a computer and scan the QR code with the iPhone Camera. Open the link in [Expo Go](https://expo.dev/go) with support for **Expo SDK 58**. The first download needs internet. Once loaded, you can add, edit and search records offline.

If you are upgrading an existing notebook, see the [1.0.1 release notes](docs/v1.0.1.md).

## Find a conversation by what you remember

1. **Add a person.** Enter a name or import one selected contact. Review potential duplicates before saving, add a photo and star frequent contacts.
2. **Record a conversation.** Open the profile, tap **Record** and enter notes. Use the keyboard microphone to dictate into the Notes box. Set the date and time, add an optional title and reuse tags across people.
3. **Find it again.** Search for a topic like `startup` to find the conversation even if you forget the person's name. Open the match to see the filtered history. Sort people by name, date added or last interaction.

A long press on a person or conversation opens a confirmation before deletion. Removing a tag keeps the conversations.

## Architecture

When you edit a conversation, the store saves the note and its tag assignments in one transaction. If a tag reference is invalid, SQLite rolls back the edit. After a successful save, React refreshes the notebook so search results and profile previews reflect the same data.

![Data flow from Expo Router through React context and the validated store to SQLite, with separate PIN and backup paths](docs/images/architecture.svg)

| Layer | Implementation |
| --- | --- |
| Interface | [Expo Router screens](app/) and [shared React Native controls](src/ui.tsx) written in TypeScript |
| State and search | [React context](src/context.tsx) refreshes a notebook snapshot after each write. [Search and sorting](src/search.ts) run in memory. |
| Persistence | [Store](src/store.ts) validates input with Zod and writes through Drizzle ORM to Expo SQLite. A note and its tag links commit together. |
| Device integration | [Contact import](src/contacts.ts) checks permission on demand. [Profile editing](app/edit.tsx) resizes selected photos before saving. |
| Access | The [PIN gate](src/gate.tsx) stores the PIN verifier and retry state in SecureStore. |
| Backup and restore | The [backup screen](app/backup.tsx) encrypts the current snapshot. On restore, it decrypts and validates the file, asks for confirmation, then calls `store.restore` through the context's `save` function. |

### SQLite data model

The app creates `memory.db` when the notebook first opens and applies the [bundled migrations](src/migrations.json) in order. Four tables support everyday use. Two preserve personal details from Beta 1.

```mermaid
erDiagram
    people ||..o{ notes : owns
    notes ||--o{ links : has
    tags ||--o{ links : categorizes
    people ||..o{ facts : retains
    labels ||..o{ facts : describes
```

| Table | Purpose | Relationships |
| --- | --- | --- |
| `people` | Profiles, contact details, photos and stars | One person can have many conversations. |
| `notes` | Conversation text, optional title and timestamp | Each note belongs to one person. |
| `tags` | Reusable names such as Work or Travel | A tag can apply to conversations across profiles. |
| `links` | Assignments of tags to notes | Each pair of note and tag IDs can appear only once. |
| `facts` (legacy) | Personal details such as "Photography" | Each fact belongs to one person and has one label. |
| `labels` (legacy) | Categories such as "Hobby" | Many facts can share a label. |

Deleting a person removes their notes, tag assignments and facts. Shared tags and labels remain. V1 preserves facts and labels in backups and restores but hides them from screens and search. See the [schema](src/schema.ts) and [storage design](docs/architecture.md).

### Privacy and backups

The optional six-digit PIN locks the interface. It does not encrypt SQLite. Save the PIN in a password manager because it cannot be recovered.

In **Settings**, select **Encrypted backup and restore** to export a PM1 file and store its recovery key separately. Each export uses a fresh key and XChaCha20-Poly1305 encryption. A confirmed restore replaces the entire notebook in one transaction and keeps the device PIN.

## Run locally

Use Git, Node.js 26, npm 11 and an SDK 58 compatible Expo Go client. In VS Code, open Command Prompt on Windows. The same commands work on Linux.

```sh
git clone https://github.com/Aman-kumar16/people-memory.git
cd people-memory
npm ci
npm start
```

Keep Metro running and scan the terminal QR code on the same trusted Wi-Fi network. For the exact published source, run `git switch --detach v1.0.1` before `npm ci`.

## Testing and delivery

All 11 tests passed for [1.0.1](docs/v1.0.1.md). The [database tests](tests/core.test.ts) cover upgrades with existing records, encrypted backup transfers and rollback after a failed restore. The [interface tests](tests/ui.test.ts) cover contact permissions, form validation and deletion confirmations.

| Command | What it does |
| --- | --- |
| `npm run check` | Runs strict TypeScript checks, ESLint and the Node test suite |
| `npm run generate` | Generates additive Drizzle migrations and rebuilds the bundled SQL after schema changes |
| `npx expo install --check` | Checks dependencies against the Expo SDK |
| `npx expo export --platform ios --platform android --max-workers 2` | Exports both platform bundles to `dist/` |

[GitHub Actions](.github/workflows/check.yml) runs on pushes and pull requests using Ubuntu and Node 26. It installs locked dependencies, verifies the migration bundle, runs checks and exports both platforms. Publishing to EAS Update is a separate manual step.

## Project guides

- [Features and screenshots](docs/product.md)
- [Expo Go setup and troubleshooting](docs/distribution.md)
- [Development workflow](docs/development-workflow.md)
- [Developer testing guide](docs/testing.md)
- [1.0.1 release notes](docs/v1.0.1.md) and [1.0.0 release and rollback](docs/v1.md)

## Contact

For questions about People Memory, email [Aman Kumar](mailto:kumar.aman.developer@gmail.com) or connect on [LinkedIn](https://www.linkedin.com/in/aman-kumar-6a4554196/).
