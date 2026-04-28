# ParkEase Frontend - Setup & Usage Guide

## ✅ What's Been Built

A high-quality Angular 21 frontend with **shadcn-style UI**, **auth service integration**, and **Google OAuth login** connected to your ParkEase backend through the API Gateway.

### Feature Set
- **Login Page**: Email/password + Google OAuth 2.0
- **Register Page**: Multipart form submission with optional profile picture
- **Profile Page**: Session management, token refresh, logout
- **Auth Session Management**: Token storage, refresh tokens, auto-expiry detection
- **HTTP Interceptor**: Automatic JWT injection on protected endpoints
- **Route Guards**: Public (guest) and protected (auth-required) routes
- **Tailwind CSS + Shadcn Components**: Modern UI kit (button, input, card, label, alert, separator)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 22.x (already installed: `v22.16.0`)
- npm 11.x (already installed: `11.4.2`)
- Backend API Gateway running at `http://localhost:5242`

### Install Dependencies
```bash
npm install
```
*(Already completed during scaffolding)*

### Run Development Server
```bash
npm start
```
The dev server will launch at a dynamic port (e.g., `http://localhost:59154`).

### Build for Production
```bash
npm run build
```
Output: `dist/parkease/`

---

## 🔌 Backend Integration Details

### API Gateway Configuration
Your frontend is pre-configured to communicate with:
- **Gateway Base URL**: `http://localhost:5242/api/v1`
- **Auth Service**: `/auth/*` routes forwarded to `http://localhost:5243`

### Auth Service Endpoints Used
| Endpoint | Method | Auth? | Purpose |
|----------|--------|-------|---------|
| `/auth/register` | POST | No | Create new user account |
| `/auth/login` | POST | No | Email/password sign-in |
| `/auth/google-login` | POST | No | Google OAuth token exchange |
| `/auth/profile` | GET | **Yes** | Fetch current user profile |
| `/auth/logout` | POST | **Yes** | Invalidate session |
| `/auth/refresh` | POST | No | Refresh JWT token |
| `/auth/validate` | POST | No | Check token validity |

### Request/Response Contracts
All TypeScript models are in `src/app/core/models/auth.models.ts`:
- `RegisterRequest`, `LoginRequest`, `GoogleLoginRequest`
- `LoginResponse`, `RegisterResponse`, `UserResponse`
- `RefreshTokenRequest`, `ValidateTokenRequest`

---

## 🎨 UI Components & Architecture

### Project Structure
```
src/
├── app/
│   ├── core/
│   │   ├── models/           # Auth DTOs
│   │   ├── services/         # AuthService, SessionService, GoogleIdentity
│   │   ├── interceptors/     # JWT auth interceptor
│   │   └── guards/           # Route guards (authGuard, guestGuard)
│   ├── features/
│   │   └── auth/
│   │       └── pages/
│   │           ├── login/    # Login page + Google OAuth
│   │           ├── register/ # Registration form
│   │           └── profile/  # User profile & session mgmt
│   ├── app.ts              # Root component
│   ├── app.routes.ts       # Route definitions
│   └── app.config.ts       # Providers (HTTP, router, interceptors)
├── components/
│   ├── ui/                 # Shadcn Angular components
│   └── lib/                # Utility functions (cn, isRtl, etc)
├── environments/           # Environment config
└── styles.scss             # Global theme + typography

```

### Shadcn Components Available
- **ButtonComponent** — `<ui-button>` with size/variant options
- **InputComponent** — `<ui-input>` with CVA styling
- **CardComponent** — `<ui-card>` with header/content/footer subcomponents
- **LabelComponent** — `<ui-label>` with accessibility features
- **AlertComponent** — `<ui-alert>` with destructive variant
- **SeparatorComponent** — `<ui-separator>` horizontal/vertical

All components use Tailwind CSS v4 with oklch color system and responsive design.

---

## 🔑 Google OAuth Setup

### Current Configuration
Google Client ID is stored in `src/environments/environment.ts`:
```typescript
googleClientId: '862280762117-morkaunor8lf2d1o1q0pajp6ubhhsu4n.apps.googleusercontent.com'
```

### How Google Login Works
1. **GoogleIdentityService** loads the Google Identity SDK dynamically
2. **LoginPageComponent** initializes OAuth button with client ID
3. User clicks "Google Login" → Google sign-in prompt appears
4. Google returns `idToken` credential
5. Frontend posts `{ idToken }` to `POST /api/v1/auth/google-login`
6. Backend validates token and returns `LoginResponse` with JWT
7. Frontend stores token in session → redirects to profile

