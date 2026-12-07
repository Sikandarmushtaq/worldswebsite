import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Search, ArrowRight } from 'lucide-react';
import gsap from 'gsap';

const numbers = ['(320) 301-8050', '(320) 402-9110', '(320) 519-8821'];

function SetupPage() {
  const pageRef = useRef(null);
  const navigate = useNavigate();
  const [pick, setPick] = useState(0);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      root.querySelector('.auth-card'),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out', clearProps: 'all' }
    );
  }, []);

  return (
    <main className="auth-page" ref={pageRef}>
      <div className="auth-card wide fm card">
        <h1>Set Up Your Messaging Workspace</h1>
        <p className="sub s">Name your workspace and choose a phone number to get started sending SMS.</p>

        <div className="field">
          <label htmlFor="ws">Workspace Name</label>
          <div className="input-wrap">
            <input id="ws" defaultValue="Acme Systems Messaging" />
            <Building2 className="input-icon" size={18} />
          </div>
        </div>

        <div className="field">
          <label>Select Your Business SMS Number</label>
          <div className="setup-filter">
            <select defaultValue="us">
              <option value="us">🇺🇸 United States (+1)</option>
            </select>
            <div className="input-wrap">
              <input type="search" placeholder="Search area code (e.g. 320)" />
              <Search className="input-icon" size={18} />
            </div>
          </div>
          <div className="num-list">
            {numbers.map((num, i) => (
              <button
                key={num}
                type="button"
                className={`num-pick ${pick === i ? 'on' : ''}`}
                onClick={(e) => {
                  setPick(i);
                  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    gsap.fromTo(e.currentTarget, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' });
                  }
                }}
              >
                <span className="radio-dot" />
                <span style={{ flex: 1 }}>
                  <strong style={{ display: 'block', color: 'var(--text)' }}>{num}</strong>
                  <small className="s">Standard SMS · Toll-free available</small>
                </span>
                {pick === i && (
                  <span className="badge-green" style={{ fontSize: 10 }}>
                    select
                  </span>
                )}
              </button>
            ))}
          </div>
          <small className="s" style={{ display: 'block', marginTop: 10 }}>
            You can change or add more numbers later in Settings.
          </small>
        </div>

        <div className="setup-actions">
          <div>
            <Link to="/dashboard" className="link-blue">
              Skip Setup →
            </Link>
            <span className="s"> or </span>
            <Link to="/signup" className="link-blue">
              Go Back
            </Link>
          </div>
          <button type="button" className="btn-primary" onClick={() => navigate('/dashboard')}>
            Confirm &amp; Claim Number <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </main>
  );
}

export default SetupPage;