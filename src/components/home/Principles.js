import { CalendarDays, Headphones, PackageCheck } from 'lucide-react';

const cases = [
  { title: 'Appointments', body: 'Send reminders and handle rescheduling by text.', icon: CalendarDays },
  { title: 'Order updates', body: 'Let customers know when their order is ready for pickup.', icon: PackageCheck },
  { title: 'Customer support', body: 'Keep the context when another teammate takes over a reply.', icon: Headphones },
];

export default function Principles() {
  return (
    <section className="landing-section team-section grid gap-6 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="teams-title" data-reveal>
      <div className="section-heading">
        <p className="landing-eyebrow">Use cases</p>
        <h2 id="teams-title">Built for the messages your team sends every day.</h2>
      </div>
      <div className="glass-surface case-list rounded-[2rem] px-5 sm:px-7">
        {cases.map(({ title, body, icon: Icon }) => (
          <article className="flex items-start gap-4 py-5" key={title}>
            <span className="landing-icon"><Icon size={19} aria-hidden="true" /></span>
            <div><h3>{title}</h3><p className="landing-muted mt-1">{body}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}
