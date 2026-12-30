import type { ReactNode } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  Flame,
  Lock,
  Moon,
  Sparkles,
  Sun,
  Timer,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="About StudyPulse">
        <div className="orb orb-1" aria-hidden="true" />
        <div className="orb orb-2" aria-hidden="true" />
        <div className="brand-grid-overlay" aria-hidden="true" />

        <div className="brand-top">
          <div className="brand-mark">
            <div className="brand-logo glow">
              <BookOpenCheck size={22} />
            </div>
            <span>StudyPulse</span>
          </div>
          <span className="brand-badge">
            <Sparkles size={13} />
            <span>IT Workshop Edition</span>
          </span>
        </div>

        <div className="brand-hero">
          <h1>
            Plan smarter.
            <br />
            <span className="gradient-text">Ace every semester.</span>
          </h1>
          <p>
            A sleek student study planner &amp; Pomodoro workspace secured with Firebase
            Email/Password Authentication.
          </p>

          {/* Glassmorphic live UI preview card */}
          <div className="glass-preview" aria-hidden="true">
            <div className="glass-preview-header">
              <span className="preview-dot red" />
              <span className="preview-dot yellow" />
              <span className="preview-dot green" />
              <span className="preview-label">Student Dashboard Preview</span>
            </div>

            <div className="glass-stats-row">
              <div className="glass-stat">
                <span className="glass-stat-value">84%</span>
                <span className="glass-stat-label">Goal Progress</span>
              </div>
              <div className="glass-stat">
                <span className="glass-stat-value">
                  <Flame size={15} className="flame-icon" /> 6d
                </span>
                <span className="glass-stat-label">Study Streak</span>
              </div>
              <div className="glass-stat">
                <span className="glass-stat-value">25:00</span>
                <span className="glass-stat-label">Focus Timer</span>
              </div>
            </div>

            <div className="glass-bar-track">
              <div className="glass-bar-fill" style={{ width: '84%' }} />
            </div>

            <div className="glass-task-list">
              <div className="glass-task done">
                <CheckCircle2 size={14} />
                <span>Push mini-project to GitHub</span>
              </div>
              <div className="glass-task done">
                <CheckCircle2 size={14} />
                <span>Verify Firebase Auth login flow</span>
              </div>
              <div className="glass-task">
                <Timer size={14} />
                <span>Deploy live app on Vercel</span>
              </div>
            </div>
          </div>

          <ul className="brand-features">
            <li>
              <Lock size={16} />
              <span>Protected routes powered by Firebase Auth</span>
            </li>
            <li>
              <Timer size={16} />
              <span>Circular Pomodoro timer &amp; weekly activity chart</span>
            </li>
          </ul>
        </div>

        <div className="brand-footer">
          Vishnu Institute of Technology • Bhimavaram
        </div>
      </aside>

      <main className="auth-form-panel">
        <button
          type="button"
          className="theme-toggle-floating"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {children}
      </main>
    </div>
  );
}
