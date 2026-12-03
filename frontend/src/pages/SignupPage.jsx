import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, UserPlus } from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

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

    if (nameError || emailError || addressError || passwordError) {
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        password,
      });
    } catch (err) {
      setServerError(
        err instanceof ApiError ? err.message : 'Registration failed'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon">
            <Store size={22} />
          </div>
          <div>
            <h1 className="auth-title">Create Account</h1>
          </div>
        </div>
        <p className="auth-subtitle">
          Register as a Normal User to browse registered stores and submit your
          ratings.
        </p>

        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="signup-name">
                Full Name
              </label>
              <span
                className={`char-count ${
                  nameLen >= 20 && nameLen <= 60
                    ? 'valid'
                    : nameLen > 0
                    ? 'invalid'
                    : ''
                }`}
              >
                {nameLen}/60 (min 20)
              </span>
            </div>
            <input
              id="signup-name"
              type="text"
              className={`input ${
                touched.name && nameError ? 'input-error' : ''
              }`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              placeholder="Minimum 20 characters, maximum 60"
            />
            {touched.name && nameError && (
              <p className="field-error">{nameError}</p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-email">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              className={`input ${
                touched.email && emailError ? 'input-error' : ''
              }`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              placeholder="you@example.com"
            />
            {touched.email && emailError && (
              <p className="field-error">{emailError}</p>
            )}
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="signup-address">
                Address
              </label>
              <span
                className={`char-count ${
                  addressLen > 400 ? 'invalid' : addressLen > 0 ? 'valid' : ''
                }`}
              >
                {addressLen}/400
              </span>
            </div>
            <textarea
              id="signup-address"
              rows={2}
              className={`textarea ${
                touched.address && addressError ? 'input-error' : ''
              }`}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, address: true }))}
              placeholder="Street, City, State, Postal Code"
            />
            {touched.address && addressError && (
              <p className="field-error">{addressError}</p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="signup-password">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              className={`input ${
                touched.password && passwordError ? 'input-error' : ''
              }`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              placeholder="8–16 chars, 1 uppercase, 1 special char"
            />
            {touched.password && passwordError ? (
              <p className="field-error">{passwordError}</p>
            ) : (
              <p className="field-hint">
                Must be 8–16 characters with at least one uppercase letter and
                one special character.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            <UserPlus size={17} />
            <span>{submitting ? 'Creating Account...' : 'Sign Up'}</span>
          </button>
        </form>

        <p
          style={{
            marginTop: '1.15rem',
            marginBottom: 0,
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
