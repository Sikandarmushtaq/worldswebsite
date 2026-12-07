import { ChevronDown } from 'lucide-react';

const questions = [
  { question: 'Can our team answer replies together?', answer: 'The shared inbox keeps incoming messages and conversation history in one place for your team.' },
  { question: 'Can we reuse campaign messages?', answer: 'Yes. Save frequently used messages as templates, then personalize them before sending.' },
  { question: 'When are SMS credits used?', answer: 'Credits are consumed when you send SMS.' },
];

export default function Help() {
  return (
    <section className="landing-section grid gap-6 lg:grid-cols-[0.8fr_1.2fr]" aria-labelledby="help-title" data-reveal>
      <div className="section-heading">
        <p className="landing-eyebrow">FAQ</p>
        <h2 id="help-title">Before you send.</h2>
      </div>
      <div className="glass-surface landing-faq rounded-[2rem] px-5 sm:px-7">
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question} <ChevronDown size={18} aria-hidden="true" /></summary>
            <p className="landing-muted pb-5">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
