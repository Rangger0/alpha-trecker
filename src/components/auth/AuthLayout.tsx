import { type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useTheme, type Theme } from '@/contexts/ThemeContext';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  features: readonly string[];
}

const THEME_OPTIONS: { id: Theme; label: string }[] = [
  { id: 'mocha', label: 'Mocha' },
  { id: 'black', label: 'Black' },
  { id: 'cream', label: 'Cream' },
  { id: 'matcha', label: 'Matcha' },
  { id: 'matcha-dark', label: 'Matcha Dark' },
  { id: 'bloomberg', label: 'Bloomberg' },
  { id: 'mono', label: 'Monochrome' },
  { id: 'pink', label: 'Pink' },
  { id: 'red', label: 'Red' },
];

export function AuthLayout({ children, title, subtitle, features }: AuthLayoutProps) {
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const isLoginRoute = location.pathname === '/login';

  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/login" className="auth-brand" aria-label="Alpha Tracker">
          <span className="auth-brand-accent">ALPHA</span>
          <span>_TRACKER</span>
          <span className="auth-brand-sub">Crypto workspace</span>
        </Link>

        <div className="auth-header-actions">
          <div className="theme-switcher" role="group" aria-label="Theme">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                aria-pressed={theme === option.id}
              >
                {option.label}
              </button>
            ))}
          </div>
          <Link to={isLoginRoute ? '/register' : '/login'} className="auth-nav-link">
            {isLoginRoute ? 'Create Account' : 'Sign In'}
          </Link>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-intro">
          <p className="auth-kicker">Alpha Tracker</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <ul className="auth-features">
            {features.map((feature) => (
              <li key={feature}>
                <Check className="h-3.5 w-3.5" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card glossy auth-card">
          {children}
        </section>
      </main>
    </div>
  );
}
