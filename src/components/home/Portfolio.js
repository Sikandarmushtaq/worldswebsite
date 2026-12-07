import { CheckCheck, ListChecks, PenLine } from 'lucide-react';

const steps = [
  { title: 'Choose your audience', icon: ListChecks, description: 'Pick the contacts and business number you want to use.' },
  { title: 'Write your message', icon: PenLine, description: 'Start from a saved template or write a new text for the campaign.' },
  { title: 'Send and follow up', icon: CheckCheck, description: 'Check delivery and pick up any replies in the shared inbox.' },
];

export default function Portfolio() {
  return (
    <section id="how-it-works" className="landing-section" aria-labelledby="workflow-title" data-reveal>
      <div className="section-heading">
        <p className="landing-eyebrow">How it works</p>
        <h2 id="workflow-title">Run a campaign in three steps.</h2>
      </div>
      <ol className="glass-surface landing-divisions grid list-none rounded-[2rem] p-0 md:grid-cols-3">
        {steps.map(({ title, icon: Icon, description }, index) => (
          <li key={title} className="p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="landing-icon"><Icon size={20} aria-hidden="true" /></span>
              <span className="landing-muted text-sm">Step {index + 1}</span>
            </div>
            <h3>{title}</h3>
            <p className="landing-muted mt-2">{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
