Build the student side of our QR attendance system in this Expo app. The scope is two features only: **Check-In** and **Student Sign-In**. No teacher or admin screens.

## Context

- This is a fresh `create-expo-app` project (Expo SDK 58, Expo Router, TypeScript). Follow `AGENTS.md`: read the versioned Expo docs before using any Expo API, and add packages with `npx expo install`.
- The existing web system is in `../QR-Code-Attendance-System`. It is the reference for behaviour and design. **Read it, but do not edit it.** Useful files: `server.ts` (the API), `src/components/StudentPortal.tsx` (check-in), `src/components/LoginPage.tsx` (sign-in).
- The app talks to the existing REST API. Do not invent endpoints, mock data, or change the backend. If something is impossible with the current API, say so.
- Remove the starter template content (Explore tab, demo components) once it is unused.
- Target Android and iOS. Web is out of scope (the API sends no CORS headers).

## API connection

- Base URL from `EXPO_PUBLIC_API_URL` in `.env` (example: `http://192.168.100.8:5001`). Never use `localhost`: on a phone that means the phone.
- JSON in, JSON out. Responses are `{ success, ... }` or `{ success: false, error }`. Show `error` to the user.
- Authenticated calls send `Authorization: Bearer <token>`. Keep the token in `expo-secure-store`. Never store passwords.
- Photo fields may be a relative path (`/api/photos/...`, prefix the base URL), a `data:` URI, or empty.
- If a request fails or the server is unreachable, never show success.
- Ten failed password attempts return HTTP 429 for 15 minutes. Show the message, do not retry automatically.

## Endpoints to use

**`GET /api/state/public`** (no auth) feeds the check-in dropdowns. Refresh on screen focus and pull-to-refresh.

```ts
{
  success: true,
  subjects: { id, name, teacherId, teacher: { id, name, photo } | null }[],
  sections: {
    id, name, room, teacherId, subjectId, startTime, endTime, absentCutoffTime,
    teacher: { id, name, photo } | null,
    subject: { id, name, teacherId } | null,
    schedules: { id, date, room, startTime, endTime, absentCutoffTime }[]
  }[],
  students: {
    id, name, teacherId, subjectId, sectionId,
    sectionName, subjectName, roomName,   // the string "None" when unassigned
    teacher: { id, name, photo } | null
  }[]
}
```

**`POST /api/attendance/scan`** (no auth) records Time In or Time Out.

```ts
{
  studentId: string,        // students[].id from the public state
  password: string,         // required for both In and Out
  sectionId: string,
  qrData: JSON.stringify({ type: 'In' | 'Out', sectionId }),
  qrToken?: string,         // only if a teacher QR was scanned and it still matches the section and type
  capturedPhoto: 'data:image/jpeg;base64,...'
}
// 200: { success: true, photoUrl, record: { id, date, time, type, status, photoUrl } }
// 401: { success: false, error: 'Invalid password!' }
// 400: invalid or wrong-type QR, no section, bad photo format
```

**`POST /api/auth/login`**: `{ username: <student ID or full name>, password, role: 'student' }`

```ts
{
  success: true, token, mustChangePassword: boolean,
  user: {
    id,          // the 6-digit student ID
    recordId,    // matches students[].id in the public state
    studentCode, name, photoUrl, role: 'student',
    sectionName, subjectName, roomName
  },
  teacher: { id, name, photoUrl, sectionName, subjectName, roomName, schedules } | null,
  section, subject
}
```

**`GET /api/auth/me`** (auth): same `user`, `teacher`, `section`, `subject`. Use it to restore the session. On 401, sign out.

**`POST /api/auth/change-password`** (auth): `{ currentPassword, newPassword }`. Minimum 6 characters, and not the student ID.

**`POST /api/auth/forgot-password`**: `{ identifier: <student ID or full name> }`. This creates a request that the admin must approve. The admin then gives the student a 6-digit code that lasts 15 minutes.

**`POST /api/auth/reset-password`**: `{ studentCode, code, newPassword }`

**`POST /api/auth/logout`** (auth), then delete the token.

## Check-In screen (works without signing in, like the web)

Title "Student Attendance Portal", subtitle "Developed by BIT,ELECTRICAL STUDENT".

