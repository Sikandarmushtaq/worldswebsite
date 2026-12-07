import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Building2, Mail, Eye, RefreshCw, ArrowRight } from 'lucide-react';
import gsap from 'gsap';

const strengthCols = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

function scorePassword(value) {
  return (
    (value.length >= 8) +
    (/\d/.test(value) ? 1 : 0) +
    (/[^\w\s]/.test(value) ? 1 : 0) +
    (/[a-z]/.test(value) && /[A-Z]/.test(value) ? 1 : 0)
  );
}

function SignupPage() {
  const pageRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = pageRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      root.querySelector('.auth-card'),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out', clearProps: 'all' }
    );
  }, []);
  const [pw, setPw] = useState('password123');
  const [pc, setPc] = useState('password123');
  const score = scorePassword(pw);
  const match = pc && pw === pc;

  return (
    <main className="auth-page" ref={pageRef}>
      <form
        className="auth-card fm card"
        onSubmit={(e) => {
          e.preventDefault();
          navigate('/setup');
        }}
      >
        <h1>Create Your Account</h1>

        <div className="field-row2" style={{ marginTop: 20 }}>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="name">Full Name</label>
            <div className="input-wrap">
              <input id="name" defaultValue="Alex Morgan" required />
              <User className="input-icon" size={18} />
            </div>
          </div>
          <div className="field" style={{ marginTop: 0 }}>
            <label htmlFor="company">Company Name</label>
            <div className="input-wrap">
              <input id="company" defaultValue="Acme Global Systems" required />
              <Building2 className="input-icon" size={18} />
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <div className="input-wrap">
            <input id="email" type="email" defaultValue="alex.morgan@company.com" required />
            <Mail className="input-icon" size={18} />
          </div>
        </div>

        <div className="field">
          <div className="field-head">
            <label htmlFor="pw">Password</label>
            {pw && (
              <span className="field-hint ok">
                <span style={{ marginRight: 4 }}>●</span> Security Score: Strong
              </span>
            )}
          </div>
          <div className="input-wrap">
            <input
              id="pw"
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              required
            />
            <Eye className="input-icon" size={18} />
          </div>
          <div className="strength-bar">
            <i style={{ width: `${score * 25}%`, background: strengthCols[Math.max(score - 1, 0)] }} />
          </div>
        </div>

        <div className="field">
          <div className="field-head">
            <label htmlFor="pc">Confirm Password</label>
            {pc && match && <span className="field-hint ok">✓ Passwords match</span>}
          </div>
          <div className="input-wrap">
            <input
              id="pc"
              type="password"
              className={pc && !match ? 'bad' : ''}
              value={pc}
              onChange={(e) => setPc(e.target.value)}
              required
            />
            <RefreshCw className="input-icon" size={18} />
          </div>
        </div>

        <label className="check-line">
          <input type="checkbox" defaultChecked />
          <span>
            I agree to the <Link to="/terms" className="link-blue">Terms and Conditions</Link>,{' '}
            <Link to="/privacy" className="link-blue">Privacy Policy</Link>
          </span>
        </label>

        <button type="submit" className="btn-primary full">
          Create Account <ArrowRight size={18} />
        </button>

        <div className="divider-or">OR</div>
        <button type="button" className="btn-google">
          <span style={{ fontWeight: 700, color: '#4285F4' }}>G</span> Continue with Google
        </button>

        <p className="auth-foot s">
          Already have an account? <Link to="/login">Login →</Link>
        </p>
      </form>
    </main>
  );
}

export default SignupPage;