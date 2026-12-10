import { useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Info, Mail } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { apiErrorMessage } from '../../services/http/client';
import { clearSession, requestReset, resetPassword } from '../../services/auth/session';
import { validatePassword } from '../../services/auth/passwordRules';
import AuthMarketingLayout from '../../components/auth/AuthMarketingLayout';
import { useToast } from '../../components/layout/ToastProvider';
import { PasswordField, PasswordStrength } from './changePasswordForm';

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const email = new FormData(event.currentTarget).get('email').trim();
    setBusy(true);
    setError('');
    try {
      await requestReset(email);
      notify('Password reset request received.');
      navigate('/forgot-password/check-email', { state: { email } });
    } catch (failure) {
      const message = apiErrorMessage(failure);
      setError(message);
      notify(message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthMarketingLayout
      title="Reset your password"
      description="Enter the work email linked to your BitChat workspace to request a password reset link."
      actions={<Link to="/login"><ArrowLeft size={14} /> Back to Sign In</Link>}
    >
      <form className="reference-auth-form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="recovery-email">Work Email</label>
          <div className="input-wrap">
            <input id="recovery-email" name="email" type="email" autoComplete="email" placeholder="name@company.com" required />
            <Mail size={16} className="input-icon" aria-hidden="true" />
          </div>
        </div>
        {error && <p className="reference-error" role="alert">{error}</p>}
        <button type="submit" className="btn-primary reference-auth-submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send Reset Link'} <ArrowRight size={15} />
        </button>
      </form>
      <p className="reference-auth-notice">
        <Info size={16} aria-hidden="true" /> Reset links expire after 15 minutes.
      </p>
    </AuthMarketingLayout>
  );
}

export function CheckResetEmailPage() {
  const { state } = useLocation();
  const email = typeof state?.email === 'string' ? state.email : '';
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function resend() {
    if (busy || !email) return;
    setBusy(true);
    setError('');
    try {
      await requestReset(email);
      notify('Password reset request received.');
    } catch (failure) {
      const message = apiErrorMessage(failure);
      setError(message);
      notify(message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthMarketingLayout
      title="Check your email"
      description={
        <>
          If the account exists, a reset link will be sent{email ? <> to <strong>{email}</strong></> : ''}. Open the newest link to continue.
        </>
      }
      actions={
        <>
          <Link to="/forgot-password"><ArrowLeft size={14} /> Change Email</Link>
          <Link to="/login">Sign In</Link>
        </>
      }
    >
      <div className="reference-auth-notice recovery-resend">
        <span>Didn’t receive the email?</span>
        {email ? (
          <button type="button" className="workspace-link" disabled={busy} onClick={resend}>
            {busy ? 'Sending…' : 'Resend link'}
          </button>
        ) : (
          <Link className="workspace-link" to="/forgot-password">Request a link</Link>
        )}
      </div>
      {error && <p className="reference-error" role="alert">{error}</p>}
    </AuthMarketingLayout>
  );
}

export function NewPasswordPage() {
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  const notify = useToast();
  const [token] = useState(() => {
    const params = new URLSearchParams(search);
    return params.get('token') || params.get('resetToken') || params.get('reset_token') || '';
  });
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const validLink = /^[A-Za-z0-9_-]{64}$/.test(token);

  useLayoutEffect(() => {
    if (search) navigate({ pathname, search: '' }, { replace: true });
  }, [navigate, pathname, search]);

  async function submit(event) {
    event.preventDefault();
    if (busy || !validLink) return;
    setBusy(true);
    setError('');
    try {
      validatePassword(next);
      if (next !== confirm) throw new Error('Passwords must match.');
      await resetPassword({ token, newPassword: next });
      clearSession();
      notify('Password updated. Sign in with your new password.');
      navigate('/password-updated', { replace: true, state: { completed: true } });
    } catch (failure) {
      const message = apiErrorMessage(failure);
      setError(message);
      notify(message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthMarketingLayout
      title="Create a new password"
      description="Choose a strong password and confirm it below."
      actions={<Link to="/forgot-password"><ArrowLeft size={14} /> Request New Link</Link>}
    >
      {!validLink ? (
        <p className="reference-error" role="alert">Open a valid reset link from your email or request a new link.</p>
      ) : (
        <form className="reference-auth-form" onSubmit={submit}>
          <PasswordField id="new-password" label="New Password" value={next} update={setNext} />
          <PasswordField id="confirm-password" label="Confirm Password" value={confirm} update={setConfirm} />
          <PasswordStrength next={next} />
          {error && <p className="reference-error" role="alert">{error}</p>}
          <button type="submit" className="btn-primary reference-auth-submit" disabled={busy}>
            {busy ? 'Updating…' : 'Update Password'} <ArrowRight size={15} />
          </button>
        </form>
      )}
    </AuthMarketingLayout>
  );
}

export function PasswordUpdatedPage() {
  const { state } = useLocation();
  if (!state?.completed) return <Navigate to="/login" replace />;
  return (
    <AuthMarketingLayout
      title="Password updated"
      description="Your password has been updated and your previous sessions have been signed out."
      actions={<Link className="btn-outline" to="/">Return to Marketing Home</Link>}
    >
      <dl className="reference-auth-notice reference-auth-result">
        {state.email && (
          <div>
            <dt>Account</dt>
            <dd>{state.email}</dd>
          </div>
        )}
        <div>
          <dt>Active sessions</dt>
          <dd>Signed out</dd>
        </div>
      </dl>
      <Link className="btn-primary reference-auth-submit" to="/login" replace>
        Sign In to BitChat <ArrowRight size={15} />
      </Link>
    </AuthMarketingLayout>
  );
}