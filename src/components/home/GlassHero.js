import { ArrowUpRight, CircleCheck, Coins, Inbox, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import ThemePreview from './ThemePreview';
import { reveal, useHomeMotion } from './homeMotion';

const heroLinks = [
  { label: 'Shared inbox', detail: 'Reply as a team', icon: Inbox, tone: 'lime', to: '/#shared-inbox' },
  { label: 'Bulk campaigns', detail: 'Reach your audience', icon: Send, tone: 'violet', to: '/#bulk-sms' },
  { label: 'Simple pricing', detail: 'Pay with credits', icon: Coins, tone: 'amber', to: '/#pricing' },
];

function animateHero(root) {
  reveal(root, '.home-hero-copy > *', { start: 'top 94%', y: 22, stagger: 0.12 });

  const preview = root.querySelector('.home-preview');
  reveal(preview, preview, { start: 'top 96%', scale: 0.975, y: 35, duration: 1.05 });
  reveal(preview, '.home-metric', { start: 'bottom 107%', y: 14 });

  gsap.to('.home-hero-glow', {
    yPercent: 27,
    xPercent: 9,
    ease: 'none',
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.9 },
  });
}

export default function GlassHero({ theme }) {
  const scope = useHomeMotion(animateHero);

  return (
    <section id="home" className="home-hero home-panel" aria-labelledby="home-title" ref={scope}>
      <div className="home-hero-glow" aria-hidden="true" />
      <div className="home-hero-copy">
        <h1 id="home-title">Customer messaging.<br /><span>Built for your whole team.</span></h1>
        <div className="home-hero-links">
          {heroLinks.map(({ label, detail, icon: Icon, tone, to }) => (
            <Link className="home-hero-link home-cell" to={to} key={label}>
              <Icon size={17} className="home-tone" data-tone={tone} aria-hidden="true" />
              <strong>{label}</strong>
              <span>{detail}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="home-preview home-cell">
        <ThemePreview theme={theme} position={1} priority alt="BitChat dashboard showing message delivery, credits, and recent conversations" />
        <div className="home-metrics" aria-label="Example workspace activity">
          <div className="home-metric">
            <div className="home-metric-top"><span>Delivery rate</span><span className="home-status" data-tone="lime"><CircleCheck size={12} aria-hidden="true" /> Healthy</span></div>
            <strong>99.4%</strong>
            <small>24,850 messages delivered in 30 days</small>
          </div>
          <div className="home-metric">
            <div className="home-metric-top"><span>Sender number</span><span className="home-status" data-tone="amber">Verified</span></div>
            <strong>+1 (320) 301-8050</strong>
            <small>1,250 SMS credits available</small>
          </div>
          <div className="home-metric">
            <div className="home-metric-top"><span>Shared inbox</span><span className="home-tone" data-tone="lime">10:18 AM</span></div>
            <strong>New reply from John</strong>
            <Link to="/dashboard/messages">Open messages <ArrowUpRight size={13} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
