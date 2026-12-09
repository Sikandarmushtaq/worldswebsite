import { useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CircleCheck, Eye, EyeOff, Info, KeyRound, Mail, ShieldQuestion } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { apiErrorMessage } from '../../api/client';
import { clearSession, requestReset, resetPassword, signOut, updatePassword } from '../../auth/session';
import { validatePassword } from '../../auth/passwordRules';
import { useToast } from '../../components/layout/ToastProvider';
import './account-setup.css';
import './recovery.css';

function RecoveryLayout({ step, label, title, summary, Icon, children, footer }) {
  return <main className="auth-page reference-auth recovery-page">
    <section className="auth-card reference-card recovery-card" aria-labelledby="recovery-title">
      <div className="recovery-progress-label"><strong>Step {step} of 4</strong><span>{label}</span></div>
      <div className="recovery-progress" aria-label={`Step ${step} of 4`}>{[1, 2, 3, 4].map((part) => <span key={part} data-done={part <= step} />)}</div>
      <div className="recovery-icon"><Icon size={20} aria-hidden="true" /></div>
      <header><h1 id="recovery-title">{title}</h1><p className="sub">{summary}</p></header>
      {children}
      <footer className="recovery-footer">{footer}</footer>
    </section>
  </main>;
}

function BackToSignIn() { return <Link to="/login"><ArrowLeft size={14} /> Back to Sign In</Link>; }

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const email = new FormData(event.currentTarget).get('email').trim();
    setBusy(true); setError('');
    try {
      await requestReset(email);
      notify('Password reset request received.');
      navigate('/forgot-password/check-email', { state: { email } });
    } catch (failure) {
      const message = apiErrorMessage(failure); setError(message); notify(message, 'error');
    } finally { setBusy(false); }
  }

  return <RecoveryLayout step={1} label="Account Recovery" title="Reset your password" Icon={ShieldQuestion}
    summary="Enter the work email linked to your BitChat workspace to request a password reset link."
    footer={<BackToSignIn />}>
    <form onSubmit={submit}><div className="field"><label htmlFor="recovery-email">Work Email</label><div className="input-wrap"><input id="recovery-email" name="email" type="email" autoComplete="email" placeholder="name@company.com" required /><Mail size={16} className="input-icon" aria-hidden="true" /></div></div>
      {error && <p className="reference-error" role="alert">{error}</p>}
      <button type="submit" className="btn-primary recovery-submit" disabled={busy}>{busy ? 'Sending…' : 'Send Reset Link'} <ArrowRight size={15} /></button>
    </form>
    <p className="recovery-note"><Info size={16} aria-hidden="true" /> Reset links expire after 15 minutes.</p>
  </RecoveryLayout>;
}

export function CheckResetEmailPage() {
  const { state } = useLocation();
  const email = typeof state?.email === 'string' ? state.email : '';
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function resend() {
    if (busy || !email) return;
    setBusy(true); setError('');
    try { await requestReset(email); notify('Password reset request received.'); }
    catch (failure) { const message = apiErrorMessage(failure); setError(message); notify(message, 'error'); }
    finally { setBusy(false); }
  }

  return <RecoveryLayout step={2} label="Verify Identity" title="Check your email" Icon={Mail}
    summary={<>If the account exists, a reset link will be sent{email ? <> to <strong>{email}</strong></> : ''}. Open the newest link to continue.</>}
    footer={<><Link to="/forgot-password"><ArrowLeft size={14} /> Change Email</Link><Link to="/login">Sign In</Link></>}>
    <div className="recovery-note recovery-resend"><span>Didn’t receive the email?</span>{email ? <button type="button" className="workspace-link" disabled={busy} onClick={resend}>{busy ? 'Sending…' : 'Resend link'}</button> : <Link className="workspace-link" to="/forgot-password">Request a link</Link>}</div>
    {error && <p className="reference-error" role="alert">{error}</p>}
  </RecoveryLayout>;
}

function PasswordField({ id, label, value, update, current = false }) {
  const [visible, setVisible] = useState(false);
  return <div className="field"><label htmlFor={id}>{label}</label><div className="input-wrap">
    <input id={id} name={id} type={visible ? 'text' : 'password'} autoComplete={current ? 'current-password' : 'new-password'} value={value} onChange={(event) => update(event.target.value)} required />
    <button type="button" className="password-visibility" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button>
  </div></div>;
}

