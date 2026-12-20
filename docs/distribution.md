# Development and distribution

SDK 58 targets [Expo Go](https://expo.dev/go) on iPhone and Android as checked on 18 December 2026. Expo's [SDK 59 beta announcement](https://expo.dev/changelog/sdk-59-beta) describes the store transition. Recheck before testing. A physical iPhone needs the [matching store client](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/). Revalidate dependency versions with `npx expo install --check` and `npx expo-doctor`.

## Local Expo Go on Windows

Run `npm start` in Command Prompt from the project root. The existing `npm run iphone` shortcut runs the same command. Metro runs directly on Windows without a forwarding process. Keep the terminal open and press Ctrl+C to stop.

Connect the computer and phone to the same trusted Wi-Fi. Allow Expo Go local network access and scan the QR with Camera on iPhone or Expo Go on Android. If loading fails, use the IP and port printed by Expo to open `http://IP:PORT/status` on the phone. Expect `packager-status:running`. Check for guest network isolation, a VPN selecting the wrong adapter or Windows Firewall blocking Node.js on the private network.

## Hosted previews

People Memory is linked to @aman_kumar_16/people-memory on EAS. The [V1 release procedure](v1.md) uses expo-go-stable. The expo-go-test branch holds the SDK 58 test update for both platforms. EAS uses the appVersion policy with version 1.0.0. No production channel or native build was created.

Use the [Expo dashboard](https://expo.dev/accounts/aman_kumar_16/projects/people-memory/updates) to select a group and share its [Expo Go QR](https://docs.expo.dev/more/qr-codes/). The group URL targets a specific snapshot. It needs internet for the initial download and runs independently of Metro. Anyone with the link may download the code and assets. Never include secrets or personal data. Local and hosted sessions may share records and PIN state. Follow the [safe local testing steps](testing.md) before switching.

Use a matching SDK 58 client. The hosted manifests, asset hashes and bundle contents were verified over HTTP for the first preview. Beta 1 was tested on a physical iPhone. Android acceptance is pending. Expo Go previews do not exercise standalone update installation. Future native dependency changes may require new binaries. Removing an update group with `eas update:delete GROUP_ID` cannot recall downloaded copies.

The private [people-memory repository](https://github.com/Aman-kumar16/people-memory) uses main as its default branch. [Mobile checks](https://github.com/Aman-kumar16/people-memory/actions/workflows/check.yml) run on pushes, tags and pull requests.
