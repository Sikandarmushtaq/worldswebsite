import { Link } from 'react-router-dom';

function Intro() {
  return (
    <section id="how-it-works" className="intro-scene" data-role="Inbox">
      <h2>
        Hi there, we&apos;re <em>BitChat.</em>
      </h2>
      <div className="hero-split">
        <p className="pill-line">Also inbox, or bulk desk</p>
        <div className="lede-stack">
          <p className="lede">
            Quiet, reliable texting for teams that send a lot and still want every reply in one place.
          </p>
          <p className="lede">
            Manage campaigns, conversations, and SMS credits in one place.
          </p>
        </div>
      </div>
      <div className="hero-actions">
        <Link to="/signup" className="btn-primary">
          Create account
        </Link>
        <Link to="/dashboard" className="btn-ghost">
          Open the desk
        </Link>
      </div>
    </section>
  );
}

export default Intro;
