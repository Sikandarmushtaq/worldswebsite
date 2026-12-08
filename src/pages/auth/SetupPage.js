import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Search } from 'lucide-react';
import './account-setup.css';

const numbers = [
  { number: '(320) 301-8050', description: 'Standard SMS, Toll-free available' },
  { number: '(320) 402-9110', description: 'Popular in your area', popular: true },
  { number: '(320) 803-5120', description: 'Local 10-digit SMS & MMS' },
];

export default function SetupPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [query, setQuery] = useState('');
  const [chosenNumber, setChosenNumber] = useState(numbers[0].number);
  const digits = query.replace(/\D/g, '');
  const visibleNumbers = numbers.filter(({ number }) => number.replace(/\D/g, '').startsWith(digits));
  const activeNumber = visibleNumbers.some(({ number }) => number === chosenNumber) ? chosenNumber : '';

  function submit(event) {
    event.preventDefault();
    const workspaceName = new FormData(event.currentTarget).get('workspace').trim();
    if (activeNumber && workspaceName) {
      navigate('/dashboard', { state: { workspaceName, senderNumber: `+1 ${activeNumber}` } });
    }
  }

  return (
    <main className="auth-page reference-auth">
      <form className="auth-card reference-card setup-card" onSubmit={submit}>
        <header>
          <h1>Set Up Your Messaging Workspace</h1>
          <p className="sub">Name your workspace and choose a phone number to get started sending SMS.</p>
        </header>

        <div className="field">
          <label htmlFor="ws">Workspace Name</label>
          <div className="input-wrap">
            <input id="ws" name="workspace" defaultValue={state?.workspace || ''}
              placeholder="Acme Systems Messaging" required />
            <Building2 className="input-icon" size={16} aria-hidden="true" />
          </div>
        </div>

        <fieldset className="field setup-number-field">
          <legend>Select Your Business SMS Number</legend>
          <div className="setup-filter">
            <select aria-label="Country calling code" defaultValue="us">
              <option value="us">United States (+1)</option>
            </select>
            <div className="input-wrap setup-search">
              <Search className="input-icon" size={17} aria-hidden="true" />
              <input type="search" aria-label="Search area code" placeholder="Search area code (e.g. 320)"
                value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
          </div>
          <div className="num-list">
            {visibleNumbers.map(({ number, description, popular }) => (
              <label className={`num-pick${number === activeNumber ? ' on' : ''}`} key={number}>
                <input type="radio" className="sr-only" name="number" value={number}
                  checked={number === activeNumber} onChange={() => setChosenNumber(number)} />
                <span className="number-title">
                  <span className="radio-dot" aria-hidden="true" />
                  <strong>{number}</strong>
                  {number === activeNumber && <span className="badge-green">Selected</span>}
                </span>
                <small className={popular ? 's popular-number' : 's'}>{description}</small>
              </label>
            ))}
            {!visibleNumbers.length && <p className="s" role="status">No numbers match this area code.</p>}
          </div>
          <small className="s setup-hint">You can change or add more numbers later in Settings.</small>
        </fieldset>

        <div className="setup-actions">
          <div>
            <Link to="/dashboard" className="link-blue">Skip Setup ›</Link>
            <span className="s"> or </span>
            <Link to="/signup">Go Back</Link>
          </div>
          <button type="submit" className="btn-primary" disabled={!activeNumber}>
            Confirm &amp; Claim Number <ArrowRight size={15} />
          </button>
        </div>
      </form>
    </main>
  );
}
