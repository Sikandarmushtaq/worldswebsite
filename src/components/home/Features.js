import { BarChart3, Contact, FileText, Megaphone, MessageSquare, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reveal, useHomeMotion } from './homeMotion';

const features = [
  { title: 'Shared Inbox', detail: 'Team SMS replies', icon: MessageSquare, tone: 'lime', to: '/#shared-inbox' },
  { title: 'Bulk SMS', detail: 'Scheduled sends', icon: Megaphone, tone: 'violet', to: '/#bulk-sms' },
  { title: 'Templates', detail: 'Reusable replies', icon: FileText, tone: 'amber', to: '/#templates' },
  { title: 'Contacts', detail: 'Opt-in audiences', icon: Contact, to: '/#contacts' },
  { title: 'Workflows', detail: 'Rule-based triggers', icon: Zap, to: '/#bulk-sms' },
  { title: 'Analytics', detail: 'Delivery tracking', icon: BarChart3, to: '/#analytics' },
];

function animateFeatures(root) {
  reveal(root, '.home-heading, .home-feature', { stagger: 0.075 });
}

export default function Features() {
  const scope = useHomeMotion(animateFeatures);

  return (
    <section id="features" className="home-panel home-features" aria-labelledby="features-title" ref={scope}>
      <div className="home-heading">
        <h2 id="features-title">One workspace for every conversation.</h2>
        <p>Manage two-way SMS, bulk campaigns, and delivery analytics in one place.</p>
      </div>
      <ul className="home-feature-grid">
        {features.map(({ title, detail, icon: Icon, tone, to }) => (
          <li className="home-feature" key={title}>
            <Link className="home-cell" to={to}>
              <Icon size={18} className="home-tone" data-tone={tone} aria-hidden="true" />
              <strong>{title}</strong>
              <small>{detail}</small>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
