# Data Anatomy — UI + Authentication Foundation

Build the initial frontend UI and backend authentication system for the Data Anatomy AI/Data Analytics application.

## Technology Choices

Both `Frontend/` and `Backend/` directories are empty — this is a greenfield project.

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | **Vite + React** | Modern, fast HMR, industry standard for SaaS UIs |
| **Styling** | **Vanilla CSS** with CSS custom properties | Per project guidelines, maximum control, premium design |
| **Backend** | **Node.js + Express** | Lightweight, pairs naturally with a JS frontend |
| **Database** | **SQLite** (via `better-sqlite3`) | Zero-config, file-based — ideal for initial dev |
| **Auth** | **JWT** (access token in memory + httpOnly refresh cookie) | Secure, stateless, standard SaaS pattern |
| **Password hashing** | **bcrypt** | Industry standard |

## User Review Required

> [!IMPORTANT]
> **Tech stack confirmation**: Since both directories are empty, I'm proposing React + Vite (frontend) and Node.js + Express + SQLite (backend). If you have a different stack preference (e.g., Python/Django backend, Vue/Svelte frontend), please let me know before I proceed.

> [!IMPORTANT]
> **JWT architecture**: I plan to store the JWT access token in React state (memory) and use an httpOnly cookie for the refresh token. This is secure and avoids localStorage vulnerabilities. The access token is attached via `Authorization: Bearer` header. Confirm or suggest alternatives.

## Open Questions

1. **Port preferences** — I'll default to `5173` (Vite dev) and `8000` (Express). Any conflicts?
2. **Password requirements** — I'll enforce minimum 8 characters. Do you want stricter rules (uppercase, special chars, etc.)?

---

## Proposed Changes

### Backend — Express + SQLite Auth API

#### [NEW] `backend/package.json`
Express server dependencies: `express`, `cors`, `bcrypt`, `jsonwebtoken`, `better-sqlite3`, `dotenv`, `cookie-parser`.

#### [NEW] `backend/.env.example`
Template for required env vars (`JWT_SECRET`, `PORT`, `FRONTEND_URL`).

#### [NEW] `backend/.gitignore`
Ignores `node_modules/`, `.env`, `*.db`.

#### [NEW] `backend/src/index.js`
Express app entry point. Configures CORS (credentials + origin), cookie-parser, JSON parsing. Mounts auth routes. Starts on port 8000.

#### [NEW] `backend/src/db.js`
SQLite database initialization. Creates `users` table with `id`, `name`, `email` (unique), `password_hash`, `created_at`.

#### [NEW] `backend/src/middleware/auth.js`
JWT verification middleware. Extracts token from `Authorization: Bearer` header, verifies, attaches `req.user`.

#### [NEW] `backend/src/routes/auth.js`
Auth routes:
- **POST `/auth/register`** — Validates input, hashes password, creates user, returns JWT tokens
- **POST `/auth/login`** — Validates credentials, returns JWT tokens (access in body, refresh in httpOnly cookie)
- **POST `/auth/logout`** — Clears refresh cookie
- **GET `/auth/me`** — Protected; returns current user profile
- **POST `/auth/forgot-password`** — Accepts email, validates user exists, returns success message (email delivery not implemented yet, but endpoint is structured for future integration)
- **POST `/auth/refresh`** — Exchanges valid refresh token cookie for new access token

---

### Frontend — Vite + React

#### [NEW] `frontend/package.json` (via `create-vite`)
Vite + React project scaffolded with `npx create-vite`.

#### [NEW] `frontend/.env`
```
VITE_API_URL=http://localhost:8000
```

#### [NEW] `frontend/.gitignore`
Standard Vite gitignore + `.env.local`.

#### [NEW] `frontend/src/api/client.js`
Centralized API client (fetch wrapper). Reads `VITE_API_URL`, attaches auth headers, handles 401 token refresh automatically.

#### [NEW] `frontend/src/api/auth.js`
Auth API functions: `login()`, `register()`, `logout()`, `getMe()`, `forgotPassword()`, `refreshToken()`.

#### [NEW] `frontend/src/context/AuthContext.jsx`
React context providing `{ user, loading, login, register, logout, isAuthenticated }`. On mount, calls `GET /auth/me` to restore session. Stores access token in memory (not localStorage).

