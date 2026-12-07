import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function PlaceholderPage({ title }) {
  const pageRef = useRef(null);

  useEffect(() => {
    const root = pageRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(root.querySelector('.panel'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' });
  }, []);

  return (
    <div ref={pageRef} style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
      <div className="panel card k" style={{ maxWidth: 420, textAlign: 'center' }}>
        <h3>{title}</h3>
        <p className="s" style={{ marginTop: 8 }}>
          Coming soon — use Dashboard and Messages for the live preview.
        </p>
      </div>
    </div>
  );
}

export default PlaceholderPage;