export function NewPasswordPage({ change = false }) {
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  const notify = useToast();
  const [token] = useState(() => {
    const params = new URLSearchParams(search);
    return change ? '' : params.get('token') || params.get('resetToken') || params.get('reset_token') || '';
  });
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const validLink = change || /^[A-Za-z0-9_-]{64}$/.test(token);
  const guidance = [['At least 12 characters', [...next].length >= 12], ['Uppercase and lowercase letters', /[A-Z]/.test(next) && /[a-z]/.test(next)], ['At least one number or symbol', /[\d\W]/.test(next)]];
  const strength = guidance.filter(([, met]) => met).length;

  useLayoutEffect(() => {
    if (!change && search) navigate({ pathname, search: '' }, { replace: true });
  }, [change, navigate, pathname, search]);

  async function submit(event) {
    event.preventDefault();
    if (busy || !validLink) return;
    setBusy(true); setError('');
    try {
      validatePassword(next);
      if (next !== confirm) throw new Error('Passwords must match.');
      if (change) {
        if (!current || new TextEncoder().encode(current).length > 72) throw new Error('Enter your current password up to 72 UTF-8 bytes.');
        if (current === next) throw new Error('The new password must differ from your current password.');
        await updatePassword({ currentPassword: current, newPassword: next });
      } else {
        await resetPassword({ token, newPassword: next });
        clearSession();
      }
      notify('Password updated. Sign in with your new password.');
      if (!change) navigate('/password-updated', { replace: true, state: { completed: true } });
    } catch (failure) {
      const message = apiErrorMessage(failure); setError(message); notify(message, 'error');
    } finally { setBusy(false); }
  }

  async function leavePasswordChange(event) {
    event.preventDefault();
    try { await signOut(); }
    catch (failure) { notify(apiErrorMessage(failure), 'error'); }
    navigate('/login', { replace: true });
  }

  return <RecoveryLayout step={3} label="New Credentials" Icon={KeyRound} title="Create a new password"
    summary={change ? 'Enter your current password and choose a new one for your BitChat account.' : 'Choose a strong password and confirm it below.'}
    footer={<Link to={change ? '/login' : '/forgot-password'} onClick={change ? leavePasswordChange : undefined}><ArrowLeft size={14} /> {change ? 'Sign In' : 'Request New Link'}</Link>}>
    {!validLink ? <p className="reference-error" role="alert">Open a valid reset link from your email or request a new link.</p> : <form onSubmit={submit}>
      {change && <PasswordField id="current-password" label="Current Password" value={current} update={setCurrent} current />}
      <PasswordField id="new-password" label="New Password" value={next} update={setNext} />
      <PasswordField id="confirm-password" label="Confirm Password" value={confirm} update={setConfirm} />
      <div className="recovery-strength"><div><strong>Password strength</strong><span>{['', 'Fair', 'Good', 'Strong'][strength]}</span></div>
        <div className="recovery-strength-meter" aria-hidden="true">{[1, 2, 3].map((level) => <span key={level} data-met={strength >= level} />)}</div>
        <ul>{guidance.map(([label, met]) => <li key={label} data-met={met}><CircleCheck size={14} aria-hidden="true" /> {label}</li>)}</ul></div>
      {error && <p className="reference-error" role="alert">{error}</p>}
      <button type="submit" className="btn-primary recovery-submit" disabled={busy}>{busy ? 'Updating…' : 'Update Password'} <ArrowRight size={15} /></button>
    </form>}
  </RecoveryLayout>;
}

export function PasswordUpdatedPage() {
  const { state } = useLocation();
  if (!state?.completed) return <Navigate to="/login" replace />;
  return <RecoveryLayout step={4} label="Recovery Complete" Icon={CircleCheck} title="Password updated"
    summary="Your password has been updated and your previous sessions have been signed out."
    footer={<Link className="btn-outline recovery-return" to="/">Return to Marketing Home</Link>}>
    <dl className="recovery-note recovery-result">
      {state.email && <div><dt>Account</dt><dd>{state.email}</dd></div>}
      <div><dt>Active sessions</dt><dd>Signed out</dd></div>
    </dl>
    <Link className="btn-primary recovery-submit" to="/login" replace>Sign In to BitChat <ArrowRight size={15} /></Link>
  </RecoveryLayout>;
}