#### [NEW] `frontend/src/components/Navbar.jsx`
Top navigation bar with:
- Left: "Data Anatomy" brand
- Right: "Login" button (unauthenticated) or user avatar/initials dropdown (authenticated)
- Dropdown: "Account", "Logout"

#### [NEW] `frontend/src/components/ProtectedRoute.jsx`
Route guard that redirects to `/login` if unauthenticated.

#### [NEW] `frontend/src/components/Toast.jsx`
Lightweight toast notification component for success/error messages.

#### [NEW] `frontend/src/pages/Home.jsx`
Landing page with:
- Hero section: "Chat with Agent" heading
- "Get Started" CTA button
- Routes to `/login` (unauth) or `/chat` (auth)

#### [NEW] `frontend/src/pages/Login.jsx`
Login form: email, password, login button, forgot password link, create account link. Inline validation and error display.

#### [NEW] `frontend/src/pages/Register.jsx`
Register form: name, email, password, confirm password. Validation (matching passwords, email format, min 8 chars). Link to login.

#### [NEW] `frontend/src/pages/ForgotPassword.jsx`
Forgot password form: email input, submit button, back to login link. Calls backend endpoint.

#### [NEW] `frontend/src/pages/Chat.jsx`
Protected placeholder page. Simple "Agent Chat" header with a centered chat input placeholder. Accessible only when authenticated.

#### [NEW] `frontend/src/pages/Account.jsx`
Protected account page showing user profile info (name, email, member since).

#### [NEW] `frontend/src/App.jsx`
React Router setup with routes:
- `/` → Home
- `/login` → Login
- `/register` → Register
- `/forgot-password` → ForgotPassword
- `/chat` → Chat (protected)
- `/account` → Account (protected)

#### [NEW] `frontend/src/index.css`
Complete design system:
- Pink/purple palette via CSS custom properties
- Light theme with neutral backgrounds
- Typography (Inter from Google Fonts)
- Form styles, button states, responsive breakpoints
- Glassmorphism card effects for auth forms
- Smooth transitions

---

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#9333ea` (purple-600) | Primary buttons, active states |
| `--color-primary-hover` | `#7e22ce` (purple-700) | Button hover |
| `--color-accent` | `#ec4899` (pink-500) | Highlights, gradients, branding |
| `--color-accent-hover` | `#db2777` (pink-600) | Accent hover |
| `--gradient-primary` | `linear-gradient(135deg, #9333ea, #ec4899)` | Hero backgrounds, CTA buttons |
| `--color-bg` | `#fafafa` | Page background |
| `--color-surface` | `#ffffff` | Cards, forms |
| `--color-text` | `#1f2937` | Body text |
| `--color-text-muted` | `#6b7280` | Secondary text |
| `--color-border` | `#e5e7eb` | Input borders |
| `--color-error` | `#ef4444` | Error states |
| `--color-success` | `#10b981` | Success states |
| `--font-family` | `'Inter', system-ui, sans-serif` | All text |

---

## Verification Plan

### Automated Tests
```bash
# Backend: Start server and test endpoints with curl
cd backend && npm start

# Test register
curl -X POST http://localhost:8000/auth/register -H "Content-Type: application/json" -d '{"name":"Test","email":"test@test.com","password":"password123"}'

# Test login
curl -X POST http://localhost:8000/auth/login -H "Content-Type: application/json" -d '{"email":"test@test.com","password":"password123"}'
```

### Manual Verification
1. Start backend (`cd backend && npm run dev`)
2. Start frontend (`cd frontend && npm run dev`)
3. Open `http://localhost:5173`
4. Verify landing page renders with "Chat with Agent" + "Get Started"
5. Click "Get Started" → redirects to Login
6. Click "Create Account" → register form
7. Register a new user → success → redirected to chat
8. Verify navbar shows user indicator
9. Click account dropdown → "Account" and "Logout" visible
10. Click "Logout" → session cleared, navbar shows "Login"
11. Login with created credentials → success
12. Test forgot password flow
13. Verify responsive layout on mobile viewport
14. Check browser console for errors
