# IT Workshop Record Book — StudyPulse Reference Notes

> Use these concise notes to fill in your **IT Workshop Record Book** (Vishnu Institute of Technology, Bhimavaram) in your own words. Replace bracketed placeholders (`[...]`) with your own details, URLs, dates, and screenshots.

## Cover Page / Student Details (Page 1)

- **Student Name:** `[Your Full Name]`
- **Registration Number:** `[Your Regd. No.]`
- **Programme / Branch / Section:** `[e.g. B.Tech / CSE / A]`
- **Year and Semester:** `[e.g. I Year - I Semester]`
- **Academic Year:** `[e.g. 2026 - 2027]`
- **Faculty In-charge:** `[Faculty Name]`
- **Project Title:** StudyPulse — Student Study & Task Tracker
- **GitHub Repository URL:** `[https://github.com/<username>/mini-project]`
- **Vercel Deployment URL:** `[https://<project-name>.vercel.app]`

---

## Task 1 — Create Accounts and GitHub Repository (Pages 7–9)

- **What did I complete?** Created/verified accounts on GitHub, Firebase, Vercel, and Google Antigravity. Created a private GitHub repository named `mini-project` initialized with a README file and saved the repository URL.
- **Tools used:** GitHub, Firebase Console, Vercel, Google Antigravity.
- **Problems & solutions:** `[Write any issue faced, e.g. email verification delay — resolved by checking spam/resending verification mail.]`
- **What did I learn?** How to prepare cloud development, authentication, version-control, and hosting accounts and keep a private repository ready before coding.
- **Evidence:** Screenshot of the private `mini-project` GitHub repository page showing README and repository URL.

---

## Task 2 — Install Git and Visual Studio Code; Clone Repository (Pages 10–12)

- **What did I complete?** Verified Git and Node.js installations, signed in to GitHub, cloned the `mini-project` repository to the local machine, and opened the folder in Visual Studio Code / Google Antigravity.
- **Commands used:**
  - `git --version` (`git version 2.50.1.windows.1`)
  - `node --version` (`v22.18.0`)
  - `git clone https://github.com/<username>/mini-project.git`
- **Problems & solutions:** `[e.g. If folder was not a git repo, initialized with git init and linked remote origin.]`
- **What did I learn?** How local Git connects to a remote GitHub repository and how to manage code inside a cloned workspace.
- **Evidence:** Screenshot of `git --version` output and the cloned folder open in VS Code.

---

## Task 3 — Understand Vibe Coding and Prepare Prompts (Pages 13–15)

- **Project Description:** StudyPulse is a student study planner and task tracker web application with Firebase Email/Password authentication, a protected dashboard, subject/priority task management, progress tracking, and a Pomodoro focus timer.
- **Prompt Used:**
  > "Build a complete, responsive mini web application called StudyPulse (Student Study & Task Tracker) using React, TypeScript, Vite, React Router, and Firebase Email/Password Authentication. Include a Login page, Registration page with validation, Firebase Auth integration via `.env` variables, a Protected Dashboard displaying the signed-in user's name and email, Logout button, study task tracker (add, complete, delete, search, filter by status/subject), KPI cards, subject progress breakdown, and a Pomodoro focus timer. Add `.gitignore` to exclude `.env` and secrets, `.env.example`, `vercel.json`, and README documentation."
- **Generated Structure Explained:**
  - `src/lib/firebase.ts`: Initializes Firebase App and Auth safely from `VITE_FIREBASE_*` environment variables.
  - `src/context/AuthContext.tsx`: Manages auth state (`onAuthStateChanged`), register, login, logout, and readable error messages.
  - `src/components/ProtectedRoute.tsx`: Guards `/dashboard` and redirects signed-out visitors to `/login`.
  - `src/pages/`: `LoginPage.tsx`, `RegisterPage.tsx`, and `DashboardPage.tsx`.
  - `src/components/FocusTimer.tsx`: Built-in 25-min Focus / 5-min Break timer.
- **What did I learn?** Writing specific prompts with clear pages, features, and security requirements produces cleaner, easier-to-review code.

---

## Task 4 — Generate the Mini-Project Interface (Pages 16–18)

- **What did I complete?** Generated the complete StudyPulse UI inside the `mini-project` folder, styled it with a clean navy-and-blue responsive layout (`src/index.css`), checked mobile and desktop layouts, installed npm packages, and ran the app locally.
- **Commands used:** `npm install`, `npm run dev` (served at `http://localhost:5173`).
- **What did I learn?** How Vite serves React + TypeScript modules locally and how CSS Grid/Flexbox media queries make dashboards responsive.
- **Evidence:** Screenshot of the running application interface in the browser.

---

## Task 5 — Build Login and Registration Pages (Pages 19–21)