1. Attendance type: **Time In** / **Time Out**.
2. **Scan QR** with the camera (`expo-camera` barcode scanning), or **Upload QR Image** if the SDK 58 docs support decoding from an image on both platforms.
3. Dropdowns in this order, each disabled until the previous one is chosen: **Teacher**, **Section**, **Subject**, **Name**.
   - Teachers come from `sections[].teacher` (no duplicates).
   - Sections are those of the chosen teacher.
   - Names are students whose `teacherId` and `sectionId` match.
   - Show "-- Select Teacher First --" and "-- No Assigned Student for Teacher --" as the web does.
4. **Proceed to Photo Capture**: front camera, **Capture Attendance Photo**, allow retake. Resize to about 640 px wide, JPEG quality 0.75.
5. Password field, then **Submit Time In** / **Submit Time Out**.

A teacher QR contains this JSON:

```ts
{ system: 'KHLARESKWELA_ATTENDANCE_QR', token, mode: 'TIME_IN' | 'TIME_OUT',
  teacherId, sectionId, sectionName, subjectId }
```

Reject anything else. A valid scan fills teacher, section and subject (never the student name), sets the type from `mode`, shows "QR accepted: <section> (Time-In/Out)", and sends `token` as `qrToken`. QR is optional: manual selection also works.

Rules to copy from the web:

- One Time In and one Time Out per student, section and day. Time Out stays locked until Time In is done. **The server does not enforce this**, so keep these locks on the device (AsyncStorage).
- Punctuality message after submitting: take today's entry in `section.schedules` (else the first, else `section.startTime`). A Time In after the start time is late: red card "Please don't be late!". Otherwise green card "Keep it up!". The server stores every record as "Present", so this is display only.
- If the user is signed in, preselect their own teacher, section, subject and name (match `user.recordId`).

## Sign-In screen

- "Sign In" heading, field "STUDENT ID NUMBER OR FULL NAME", password with show/hide, "Forgot Password?", button label "Signing In..." while loading.
- If `mustChangePassword` is true, show "Set Your Personal Password" (new and confirm) and do not enter the app until it succeeds.
- "Recover Student Account": request, then enter the admin's code and a new password.
- Signed-in view: photo, name, student ID, teacher, section, subject, room, and Sign Out.
- There is **no student attendance history endpoint**. Do not build a history screen.
- Skip the web's face verification step. It is switched off on the server.

## Design

Match the web app. App name "EDULECTRICAL-ATTENDANCE-SYSTEM", footer "CTU Pinamungajan Campus • Edulectrical Attendance System". Copy `public/Ctulogo.jpg` (logo) and `public/900332001_2170304707029405_3282073779059589943_n.jpg` (background for Check-In and Sign-In) from the web project into `assets/images/`.

Put these in `src/constants/theme.ts` and use only these:

| Use | Colour |
|---|---|
| Check-in card (always dark) | `#0d1322` |
| Inputs and inactive buttons | `#131b2e` |
| Input border / divider | `#334155` / `#1e293b` |
| Primary button / focus | `#4f46e5` / `#6366f1` |
| Accent text | `#a5b4fc` |
| Text / muted / disabled | `#cbd5e1` / `#94a3b8` / `#64748b` |
| Success | `#059669` |
| Warning (Time Out, "Already have attendance?") | `#f59e0b` |
| Error | `#fb7185` |
| Sign-in card, light | `#ffffff`, fields `#f9fafb`, border `#e5e7eb`, text `#111827` |
| Sign-in card, dark | `#111827`, fields `#1f2937`, border `#374151`, text `#ffffff` |

Fonts: Inter for body, Space Grotesk for headings, JetBrains Mono for codes and times. Large rounded corners (16 for fields and buttons, 24 for cards), bold small labels.

## How to work

1. Read the reference files and propose a short plan and folder structure first.
2. Build in this order: API client and types, Sign-In, Check-In, QR scanning.
3. Handle camera permission denied, empty lists, loading and offline states.
4. Run `npx tsc --noEmit` and `npx expo lint` before saying it is done.
5. Finish by telling me how to run it on my phone and exactly what you could not test.
