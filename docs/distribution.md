# Running People Memory in Expo Go

## Hosted preview

- [1.0.1 QR](https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&groupId=64d1429d-266b-464e-97b2-b626f46bb6ad)
- [Expo updates](https://expo.dev/accounts/aman_kumar_16/projects/people-memory/updates)

Use an [Expo Go](https://expo.dev/go) client compatible with SDK 58. The first download needs internet. Hosted previews run independently of the developer's computer. Anyone with the QR link can download the application code and assets. Notebook records stay on the device unless the user exports a copy.

| Destination | Selection |
| --- | --- |
| Stable | [1.0.1](v1.0.1.md) for iOS and Android |
| Previous stable | [1.0.0](v1.md) for iOS and Android |
| [Beta 1](beta-1.md) | Historical group on `expo-go-test` |

Scan the QR for the version you want. Each QR opens a specific EAS update group. If Expo Go opens an older entry from Recents, scan the new QR and check the version in Settings. Follow the [safe testing guide](testing.md#safe-local-testing) before switching versions.

## Local development

Run `npm start` in Command Prompt from the project root. The `npm run iphone` shortcut runs the same command. Keep Metro running and press Ctrl+C when finished.

Connect the phone and computer to the same trusted Wi-Fi. Allow Expo Go local network access and scan the terminal QR with Camera on iPhone or Expo Go on Android.

If loading stalls, open `http://IP:PORT/status` on the phone using the address Metro printed. Expect `packager-status:running`. Check for guest network isolation, a VPN selecting another adapter or Windows Firewall blocking Node.js on the private network. For a client mismatch, see [Expo's version guidance](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).

## Publishing a preview

The project ID, owner, update URL and runtime policy in [app.json](../app.json) identify the Expo project and compatible updates. The QR code opens a specific release group. Anyone with the link can download the preview. Publishing requires an authorized Expo account.

Run `npx expo config --type public` to inspect the client configuration. Keep credentials, signing keys and personal records out of the repository, app configuration and client environment variables. [Expo explains which settings are available at runtime](https://docs.expo.dev/workflow/configuration/).

Before publishing a fork, check that the project ID, owner, update URL and preview links all point to the fork's Expo project.

1. Test the feature branch with Metro and Expo Go, then merge the approved pull request to `main`.
2. Set the package, lockfile and Expo app versions to the release version. With the `appVersion` policy, the Expo app version also sets the EAS runtime version.
3. Run the [release checks](development-workflow.md#continuous-integration) and export both native bundles. Commit the version bump, create an annotated version tag and push both `main` and the tag. Confirm that GitHub Actions passed for the exact tagged commit.
4. Publish the verified `dist` directory from the tagged checkout to the EAS branch `expo-go-stable`. The [1.0.1 release notes](v1.0.1.md#publish-command) show the exact command. Each successful publish creates an update group.
5. Generate a [QR for the new group](https://docs.expo.dev/more/qr-codes/#update-by-group-id). Verify both platform manifests and bundle hashes. Record the phone check separately in [testing.md](testing.md), including whether the QR opens with Metro stopped. Keep previous release links pinned to their original groups.

The Git tag identifies the source. The EAS branch is the publishing destination, and the QR identifies the hosted update group users open in Expo Go.
