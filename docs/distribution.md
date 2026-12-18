# Development and distribution

SDK 58 targets [Expo Go](https://expo.dev/go) on iPhone and Android as checked on 18 December 2026. Expo's [SDK 59 beta announcement](https://expo.dev/changelog/sdk-59-beta) describes the store transition. Recheck before testing. A physical iPhone needs the [matching store client](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/). Revalidate dependency versions with `npx expo install --check` and `npx expo-doctor`.

## WSL2 and iPhone

Use the Linux filesystem and a trusted private Wi-Fi network shared by PC and phone. Grant Expo Go local network access. Run `npm start` and keep Metro running. On Windows 11 22H2 or newer, [mirrored networking](https://learn.microsoft.com/en-us/windows/wsl/networking) makes LAN access easier. Set networkingMode=mirrored under [wsl2] in %UserProfile%\.wslconfig and restart WSL after saving work. Allow only the Metro TCP port (usually 8081) from the private LAN through Windows and Hyper-V firewalls. Check http://WINDOWS-LAN-IP:8081/status in Safari for packager-status:running. If Metro advertises a virtual address, set REACT_NATIVE_PACKAGER_HOSTNAME to the reachable Windows LAN IP before starting it.

With default NAT use a Windows TCP port proxy bound to the private LAN IP forwarding that port to the current WSL IP from `wsl hostname -I`. Refresh after IP changes and remove the rule after testing. Alternatively [Expo CLI tunnelling](https://docs.expo.dev/more/expo-cli/#tunneling) via `npx expo start --go --tunnel` needs internet, an external tunnel helper and a running Metro. Treat the URL as public. No firewall or tunnel changes were made here.

## Hosted previews

[EAS Update](https://docs.expo.dev/build/updates/) hosts a bundle and assets independently of Metro. It requires a publisher Expo account, linked project and network for download. [QR links](https://docs.expo.dev/more/qr-codes/) can target Expo Go for eligible matching SDK updates, but normal runtimeVersion updates cannot load in Expo Go. Do not promise anonymous iPhone sharing. Private dashboard access requires authorised users and a QR code does not grant project access. Treat bundle URLs as shareable and keep secrets and real records out of them.

For dependable server-free previews use a compatible installed development or internal build. Once authorised, choose permanent app IDs, configure signing, install expo-updates via Expo CLI, link the project and run EAS update:configure. Build for the chosen channel and runtime before publishing matching JS updates. Native dependency changes need another compatible binary. Android testers can install an internal APK. Physical iOS distribution typically requires Apple Developer membership and provisioning or TestFlight. No remote project, credentials, update channel or publication was configured. Exported Hermes bundles alone are not installable apps.

GitHub Actions runs on push and pull request. The workspace started with no Git remote. No repository was created online.
