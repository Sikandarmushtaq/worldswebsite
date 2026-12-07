import { useState } from 'react';
import { ArrowRight, CheckCheck, LayoutTemplate, Megaphone, MessageSquare } from 'lucide-react';

const features = [
  {
    name: 'Bulk SMS', icon: Megaphone, headline: 'Reach an entire list in one send.',
    description: 'Send announcements and reminders from your business number, then check delivery in the same workspace.',
    example: 'Appointment reminders', status: 'Delivered',
    message: 'A quick reminder about your appointment tomorrow at 10 AM. Reply if you need to reschedule.',
  },
  {
    name: 'Shared inbox', icon: MessageSquare, headline: 'Give every reply a place to land.',
    description: 'Bring incoming texts into one inbox so the team can see the conversation before responding.',
    example: 'Reply from Maya', status: 'New reply',
    message: 'Thanks for the reminder! Could I move my appointment to Thursday afternoon?',
  },
  {
    name: 'Templates', icon: LayoutTemplate, headline: 'Keep good messages ready to send.',
    description: 'Save everyday replies and campaign copy. Start with a template and adjust it for each audience.',
    example: 'Pickup notification', status: 'Saved template',
    message: 'Your order is ready for pickup. Reply to this text if you need help finding us.',
  },
];

export default function Features() {
  const [selected, setSelected] = useState(0);
  const feature = features[selected];

  return (
    <section id="features" className="landing-section" aria-labelledby="features-title" data-reveal>
      <div className="section-heading">
        <p className="landing-eyebrow">Features</p>
        <h2 id="features-title">From the first send to the last reply.</h2>
      </div>
      <div className="glass-surface feature-showcase rounded-[2rem] p-4 sm:p-6">
        <div className="feature-picker flex flex-wrap gap-2" role="group" aria-label="Messaging features">
          {features.map(({ name, icon: Icon }, index) => (
            <button type="button" key={name} aria-pressed={selected === index} onClick={() => setSelected(index)} className="feature-option">
              <Icon size={17} aria-hidden="true" /> {name}
            </button>
          ))}
        </div>
        <div key={feature.name} className="feature-content grid items-center gap-6 px-2 py-5 sm:px-4 sm:py-8 md:grid-cols-2" aria-live="polite">
          <div>
            <h3>{feature.headline}</h3>
            <p className="landing-muted mt-3 max-w-md">{feature.description}</p>
          </div>
          <div className="feature-message rounded-2xl p-5">
            <p className="landing-muted flex items-center gap-2 text-sm"><ArrowRight size={15} /> {feature.example}</p>
            <p className="my-4">{feature.message}</p>
            <p className="glass-accent flex items-center gap-2 text-sm"><CheckCheck size={16} /> {feature.status}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
