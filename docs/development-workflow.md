# People Memory development and release workflow

For stable releases see [V1 release and rollback](v1.md). The following audit describes Beta 1.

Audited 19 December 2026 against local Git, live GitHub refs and Actions, and Expo's update service. The working tree was clean before this document was added. This audit made no remote changes.

## Verified release

| Item | Observed state |
| --- | --- |
| [Aman-kumar16/people-memory](https://github.com/Aman-kumar16/people-memory) | Private, default branch `main`. Local `main` tracks `origin/main`. Both resolved to `4399093`. All 11 local commits were on GitHub. |
| [v1.0.0-beta.1](https://github.com/Aman-kumar16/people-memory/tree/v1.0.0-beta.1) | Local and remote annotated tag objects matched at `13fb899`, pointing to release commit `d8fc54d`. No separate GitHub Release was listed. |
| Git branches | Development is on `main`. Remote `release/v1.0.0-beta.1` points at the tagged commit for CI. The one later commit on main changed documentation only. No develop branch or merge commits were present. |
| GitHub Actions | [Main run](https://github.com/Aman-kumar16/people-memory/actions/runs/50499425170) and [release commit run](https://github.com/Aman-kumar16/people-memory/actions/runs/50499704368) both succeeded. Both were branch pushes. No separate tag run was observed. |
| [Latest EAS update](https://expo.dev/accounts/aman_kumar_16/projects/people-memory/updates/de1dddad-28a8-4fe0-9663-cbf9a8bb06d5) | Beta 1 was latest across all branches, on Expo branch `expo-go-test`. SDK 58, runtime 1.0.0, iOS and Android. |
| [Shareable Expo Go QR](https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&groupId=de1dddad-28a8-4fe0-9663-cbf9a8bb06d5) | Served SVG over HTTP 200. Its destination matched the release group. Both manifests loaded. Both bundles and all 23 iOS and 26 Android assets matched their manifest hashes. |

The display name is **People Memory**. GitHub, npm, the lockfile and Expo slug use `people-memory`. The Expo account is `@aman_kumar_16`. Both native identifiers are `local.peoplememory.app`. The npm and Settings version is `1.0.0-beta.1`. Expo intentionally retains app version `1.0.0` under the `appVersion` runtime policy.

## Day-to-day development

1. Open the Windows checkout in VS Code and use a Command Prompt terminal at the repository root. Check `node -v` and `npm -v` against Node 26 and npm 11. Run `npm ci` on a fresh checkout or when switching operating systems. Each OS needs its own `node_modules` for platform-specific binaries.
2. Run `npm start` and keep Metro running. See [Expo Go networking](distribution.md). Linux developers can use the same npm commands.
3. For schema changes, run `npm run generate`, inspect the generated SQL and commit the migration, journal and bundled JSON together. Test upgrades with existing records.
4. Run `npm run check` locally. Before release, export iOS and Android and follow the [device checklist](testing.md). Commit and push the intended changes.

If database tests fail at the first PRAGMA, check the Node version in the same terminal. Node 22.14.0 lacks the SQLite statement APIs used by the test adapter. Select Node 26 to match CI.

## Automation boundary

[Mobile checks](../.github/workflows/check.yml) runs automatically on pushes and pull requests. The Ubuntu job checks out the ref, sets up Node 26 with npm caching, and runs these steps in order.

- `npm ci` installs the locked dependencies.
- `node bundle.mjs && git diff --exit-code src/migrations.json` checks the committed migration bundle against the SQL journal.
- `npm run check` runs TypeScript, ESLint and the Node tests.
- `npx expo install --check` checks SDK dependency alignment.
- `npx expo export --platform ios --platform android --max-workers 2` validates both bundles. The workflow does not upload them or publish to Expo.

Release preparation and delivery are manual. For Beta 1 the maintainer tagged the tested commit, exported both platforms locally and published those files with EAS Update using the preview environment and `expo-go-test` branch. The Expo branch is independent of Git branches. The GitHub push and remote CI followed publication. The release branch triggered verification of the exact tagged commit. A maintainer checked the update group, QR destination, platform downloads and hashes and shared the group-specific link. Each group has its own QR. No native build or store submission is part of this workflow.

## Outstanding issues

- GitHub reports both branches as unprotected. Neither a required review nor passing CI before publication is enforced. Check the exact release SHA before future uploads.
- Hosted download checks do not prove a successful device launch. Beta 1 was tested on a physical iPhone. The maintainer also completed V1 physical acceptance on iPhone.
- The private GitHub repository does not restrict the Expo QR. Anyone with the link may download the preview. Keep secrets and personal records out of release artifacts.
