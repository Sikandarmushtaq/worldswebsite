import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, CircleCheck, Eye, EyeOff, Mail, User } from 'lucide-react';
import './account-setup.css';

export default function SignupPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [googleNotice, setGoogleNotice] = useState(false);
  const match = Boolean(password && password === confirmation);

  function submit(event) {
    event.preventDefault();
    setAttempted(true);
    if (!match) return;
    const fields = new FormData(event.currentTarget);
    navigate('/setup', { state: { workspace: fields.get('workspace').trim() } });
  }

  return (
    <main className="auth-page reference-auth">
      <form className="auth-card reference-card signup-card" onSubmit={submit}>
        <header>
          <h1>Create Your Account</h1>
          <p className="sub">Start sending and managing business SMS in minutes.</p>
        </header>

        <div className="field-row2 signup-fields">
          <div className="field">
            <label htmlFor="name">Full Name</label>
            <div className="input-wrap">
              <input id="name" name="name" placeholder="Alex Morgan" autoComplete="name" required />
              <User className="input-icon" size={16} aria-hidden="true" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="company">Company / Workspace Name</label>
            <div className="input-wrap">
              <input id="company" name="workspace" placeholder="Acme Global Systems" autoComplete="organization" required />
              <Building2 className="input-icon" size={16} aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="email">Work Email</label>
          <div className="input-wrap">
            <input id="email" type="email" placeholder="alex.morgan@company.com" autoComplete="email" required />
            <Mail className="input-icon" size={16} aria-hidden="true" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="pw">Password</label>
          <div className="input-wrap">
            <input id="pw" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password}
              onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" className="password-visibility" aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor="pc">Confirm Password</label>
          <div className="input-wrap">
            <input id="pc" type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)} aria-invalid={attempted && !match}
              aria-describedby={attempted && !match ? 'password-error' : undefined} required />
            {match && <CircleCheck className="input-icon password-match" size={17} aria-label="Passwords match" />}
          </div>
          {attempted && !match && <p id="password-error" className="reference-error" role="alert">Passwords must match.</p>}
        </div>

        <label className="check-line">
          <input type="checkbox" required />
          <span>I agree to the <Link to="/terms" className="link-blue">Terms and Conditions</Link>,{' '}
            <Link to="/privacy" className="link-blue">Privacy Policy</Link></span>
        </label>

        <button type="submit" className="btn-primary signup-submit">Create Account <ArrowRight size={15} /></button>

        <div className="divider-or">OR</div>
        <button type="button" className="btn-google" onClick={() => setGoogleNotice(true)}>
          <span className="google-letter" aria-hidden="true">G</span> Continue with Google
        </button>
        {googleNotice && <p className="auth-foot" role="status">Google sign-in is unavailable in this preview.</p>}
        <p className="auth-foot signup-login">Already have an account? <Link to="/login">Login ›</Link></p>
      </form>
    </main>
  );
}
