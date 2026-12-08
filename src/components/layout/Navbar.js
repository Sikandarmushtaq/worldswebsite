import { LayoutDashboard, LogIn, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reveal, useHomeMotion } from '../home/homeMotion';
import './marketing.css';

const sections = [
  { label: 'Features', hash: 'features' },
  { label: 'Bulk SMS', hash: 'bulk-sms' },
  { label: 'Solutions', hash: 'solutions' },
  { label: 'Customers', hash: 'customers' },
];

function animateNavigation(root) {
  reveal(root, '.site-nav', { start: 'top 97%', y: -12, duration: 0.65 });
}

export default function Navbar({ themeSwitch }) {
  const scope = useHomeMotion(animateNavigation);

  return (
    <header className="site-header" ref={scope}>
      <div className="site-width site-nav">
        <Link to="/" className="site-brand" aria-label="BitChat home">
          <span className="brand-mark"><Zap size={17} fill="currentColor" aria-hidden="true" /></span>
          BitChat
        </Link>
        <nav className="site-nav-links" aria-label="Main navigation">
          {sections.map(({ label, hash }) => <Link key={hash} to={`/#${hash}`}>{label}</Link>)}
        </nav>
        <div className="site-nav-actions">
          {themeSwitch}
          <Link to="/login" className="site-login" aria-label="Log in">
            <span>Log in</span><LogIn size={17} aria-hidden="true" />
          </Link>
          <Link to="/dashboard" className="btn-primary site-primary site-dashboard" aria-label="Go to Dashboard">
            <span>Go to Dashboard</span><LayoutDashboard size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
