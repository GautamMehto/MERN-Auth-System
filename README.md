<div align="center">

# 🔐 MERN Authentication System

An enterprise-ready, full-stack authentication and account security platform built with the **MERN** stack. Features stateless **JWT authentication via HTTP-Only cookies**, transactional **HTML email notifications**, **6-digit OTP verification**, and a responsive **React 19 + Tailwind CSS v4** interface.

[![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [User Flow](#-user-flow) • [Getting Started](#-getting-started) • [Environment Setup](#-environment-variables)

</div>

---

## 🌟 Key Features

- **🛡️ Secure Cookie-Based JWT Auth**: Tokens are stored in `httpOnly`, `sameSite`, and `secure` HTTP cookies to mitigate Cross-Site Scripting (XSS) attacks.
- **🔒 Bcrypt Password Hashing**: Passwords salted and hashed with 10 rounds of cryptographic salting before database insertion.
- **📧 Transactional Email Automation**: Automated HTML email dispatches (Welcome greeting, Verification OTPs, Password Reset codes, Confirmation receipts) powered by Nodemailer and Brevo SMTP.
- **🔢 Interactive 6-Digit OTP Inputs**: Multi-box OTP input component with auto-focus advancement, backspace navigation, arrow key traversal, and full clipboard paste support.
- **⚡ Two-Step Password Recovery**: Secure self-service password reset pipeline featuring timed OTP invalidation (15-minute TTL).
- **🔄 Session State Hydration**: Real-time authentication validation (`/api/auth/is-auth`) that automatically syncs logged-in user state across browser refreshes.
- **🎨 Modern Dark Gradient UI**: Built with Tailwind CSS v4 featuring responsive layouts, custom avatar initials, and dynamic interactive elements.

---

## 🛠️ Tech Stack

### Frontend
- **React 19** & **Vite 8**
- **Tailwind CSS v4** (with `@tailwindcss/vite`)
- **React Router DOM v7**
- **Axios** (with credentialed requests)
- **React-Toastify**

### Backend
- **Node.js** & **Express.js**
- **MongoDB Atlas** with **Mongoose ODM**
- **JSON Web Tokens (`jsonwebtoken`)**
- **Bcrypt.js** (Cryptographic hashing)
- **Nodemailer** (SMTP Transport)
- **Cookie-Parser** & **CORS**

---

## 🔄 User Flow

```text
  [ User Visits App ]
           │
           ├─► [ Register / Signup ] ──► Password Hashed (Bcrypt) ──► JWT Cookie Set ──► Welcome Email Sent
           │
           ├─► [ Login ] ──────────────► Credentials Verified ──────► JWT Cookie Set ──► Session Active
           │
           ├─► [ Email Verification ] ─► 6-Digit OTP Dispatched ──► User Submits OTP ──► Account Verified
           │
           └─► [ Forgot Password ] ────► Step 1: Request OTP ──────► Step 2: Enter OTP + New Password ──► Password Updated
```

---

## 📂 Project Structure

```text
├── client/                 # React 19 SPA (Vite + Tailwind CSS v4)
│   ├── src/
│   │   ├── assets/         # Icons & SVGs
│   │   ├── components/     # Navbar, Header components
│   │   ├── context/        # AppContext (Global Auth Provider)
│   │   ├── pages/          # Home, Login, Signup, EmailVerify, ResetPassword
│   │   └── utils/          # Avatar initials helper
│   └── package.json
│
└── server/                 # Node.js & Express REST API
    ├── config/             # MongoDB & Nodemailer connections
    ├── controllers/        # Auth & User business logic
    ├── middleware/         # userAuth JWT verification middleware
    ├── models/             # Mongoose User schema
    ├── routes/             # Express API route endpoints
    └── server.js           # Server entrypoint
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0 or higher recommended)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account or local MongoDB instance
- [Brevo](https://www.brevo.com/) (formerly Sendinblue) or any SMTP provider for email dispatching

---

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/mern-auth.git
cd mern-auth
```

---

### 2. Configure Backend
Navigate to the `server` directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server` folder (refer to [Environment Variables](#-environment-variables)):
```bash
cp .env.example .env
```

Start the backend development server:
```bash
npm run start
```
The server will boot up at `http://localhost:5000`.

---

### 3. Configure Frontend
Open a new terminal window, navigate to the `client` directory and install dependencies:
```bash
cd ../client
npm install
```

Create a `.env` file in the `client` folder:
```bash
cp .env.example .env
```

Launch the Vite development server:
```bash
npm run dev
```
Open your browser and visit `http://localhost:5173`.

---

## 🔐 Environment Variables

> **Note**: Never commit real `.env` files containing production credentials to public version control.

### Server (`server/.env.example`)
```env
PORT=5000
MONGODB_URI="your_mongodb_atlas_connection_string"
JWT_SECRET="your_strong_random_jwt_secret"
NODE_ENV="development"

# SMTP Settings (e.g. Brevo)
SMTP_HOST="smtp-relay.brevo.com"
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER="your_smtp_username"
SMTP_PASS="your_smtp_password"
SENDER_EMAIL="your_verified_sender_email@domain.com"
```

### Client (`client/.env.example`)
```env
VITE_BACKEND_URL="http://localhost:5000"
```

---

## 📡 REST API Reference

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user & set session cookie |
| `POST` | `/api/auth/login` | Public | Validate credentials & issue cookie |
| `POST` | `/api/auth/logout` | Public | Clear HTTP-only session cookie |
| `GET` | `/api/auth/is-auth` | Protected | Validate active cookie session |
| `POST` | `/api/auth/send-verify-otp`| Protected | Send 6-digit email verification OTP |
| `POST` | `/api/auth/verify-account` | Protected | Verify OTP and activate account |
| `POST` | `/api/auth/send-reset-otp` | Public | Dispatch password reset OTP |
| `POST` | `/api/auth/reset-password` | Public | Validate OTP and update password |
| `GET` | `/api/user/data` | Protected | Fetch authenticated profile info |

---

## 👤 Author

**Gautam Mehto**
- Portfolio: https://gautammehto.github.io/personal-portfolio/
- GitHub: https://github.com/GautamMehto
- LinkedIn: https://www.linkedin.com/in/gautam-mehto/

---

## 📄 License
This project is licensed under the [ISC License](LICENSE).

