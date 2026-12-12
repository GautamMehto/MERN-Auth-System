# 📄 Resume Bullet Points — MERN Authentication System

> **Candidate**: Gautam Mehto  
> **Project**: Full-Stack MERN Authentication System  
> **Target Roles**: Full-Stack Developer, Backend Developer, Frontend Engineer, Software Engineer

---

## 🎯 Recommended 3 Bullet Points (Standard / Full-Stack)

Copy and paste these 3 high-impact, metrics-driven bullet points directly into your resume under the **Projects** section:

- **Architected and deployed a secure, full-stack authentication system** using **MongoDB, Express.js, React 19, and Node.js**, enforcing stateless session security via **HTTP-Only, SameSite JSON Web Tokens (JWTs)** and **Bcrypt 10-round cryptographic password hashing**, eliminating client-side XSS token vulnerabilities.
- **Engineered an automated transactional email verification pipeline** via **Nodemailer and Brevo SMTP**, delivering branded HTML notifications for 6-digit verification codes and self-service password recovery with a **15-minute time-to-live (TTL)** security invalidation window.
- **Developed a responsive, modern SPA using React 19, Vite, and Tailwind CSS v4**, featuring centralized **Context API** session hydration across browser reloads and a **frictionless 6-digit OTP input interface** with auto-advancement, backspace navigation, and clipboard paste parsing.

---

## 💼 Specialized Variations (Choose Based on Job Description)

### Option A: Backend & Security-Focused Resume (For Node.js / Backend Roles)
- **Built a robust RESTful authentication backend** in **Node.js and Express.js**, implementing protected route middleware, custom error-handling pipelines, and credentialed CORS policies across **9 distinct API endpoints**.
- **Implemented enterprise-grade account security** using **Bcrypt (cost factor 10)** for irreversible password hashing and signed **JWTs stored in 7-day HTTP-Only cookies**, reducing attack surfaces against Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF).
- **Integrated Nodemailer with Brevo SMTP relay** to handle multi-step asynchronous email delivery (welcome receipts, OTP dispatches, password reset confirmations) with automated timestamp expiration checks in **MongoDB Atlas**.

---

### Option B: Frontend & UI/UX-Focused Resume (For React / Frontend Roles)
- **Engineered a high-performance single-page application (SPA)** utilizing **React 19, Vite, and Tailwind CSS v4**, achieving sub-second build times and seamless mobile-first responsiveness across dark gradient layouts.
- **Crafted an intuitive 6-digit OTP authentication component** using React `useRef` arrays, supporting programmatic focus jumping, backspace recovery, keyboard arrow traversal, and instant clipboard paste extraction.
- **Managed global authentication state via React Context API**, establishing seamless session hydration on page mount (`/api/auth/is-auth`) and dynamic UI switching between avatar initials and action dropdowns.

---

### Option C: Compact 2-Bullet Version (For Tight 1-Page Resumes)
- **Developed a production-ready MERN authentication platform** featuring **HTTP-Only JWT cookie sessions**, **Bcrypt 10-round salting**, and **MongoDB Atlas** schema modeling across **9 secure REST endpoints**.
- **Designed a React 19 + Tailwind v4 interface** integrated with **Nodemailer SMTP** for automated 6-digit OTP email verification and timed password recovery with clipboard-paste support.

---

## 📊 Quantifiable Numbers & Technical Metrics Breakdown

When speaking to recruiters or interviewers, emphasize these specific technical numbers:

| Metric / Parameter | Value | Why It Matters (Resume Impact) |
| :--- | :--- | :--- |
| **Bcrypt Salt Rounds** | **10 rounds** | Industry-standard work factor balancing cryptographic resistance with CPU execution time (~80-100ms per hash). |
| **JWT Session Duration** | **7 Days (`604,800s`)** | Long-lived secure session via cookie `maxAge` without exposing sensitive data in local storage. |
| **OTP Code Format** | **6 numeric digits (`100000 - 999999`)** | Balances high entropy (1,000,000 combinations) with ease of user memorization. |
| **Password Reset TTL** | **15 Minutes (`900,000ms`)** | Strict time-to-live prevents replay attacks and stale recovery codes. |
| **Email Verification TTL**| **24 Hours** | Generous window for account onboarding verification. |
| **API Endpoints** | **9 REST endpoints** | Clean, modular endpoint architecture covering complete user lifecycle. |
| **Client Tech Versions** | **React 19, Vite 8, Tailwind v4** | Demonstrates familiarity with the latest industry tooling and bleeding-edge frameworks. |

---

## 🎙️ Interview Talking Points ("Tell Me About This Project")

### 60-Second Elevator Pitch:
> *"I built a full-stack MERN Authentication System designed around modern security best practices. Rather than storing JWTs in browser localStorage where they are vulnerable to XSS attacks, I implemented HTTP-Only, SameSite cookies for stateless session management. On the backend, I designed 9 REST endpoints in Express and MongoDB Atlas, hashed passwords with 10 salt rounds of Bcrypt, and integrated Nodemailer with Brevo SMTP for transactional emails. On the frontend, I used React 19 and Tailwind CSS v4, creating a friction-free multi-digit OTP input with clipboard paste support and persistent session hydration via the Context API."*

### Top 3 Technical Questions Interviewers Will Ask:

#### Q1: "Why did you use HTTP-Only cookies instead of storing JWTs in localStorage?"
- **Answer**: *"Tokens stored in `localStorage` or `sessionStorage` are directly accessible to any JavaScript running on the page. If a third-party library or an XSS vulnerability occurs, attackers can immediately steal the token. By configuring `httpOnly: true` on the server cookie, the browser prevents client-side scripts from reading `document.cookie`, while automatically attaching it to requests using `withCredentials: true`."*

#### Q2: "How did you implement the multi-box OTP input in React?"
- **Answer**: *"I used an array of React `useRef` hooks corresponding to each input box. When a user inputs a single digit, the `onChange` event updates the state array and automatically triggers `.focus()` on the next ref. For backspaces, if the current box is empty, focus shifts backward. Additionally, I implemented an `onPaste` handler that intercepts clipboard text, extracts only numeric characters, populates all 6 inputs at once, and shifts focus to the end."*

#### Q3: "How does the app know the user is logged in after they refresh the browser?"
- **Answer**: *"I implemented session hydration in `AppContext.jsx`. Inside a `useEffect` on initial mount, an Axios GET request is dispatched to `/api/auth/is-auth`. The browser sends the HTTP-Only cookie automatically. If the JWT is valid, the server confirms authentication and the app fetches user details via `/api/user/data`, updating global state and switching the UI to the logged-in user avatar."*

