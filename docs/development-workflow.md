# Development workflow

- [Run locally](../README.md#run-locally)
- [Developer testing guide](testing.md)
- [Stable release and rollback](v1.md)

## Local development

Use Node 26 and npm 11. On Windows, open the repository in VS Code and select Command Prompt. Use a separate `node_modules` installation for each OS because some dependencies contain native binaries. Run `npm ci` after cloning or switching operating systems.

Start Metro with `npm start`. Scan the terminal QR in Expo Go and keep the terminal open. See [network troubleshooting](distribution.md) if the phone cannot connect.

## Changing the app

1. Start a branch from current `main`. Use fictional fixtures for local checks, tests and documentation.
2. Keep navigation in [app](../app/), shared controls in [src/ui.tsx](../src/ui.tsx) and write validation in [src/store.ts](../src/store.ts).
3. For schema changes, edit [src/schema.ts](../src/schema.ts) and run `npm run generate`. Inspect the new SQL. Commit the additive migration, Drizzle metadata and regenerated [migration bundle](../src/migrations.json) together. Preserve released migrations and test upgrades from a populated database.
4. Run `npm run check`. Use the [device checklist](testing.md#device-checklist) to test the features affected by the change.

## Continuous integration

The [Mobile checks workflow](../.github/workflows/check.yml) runs on pushes, including tags, and pull requests. The Ubuntu runner uses Node 26 with npm caching. To reproduce it from the repository root, run these commands in order.

```sh
npm ci
node bundle.mjs
git diff --exit-code src/migrations.json
npm run check
npx expo install --check
npx expo export --platform ios --platform android --max-workers 2
```

The migration check catches a mismatch between the SQL journal and the JSON shipped with the app. The test adapter uses Node's built-in SQLite APIs. If a database test fails at the initial PRAGMA, check `node -v` in the same terminal.

## Delivery

Git branches track source. EAS branches distribute previews. CI exports both bundles for validation and never publishes to Expo. After approval, match the tag, CI commit and exported source before following the [release procedure](v1.md).
