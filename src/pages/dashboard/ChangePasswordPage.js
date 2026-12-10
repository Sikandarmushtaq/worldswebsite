import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { apiErrorMessage } from '../../services/http/client';
import { useAuth } from '../../providers/auth/AuthProvider';
import { signOut } from '../../services/auth/session';
import { useToast } from '../../components/layout/ToastProvider';
import { Heading } from '../admin/adminUi';
import {
  PasswordField,
  PasswordStrength,
  submitLoggedInPasswordChange,
} from '../auth/changePasswordForm';
import '../auth/recovery.css';

export default function ChangePasswordPage({ admin = false }) {
  const { account } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const forced = Boolean(account?.must_change_password);
  const accountPath = admin ? '/admin/account' : '/dashboard/account';
  const loginPath = admin ? '/admin/login' : '/login';
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await submitLoggedInPasswordChange({ current, next, confirm });
      notify('Password updated. Sign in with your new password.');
      navigate(loginPath, { replace: true });
    } catch (failure) {
      const message = apiErrorMessage(failure);
      setError(message);
      notify(message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function cancelForced(event) {
    event.preventDefault();
    try {
      await signOut();
    } catch (failure) {
      notify(apiErrorMessage(failure), 'error');
    }
    navigate(loginPath, { replace: true });
  }

  return (
    <section className="workspace-page admin-page dashboard-change-password">
      <Heading
        title="Change Password"
        description={
          forced
            ? 'Your account requires a new password before you can continue in the workspace.'
            : 'Update your sign-in password. Other sessions will be signed out.'
        }
      >
        {forced ? (
          <button type="button" className="btn-outline" onClick={cancelForced}>
            <ArrowLeft size={16} /> Sign out
          </button>
        ) : (
          <Link className="btn-outline" to={accountPath}>
            <ArrowLeft size={16} /> Account &amp; Sessions
          </Link>
        )}
      </Heading>
      <section className="workspace-panel admin-panel">
        <h2>
          <KeyRound size={18} aria-hidden="true" /> New credentials
        </h2>
        <form className="dashboard-change-password-form" onSubmit={submit}>
          <PasswordField id="current-password" label="Current Password" value={current} update={setCurrent} current />
          <PasswordField id="new-password" label="New Password" value={next} update={setNext} />
          <PasswordField id="confirm-password" label="Confirm Password" value={confirm} update={setConfirm} />
          <PasswordStrength next={next} />
          {error && <p className="reference-error" role="alert">{error}</p>}
          <div className="workspace-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>
    </section>
  );
}