# Edulectrical Check-In Tablet

An Expo app for a shared tablet. A teacher sets it up by scanning the QR code from **Tablet Setup**
on the website, and students then check in to that teacher's current class. Everything else
(accounts, passwords, history) is done on the website. To disconnect a tablet, the teacher uses
**Tablet Setup > Disconnect** there; **Change Teacher** on the tablet only scans a new teacher's QR. The app talks to the web project's server;
the full specification is `docs/TABLET_APP_PROMPT.md` in that project.

## Set up

1. Start the server in the web project (`docker compose up -d`).
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the computer's LAN address,
   for example `http://192.168.100.8:5001`. Do not use `localhost`: on a tablet that means the
   tablet. Restart Expo after changing it.
3. `npm install`

## Run in Expo Go

Put the tablet and the computer on the same Wi-Fi, run `npx expo start`, and open the project in
Expo Go.

## Try it

Run `docker compose exec app npm run db:seed` in the web project for demo accounts (password
`demo1234`). Sign in as `demo.teacher1` on the website, open Tablet Setup and scan the QR code.
Students 900001 to 900006 can check in by name and password, or with **My Check-in QR** from the
website.

## Browser demo

For showing the app on a shared screen:

```bash
npm run demo
```

Open the address it prints (`http://127.0.0.1:5100`) in Chrome and allow the camera. The webcam
scans the QR codes, so show them from a phone signed in to the website. The demo saves real check-ins
to the server in `.env`. It is not a way to run the tablet: use Expo Go or the APK for that.

## Build an APK

The server address is built into the APK. EAS builds take it from the variables stored in EAS, not
from your `.env` file, with one set for each build profile in `eas.json`.

Set up once:

```bash
npx eas-cli@latest login
npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value http://192.168.100.8:5001 --environment preview --visibility plaintext
npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value https://your-domain.com --environment production --visibility plaintext
```

Then build a test APK (`preview`) or the live one (`production`):

```bash
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

Check the stored address with `npx eas-cli@latest env:list --environment production`. Rebuild if a
server moves. Plain `http` is allowed for the local network; use `https` for a server reachable from
the internet.

## Checks

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```
