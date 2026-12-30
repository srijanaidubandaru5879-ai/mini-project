import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mail,
} from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { FirebaseSetupBanner } from '../components/FirebaseSetupBanner';
import { getAuthErrorMessage, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { user, loading, isConfigured, login, resetPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const validateEmail = (value: string): string | null => {
    const trimmed = value.trim();
    if (!trimmed) return 'Email address is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
    return null;
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      showToast('Signed in successfully!', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setResetSent(false);

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(email);
      setResetSent(true);
      showToast('Password reset link sent to your email.', 'info');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-card animate-in">
        {mode === 'login' ? (
          <>
            <div className="auth-card-header">
              <h2>Welcome back</h2>
              <p>Sign in with your email and password to open your dashboard.</p>
            </div>

            {!isConfigured && <FirebaseSetupBanner />}

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="login-email">Email address</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="login-password">Password</label>
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={() => {
                      setError('');
                      setResetSent(false);
                      setMode('forgot');
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="icon-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full btn-glow"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <LogIn size={18} />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-divider">
              <span>New to StudyPulse?</span>
            </div>

            <Link to="/register" className="btn btn-secondary btn-full">
              Create an Account
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              className="back-link-btn"
              onClick={() => {
                setError('');
                setResetSent(false);
                setMode('login');
              }}
            >
              <ArrowLeft size={16} />
              <span>Back to sign in</span>
            </button>

            <div className="auth-card-header">
              <h2>Reset password</h2>
              <p>Enter your registered email and we&apos;ll send a reset link via Firebase.</p>
            </div>

            {!isConfigured && <FirebaseSetupBanner />}

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {resetSent && (
              <div className="alert alert-success" role="status">
                <CheckCircle2 size={18} />
                <span>Reset email sent! Check your inbox and spam folder.</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="reset-email">Email address</label>
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full btn-glow"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    <span>Sending link…</span>
                  </>
                ) : (
                  <>
                    <KeyRound size={18} />
                    <span>Send Reset Link</span>
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
