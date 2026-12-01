import { useEffect, useState } from 'react';
import { env } from '../config/env.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthModal({
  isOpen,
  initialMode = 'login',
  notice = '',
  isSubmitting,
  serverError,
  onClearError,
  onLogin,
  onRegister,
  onClose,
}) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setValidationError('');
      onClearError?.();
    }
  }, [isOpen, initialMode, onClearError]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isRegister = mode === 'register';
  const activeError = validationError || serverError;

  function switchMode(nextMode) {
    setMode(nextMode);
    setValidationError('');
    onClearError?.();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (isRegister && trimmedName.length < 2) {
      setValidationError('Please enter your name (at least 2 characters).');
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    try {
      if (isRegister) {
        await onRegister({ name: trimmedName, email: trimmedEmail, password });
      } else {
        await onLogin({ email: trimmedEmail, password });
      }
      setPassword('');
      onClose();
    } catch {
      // Error state is managed and displayed via serverError.
    }
  }

  return (
    <div
      className="overlay overlay-center"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="auth-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={isRegister ? `Create ${env.appName} account` : `Sign in to ${env.appName}`}
      >
        <div className="modal-header">
          <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
          <button
            type="button"
            className="icon-close"
            onClick={onClose}
            aria-label="Close authentication modal"
          >
            ×
          </button>
        </div>

        <div className="auth-modal-body">
          {notice && <p className="auth-notice">{notice}</p>}

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <label className="auth-field">
                <span>Full Name</span>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Avineet"
                  value={name}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setName(event.target.value);
                    setValidationError('');
                  }}
                />
              </label>
            )}

            <label className="auth-field">
              <span>Email Address</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="avineet@cartify.com"
                value={email}
                disabled={isSubmitting}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setValidationError('');
                }}
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder="••••••••"
                value={password}
                disabled={isSubmitting}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setValidationError('');
                }}
              />
            </label>

            {activeError && (
              <p className="auth-error" role="alert">
                {activeError}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isRegister
                  ? 'Creating Account...'
                  : 'Signing In...'
                : isRegister
                  ? 'Create Account'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
