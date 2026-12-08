import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reveal, useHomeMotion } from './homeMotion';

function animateCallToAction(root) {
  reveal(root, '.home-cta-content > *', { y: 24, stagger: 0.12 });
}

export default function Pricing() {
  const scope = useHomeMotion(animateCallToAction);

  return (
    <section id="pricing" className="home-panel home-cta" aria-labelledby="pricing-title" ref={scope}>
      <div className="home-cta-content">
        <h2 id="pricing-title">Ready to start messaging your customers?</h2>
        <p>Start with a business number and a shared inbox. SMS credits are used when you send.</p>
        <Link to="/signup" className="btn-primary site-primary">Create free account <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
