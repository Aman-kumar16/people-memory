# Running People Memory in Expo Go

## Hosted preview

- [V1.0.0 QR](https://qr.expo.dev/eas-update?projectId=c8086c00-c55b-44c7-8993-76f120e111de&groupId=a179ec50-e47b-49b6-86c7-cc705b473599)
- [Expo updates](https://expo.dev/accounts/aman_kumar_16/projects/people-memory/updates)

Use an [Expo Go](https://expo.dev/go) client compatible with SDK 58. The first download needs internet. Hosted previews run independently of the developer's computer. Anyone with the QR link can download the application code and assets. Notebook records stay on the device unless the user exports a copy.

| Destination | Selection |
| --- | --- |
| V1 group | The published [V1 bundles](v1.md) for iOS and Android |
| [Beta 1](beta-1.md) | Historical group on `expo-go-test` |

See [device results](testing.md#v1-device-results) for the tested preview. Follow the [safe testing guide](testing.md#safe-local-testing) before switching between hosted and local sessions.

## Local development

Run `npm start` in Command Prompt from the project root. The `npm run iphone` shortcut runs the same command. Keep Metro running and press Ctrl+C when finished.

Connect the phone and computer to the same trusted Wi-Fi. Allow Expo Go local network access and scan the terminal QR with Camera on iPhone or Expo Go on Android.

If loading stalls, open `http://IP:PORT/status` on the phone using the address Metro printed. Expect `packager-status:running`. Check for guest network isolation, a VPN selecting another adapter or Windows Firewall blocking Node.js on the private network. For a client mismatch, see [Expo's version guidance](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/).

## Publishing a preview

The project ID, owner, update URL and runtime policy in [app.json](../app.json) identify the Expo project and compatible updates. The QR code opens a specific release group. Anyone with the link can download the preview. Publishing requires an authorized Expo account.

Run `npx expo config --type public` to inspect the client configuration. Keep credentials, signing keys and personal records out of the repository, app configuration and client environment variables. [Expo explains which settings are available at runtime](https://docs.expo.dev/workflow/configuration/).

Before publishing a fork, check that the project ID, owner, update URL and preview links all point to the fork's Expo project.

The [CI workflow](../.github/workflows/check.yml) validates exports. A maintainer publishes approved bundles using [EAS Update](v1.md). See the [Expo QR reference](https://docs.expo.dev/more/qr-codes/) for update group links.
