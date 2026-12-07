import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const plans = [
  { name: 'Starter', price: 'Free', note: 'Try a business number and the shared inbox.' },
  { name: 'Team', price: '$49', note: 'Run campaigns, save templates, and share replies.', highlighted: true },
  { name: 'Scale', price: 'Custom', note: 'Get more sending volume, extra numbers, and support.' },
];

export default function Pricing() {
  return (
    <section id="pricing" className="landing-section" aria-labelledby="pricing-title" data-reveal>
      <div className="section-heading">
        <p className="landing-eyebrow">Pricing</p>
        <h2 id="pricing-title">Choose a plan for your team.</h2>
        <p className="landing-muted mt-3">SMS credits are used when you send.</p>
      </div>
      <div className="glass-surface landing-divisions grid overflow-hidden rounded-[2rem] md:grid-cols-3">
        {plans.map(({ name, price, note, highlighted }) => (
          <article key={name} className={`flex flex-col p-6 sm:p-8${highlighted ? ' plan-featured' : ''}`}>
            <h3>{name}</h3>
            <p className="plan-price my-3">{price}</p>
            <p className="landing-muted mb-6 grow">{note}</p>
            <Link to="/signup" className={`landing-button ${highlighted ? 'btn-primary' : 'btn-outline'}`}>
              Create account <ArrowUpRight size={16} />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
