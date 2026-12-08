import { ArrowRight, ChartNoAxesCombined, Contact, MessageCircleMore } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reveal, useHomeMotion } from './homeMotion';

const solutions = [
  {
    id: 'templates',
    label: 'Two-way SMS',
    title: 'Follow up while it matters.',
    description: 'Reply in real time and save your team’s most common answers as reusable templates.',
    link: 'Open the shared inbox',
    to: '/dashboard/messages',
    icon: MessageCircleMore,
    tone: 'lime',
  },
  {
    id: 'contacts',
    label: 'Contact management',
    title: 'Keep customer context close.',
    description: 'Manage opt-in status, contact numbers, and conversation history together.',
    link: 'Explore team use cases',
    to: '/#customers',
    icon: Contact,
    tone: 'amber',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    title: 'See what gets delivered.',
    description: 'Track SMS volume, delivery rates, and unread conversations as campaigns go out.',
    link: 'View the dashboard',
    to: '/dashboard',
    icon: ChartNoAxesCombined,
    tone: 'violet',
  },
];

function animateSolutions(root) {
  reveal(root, '.home-heading');
  root.querySelectorAll('.home-solution').forEach((card, index) => {
    reveal(card, card, { y: 30, delay: index * 0.07 });
  });
}

export default function Articles() {
  const scope = useHomeMotion(animateSolutions);

  return (
    <section id="solutions" aria-labelledby="solutions-title" ref={scope}>
      <div className="home-heading">
        <h2 id="solutions-title">Keep up as customer conversations grow.</h2>
      </div>
      <div className="home-three-up">
        {solutions.map(({ id, label, title, description, link, to, icon: Icon, tone }) => (
          <article className="home-panel home-solution" id={id} key={id}>
            <div className="home-solution-label home-tone" data-tone={tone}>
              <Icon size={16} aria-hidden="true" /> {label}
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
            <Link to={to} className="home-text-link">{link} <ArrowRight size={15} aria-hidden="true" /></Link>
          </article>
        ))}
      </div>
    </section>
  );
}
