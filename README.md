# Prismatic Scanner App (React Native)

Single React Native app for hackathon operations with role-based modes:
- **Scanner Mode**: scan and validate entry QR codes
- **Admin Mode**: shortlist management and verification controls

> Constraint followed: this app integrates with existing website APIs and does **not** require website file changes.

## Implemented (Phase Start)

- Expo + TypeScript project scaffold
- Tactical dark theme (website-inspired)
- Secure role/key storage via `expo-secure-store`
- API layer for existing backend routes:
  - `POST /api/event/verify-qr`
  - `GET|POST|DELETE /api/admin/shortlist`
  - `POST /api/admin/shortlist/verify`
  - `POST /api/admin/shortlist/send-payment-email`
- Scanner screen (camera + QR verification)
- Admin screen (list/search/add/verify/resend/delete)
- Settings screen (switch role + store keys)

## Setup

1. Install dependencies:
   - `npm install`

2. Create env file:
   - Copy `.env.example` to `.env`

3. Run app:
   - `npm run start`

4. Launch target:
   - Android: `npm run android`
   - iOS: `npm run ios`

## Environment Variables

- `EXPO_PUBLIC_API_BASE_URL` (e.g. `https://prismatic2k26.vercel.app`)
- `EXPO_PUBLIC_DEFAULT_SCAN_KEY` (optional default)
- `EXPO_PUBLIC_DEFAULT_ADMIN_KEY` (optional default)

## Folder Structuren

- `src/core` -> theme + environment config
- `src/network` -> typed API client and contracts
- `src/features/scanner` -> QR scanner workflow
- `src/features/admin` -> shortlist/admin controls
- `src/features/auth` -> role and secure key state
- `src/components/ui` -> tactical reusable components

## Next Implementation Milestones

1. Add recent-scan local audit feed (persisted)
2. Add offline queue and retry sync
3. Add richer admin team detail view
4. Add role PIN guard and operator runbook