- **What did I complete?** Built `LoginPage.tsx` (email, password, password visibility toggle) and `RegisterPage.tsx` (full name, email, password, confirm password) with a shared split-screen `AuthLayout.tsx`, client-side validation, clear inline error alerts, and links to switch between Login and Registration.
- **Validation test notes:** Tested empty fields, invalid email format, password shorter than 6 characters, and mismatched confirm password — all showed clear error messages.
- **What did I learn?** How controlled React form inputs and validation prevent invalid requests and improve user experience.
- **Evidence:** Screenshots of both Login and Registration pages (including a validation error message).

---

## Task 6 — Integrate Firebase Email/Password Authentication (Pages 22–24)

- **What did I complete?** Created a Firebase project, registered a Web App, enabled **Email/Password** in Firebase Authentication, copied the config keys into a local `.env` file (excluded from Git via `.gitignore`), and connected Registration (`createUserWithEmailAndPassword` + `updateProfile`) and Login (`signInWithEmailAndPassword`) inside `src/context/AuthContext.tsx`.
- **Problems & solutions:** Guarded Firebase initialization in `src/lib/firebase.ts` with `isFirebaseConfigured` so missing `.env` values show a setup banner instead of crashing the app with `auth/invalid-api-key`.
- **What did I learn?** How environment variables keep project config separate from source code and how Firebase Auth error codes map to friendly messages.
- **Evidence:** Screenshot of Firebase Console → Authentication → Users showing a newly registered test email and successful login.

---

## Task 7 — Create Protected Dashboard and Logout (Pages 25–27)

- **What did I complete?** Built `DashboardPage.tsx` with greeting, KPI cards (Total, Completed, Pending, Completion Rate), study task CRUD, search & filter controls, subject progress bars, and `FocusTimer.tsx`. Wrapped `/dashboard` in `ProtectedRoute.tsx` which listens to Firebase `onAuthStateChanged`. Added a Logout button calling `signOut(auth)` and redirecting to `/login`.
- **Protected-route test:** Opening `/dashboard` while signed out redirects to `/login`.
- **Logout test:** Clicking **Logout** signs out the Firebase session and prevents re-opening `/dashboard` until signing in again.
- **What did I learn?** How session state restoration (`loading` state) avoids flashing protected UI before redirecting unauthenticated users.
- **Evidence:** Screenshot of the signed-in dashboard displaying tasks and user email/name.

---

## Task 8 — Commit and Push Project to GitHub (Pages 28–30)

- **Commands used:**
  ```bash
  git init            # only if not already cloned from GitHub
  git status
  git add .
  git commit -m "Build StudyPulse mini-project with Firebase Auth and protected dashboard"
  git branch -M main
  git remote add origin https://github.com/<username>/mini-project.git
  git push -u origin main
  ```
- **Security verification:** Confirmed `.env`, `node_modules/`, and `dist/` are listed in `.gitignore` and did not appear in `git status` or on GitHub. Only `.env.example` (with placeholders) was committed.
- **What did I learn?** How to inspect staged files carefully before pushing so secrets and large generated folders never enter Git history.
- **Evidence:** Screenshot of `git push` terminal output and files visible in the GitHub repository.

---

## Task 9 — Deploy Application Using Vercel (Pages 31–33)

- **What did I complete?** Imported the `mini-project` GitHub repository into Vercel, verified Vite build settings (`npm run build`, output directory `dist`), added all six `VITE_FIREBASE_*` environment variables in Vercel Project Settings, and deployed. Added `vercel.json` SPA rewrites so refreshing `/login`, `/register`, or `/dashboard` does not return a 404 error.
- **Deployment URL:** `[https://<project-name>.vercel.app]`
- **Build status:** Ready / Production Build Passed (`npm run build`).
- **What did I learn?** How static SPA hosting requires rewrite rules for client-side routes and why environment variables must also be configured on Vercel.
- **Evidence:** Screenshot of Vercel deployment success page showing the live URL.

---

## Task 10 — Test, Document and Demonstrate (Pages 34–36)

- **End-to-End Test Checklist:**
  1. Register a new email account → redirects to `/dashboard` with display name shown.
  2. Test invalid login credentials → shows clear error message without signing in.
  3. Test valid login credentials → signs in and loads saved user tasks.
  4. Open `/dashboard` in a signed-out / incognito browser → redirects to `/login`.
  5. Click Logout → clears session and returns to `/login`.
  6. Refresh `/dashboard` while signed in on Vercel → restores session via `onAuthStateChanged` without 404.
- **Final URLs:** Fill in both final GitHub Repository URL and Vercel Deployment URL.
- **One Important Challenge & Solution (Page 40):** Refreshing nested client-side routes (`/login`, `/dashboard`) on Vercel or missing `.env` Firebase keys locally can cause 404 errors or startup crashes. Solved by adding `vercel.json` SPA rewrite rules, checking `isFirebaseConfigured` before initializing Firebase Auth, and showing a clear setup banner if `.env` is missing.
