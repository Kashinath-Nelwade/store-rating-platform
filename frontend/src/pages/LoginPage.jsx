import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, Store, Star, Shield, TrendingUp } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { validateEmail } from '../utils/validation';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const emailErr = validateEmail(email);
    if (emailErr) { setError(emailErr); return; }
    if (!password) { setError('Password is required'); return; }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in right now');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (e, p) => { setEmail(e); setPassword(p); setError(null); };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">
            <div className="auth-logo-icon"><Store size={22} /></div>
            <span className="auth-logo-name">StorePulse</span>
          </div>
          <h1 className="auth-hero-title">
            Discover stores,<br /><span>share your voice.</span>
          </h1>
          <p className="auth-hero-sub">
            A platform where real ratings from real customers help everyone find the best local stores.
          </p>
          <div className="auth-features">
            <div className="auth-feature"><div className="auth-feature-dot" /><span>Browse hundreds of registered stores</span></div>
            <div className="auth-feature"><div className="auth-feature-dot" /><span>Submit and update your ratings anytime</span></div>
            <div className="auth-feature"><div className="auth-feature-dot" /><span>Store owners track their performance live</span></div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2 className="auth-card-title">Welcome back</h2>
          <p className="auth-card-sub">Sign in to your account to continue.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email address</label>
              <input id="login-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </div>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="login-password">Password</label>
              <input id="login-password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <LogIn size={16} />
              <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-2)' }}>
            No account?{' '}
            <Link to="/signup" style={{ color: 'var(--primary-2)', fontWeight: 600 }}>Create one</Link>
          </p>

          <div className="demo-box">
            <p className="demo-box-title">Try a demo account</p>
            <div className="demo-buttons">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('admin@storepulse.com', 'Admin@1234')}>
                <Shield size={13} /> Admin
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('jonathan@example.com', 'User@12345')}>
                <Star size={13} /> User
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('eleanor@roastcraft.com', 'Owner@1234')}>
                <TrendingUp size={13} /> Owner
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
