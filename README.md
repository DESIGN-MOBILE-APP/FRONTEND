# Tesco Design CRM — Mobile App

React Native (Expo SDK 58) app for the Tesco Structures **Design CRM**. It reuses the existing
backend and database at **https://design.tescomanagement.com/api** — no separate backend, no
duplicated data. Roles: **Design Head** and **Design Team**, matching the web portal.

## Setup

```bash
cd "F:\DESIGN TESCO\DESIGN MOBILE APP\Frontend"
npm install
npx expo install react react-native @react-navigation/native @react-navigation/native-stack \
  @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context \
  @react-native-async-storage/async-storage expo-constants expo-status-bar \
  expo-image-picker expo-document-picker expo-file-system @expo/vector-icons react-native-gesture-handler
npx expo start -c
```

Open in **Expo Go** (SDK 58) by scanning the QR, or run on a device/emulator.

## Backend URL

Set in `app.json` → `expo.extra.apiUrl` (default `https://design.tescomanagement.com`). The API
client calls `<apiUrl>/api/...`. Change it there to point at a local backend (e.g.
`http://<your-ip>:5006`) during development.

## Login

Use the same credentials as the web Design portal (email / employee ID + password). The returned
`user.role` (`design_head` / `design_team`) drives the role-based navigation and permissions.

## What's implemented

- Secure JWT auth with session persistence (AsyncStorage), auto-login, 401 handling.
- Role-based bottom tabs (Head: Dashboard · Design Requests · Notifications · More; Team:
  Dashboard · My Tasks · Notifications · More).
- Dashboard with live figures derived from `/requests`.
- Design Requests list with search + the exact web status filters.
- Request detail with the real workflow: Head assign/approve/request-changes/reject; Team mark
  In Progress / submit for approval; comments; requirement & approved-file preview; timeline.
- New Design Request form with the exact web dropdown options.
- Notifications (list, mark read, mark all read).
- Profile (edit name, change password, logout).

## Build (APK / iOS)

Uses EAS Build:

```bash
npm i -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview   # APK
eas build -p ios --profile preview        # iOS (Apple account required)
```

## Dropdown options (kept identical to the web app)

See `src/constants.js` — Request From, Project Type, Design Type, Priority, Designation,
Document Category, Account Status, etc., all taken from the web portal's dropdown reference.
