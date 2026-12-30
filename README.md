# StudyPulse — Student Study & Task Tracker

**IT Workshop Mini-Project** · Vishnu Institute of Technology, Bhimavaram

StudyPulse is a responsive web application built with **React**, **TypeScript**, **Vite**, and **Firebase Email/Password Authentication**. It lets students register, sign in securely, access a protected personal dashboard, organize study tasks by subject and priority, track completion progress, and run focused Pomodoro study sessions.

---

## Mandatory Features Included

- **Login Page (`/login`)** — Email and password validation, show/hide password toggle, friendly Firebase error messages, link to Registration.
- **Registration Page (`/register`)** — Full name, email, password, and confirm-password validation, creates accounts using Firebase Auth and saves the user's display name.
- **Firebase Email/Password Authentication** — Powered by `firebase/auth` (`onAuthStateChanged`, `createUserWithEmailAndPassword`, `updateProfile`, `signInWithEmailAndPassword`, `signOut`).
- **Protected Dashboard (`/dashboard`)** — Guarded by `ProtectedRoute`; signed-out visitors are redirected to `/login`. Includes study task CRUD, search, status/subject filters, KPI cards, subject progress breakdown, and a Pomodoro focus timer.
- **Logout** — Signs out from Firebase and redirects back to `/login`.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, React Router 7
- **Icons:** Lucide React
- **Authentication:** Firebase Authentication (Email/Password)
- **Task Persistence:** Browser `localStorage` scoped per Firebase user UID (`studypulse_tasks_<uid>`)
- **Deployment:** Vercel (with `vercel.json` SPA rewrite rules)

---

## Project Structure

```text
mini-project/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
├── .gitignore
├── .env.example
├── README.md
├── RECORD_BOOK_CONTENT.md
└── src/
    ├── main.tsx
    ├── vite-env.d.ts
    ├── index.css
    ├── App.tsx
    ├── lib/
    │   └── firebase.ts          # Firebase app & Auth initialization
    ├── types/
    │   └── task.ts              # Task types, subjects & sample tasks
    ├── context/
    │   └── AuthContext.tsx      # Auth state, login, register, logout, error mapping
    ├── components/
    │   ├── AuthLayout.tsx       # Branded split layout for Login/Register
    │   ├── FirebaseSetupBanner.tsx
    │   ├── FocusTimer.tsx       # 25 min Focus / 5 min Break timer
    │   └── ProtectedRoute.tsx   # Redirects unauthenticated users to /login
    └── pages/
        ├── LoginPage.tsx
        ├── RegisterPage.tsx
        └── DashboardPage.tsx
```

---

## Local Setup Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase Email/Password Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. Open **Build → Authentication → Get started → Sign-in method** and enable **Email/Password**.
3. Open **Project Settings → General → Your apps → Web app (`</>`)**, register an app, and copy the configuration values.
4. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   (On Windows PowerShell: `Copy-Item .env.example .env`)
5. Paste your Firebase keys into `.env`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

### 3. Run the development server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Build for production
```bash
npm run build
```

---

## Security Reminder

Never commit `.env`, passwords, API secrets, private keys, or Firebase service-account JSON files to GitHub. They are already excluded in `.gitignore`.

---

## Deploying to Vercel

1. Push this project to your private GitHub repository (`mini-project`).
2. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
3. Import your `mini-project` GitHub repository.
4. Vercel auto-detects **Vite** (`npm run build`, output directory `dist`).
5. Under **Environment Variables**, add all six `VITE_FIREBASE_*` variables from your local `.env`.
6. Click **Deploy** and test registration, login, protected dashboard access, and logout on your live URL.
7. *(Optional)* In Firebase Console → **Authentication → Settings → Authorized domains**, verify your Vercel domain is allowed if prompted.
"# mini-project" 
