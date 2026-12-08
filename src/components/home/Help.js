import { Plus } from 'lucide-react';
import { reveal, useHomeMotion } from './homeMotion';

const questions = [
  { question: 'Can our team answer replies together?', answer: 'Yes. The shared inbox keeps incoming messages and the conversation history in one place for your team.' },
  { question: 'Can we reuse campaign messages?', answer: 'Yes. Save frequently used messages as templates and personalize them before sending.' },
  { question: 'When are SMS credits used?', answer: 'Credits are consumed when you send SMS.' },
];

function animateQuestions(root) {
  reveal(root, '.home-heading, details', { y: 18 });
}

export default function Help() {
  const scope = useHomeMotion(animateQuestions);

  return (
    <section id="questions" className="home-help" aria-labelledby="questions-title" ref={scope}>
      <div className="home-heading"><h2 id="questions-title">Common questions</h2></div>
      <div className="home-questions">
        {questions.map(({ question, answer }) => (
          <details className="home-panel" key={question}>
            <summary>{question}<Plus size={17} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
