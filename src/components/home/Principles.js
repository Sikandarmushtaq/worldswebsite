import { Headphones, Megaphone, UsersRound } from 'lucide-react';
import { reveal, useHomeMotion } from './homeMotion';

const teams = [
  { title: 'Customer Support', description: 'Answer questions and handle follow-ups from a shared team inbox.', icon: Headphones, tone: 'lime' },
  { title: 'Outbound Sales', description: 'Follow up with qualified leads from a verified business number.', icon: UsersRound, tone: 'violet' },
  { title: 'SMS Marketing', description: 'Reconnect with opted-in customers through scheduled campaigns and offers.', icon: Megaphone, tone: 'amber' },
];

function animateTeams(root) {
  reveal(root, '.home-heading, .home-team', { stagger: 0.11, y: 22 });
}

export default function Principles() {
  const scope = useHomeMotion(animateTeams);

  return (
    <section id="customers" className="home-panel home-teams" aria-labelledby="customers-title" ref={scope}>
      <div className="home-heading">
        <h2 id="customers-title">Built for support, sales, and marketing.</h2>
      </div>
      <div className="home-three-up">
        {teams.map(({ title, description, icon: Icon, tone }) => (
          <article className="home-cell home-team" key={title}>
            <Icon size={18} className="home-tone" data-tone={tone} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
