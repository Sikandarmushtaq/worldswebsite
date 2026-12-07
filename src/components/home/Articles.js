import { BookOpen, CheckSquare, MessagesSquare } from 'lucide-react';

const guides = [
  {
    title: 'How to write SMS people actually read',
    icon: BookOpen,
    body: 'Lead with the update, identify your business, and give the reader one clear action. Put dates and times where they are easy to spot.',
  },
  {
    title: 'A checklist for your next bulk send',
    icon: CheckSquare,
    body: 'Check the contact list and sender number. Preview the text and any links, then review the delivery report and replies after sending.',
  },
  {
    title: 'How to hand off a conversation',
    icon: MessagesSquare,
    body: 'Read the thread before replying, then tell the customer what you will do next. Keep the follow-up in the same conversation so teammates have the context.',
  },
];

export default function Articles() {
  return (
    <section className="landing-section" aria-labelledby="guides-title" data-reveal>
      <div className="section-heading">
        <p className="landing-eyebrow">Messaging guides</p>
        <h2 id="guides-title">Make every text easier to act on.</h2>
      </div>
      <div className="landing-guides">
        {guides.map(({ title, body, icon: Icon }) => (
          <article className="grid items-start gap-3 py-5 md:grid-cols-[1fr_1fr] md:gap-8" key={title}>
            <div className="flex items-center gap-4">
              <span className="landing-icon"><Icon size={20} aria-hidden="true" /></span>
              <h3>{title}</h3>
            </div>
            <p className="landing-muted self-center">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
