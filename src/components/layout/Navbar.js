import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const sections = [
  { label: 'Features', hash: 'section-features' },
  { label: 'Bulk SMS', hash: 'section-bulk' },
  { label: 'Solutions', hash: 'section-solutions' },
  { label: 'Customers', hash: 'section-customers' },
];

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    if (!open) return undefined;
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const navLinks = sections.map(({ label, hash: section }) => (
    <Link key={section} to={`/#${section}`} onClick={() => setOpen(false)}>
      {label}
    </Link>
  ));

  return (
    <header className={`top${open ? ' is-open' : ''}`}>
      <Link to="/" className="logo" aria-label="BitChat home" onClick={() => setOpen(false)}>
        <span className="mark">···</span>
        BitChat
      </Link>
      <nav aria-label="Main navigation">{navLinks}</nav>
      <div className="actions">
        <Link to="/login" className="btn">
          Log in
        </Link>
        <Link to="/dashboard" className="btn primary">
          Go to Dashboard →
        </Link>
      </div>
      <button
        type="button"
        className="top-menu-btn"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
      <div className="top-mobile" id="mobile-nav">
        <nav aria-label="Mobile navigation">{navLinks}</nav>
        <div className="top-mobile-actions">
          <Link to="/login" className="btn" onClick={() => setOpen(false)}>
            Log in
          </Link>
          <Link to="/dashboard" className="btn primary" onClick={() => setOpen(false)}>
            Go to Dashboard →
          </Link>
        </div>
      </div>
    </header>
  );
}
