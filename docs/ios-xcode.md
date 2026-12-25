# MitroEvents on an iPhone using Xcode

This workflow builds and installs the app directly from a Mac onto your iPhone.
It does not use TestFlight, App Store Connect, or EAS Build.

## Open the included Xcode project

The native `ios/` project is permanently included in this repository alongside
the Expo SDK 58 app. On the Mac, choose **Xcode > File > Open** and select:

```text
ios/MitroEvents.xcworkspace
```

You can also double-click that workspace in Finder. Use the workspace rather
than `MitroEvents.xcodeproj`, because it includes the CocoaPods dependencies.
Install those dependencies once using the setup below before the first build.
Keep the whole repository on the Mac: Xcode also uses `src/`, assets, and the
installed `node_modules` outside `ios/`.

Expo Go still works with `npm start`. The Xcode project builds the same app;
there is no separate copy of the screens to maintain.

## Prepare the Mac

- Use a Mac that supports **Xcode 26.4 or newer**; install Xcode and its iOS
  platform support, open it once, and finish its setup.
- In **Xcode > Settings > Locations**, select the installed Xcode under
  **Command Line Tools**.
- Use **Node.js 22.13+ within 22.x**, or **24.3+ within 24.x**.
- Have CocoaPods available (`pod --version`). Expo prebuild uses CocoaPods to
  install the native iOS dependencies and may offer to install the tool if it
  is missing.
- Use an iPhone running **iOS 16.4 or newer**, a USB cable, and your Apple account.

Clone or copy this repository to the Mac and open Terminal in its root folder
(the folder containing `package.json`). Install the existing locked dependencies:

```bash
npm ci
```

Before building, set up the project's private local Supabase environment on that
Mac using `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Use the
publishable/anon key only. The local `.env` is ignored by Git and does not come
with a clone; never commit it or use a `service_role` key. Expo includes the
public values in the app at build time, so rebuild after changing them.

Install the native dependencies inside the included iOS project:

```bash
cd ios
pod install
cd ..
```

Wait for CocoaPods to finish successfully, then open the workspace:

```bash
npm run ios:xcode
```

The open command runs `xed ios`, which opens the same included workspace.
The native files have been generated and checked structurally; compilation,
CocoaPods resolution, and device signing must be verified on the Mac.

## Sign and install on the iPhone

1. In **Xcode > Settings > Apple Accounts** (called **Accounts** in some versions),
   sign in to your Apple account. A free account appears as a **Personal Team**.
2. Connect and unlock the iPhone. Accept **Trust This Computer** if asked.
3. Enable **Settings > Privacy & Security > Developer Mode** on the iPhone when
   prompted, then restart and confirm. If the setting is missing, connect the
   phone to Xcode first and check again.
4. In Xcode, select the **MitroEvents** project, then its **MitroEvents** app
   target. Under **Signing & Capabilities**, enable **Automatically manage
   signing**, select your team, and apply it to the **Release** configuration.
   The configured bundle identifier is `com.mitroevents.app`.
5. If Apple says that identifier is unavailable for your team, choose a unique
   identifier in `app.json` under `expo.ios.bundleIdentifier`, then run
   `npm run ios:prepare` again and reopen the workspace. Select your team again
   if necessary.
6. Select your connected iPhone as the run destination beside the **MitroEvents**
   scheme. For a simulator, select an iPhone simulator instead; signing is not
   required for the simulator.
7. The included shared scheme already uses **Release** for Run. Confirm this
   under **Product > Scheme > Edit Scheme > Run > Info**. Release bundles the
   current JavaScript and assets inside the app so it can open without a running
   development server.
8. Choose **Product > Run** (**Cmd+R**). Wait for compilation and installation.
   If iOS asks you to trust the developer, follow the prompt under
   **Settings > General > VPN & Device Management**, then run again.

After signing is configured, you can also compile and install a Release build
from Terminal, selecting the connected iPhone when asked:

```bash
npm run ios:device
```

This is different from `npm run ios`, which keeps the existing Expo Go workflow.

## Keep developing and reinstall later

1. Continue editing the Expo app and testing with `npm start` and Expo Go.
2. Bring the latest project changes to the Mac. For UI and TypeScript changes,
   open the same `ios/MitroEvents.xcworkspace`, select the iPhone, and run again.
   The Release build bundles the latest source on each build.
3. If `package-lock.json` changed, update the Mac's JavaScript dependencies with
   `npm ci`. If native packages, `app.json` native settings, or config plugins
   changed, run `npm run ios:prepare` on the Mac to sync the native files and
   CocoaPods before building.
4. Commit the updated native source and `ios/Podfile.lock` after the first
   successful CocoaPods installation. Keep `Pods/`, build outputs, local signing
   overrides, and Xcode user settings out of Git.

The native project stays in Git. Avoid `prebuild --clean` for routine updates:
it deletes and regenerates the native project, including local signing choices
and the shared scheme. When `ios/` is present, EAS Build also uses it directly,
so native configuration changes must be synced before an iOS EAS build.

## Check the installed app

Stop the app in Xcode, disconnect the cable, stop any Metro/Expo development
server, and open **MitroEvents** from the iPhone home screen. Check the events
list, a category filter, and an event's details. Keep internet access available
for Supabase data; a Release build removes the development-server requirement,
not the app's need for its backend.

## Signing limits and sharing

- With a free **Personal Team**, provisioning expires **seven days** after
  issuance. Rebuild and reinstall from Xcode to continue testing. Apple also
  limits the number of personal devices and installed test apps.
- For sharing a signed **`.ipa`** with other registered iPhones without
  TestFlight, use **Ad Hoc distribution** with an Apple Developer Program
  membership and a provisioning profile containing those devices' UDIDs.
  An `.ipa` needs appropriate signing and provisioning for the receiving device;
  it cannot be installed on arbitrary iPhones like an Android APK.

References: [Expo SDK 58 requirements](https://docs.expo.dev/versions/v58.0.0/),
[Expo local compilation](https://docs.expo.dev/guides/local-app-development/),
[Expo opening Xcode](https://docs.expo.dev/debugging/runtime-issues/),
[Apple Personal Team limits](https://developer.apple.com/help/account/basics/about-your-developer-account),
and [Apple distribution to registered devices](https://help.apple.com/xcode/mac/current/en.lproj/dev7ccaf4d3c.html).
