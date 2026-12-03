import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, UserPlus } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { validateAddress, validateEmail, validateName, validatePassword } from '../utils/validation';

export function SignupPage() {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const nameError = validateName(name);
  const emailError = validateEmail(email);
  const addressError = validateAddress(address);
  const passwordError = validatePassword(password);
  const nameLen = name.trim().length;
  const addressLen = address.trim().length;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    setTouched({ name: true, email: true, address: true, password: true });
    if (nameError || emailError || addressError || passwordError) return;
    setSubmitting(true);
    try {
      await signup({ name: name.trim(), email: email.trim(), address: address.trim(), password });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">
            <div className="auth-logo-icon"><Store size={22} /></div>
            <span className="auth-logo-name">StorePulse</span>
          </div>
          <h1 className="auth-hero-title">
            Join the<br /><span>community.</span>
          </h1>
          <p className="auth-hero-sub">
            Create your free account and start rating stores in your area. Your feedback helps others make better choices.
          </p>
          <div className="auth-features">
            <div className="auth-feature"><div className="auth-feature-dot" /><span>Free to join, no credit card needed</span></div>
            <div className="auth-feature"><div className="auth-feature-dot" /><span>Rate and update your ratings anytime</span></div>
            <div className="auth-feature"><div className="auth-feature-dot" /><span>Help your community discover great stores</span></div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <h2 className="auth-card-title">Create account</h2>
          <p className="auth-card-sub">Fill in your details to get started.</p>

          {serverError && <div className="alert alert-error">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <div className="form-label-row">
                <label className="form-label" htmlFor="signup-name">Full name</label>
                <span className={`char-count ${nameLen >= 20 && nameLen <= 60 ? 'valid' : nameLen > 0 ? 'invalid' : ''}`}>{nameLen}/60</span>
              </div>
              <input id="signup-name" type="text" className={`input ${touched.name && nameError ? 'input-error' : ''}`} value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched(t => ({ ...t, name: true }))} placeholder="Min 20 characters" />
              {touched.name && nameError && <p className="field-error">{nameError}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="signup-email">Email address</label>
              <input id="signup-email" type="email" className={`input ${touched.email && emailError ? 'input-error' : ''}`} value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(t => ({ ...t, email: true }))} placeholder="you@example.com" />
              {touched.email && emailError && <p className="field-error">{emailError}</p>}
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label className="form-label" htmlFor="signup-address">Address</label>
                <span className={`char-count ${addressLen > 400 ? 'invalid' : addressLen > 0 ? 'valid' : ''}`}>{addressLen}/400</span>
              </div>
              <textarea id="signup-address" rows={2} className={`textarea ${touched.address && addressError ? 'input-error' : ''}`} value={address} onChange={(e) => setAddress(e.target.value)} onBlur={() => setTouched(t => ({ ...t, address: true }))} placeholder="Street, City, State" />
              {touched.address && addressError && <p className="field-error">{addressError}</p>}
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="signup-password">Password</label>
              <input id="signup-password" type="password" className={`input ${touched.password && passwordError ? 'input-error' : ''}`} value={password} onChange={(e) => setPassword(e.target.value)} onBlur={() => setTouched(t => ({ ...t, password: true }))} placeholder="8–16 chars, 1 uppercase, 1 special" />
              {touched.password && passwordError
                ? <p className="field-error">{passwordError}</p>
                : <p className="field-hint">8–16 characters, at least one uppercase and one special character.</p>}
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              <UserPlus size={16} />
              <span>{submitting ? 'Creating account...' : 'Create account'}</span>
            </button>
          </form>

          <p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-2)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary-2)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
