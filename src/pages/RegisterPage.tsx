import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const isBusy = isLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must include at least one letter and one number.');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error('Registration failed.');
      }

      if (data.session) {
        setSuccess('Workspace created. Opening dashboard...');
        window.setTimeout(() => navigate('/overview'), 350);
      } else {
        setSuccess('Account created. Check your email if confirmation is enabled.');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="auth-card-header">
        <p>Create workspace</p>
        <h2>Set up Alpha Tracker</h2>
        <span>Build a cleaner research flow for projects, wallets, timing, and opportunity review.</span>
      </div>

      {error && (
        <div className="auth-alert auth-alert--error" role="alert" style={{ marginBottom: '1rem' }}>
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="auth-alert auth-alert--success" role="status" style={{ marginBottom: '1rem' }}>
          <CheckCircle2 className="h-4 w-4" />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field-group">
          <label htmlFor="email">Email</label>
          <div className="auth-input-wrap">
            <Mail className="h-4 w-4" />
            <input
              id="email"
              className="input"
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isBusy}
              required
            />
          </div>
        </div>

        <div className="auth-field-grid">
          <div className="auth-field-group">
            <label htmlFor="password">Password</label>
            <div className="auth-input-wrap">
              <Lock className="h-4 w-4" />
              <input
                id="password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <div className="auth-field-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="auth-input-wrap">
              <Lock className="h-4 w-4" />
              <input
                id="confirmPassword"
                className="input"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isBusy}
                required
              />
              <button
                type="button"
                className="auth-input-toggle"
                onClick={() => setShowConfirmPassword((value) => !value)}
                disabled={isBusy}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <button type="submit" className="btn-primary auth-submit" disabled={isBusy}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Account
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      <p className="auth-footer-copy">
        Already have account?{' '}
        <Link to="/login" state={{ authTransition: 'right' }}>
          Sign In
        </Link>
      </p>
    </div>
  );
}
