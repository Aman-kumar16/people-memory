# People Memory

[Beta 1 release notes and data transfer guide](docs/beta-1.md) · [Mobile checks](https://github.com/Aman-kumar16/people-memory/actions/workflows/check.yml)

**Beta 1 is live on Expo Go** for iOS and Android. Beta 1 was tested on a physical iPhone. See [safe local testing](docs/testing.md) before opening this branch.

A private, offline relationship notebook for iPhone and Android. Find people, record conversations and organize them with tags. No app login or server.

Open the project folder in VS Code on Windows and select Command Prompt as the terminal profile. Use Node 26 and npm 11. Run `npm ci` on a fresh checkout, then `npm start` for Expo Go. The same commands work on Linux. Open the QR code with the iPhone camera or the Android Expo Go scanner. Use a separate test device with synthetic data. Local and hosted sessions may share storage. See [Local networking and distribution](docs/distribution.md).

- [Product and visual decisions](docs/product.md)
- [Data model and security boundaries](docs/architecture.md)
- [Development and release workflow](docs/development-workflow.md)
- [Implementation status and physical acceptance](docs/testing.md)

Run `npm run check` for strict application type checking, lint and tests. Generate migrations with `npm run generate`. Run `npx expo export --platform ios --platform android --max-workers 2` to validate production bundles. Output stays in ignored dist/.

**Save your PIN in a password manager.** It cannot be recovered and does not encrypt SQLite. In Settings, prepare an encrypted backup, save its unique 64-character recovery key in a password manager, then share the file to Files. Keep the key separate. Restore with the matching key and file. Restoring replaces the entire notebook and keeps the device PIN.
