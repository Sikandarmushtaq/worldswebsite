import { ArrowDown, ArrowUpRight, CheckCheck, Contact, LayoutTemplate, Megaphone, MessageSquare, Search, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const workspaceItems = [
  { label: 'Shared inbox', icon: MessageSquare },
  { label: 'Campaigns', icon: Megaphone },
  { label: 'Templates', icon: LayoutTemplate },
  { label: 'Contacts', icon: Contact },
];

export default function GlassHero() {
  return (
    <section id="home" className="landing-hero grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]" aria-labelledby="home-title">
      <div className="landing-hero-copy">
        <p className="landing-eyebrow">SMS for business teams</p>
        <h1 id="home-title">Send at scale.<br /><span>Reply as a team.</span></h1>
        <p className="landing-lede mt-6 max-w-lg">Send bulk SMS, keep every conversation in one shared inbox, and see what gets delivered.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/signup" className="landing-button btn-primary">Create account <ArrowUpRight size={18} /></Link>
          <Link to="/#features" className="landing-button btn-outline">Explore features <ArrowDown size={16} /></Link>
        </div>
      </div>

      <div className="landing-preview relative mx-auto w-full max-w-md lg:justify-self-end">
        <div className="preview-light" aria-hidden="true" />
        <div className="glass-surface landing-workspace relative rounded-[2rem] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="brand-mark !h-11 !w-11"><Zap size={20} fill="currentColor" /></span>
            <div>
              <strong className="block text-xl leading-tight">BitChat</strong>
              <p className="landing-muted text-sm">SMS workspace preview</p>
            </div>
          </div>
          <div className="preview-search flex items-center gap-3 rounded-full px-3 py-2 text-sm" aria-hidden="true">
            <Search size={16} /> Search workspace
          </div>
          <ul className="mt-4 list-none space-y-1 p-0" aria-label="Workspace preview features">
            {workspaceItems.map(({ label, icon: Icon }, index) => (
              <li key={label} className={`glass-nav-link ${index === 0 ? 'on' : ''}`}>
                <Icon size={18} aria-hidden="true" /> {label}
                {index === 0 && <span className="preview-count ml-auto">3</span>}
              </li>
            ))}
          </ul>
          <div className="preview-reply mt-4 rounded-2xl p-3">
            <p className="landing-muted flex items-center justify-between gap-3 text-xs">
              Sample conversation <CheckCheck size={16} className="glass-accent" />
            </p>
            <p className="mt-1 text-sm">Thanks! Tuesday at 2 works for me.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
