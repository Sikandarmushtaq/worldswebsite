import { ArrowRight, Image, Megaphone, MessagesSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemePreview from './ThemePreview';
import { reveal, useHomeMotion } from './homeMotion';

function animateShowcase(root) {
  root.querySelectorAll('.home-product').forEach((card, index) => {
    reveal(card, card, { x: index === 0 ? -24 : 24, y: 28, scale: 0.985, duration: 0.95 });
    reveal(card.querySelector('.home-preview-image'), card.querySelector('.home-preview-image img'), {
      start: 'top 91%',
      y: 12,
      scale: 1.035,
      duration: 1,
    });
  });
}

export default function Portfolio({ theme }) {
  const scope = useHomeMotion(animateShowcase);

  return (
    <section id="how-it-works" className="home-showcase" aria-label="BitChat product previews" ref={scope}>
      <article className="home-panel home-product" id="shared-inbox" aria-labelledby="inbox-title">
        <div className="home-product-copy">
          <span className="home-tag" data-tone="violet">Shared Inbox</span>
          <h2 id="inbox-title">Give every message a place to land.</h2>
          <p>Bring inbound SMS into one shared inbox where your team can pick up conversations and reply with context.</p>
        </div>
        <ThemePreview theme={theme} position={2} alt="BitChat shared inbox with conversation list and two-way SMS replies" />
        <ul className="home-product-points">
          <li className="home-cell"><MessagesSquare size={15} className="home-tone" data-tone="lime" aria-hidden="true" /> Two-way SMS</li>
          <li className="home-cell"><Megaphone size={15} className="home-tone" data-tone="amber" aria-hidden="true" /> Bulk campaigns</li>
          <li className="home-cell"><Image size={15} className="home-tone" data-tone="violet" aria-hidden="true" /> MMS media</li>
        </ul>
        <Link to="/dashboard/messages" className="home-text-link">Explore Shared Inbox <ArrowRight size={16} aria-hidden="true" /></Link>
      </article>

      <article className="home-panel home-product" id="bulk-sms" aria-labelledby="bulk-title">
        <div className="home-product-copy">
          <span className="home-tag" data-tone="amber">Bulk SMS</span>
          <h2 id="bulk-title">Send the right message at the right time.</h2>
          <p>Plan bulk campaigns, schedule follow-ups, and review delivery from the same workspace.</p>
        </div>
        <ThemePreview theme={theme} position={3} alt="BitChat Bulk SMS view showing scheduled campaigns, recipients, replies, and delivery rates" />
        <ol className="home-workflow home-cell" aria-label="Example campaign workflow">
          <li><span>Trigger: Order confirmed</span><span className="home-tone" data-tone="lime">Active</span></li>
          <li><span>Send SMS from a verified number</span><span>Delivery tracked</span></li>
        </ol>
        <Link to="/dashboard" className="home-text-link">View Delivery Analytics <ArrowRight size={16} aria-hidden="true" /></Link>
      </article>
    </section>
  );
}
