# Development and distribution

SDK 58 targets [Expo Go](https://expo.dev/go) on iPhone and Android as checked on 18 December 2026. Expo's [SDK 59 beta announcement](https://expo.dev/changelog/sdk-59-beta) describes the store transition. Recheck before testing. A physical iPhone needs the [matching store client](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/). Revalidate dependency versions with `npx expo install --check` and `npx expo-doctor`.

## WSL2 and iPhone

In this WSL2 Consomme environment run `npm run iphone` from the project in WSL. Keep that terminal open. Connect both devices to the same trusted Wi-Fi, allow Expo Go local network access and scan the printed QR with Camera. Stop with Ctrl+C. Metro uses WSL Node on loopback TCP 18081 with two workers. Windows node.exe on PATH forwards HTTP and WebSockets from TCP 8181 on the shared Wi-Fi IPv4 address, limited to its subnet. This assumes Windows can reach WSL via localhost and the WSL default interface shares the Windows Wi-Fi address. It does not configure the firewall or require a tunnel.

Expo SDK 58 probes wildcard then specific addresses on the same port. Consomme can reject the second bind even on a free port, causing a long scan ending in null. The launcher avoids those probes and the blocked Windows COM Surrogate listener. If the phone cannot load, open the printed address in Safari replacing exp:// with http:// and appending /status. Expect packager-status:running. Check guest Wi-Fi isolation and Windows Node inbound permissions if it times out. Use Windows curl.exe for host checks because WSL may route the shared IP to itself. For other WSL modes see [Microsoft networking guidance](https://learn.microsoft.com/en-us/windows/wsl/networking).

## Hosted previews

[EAS Update](https://docs.expo.dev/build/updates/) hosts a bundle and assets independently of Metro. It requires a publisher Expo account, linked project and network for download. [QR links](https://docs.expo.dev/more/qr-codes/) can target Expo Go for eligible matching SDK updates, but normal runtimeVersion updates cannot load in Expo Go. Do not promise anonymous iPhone sharing. Private dashboard access requires authorised users and a QR code does not grant project access. Treat bundle URLs as shareable and keep secrets and real records out of them.

For dependable server-free previews use a compatible installed development or internal build. Once authorised, choose permanent app IDs, configure signing, install expo-updates via Expo CLI, link the project and run EAS update:configure. Build for the chosen channel and runtime before publishing matching JS updates. Native dependency changes need another compatible binary. Android testers can install an internal APK. Physical iOS distribution typically requires Apple Developer membership and provisioning or TestFlight. No remote project, credentials, update channel or publication was configured. Exported Hermes bundles alone are not installable apps.

GitHub Actions runs on push and pull request. The workspace started with no Git remote. No repository was created online.
