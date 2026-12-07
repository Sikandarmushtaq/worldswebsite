import { useEffect, useRef } from 'react';
import gsap from 'gsap';

function Loader({ onDone }) {
  const rootRef = useRef(null);
  const ballRef = useRef(null);

  useEffect(() => {
    const ball = ballRef.current;
    const root = rootRef.current;
    if (!ball || !root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bounce = reduced
      ? null
      : gsap.to(ball, {
          y: -42,
          duration: 0.5,
          yoyo: true,
          repeat: -1,
          ease: 'power1.inOut',
        });

    const timer = window.setTimeout(() => {
      bounce?.kill();
      gsap.to(root, {
        opacity: 0,
        duration: reduced ? 0.01 : 0.45,
        ease: 'power2.inOut',
        onComplete: onDone,
      });
    }, 1800);

    return () => {
      window.clearTimeout(timer);
      bounce?.kill();
    };
  }, [onDone]);

  return (
    <div ref={rootRef} className="page-loader" role="status" aria-label="Loading BitChat">
      <div ref={ballRef} className="load-ball moss-ball" />
    </div>
  );
}

export default Loader;