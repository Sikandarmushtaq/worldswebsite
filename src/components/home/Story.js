import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';

const logos = [
  { label: 'Inbox', tone: '' },
  { label: 'Crisis\nCleanup', tone: 'dark' },
  { label: 'Bulk', tone: 'sage' },
];

function bindOrbHover(root) {
  const orbs = root.querySelectorAll('.hover-orb');
  gsap.set(root, { perspective: 900 });
  const offs = [];
  orbs.forEach((el) => {
    const enter = () => gsap.to(el, { z: 88, y: -16, scale: 1.1, duration: 0.45, ease: 'power3.out' });
    const leave = () => gsap.to(el, { z: 0, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' });
    el.addEventListener('mouseenter', enter);
    el.addEventListener('mouseleave', leave);
    offs.push(() => {
      el.removeEventListener('mouseenter', enter);
      el.removeEventListener('mouseleave', leave);
    });
  });
  return () => offs.forEach((fn) => fn());
}

function Story() {
  const rootRef = useRef(null);

  useEffect(() => {
    if (!rootRef.current) return undefined;
    return bindOrbHover(rootRef.current);
  }, []);

  return (
    <section className="story-scene" data-role="Campaigns" ref={rootRef}>
      <div className="story-orbs">
        {logos.map((l) => (
          <div key={l.label} className={`hover-orb story-logo ${l.tone}`.trim()}>
            {l.label}
          </div>
        ))}
      </div>
      <article className="story-card">
        <h2>Inbox</h2>
        <p className="story-role">Shared replies for the whole team</p>
        <p>
          Teams open BitChat with one number and a quiet desk. Replies land in a shared inbox, bulk
          sends stay out of the way, and credits only move when a message actually goes out.
        </p>
        <Link to="/signup" className="story-link">
          Create account <ArrowUpRight size={16} />
        </Link>
      </article>
    </section>
  );
}

export default Story;
