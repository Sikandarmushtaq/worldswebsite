import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Mail } from 'lucide-react';
import { apiErrorMessage } from '../../api/client';
import { accountArea, accountHome, useAuth } from '../../auth/AuthProvider';
import { useToast } from '../../components/layout/ToastProvider';
import './account-setup.css';

export default function LoginPage({ admin = false }) {
  const { phase, account, login, error, restore } = useAuth();
  const notify = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const destination = accountHome(account);

  if (phase === 'password-change') return <Navigate to="/change-password" replace />;
  if (phase === 'authenticated' && destination) return <Navigate to={destination} replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy || phase === 'loading') return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true); setNotice('');
    try {
      const user = await login({ username: fields.get('username').trim(), password: fields.get('password'), rememberMe: fields.has('rememberMe') });
      if (!accountHome(user)) throw new Error('The account response did not specify a supported role.');
      if (user.must_change_password || accountArea(user) !== 'admin') {
        notify(user.must_change_password ? 'Sign-in successful. Set a new password to continue.' : 'Signed in successfully.');
      }
    } catch (error) {
      const message = apiErrorMessage(error);
      setNotice(message); notify(message, 'error');
    } finally {
      form.elements.namedItem('password').value = '';
      setBusy(false);
    }
  }

  return (
    <main className="auth-page reference-auth">
      <form className="auth-card reference-card login-card" onSubmit={submit}>
        <header><h1>{admin ? 'Admin Sign In' : 'Welcome Back'}</h1><p className="sub">{admin ? 'Sign in to manage RelayDesk.' : 'Log in to access your business SMS inbox.'}</p></header>
        <div className="field">
          <label htmlFor="login-email">Work Email</label>
          <div className="input-wrap">
            <input id="login-email" name="username" type="email" autoComplete="username" placeholder="name@company.com" required />
            <Mail className="input-icon" size={16} aria-hidden="true" />
          </div>
        </div>
        <div className="field">
          <div className="login-password-head">
            <label htmlFor="login-pw">Password</label>
            <Link className="link-blue" to="/forgot-password">Forgot password?</Link>
          </div>
          <div className="input-wrap">
            <input id="login-pw" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required />
            <button className="password-visibility" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>
        <label className="check-line"><input type="checkbox" name="rememberMe" /> Remember me</label>
        <button type="submit" className="btn-primary signup-submit" disabled={busy || phase === 'loading'}>{busy ? 'Signing in…' : phase === 'loading' ? 'Checking session…' : 'Sign In'} <ArrowRight size={15} /></button>
        {notice && <p className="auth-foot reference-error" role="alert">{notice}</p>}
        {phase === 'error' && <p className="auth-foot reference-error" role="alert">{apiErrorMessage(error)} <button className="workspace-link" type="button" onClick={restore}>Retry session</button></p>}
        <p className="auth-foot signup-login">Need a workspace account? <Link to="/signup">Request access ›</Link></p>
      </form>
    </main>
  );
}
