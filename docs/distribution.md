# Development and distribution

SDK 58 targets [Expo Go](https://expo.dev/go) on iPhone and Android as checked on 18 December 2026. Expo's [SDK 59 beta announcement](https://expo.dev/changelog/sdk-59-beta) describes the store transition. Recheck before testing. A physical iPhone needs the [matching store client](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/). Revalidate dependency versions with `npx expo install --check` and `npx expo-doctor`.

## WSL2 and iPhone

In this WSL2 Consomme environment run `npm run iphone` from the project in WSL. Keep that terminal open. Connect both devices to the same trusted Wi-Fi, allow Expo Go local network access and scan the printed QR with Camera. Stop with Ctrl+C. Metro uses WSL Node on loopback TCP 18081 with two workers. Windows node.exe on PATH forwards HTTP and WebSockets from TCP 8181 on the shared Wi-Fi IPv4 address, limited to its subnet. This assumes Windows can reach WSL via localhost and the WSL default interface shares the Windows Wi-Fi address. It does not configure the firewall or require a tunnel.

Expo SDK 58 probes wildcard then specific addresses on the same port. Consomme can reject the second bind even on a free port, causing a long scan ending in null. The launcher avoids those probes and the blocked Windows COM Surrogate listener. If the phone cannot load, open the printed address in Safari replacing exp:// with http:// and appending /status. Expect packager-status:running. Check guest Wi-Fi isolation and Windows Node inbound permissions if it times out. Use Windows curl.exe for host checks because WSL may route the shared IP to itself. For other WSL modes see [Microsoft networking guidance](https://learn.microsoft.com/en-us/windows/wsl/networking).

## Hosted previews

People Memory is linked to @aman_kumar_16/people-memory on EAS. The expo-go-test branch holds the SDK 58 test update for both platforms. EAS uses the appVersion policy with version 1.0.0. No production channel or native build was created.

Use the [Expo dashboard](https://expo.dev/accounts/aman_kumar_16/projects/people-memory/updates) to select a group and share its [Expo Go QR](https://docs.expo.dev/more/qr-codes/). The group URL targets a specific snapshot. It needs internet for the initial download and runs independently of Metro. Anyone with the link may download the code and assets. Never include secrets or personal data. Treat hosted and local Expo Go storage as separate and back up before switching.

Use a matching SDK 58 client. The hosted manifests, asset hashes and bundle contents were verified over HTTP for the first preview. Physical launch still needs testing. Expo Go previews do not exercise standalone update installation. Future native dependency changes may require new binaries. Removing an update group with `eas update:delete GROUP_ID` cannot recall downloaded copies.

The private [people-memory repository](https://github.com/Aman-kumar16/people-memory) uses main as its default branch. [Mobile checks](https://github.com/Aman-kumar16/people-memory/actions/workflows/check.yml) run on pushes, tags and pull requests.