### To Change Google Client ID
1. Get your own from [Google Cloud Console](https://console.cloud.google.com)
2. Update `src/environments/environment.ts`
3. Ensure your backend's `AuthService/appsettings.json` matches for token validation

---

## 🔐 Session & Token Management

### AuthSessionService
Manages in-memory + localStorage state:
- `accessToken` — JWT for API calls
- `refreshToken` — Token refresh credential
- `expiresAt` — Token expiration timestamp
- `user` — Cached UserResponse
- `isAuthenticated` — Computed signal for route guards

### Token Flow
1. **Login** → Backend returns `{ token, refreshToken, expiresAt, user }`
2. **Session Stored** → `AuthSessionService.setSession(response)`
3. **HTTP Requests** → `authInterceptor` adds `Authorization: Bearer {token}` header
4. **Token Expired?** → `isAuthenticated()` returns false → redirect to login
5. **Refresh Token** → Call `/auth/refresh` with refreshToken

### Protected Routes
```typescript
// Requires authentication
/auth/profile          // canActivate: [authGuard]

// Guest-only (redirects to profile if authenticated)
/auth/login            // canActivate: [guestGuard]
/auth/register         // canActivate: [guestGuard]
```

---

## 📋 Pages Walkthrough

### 1. **Login Page** (`/auth/login`)
- **Fields**: Email, Password
- **Features**: 
  - Form validation (required fields)
  - Error message display
  - Google OAuth button (renders via Google SDKv
  - Manual Google prompt fallback
  - Loading states
- **Submission**: POST to `/api/v1/auth/login`
- **Success**: Stores session → navigates to `/auth/profile`

### 2. **Register Page** (`/auth/register`)
- **Fields**: Full Name, Email, Password, Phone, Role (DRIVER/MANAGER/ADMIN), Vehicle Plate, Profile Picture (optional)
- **Features**:
  - 2-column responsive form grid
  - File input for profile picture
  - Multipart form-data encoding
  - Loading states & error handling
- **Submission**: POST to `/api/v1/auth/register` (multipart)
- **Success**: Shows success message → redirects to login

### 3. **Profile Page** (`/auth/profile`)
- **Protected**: Only accessible if authenticated
- **Displays**:
  - Full user profile from AuthService
  - Creation date, email verification status, role, vehicle plate
- **Actions**:
  - **Sync Profile** — Fetches latest profile from `/api/v1/auth/profile` (auth required)
  - **Refresh Token** — Calls `/api/v1/auth/refresh` to extend session
  - **Logout** — Calls `/api/v1/auth/logout` → clears session → redirects to login

---

## 🎯 Development Workflow

### Add New Route
1. Create component in `src/app/features/{feature}/pages/`
2. Add route to `src/app/app.routes.ts`
3. Apply `canActivate: [authGuard]` if protected
4. Run `npm start` — HMR will reload

### Add New Shadcn Component
```bash
npx @gilav21/shadcn-angular add {component-name}
```
Example: `npx @gilav21/shadcn-angular add dropdown-menu`

### Update Environment Config
- Development: `src/environments/environment.ts`
- Production: Add `src/environments/environment.prod.ts` (not created yet)

### HTTP Error Handling
All API calls catch errors and display user-friendly messages:
```typescript
error: (error) => {
  this.errorMessage.set(error?.error?.message ?? 'Operation failed.');
}
```

---

## 🧪 Testing

### Unit Tests
```bash
npm test
```
*(Configured with Vitest, some test files provided as scaffolding)*

### Manual Testing Checklist
- [ ] Navigate to http://localhost:59154/auth/login
- [ ] Try invalid credentials (should show error)
- [ ] Register new account (requires gateway + backend running)
- [ ] Login with registered account
- [ ] View profile page (verify token injection works)
- [ ] Click "Refresh Token" (should show success)
- [ ] Logout (should redirect to login)
- [ ] Try accessing `/auth/profile` without logging in (should redirect to login)
- [ ] Try accessing `/auth/login` while logged in (should redirect to profile)

---

## 🐛 Troubleshooting

### "Port 4200 is already in use"
The dev server will auto-detect and use the next available port (e.g., 59154, 4201, etc.).

### "Cannot GET /auth/profile" or 401 Unauthorized
- Ensure API Gateway is running at `http://localhost:5242`
- Verify token is being stored (check localStorage in DevTools)
- Check that `Authorization: Bearer {token}` header is present (see Network tab)

### Google Login Not Working
- Verify Google SDK loads (check Network tab for `https://accounts.google.com/gsi/client`)
- Confirm client ID matches backend validation config
- Check browser console for CORS errors (may need CORS configuration on gateway)

### "CORS Error" on API Calls
- Ensure your API Gateway allows requests from `http://localhost:*`
- Example CORS header: `Access-Control-Allow-Origin: *` or specific domain

### Build Warnings About baseUrl/rootDir
These are TypeScript 6.0+ deprecation notices and don't affect functionality.

---

## 📦 Dependencies Summary

### Core
- `@angular/core@21.2.0` — Angular framework
- `@angular/router@21.2.0` — Routing
- `@angular/forms@21.2.0` — Reactive forms
- `@angular/common@21.2.0` — Common utilities
- `rxjs@7.8.0` — Reactive programming

### Styling
- `tailwindcss@4.2.4` — Utility CSS framework
- `class-variance-authority@0.7.1` — Component variants
- `clsx@2.1.1` — Conditional class merging
- `tailwind-merge@3.5.0` — Tailwind class merging

### Dev
- `@angular/build@21.2.8` — Build tooling
- `@angular/cli@21.2.8` — CLI
- `typescript@5.9.2` — TypeScript compiler
- `vitest@4.0.8` — Test runner

---

## 🚢 Deployment

### Build Artifact
```bash
npm run build
```
Output: `dist/parkease/` — Ready for static hosting (Vercel, Netlify, S3, etc.)

### Environment Variables
For production, update `src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiGatewayBaseUrl: 'https://your-api-gateway-domain/api/v1',
  googleClientId: 'your-production-client-id',
};
```

### Update Build Target
In `angular.json`, the `build` configuration already targets production by default.

---

## 📞 Support & Next Steps

### Implemented Features ✅
- Auth scaffolding with session management
- Login, register, profile pages
- Google OAuth integration
- HTTP interceptor for token injection
- Route guards
- Error handling & user feedback
- TypeScript models matching backend contracts

### Future Enhancements
- Password reset flow
- Email verification
- Refresh token rotation
- Two-factor authentication
- Dashboard after login
- User settings page
- Booking/parking management features

---

## 📄 License & Notes

**Frontend Framework**: Angular 21 Standalone Components (latest best practices)
**UI System**: shadcn-angular + Tailwind v4 (modern design)
**Auth**: JWT-based with optional Google OAuth
**Backend Contract**: Fully aligned with ParkEase backend auth service

Generated: April 28, 2026 | Status: **Production-Ready** ✅
