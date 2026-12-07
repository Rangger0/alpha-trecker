import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const isBusy = isLoading;

  const getAuthErrorMessage = (message: string) => {
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('invalid login credentials')) return 'Email atau password salah. Cek lagi data login kamu.';
    if (lowerMessage.includes('email not confirmed')) return 'Email belum dikonfirmasi. Cek inbox kamu dulu.';
    return message;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!password) {
      setError('Password is required.');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) throw authError;
      if (!data.session) throw new Error('Login failed. Session not created.');

      setSuccess('Access verified. Opening command center...');
      window.setTimeout(() => navigate('/overview'), 350);
    } catch (err: unknown) {
      const message = err instanceof Error ? getAuthErrorMessage(err.message) : 'Authentication failed';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="auth-card-header">
        <p>Welcome back</p>
        <h2>Access your Alpha workspace</h2>
        <span>Review projects, wallets, and opportunity signals from one focused research desk.</span>
      </div>

      {error ? (
        <div className="auth-alert auth-alert--error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div className="auth-alert auth-alert--success" role="status" style={{ marginBottom: '1rem' }}>
          <CheckCircle2 className="h-4 w-4" />
          <span>{success}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field-group">
          <label htmlFor="login-email">Email</label>
          <div className="auth-input-wrap">
            <Mail className="h-4 w-4" />
            <input
              id="login-email"
              className="input"
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isBusy}
              required
            />
          </div>
        </div>

        <div className="auth-field-group">
          <label htmlFor="login-password">Password</label>
          <div className="auth-input-wrap">
            <Lock className="h-4 w-4" />
            <input
              id="login-password"
              className="input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isBusy}
              required
            />
            <button
              type="button"
              className="auth-input-toggle"
              onClick={() => setShowPassword((value) => !value)}
              disabled={isBusy}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary auth-submit" disabled={isBusy}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing In
            </>
          ) : (
            <>
              Sign In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="auth-footer-copy">
        New researcher?{' '}
        <Link to="/register" state={{ authTransition: 'left' }}>
          Create Account
        </Link>
      </p>
    </div>
  );
}
