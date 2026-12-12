# 📘 MERN Authentication System — Complete Architecture & Workflow Manual

> **Author**: Gautam Mehto  
> **Project**: Production-Grade MERN Authentication System  
> **Last Updated**: November 2026  
> **Purpose**: A comprehensive technical reference document explaining every architectural decision, data model, API contract, workflow, and security mechanism implemented across this codebase.

---

## 📑 Table of Contents
1. [Executive Summary & High-Level Architecture](#1-executive-summary--high-level-architecture)
2. [Complete Tech Stack Breakdown](#2-complete-tech-stack-breakdown)
3. [Project Directory Structure](#3-project-directory-structure)
4. [Database Design & User Model](#4-database-design--user-model)
5. [Authentication & Security Architecture](#5-authentication--security-architecture)
6. [Detailed End-to-End Workflows & Sequence Diagrams](#6-detailed-end-to-end-workflows--sequence-diagrams)
   - [Workflow A: User Registration (Signup)](#workflow-a-user-registration-signup)
   - [Workflow B: User Login & Session Cookie](#workflow-b-user-login--session-cookie)
   - [Workflow C: Session Hydration & Auto-Login (`/is-auth`)](#workflow-c-session-hydration--auto-login-is-auth)
   - [Workflow D: Email Verification Flow (6-Digit OTP)](#workflow-d-email-verification-flow-6-digit-otp)
   - [Workflow E: Password Reset Flow (2-Step Multi-Input OTP)](#workflow-e-password-reset-flow-2-step-multi-input-otp)
   - [Workflow F: User Logout](#workflow-f-user-logout)
7. [API Route & Controller Specification](#7-api-route--controller-specification)
8. [Frontend State Management & Custom UX Mechanisms](#8-frontend-state-management--custom-ux-mechanisms)
9. [Configuration & Environment Variables](#9-configuration--environment-variables)
10. [Critical Gotchas, Bugfixes & Troubleshooting Log](#10-critical-gotchas-bugfixes--troubleshooting-log)

---

## 1. Executive Summary & High-Level Architecture

The **MERN Authentication System** is a full-stack, secure, stateless authentication and account recovery platform built with the MERN stack (MongoDB, Express, React, Node.js). 

Instead of storing tokens in insecure browser storage (`localStorage` or `sessionStorage`), the system implements **HTTP-Only, SameSite cookies** to store signed JSON Web Tokens (JWTs), protecting client applications from **Cross-Site Scripting (XSS)** token theft. It provides complete account lifecycle management: registration, login, transactional welcome emails, 6-digit email OTP verification, multi-step password recovery, and live authentication status hydration.

### System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["Client (React 19 + Vite + Tailwind v4)"]
        UI["UI Pages (Login, Signup, EmailVerify, ResetPassword)"]
        CTX["AppContext (Global Auth State & User Data)"]
        AXIOS["Axios Instance (withCredentials: true)"]
        UI --> CTX
        CTX --> AXIOS
    end

    subgraph Server["Server (Node.js + Express.js)"]
        ROUTERS["Express Routers (/api/auth, /api/user)"]
        MIDDLEWARE["userAuth Middleware (JWT Verification)"]
        CONTROLLERS["Controllers (authController, userController)"]
        MAILER["Nodemailer (Brevo SMTP Transport)"]

        AXIOS <-->|HTTP Cookies + REST JSON| ROUTERS
        ROUTERS --> MIDDLEWARE
        MIDDLEWARE --> CONTROLLERS
        CONTROLLERS --> MAILER
    end

    subgraph Database["Database (MongoDB Atlas)"]
        DB[(Users Collection)]
        CONTROLLERS <-->|Mongoose ODM| DB
    end

    subgraph SMTP["External Email Service (Brevo)"]
        MAILER -->|SMTP TLS Port 587| BREVO[Brevo Relay]
        BREVO -->|Delivers HTML Emails| INBOX[User Inbox]
    end
```

---

## 2. Complete Tech Stack Breakdown

### Frontend (Client)
- **React 19 (`react` ^19.3.1, `react-dom` ^19.3.1)**: Modern React functional components, hooks (`useState`, `useEffect`, `useContext`, `useRef`).
- **Vite 8 (`vite` ^8.3.5)**: Next-generation fast frontend build tool and dev server.
- **Tailwind CSS v4 (`tailwindcss` ^4.3.3, `@tailwindcss/vite` ^4.3.3)**: Modern utility-first CSS framework with dynamic linear gradients (`bg-linear-to-br`) and zero-configuration theme engine.
- **React Router DOM v7 (`react-router-dom` ^7.18.5)**: Client-side routing with `BrowserRouter`, `Routes`, `Route`, `useNavigate`, `Link`.
- **Axios (`axios` ^1.21.0)**: HTTP client with `withCredentials: true` enabled for cross-site cookie transmission.
- **React-Toastify (`react-toastify` ^11.2.0)**: Non-blocking animated feedback notifications.

### Backend (Server)
- **Node.js**: Asynchronous event-driven runtime environment.
- **Express.js (`express`)**: Robust web framework for REST API routing and middleware pipelines.
- **MongoDB & Mongoose (`mongoose`)**: Document-oriented NoSQL database and Object Data Modeling (ODM) library.
- **JSON Web Token (`jsonwebtoken`)**: Cryptographically signed bearer tokens for stateless session verification.
- **Bcrypt (`bcrypt`)**: Cryptographic hashing algorithm with salt rounds (cost factor = 10) for irreversible password storage.
- **Cookie-Parser (`cookie-parser`)**: Middleware to parse incoming HTTP cookies from request headers.
- **CORS (`cors`)**: Cross-Origin Resource Sharing with `{ credentials: true }` support.
- **Dotenv (`dotenv/config`)**: Zero-dependency environment variable manager.
- **Nodemailer (`nodemailer`)**: Enterprise transactional email sender configured over Brevo SMTP.

---

## 3. Project Directory Structure

```text
MERN Auth/
├── client/                          # Frontend React SPA
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── assets/                  # Icons, illustrations, logo SVGs/PNGs
│   │   ├── components/
│   │   │   ├── Header.jsx           # Landing page hero component
│   │   │   └── NavBar.jsx           # Top navigation with avatar initials & dropdown
│   │   ├── context/
│   │   │   └── AppContext.jsx       # Global auth provider (isLoggedIn, userData, getUserData)
│   │   ├── pages/
│   │   │   ├── EmailVerify.jsx      # 6-box OTP entry for email confirmation
│   │   │   ├── Home.jsx             # Main dashboard view
│   │   │   ├── Login.jsx            # Dedicated login form
│   │   │   ├── NotFound.jsx         # 404 Error boundary page
│   │   │   ├── ResetPassword.jsx    # 2-step OTP + new password reset wizard
│   │   │   └── Signup.jsx           # Dedicated registration form
│   │   ├── utils/
│   │   │   └── getInitails.js       # Utility to compute uppercase name initials
│   │   ├── App.jsx                  # Route definitions
│   │   ├── index.css                # Google Fonts & Tailwind CSS v4 imports
│   │   └── main.jsx                 # React root mount with Context & Router
│   ├── .env                         # Client environment (VITE_BACKEND_URL)
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Backend Express API
│   ├── config/
│   │   ├── mongodb.js               # MongoDB Atlas connection handler
│   │   └── nodemailer.js            # Nodemailer transport instance
│   ├── controllers/
│   │   ├── authController.js        # Register, Login, Logout, OTPs, Reset logic
│   │   └── userController.js        # User profile query logic
│   ├── middleware/
│   │   └── userAuth.js              # Cookie JWT verification middleware
│   ├── models/
│   │   └── userModel.js             # Mongoose User schema
│   ├── routes/
│   │   ├── authRoutes.js            # /api/auth/* endpoint definitions
│   │   └── userRoutes.js            # /api/user/* endpoint definitions
│   ├── .env                         # Sensitive credentials (DB URI, JWT, SMTP)
│   ├── package.json
│   └── server.js                    # Express application entrypoint
│
└── xyz/                             # Project Documentation, Guides & Resume Assets
    ├── PROJECT_DOCUMENTATION.md     # Complete Technical Manual (This file)
    ├── README.md                    # Public GitHub Repository README
    └── RESUME_POINTS.md             # Quantified Bullet Points for Developer Resumes
```

---

## 4. Database Design & User Model

The database contains a single dedicated collection: `users`.

### Schema Definition (`server/models/userModel.js`)

```javascript
const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  verifyOtp: { 
    type: String, 
    default: '' 
  },
  verifyOtpExpiredAt: { 
    type: Number, 
    default: 0 
  },
  isAccountVerified: { 
    type: Boolean, 
    default: false 
  },
  resetOtp: { 
    type: String, 
    default: '' 
  },
  resetOtpExpiredAt: { 
    type: Number, 
    default: 0 
  },
});
```

### Field Descriptions & Lifecycle

| Field Name | Type | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `name` | String | *Required* | User's full display name. Used for greeting emails and navbar avatar initials. |
| `email` | String | *Required* | Unique primary identifier. Used for login authentication and OTP delivery. |
| `password` | String | *Required* | 60-character Bcrypt hash. Raw plaintext passwords are never stored. |
| `verifyOtp` | String | `''` | 6-digit numeric string generated during email verification requests. |
| `verifyOtpExpiredAt`| Number | `0` | Unix timestamp (milliseconds). OTP validity check (`Date.now() + 24 hours`). |
| `isAccountVerified` | Boolean | `false` | Status flag. Set to `true` upon successful OTP submission. |
| `resetOtp` | String | `''` | 6-digit numeric string generated during password recovery requests. |
| `resetOtpExpiredAt` | Number | `0` | Unix timestamp (milliseconds). Expiration is set to 15 minutes (`Date.now() + 15 * 60 * 1000`). |

---

## 5. Authentication & Security Architecture

### A. HTTP-Only Cookie Session Strategy
Rather than sending JWTs to the client to be held in `localStorage` (which is vulnerable to malicious scripts reading tokens via Cross-Site Scripting), tokens are written to an `httpOnly` cookie:
```javascript
res.cookie("token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 Days
});
```
- **`httpOnly: true`**: JavaScript running in the browser cannot read `document.cookie`.
- **`sameSite: "strict"` (development)**: Cookies are only sent in first-party contexts, protecting against CSRF.
- **`sameSite: "none"` + `secure: true` (production)**: Required for cross-origin deployments (e.g. Vercel frontend talking to Railway/Render backend).
- **`maxAge`**: 7-day automated expiration.

### B. Password Security & Bcrypt
- Passwords are salted with 10 rounds of hashing: `await bcrypt.hash(password, 10)`.
- Comparisons use timing-attack resistant verification: `await bcrypt.compare(password, user.password)`.

### C. JWT Signing & Payload Convention
- Token generated via: `jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" })`.
- Decoded payload exposes: `tokenDecode.id`.
- The middleware attaches `req.userId = tokenDecode.id` and initializes `req.body.userId = tokenDecode.id` to prevent `undefined` property assignment errors.

### D. CORS Credentialing
- Server configuration: `app.use(cors({ credentials: true }))`.
- Client configuration: `axios.defaults.withCredentials = true`.
- Allows the browser to automatically attach the session cookie to every background HTTP request.

---

## 6. Detailed End-to-End Workflows & Sequence Diagrams

### Workflow A: User Registration (Signup)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as React Client (Signup.jsx)
    participant Server as Express (authController.js)
    participant DB as MongoDB Atlas
    participant SMTP as Brevo Email Service

    User->>Client: Enters Name, Email, Password & Clicks "Create Account"
    Client->>Server: POST /api/auth/register { name, email, password }
    Server->>DB: Check if user exists (findOne({ email }))
    alt User Already Exists
        Server-->>Client: 200 OK { success: false, message: "User already exists" }
        Client-->>User: Toast error notification
    else New User
        Server->>Server: Hash password with bcrypt (salt = 10)
        Server->>DB: Save new user record
        Server->>Server: Sign JWT token { id: newUser._id }
        Server->>SMTP: Send transactional Welcome HTML email
        Server-->>Client: 200 OK + Set-Cookie: token=JWT; HttpOnly
        Client->>Client: setIsLoggedIn(true)
        Client->>User: Redirect to "/" & Toast success
    end
```

---

### Workflow B: User Login & Session Cookie

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as React Client (Login.jsx)
    participant Server as Express (authController.js)
    participant DB as MongoDB Atlas

    User->>Client: Enters Email & Password & Clicks "Login"
    Client->>Server: POST /api/auth/login { email, password }
    Server->>DB: Query user by email
    alt User Not Found
        Server-->>Client: 200 OK { success: false, message: "User Not Found" }
    else User Exists
        Server->>Server: bcrypt.compare(password, user.password)
        alt Password Mismatch
            Server-->>Client: 200 OK { success: false, message: "Invalid Password" }
        else Password Valid
            Server->>Server: Sign JWT { id: user._id }
            Server-->>Client: Set-Cookie: token=...; HttpOnly + { success: true }
            Client->>Client: setIsLoggedIn(true)
            Client->>User: Redirect to "/" & Toast success
        end
    end
```

---

### Workflow C: Session Hydration & Auto-Login (`/is-auth`)

When a user opens the application or refreshes their browser tab, the frontend automatically verifies their session without requiring re-login:

```mermaid
sequenceDiagram
    autonumber
    participant App as AppContext (useEffect)
    participant Router as Express (/api/auth/is-auth)
    participant AuthMW as userAuth Middleware
    participant UserCtrl as Express (/api/user/data)
    participant DB as MongoDB

    App->>Router: GET /api/auth/is-auth (Cookie automatically attached)
    Router->>AuthMW: Extract req.cookies.token
    alt No Cookie / Invalid Token
        AuthMW-->>App: { success: false }
        App->>App: User remains logged out
    else Valid Token
        AuthMW->>Router: next() -> isAuthenticated controller
        Router-->>App: { success: true, messages: "Authorized User" }
        App->>App: setIsLoggedIn(true)
        App->>UserCtrl: GET /api/user/data
        UserCtrl->>AuthMW: Verify Token & attach req.userId
        UserCtrl->>DB: findById(userId).select("-password")
        DB-->>UserCtrl: User document { name, isAccountVerified }
        UserCtrl-->>App: { success: true, userData: { name, isAccountVerified } }
        App->>App: setUserData(userData) -> Navbar updates with user avatar
    end
```

---

### Workflow D: Email Verification Flow (6-Digit OTP)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Nav as NavBar Dropdown
    participant Client as EmailVerify.jsx
    participant Server as authController.js
    participant DB as MongoDB
    participant SMTP as Brevo Email

    User->>Nav: Clicks "Verify Email"
    Nav->>Server: POST /api/auth/send-verify-otp (with token cookie)
    Server->>DB: Lookup user by req.userId
    Server->>Server: Generate 6-digit random number (100000 - 999999)
    Server->>DB: Save verifyOtp & verifyOtpExpiredAt (now + 24h)
    Server->>SMTP: Dispatch branded OTP email with HTML layout
    Server-->>Nav: { success: true, message: "Verification OTP sent..." }
    Nav->>Client: Navigate to "/email-verify"
    User->>Client: Enters or pastes 6 digits
    Client->>Server: POST /api/auth/verify-account { otp: "123456" }
    Server->>DB: Lookup user & compare otp & expiration
    alt Invalid / Expired OTP
        Server-->>Client: 400 Bad Request { success: false, message: "Invalid OTP" }
    else OTP Verified
        Server->>DB: Update isAccountVerified = true, clear OTP fields
        Server->>SMTP: Send "Email Verified Successfully 🎉" email
        Server-->>Client: 200 OK { success: true, message: "Email Verified Successfully" }
        Client->>Client: Refresh user state (getUserData())
        Client->>User: Redirect to "/" & Toast success
    end
```

---

### Workflow E: Password Reset Flow (2-Step Multi-Input OTP)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as ResetPassword.jsx (Step 1)
    participant UI2 as ResetPassword.jsx (Step 2)
    participant Server as authController.js
    participant DB as MongoDB
    participant SMTP as Brevo Email

    User->>UI: Clicks "Forgot password?", enters registered email
    UI->>Server: POST /api/auth/send-reset-otp { email }
    Server->>DB: Find user by email
    Server->>Server: Generate 6-digit OTP & expiry (now + 15 mins)
    Server->>DB: Save resetOtp & resetOtpExpiredAt
    Server->>SMTP: Send Password Reset OTP email
    Server-->>UI: { success: true, message: "Reset OTP sent..." }
    UI->>UI2: Transition to Step 2 (Swaps form view)
    User->>UI2: Types/pastes 6-digit OTP & enters new password (>= 8 chars)
    UI2->>Server: POST /api/auth/reset-password { email, otp, newPassword }
    Server->>DB: Query user by email
    Server->>Server: Verify OTP match & expiration (Date.now() < resetOtpExpiredAt)
    Server->>Server: Hash newPassword with bcrypt (salt = 10)
    Server->>DB: Update password, resetOtp = "", resetOtpExpiredAt = 0
    Server->>SMTP: Send "Password Reset Successful!" confirmation email
    Server-->>UI2: { success: true, message: "Password reset successfully!" }
    UI2->>User: Navigate to "/" & Toast notification
```

---

### Workflow F: User Logout

1. User clicks **Logout** in the dropdown menu in [`NavBar.jsx`](file:///c:/Coding%20Ground/_Full%20Stack%20Projects/MERN%20Auth/client/src/components/NavBar.jsx).
2. Client sends `POST /api/auth/logout`.
3. Server executes `res.clearCookie("token", { httpOnly: true, secure: ..., sameSite: ... })`.
4. Client Context updates:
   - `setIsLoggedIn(false)`
   - `setUserData(false)`
5. User is redirected to `/` with all authenticated routes cleared.

---

## 7. API Route & Controller Specification

### Auth Endpoints (`/api/auth`)

| Method | Endpoint | Protection | Payload Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Creates user, hashes password, generates JWT cookie, sends welcome email. |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticates credentials, generates JWT cookie. |
| `POST` | `/api/auth/logout` | Public | None | Clears `token` cookie and terminates session. |
| `GET` | `/api/auth/is-auth` | `userAuth` | None | Checks cookie validity; returns `{ success: true }` if authorized. |
| `POST` | `/api/auth/send-verify-otp` | `userAuth` | None (reads token) | Generates 6-digit email OTP and emails user. |
| `POST` | `/api/auth/verify-account` | `userAuth` | `{ otp }` | Validates OTP and marks account as verified. |
| `POST` | `/api/auth/send-reset-otp` | Public | `{ email }` | Generates 15-minute OTP for forgotten passwords. |
| `POST` | `/api/auth/reset-password` | Public | `{ email, otp, newPassword }` | Validates reset OTP, updates hashed password in database. |

### User Endpoints (`/api/user`)

| Method | Endpoint | Protection | Payload Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/user/data` | `userAuth` | None | Fetches profile info (`name`, `isAccountVerified`) for authenticated user. |

---

## 8. Frontend State Management & Custom UX Mechanisms

### A. Centralized Global Context (`AppContext.jsx`)
The application avoids prop drilling through `AppContext`:
- `isLoggedIn`: Boolean indicating if the user has a live authenticated session.
- `userData`: Object holding `{ name, isAccountVerified }`.
- `backendUrl`: Base API URL read from `import.meta.env.VITE_BACKEND_URL`.
- `getAuthStatus()`: Invoked on application mount via `useEffect` to verify existing cookies.
- `getUserData()`: Fetches the user profile upon successful login or verification.

### B. High-Performance Multi-Digit OTP Input
Both `EmailVerify.jsx` and `ResetPassword.jsx` implement an advanced 6-box OTP entry mechanism:
1. **Auto-Advancement**: Typing a single digit automatically advances focus to the next input box via `useRef` array references (`inputRefs.current[index + 1]?.focus()`).
2. **Backspace Support**: Hitting `Backspace` on an empty box automatically moves focus back to the preceding box (`inputRefs.current[index - 1]?.focus()`).
3. **Arrow Key Navigation**: Left and right arrow keys let users navigate between digit boxes seamlessly.
4. **Smart Clipboard Paste**: Pasting a 6-digit code anywhere within the component parses the clipboard string, strips non-numeric characters, fills all 6 inputs, and positions focus on the final input.

### C. Name Initials Generation (`getInitials.js`)
If the user is logged in, the Navbar replaces the "Login" button with a sleek circular avatar displaying their uppercase initials (e.g., "Gautam Mehto" -> "GM") with hover dropdown controls.

---

## 9. Configuration & Environment Variables

### Backend Configuration (`server/.env`)
```env
# Server Port
PORT=5000

# MongoDB Connection String
MONGODB_URI="mongodb+srv://<username>:<password>@cluster.mongodb.net"

# JWT Secret Key
JWT_SECRET="your_cryptographically_secure_random_jwt_secret_key"

# Node Environment ("development" or "production")
NODE_ENV="development"

# SMTP Relay (Brevo / Sendinblue)
SMTP_HOST="smtp-relay.brevo.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your-smtp-account-id@smtp-brevo.com"
SMTP_PASS="your-smtp-api-password"

# Sender Email
SENDER_EMAIL="your_verified_sender_email@gmail.com"
```

### Frontend Configuration (`client/.env`)
```env
# Backend Base API URL
VITE_BACKEND_URL="http://localhost:5000"
```

---

## 10. Critical Gotchas, Bugfixes & Troubleshooting Log

Here is a summary of real-world bugs identified, debugged, and resolved in this project:

| Issue | Root Cause | Solution Applied |
| :--- | :--- | :--- |
| **`Cannot set properties of undefined (setting 'userId')`** | On `GET /api/user/data`, Express body parser does not initialize `req.body` (it is `undefined`). Accessing `req.body.userId` threw a TypeError. Furthermore, JWT was signed with `{ id }` but read with `_id`. | In `userAuth.js`, initialized `req.body = req.body \|\| {}`, set `req.body.userId = tokenDecode.id`, attached `req.userId = tokenDecode.id`, and updated controller to fallback to `req.userId`. |
| **`Mongoose findOne(userId) error`** | In `authController.js`, `userModel.findOne(userId)` was passed a raw string instead of a query object `{ _id: userId }`. | Changed all occurrences to `userModel.findById(userId)`. |
| **Vite PostCSS CSS `@import` warning** | In Tailwind CSS v4, `@import "tailwindcss"` expands into 200+ lines of CSS. Placing Google Fonts `@import url(...)` after it violated CSS specification that `@import` must precede all styles. | Reordered `client/src/index.css` so Google Fonts `@import url(...)` precedes `@import "tailwindcss"`. |
| **Blank White Screen in Browser** | In `AppContext.jsx`, typo `{props.childern}` instead of `{props.children}` prevented `<App />` from rendering. Additionally, `useState` was destructured with `{}` instead of `[]`. | Fixed spelling to `{props.children}` and destructured `useState` with array brackets `[isLoggedIn, setIsLoggedIn]`. |
| **`Request failed with status code 404` on OTP send** | In `NavBar.jsx`, `axios.post(backendUrl, "/api/auth/send-verify-otp")` had a comma `,` instead of `+`. Axios treated the endpoint as the request body and posted to `http://localhost:5000/`. | Changed comma to concatenation: `axios.post(backendUrl + "/api/auth/send-verify-otp")`. |
| **Port Mismatch** | `client/.env` was set to `http://localhost:8000`, while the server listened on port `5000`. | Synced `client/.env` to `http://localhost:5000`. |

