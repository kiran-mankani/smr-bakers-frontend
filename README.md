# Mart App (React Native · Expo)

Android/iOS app for the Mart backend (`../backend`). One app, two journeys:
**customers** shop and track orders, and **admins** run the store. The role is
picked automatically from the logged-in account.

**Stack:** Expo SDK 57, Expo Router (file-based navigation), TypeScript,
TanStack Query (server state), Zustand (client state), Axios, expo-secure-store.

## Getting started

```bash
cd frontend
cp .env.example .env      # set EXPO_PUBLIC_API_URL
npm install
npm start                 # press "a" for Android emulator, or scan the QR with Expo Go
```

`EXPO_PUBLIC_API_URL` is the backend origin, without `/api/v1`:

| Where the app runs | Value |
|---|---|
| Android emulator | `http://10.0.2.2:5000` |
| Physical phone (same Wi-Fi as your PC) | `http://<your-PC-LAN-IP>:5000` |
| Production build | `https://api.your-domain.com` (set in `eas.json`) |

| Script | What it does |
|---|---|
| `npm start` | Dev server (Expo Go or a dev build) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (`eslint-config-expo`, including React Compiler rules) |
| `npm run doctor` | `expo-doctor` dependency/config checks |
| `npm run build:android:preview` | Installable APK for testing (EAS) |
| `npm run build:android:production` | Play Store `.aab` (EAS) |

## Project structure

```
src/
  app/                      Routes only. Every file is a screen (Expo Router)
    _layout.tsx             Providers + role-based guards (Stack.Protected)
    (auth)/                 login, signup, verify-otp, forgot/reset password
    (customer)/             Customer + guest area
      (tabs)/               Home · Categories · Cart · Orders · Account
      products, product/[id], checkout, payment, order/[id],
      wishlist, addresses/
    admin/                  Admin area (only reachable by role=admin)
      (tabs)/               Dashboard · Orders · Products · Manage
      order/[id], product/edit, categories, category/edit, coupons,
      coupon/edit, customers, customer/[id], inventory, reviews, broadcast
    notifications, profile, change-password   Shared by both roles
  features/<domain>/        Domain logic, grouped by feature
    api.ts                  Typed endpoint calls
    hooks.ts                React Query hooks (caching, invalidation, toasts)
    components/             Components specific to that domain
  components/ui/            Design system: Button, TextField, Card, Badge, Sheet, Toast…
  components/common/        App-wide composites (navigation options, SignInPrompt)
  api/                      Axios client (token refresh, error normalising), query client + keys
  store/                    Zustand auth session
  theme/                    Colour, spacing, radius and typography tokens
  types/api.ts              Types mirroring the backend models
  utils/                    Formatting, validation, status labels, secure storage
```

**Conventions**
- Screens in `src/app` stay thin: they compose feature hooks and UI components.
- All HTTP calls go through `features/*/api.ts`. Screens never call axios directly.
- Each mutation updates or invalidates exactly the cache it affects (see `queryKeys`).
- Styling uses tokens from `src/theme`. Don't hard-code colours in screens.

## How key flows work

**Auth.** Access and refresh tokens are kept in the Android Keystore through
SecureStore. A `401` triggers one shared refresh call, then the original request
is replayed. Guests can browse; cart, checkout, orders and wishlist send them to
login. An unverified account is offered email verification from the login screen.

**Role routing.** `src/app/_layout.tsx` uses `Stack.Protected`, so admins can only
reach `/admin/*` and customers can only reach the shop. Logging in or out moves
the user to the correct area automatically.

**Cart and checkout.** The server prices the cart (`GET /cart`), so the app shows
`issues`, coupon errors, free-delivery progress and the minimum order exactly as
the backend computes them. Checkout lets the user pick a saved address and a
payment method. COD is disabled with a reason above `codMaxOrderAmount`.

**JazzCash and Easypaisa.** `POST /orders` returns `paymentRequest { actionUrl, fields }`.
The app posts it as an auto-submitting form inside a WebView
(`features/orders/components/PaymentWebView.tsx`). It then intercepts the backend's
final redirect to `CLIENT_URL/payment/result?...` and confirms the result through
`GET /payments/:orderId/status`. **No backend change is needed.** `CLIENT_URL` just
has to be set; the app only matches the `/payment/result` path. Failed or abandoned
payments can be retried from the order screen until the order expires.

**Push notifications.** `expo-notifications` gets the native **FCM** token, which the
app registers with `POST /users/devices`. The backend's `firebase-admin` already
sends to that token. A notification tap opens the related order.

## Before going live on the Play Store

1. **Identity.** In `app.json`, set `name`, `android.package` (currently
   `com.smrbakers.app`; it can never change after the first upload) and the icons
   in `assets/`.
2. **Production API.** The backend must be on **HTTPS**. Put that URL in `eas.json` →
   `build.production.env.EXPO_PUBLIC_API_URL`. Android blocks plain `http` in
   release builds.
3. **Firebase push.**
   - In Firebase console → Project settings → add an **Android app** with the same
     package name, then download `google-services.json` into `frontend/`.
   - Add `"googleServicesFile": "./google-services.json"` under `android` in `app.json`.
   - Remote push does not work in Expo Go. Test it with a dev or preview build.
4. **Build and submit.**
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest build -p android --profile production   # creates the .aab
   npx eas-cli@latest submit -p android --profile production  # uploads to the internal track
   ```
   The first upload must be made manually in Play Console. After that, `eas submit` works.
5. **Play Console requirements.** You need a privacy policy URL (the app collects
   name, email, phone, addresses and push tokens), the Data safety form, the content
   rating, and screenshots. Also give reviewers a demo customer login, and an admin
   login if admin features are part of the review.

## Adding a feature

1. Add types to `src/types/api.ts`.
2. Add calls to `src/features/<domain>/api.ts` and hooks to `hooks.ts`, with a key in `queryKeys`.
3. Add the screen under `src/app/...` and register it in that folder's `_layout.tsx`.
4. Run `npm run typecheck && npm run lint`.
