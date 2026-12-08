import { ArrowUp, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import './marketing.css';

const groups = [
  { heading: 'Product', links: [
    ['Shared Inbox', '/#shared-inbox'], ['Bulk SMS', '/#bulk-sms'], ['Solutions', '/#solutions'],
  ] },
  { heading: 'Platform', links: [
    ['Overview', '/dashboard'], ['Messages', '/dashboard/messages'], ['Customers', '/#customers'],
  ] },
  { heading: 'Trust', links: [
    ['Privacy Policy', '/privacy'], ['Terms of Use', '/terms'], ['Common questions', '/#questions'],
  ] },
  { heading: 'Account', links: [
    ['Log in', '/login'], ['Sign up', '/signup'],
  ] },
];

export default function Footer() {
  return (
    <footer className="site-footer site-width">
      <div className="site-footer-panel">
        <div className="site-footer-content">
          <div className="site-footer-intro">
            <Link to="/" className="site-brand" aria-label="BitChat home">
              <span className="brand-mark"><Zap size={17} fill="currentColor" aria-hidden="true" /></span>
              BitChat
            </Link>
            <p>A business SMS workspace for campaigns, customer replies, and delivery tracking.</p>
          </div>
          <nav className="site-footer-links" aria-label="Footer navigation">
            {groups.map(({ heading, links }) => (
              <div key={heading}>
                <h2>{heading}</h2>
                {links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
              </div>
            ))}
          </nav>
        </div>
        <div className="site-footer-meta">
          <small>© {new Date().getFullYear()} BitChat.</small>
          <button type="button" className="site-to-top" onClick={() => window.scrollTo({ top: 0 })} aria-label="Back to top">
            <ArrowUp size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
