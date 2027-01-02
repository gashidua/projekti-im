# Welcome to your Expo app 👋

## Shqip and English

Run `supabase/event_english_translation.sql` in the Supabase SQL Editor after
`eventet_aktive.sql`. The event form requires Albanian and English titles and
descriptions. Existing events without an English translation show their original
text until an administrator adds the translation. Language preferences are
stored on the device.

Run the language tests with `node --experimental-strip-types --test tests/language.test.mjs`.

## Places to Visit

Run `supabase/places.sql` in the Supabase SQL Editor after
`supabase/event_admin_roles.sql`. It creates the places table, a public
photo bucket and policies restricting changes to administrators. Place names
and descriptions are entered in both languages. Select a location suggestion
to store the coordinates used for Google Maps directions.

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npm start
   ```

   `npm start` opens Expo Go through an ngrok tunnel so phones can reach the development
   server even when Wi-Fi isolation or the Windows firewall blocks a LAN connection.
   Keep the terminal running; use the sharing QR below for colleagues.
   both the computer and phone need internet access. Tunnel connections can be
   slower than LAN and depend on ngrok being available. The tunnel URL is public;
   use `npm run start:lan` when you only need access from your private network.

   The provider is explicit (`--tunnel ngrok`) because SDK 58 otherwise defaults
   to an Expo tunnel, which has separate account/project access requirements.

   The tunnel requires `@expo/ngrok@^4.1.0`. If Expo prompts to install it, approve
   only if you want to install that development tool. If it is already installed
   locally or globally, Expo uses the existing installation.

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

### Share with colleagues: show instructions before opening Expo Go

With `npm start` still running, open a second terminal in this project and run:

```bash
npm run share
```

If Expo uses a different port (for example 8082), run `npm run share -- 8082`
(`npm.cmd run share -- 8082` in PowerShell).
Share this command's QR or link. Colleagues scan it with the phone's **Camera**
and open it in their **browser**, then tap **Hap në Expo Go**.
It shows Albanian SDK/OS/account instructions immediately, limits the connection
check to eight seconds, and shows troubleshooting after 15 seconds or on return
from Expo Go. It does not download the React Native bundle to display this page.

The normal Expo terminal QR opens Expo Go directly and bypasses these instructions.
An app cannot replace Expo Go's own loading/error screen before its JavaScript
has started. The launch page cannot detect the installed Expo Go version or prove
that the app opened; it provides actionable guidance rather than guessing a cause.

### If the QR code does not open the app

- Use Expo Go compatible with **SDK 58**. Older Expo Go versions cannot run this
  project; this SDK supports **iOS 16.4+** and **Android 7+**.
- On a physical iPhone, sign in to Expo CLI (`npx expo login`) and Expo Go with the
  **same Expo account**, as required by Expo Go. Scan with the iPhone Camera and
  open the link in Expo Go. On Android, scan from inside Expo Go.
- Use a supported Node.js version on the computer: **22.13+ in the 22.x line** or
  **24.3+ in the 24.x line**. Node 23 is outside the supported versions of the
  installed Expo and React Native packages.
- To discard a stale Metro cache, stop the server with `Ctrl+C`, run
  `npm run start:clear`, and scan the new QR code instead of reopening an old link.
- If the tunnel service cannot connect, run `npm run start:lan` with both devices
  on the same private Wi-Fi. Allow Node.js through the Windows firewall on that
  network and allow Expo Go local-network access in iOS Settings. Guest/public
  Wi-Fi can block devices from reaching each other.
- `npm run android` opens a connected Android device or emulator;
  `npm run ios` opens an iOS simulator and requires macOS/Xcode. For a physical
  iPhone from Windows, use `npm start` and scan the QR code.
- Expo Go loads this project from the development server, so the computer and
  terminal must stay running. Opening the app independently requires a standalone
  build; a QR code does not provide that installation.

See the [Expo connection guide](https://docs.expo.dev/get-started/start-developing/),
[tunnel documentation](https://docs.expo.dev/more/expo-cli/#tunneling), and
[SDK 58 device requirements](https://docs.expo.dev/versions/v58.0.0/#support-for-android-and-ios-versions).

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Administrator and client accounts

1. In the Supabase dashboard, copy the User ID of each existing administrator from **Authentication → Users**. Set the admin role in the SQL Editor for each of those accounts, replacing `ADMIN_USER_UUID` with its User ID.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where id = 'ADMIN_USER_UUID'::uuid;
   ```

2. Run [event_admin_roles.sql](supabase/event_admin_roles.sql) in the SQL Editor after `j6_pronari.sql` and `event_crud.sql`. Administrators can publish events and edit or delete the events they own.
3. Deploy the `create-client` Edge Function from this checkout using the [Supabase CLI](https://supabase.com/docs/guides/functions/deploy).

   ```bash
   supabase functions deploy create-client --project-ref YOUR_PROJECT_REF
   ```

4. In Supabase Auth, enable email sign-up and set the Site URL for confirmation links. Set up custom SMTP to deliver confirmations to clients. Enable **Require current password when changing password** so Supabase also enforces verification for direct Auth requests. [Supabase email sign-up](https://supabase.com/docs/guides/auth/passwords), [SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp), [password settings](https://supabase.com/docs/guides/auth/password-security).

### Test on a phone

1. Run `npm start`, scan the QR code with Expo Go, and sign in again with an administrator account so it loads the updated role. Publish a future event from **Shto event** and find it in **Eventet e mia**.
2. Open **Profili → Shto klient** in your test project and create `klient.demo1@example.com` and `klient.demo2@example.com` with different temporary passwords. Sign in with each one and open the new event from **Eventet**.
3. Open **Profili → Ndrysho fjalëkalimin**. Try a wrong current password, then try the correct one with matching new passwords. Sign out and sign back in with the new password.
4. In **Profili → Hyr ose krijo llogari → Krijo llogari**, use a separate email you can receive. Open Supabase's confirmation link if requested and return to the app to sign in as a client.

## Install on an iPhone with Xcode (without TestFlight)

The native iOS project is included in this repository. In Xcode, choose
**File > Open** and select **`ios/MitroEvents.xcworkspace`**. Keep the whole
repository on the Mac because the native project builds the same app from
`src/` and its assets. Expo Go remains available through `npm start`.

Follow the [Mac and Xcode setup guide](docs/ios-xcode.md) for the first dependency
setup, private Supabase environment, and Apple signing team. On a new Mac, run:

```bash
npm ci
cd ios
pod install
cd ..
npm run ios:xcode
```

The shared Run scheme uses **Release** to include the current JavaScript bundle
so the installed app opens without Expo Go or a running development server.
For later UI and TypeScript changes, update the project on the Mac and build
again in the same workspace. After changing native dependencies or config
plugins, run `npm run ios:prepare` on the Mac and commit the updated native files.
A free Apple **Personal Team** supports testing on your own iPhone; its provisioning
expires after seven days and requires rebuilding and reinstalling.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
