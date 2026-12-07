import { Link, useLocation } from 'react-router-dom';
import { Zap } from 'lucide-react';

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView();
}

function Navbar() {
  const { pathname } = useLocation();
  const onSection = (id) => (e) => {
    if (pathname !== '/') return;
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <header className="marketing-nav">
      <Link to="/" className="brand">
        <span className="brand-mark"><Zap size={16} fill="currentColor" /></span>
        BitChat
      </Link>
      <nav className="pill-nav" aria-label="Main navigation">
        <Link to="/" onClick={onSection('home')}>
          Home
        </Link>
        <Link to="/#features" onClick={onSection('features')}>
          Features
        </Link>
        <Link to="/#how-it-works" onClick={onSection('how-it-works')}>
          How it works
        </Link>
        <Link to="/#pricing" onClick={onSection('pricing')}>
          Pricing
        </Link>
      </nav>
      <div className="marketing-actions flex items-center gap-2 sm:gap-3">
        <Link to="/login" className="btn-outline whitespace-nowrap">Sign in</Link>
      </div>
    </header>
  );
}

export default Navbar;
