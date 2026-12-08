import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Mail } from 'lucide-react';
import './account-setup.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  return (
    <main className="auth-page reference-auth">
      <form className="auth-card reference-card login-card" onSubmit={(event) => { event.preventDefault(); navigate('/dashboard'); }}>
        <header><h1>Welcome Back</h1><p className="sub">Log in to access your business SMS inbox.</p></header>
        <div className="field">
          <label htmlFor="login-email">Work Email</label>
          <div className="input-wrap">
            <input id="login-email" type="email" autoComplete="username" placeholder="alex.morgan@company.com" required />
            <Mail className="input-icon" size={16} aria-hidden="true" />
          </div>
        </div>
        <div className="field">
          <div className="login-password-head">
            <label htmlFor="login-pw">Password</label>
            <button type="button" className="link-blue" onClick={() => setNotice('Password recovery is unavailable in this preview.')}>Forgot password?</button>
          </div>
          <div className="input-wrap">
            <input id="login-pw" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required />
            <button className="password-visibility" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-primary signup-submit">Log In <ArrowRight size={15} /></button>
        <div className="divider-or">OR</div>
        <button type="button" className="btn-google" onClick={() => setNotice('Google sign-in is unavailable in this preview.')}><span className="google-letter" aria-hidden="true">G</span> Continue with Google</button>
        {notice && <p className="auth-foot" role="status">{notice}</p>}
        <p className="auth-foot signup-login">Don&apos;t have an account? <Link to="/signup">Sign up ›</Link></p>
      </form>
    </main>
  );
}
