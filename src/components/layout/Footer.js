import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';

function Footer() {
  const toTop = () => window.scrollTo({ top: 0 });

  return (
    <footer className="marketing-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <span className="brand-mark">B</span>
            BitChat
          </Link>
          <p>Bulk SMS, shared inbox, and campaigns for modern teams.</p>
        </div>
        <div className="footer-col">
          <h4>Product</h4>
          <Link to="/#features">Features</Link>
          <Link to="/#how-it-works">How it works</Link>
          <Link to="/#pricing">Pricing</Link>
        </div>
        <div className="footer-col">
          <h4>Legal</h4>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
        </div>
        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/login">Sign in</Link>
          <Link to="/signup">Create account</Link>
        </div>
      </div>
      <div className="footer-bottom footer-bottom-row">
        <span>© {new Date().getFullYear()} BitChat. All rights reserved.</span>
        <button type="button" className="to-top" onClick={toTop} aria-label="Back to top">
          <ArrowUp size={18} />
        </button>
      </div>
    </footer>
  );
}

export default Footer;
