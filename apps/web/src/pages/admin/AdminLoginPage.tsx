
import { useState, type FormEvent } from 'react';
import { adminLogin } from '../../lib/adminAuthApi';
import './AdminLoginPage.css';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError('');
    setLoading(true);

    try {
      await adminLogin(email.trim(), password);
      window.location.assign('/admin/dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login">
      <section className="admin-login__panel">
        <div className="admin-login__brand">
          <span className="admin-login__brand-mark">YA</span>
          <span>YATIN ANCHAN</span>
        </div>

        <div className="admin-login__heading">
          <span className="admin-login__eyebrow">ADMINISTRATION</span>
          <h1>Welcome back.</h1>
          <p>Sign in to manage your portfolio.</p>
        </div>

        <form className="admin-login__form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            placeholder="admin@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
            disabled={loading}
          />

          <div className="admin-login__password-heading">
            <label htmlFor="admin-password">Password</label>
          </div>

          <div className="admin-login__password-field">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              maxLength={128}
              disabled={loading}
            />

            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              disabled={loading}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <p className="admin-login__error" role="alert">
              {error}
            </p>
          )}

          <button
            className="admin-login__submit"
            type="submit"
            disabled={loading || !email.trim() || !password}
          >
            {loading ? 'Signing in...' : 'Sign in'}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="admin-login__security">
          <span aria-hidden="true">◆</span>
          Protected administrator access
        </p>
      </section>

      <footer className="admin-login__footer">
        © {new Date().getFullYear()} Yatin Anchan
      </footer>
    </main>
  );
}
