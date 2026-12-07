import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function Hero({ ready }) {
  const rootRef = useRef(null);
  const ballRef = useRef(null);
  const nameRef = useRef(null);
  const wedgeRef = useRef(null);
  const floorRef = useRef(null);

  useEffect(() => {
    if (!ready || !rootRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(wedgeRef.current, { yPercent: 0, opacity: 1 });
        return;
      }

      gsap.fromTo(
        ballRef.current,
        { yPercent: -85, scale: 0.45 },
        { yPercent: 0, scale: 1, duration: 1.45, ease: 'power3.out' }
      );

      gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      })
        .fromTo(
          wedgeRef.current,
          { yPercent: 72, opacity: 0 },
          { yPercent: 0, opacity: 1, ease: 'none' },
          0
        )
        .to(floorRef.current, { opacity: 0, ease: 'none' }, 0)
        .to(
          ballRef.current,
          {
            x: '28vw',
            y: '46vh',
            rotate: 18,
            ease: 'power2.in',
          },
          0
        );
    }, rootRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="home" className="hero-journey" data-role="Bulk SMS" ref={rootRef}>
      <div className="hero-sticky">
        <div
          ref={ballRef}
          className="moss-ball hero-ball-only"
          style={{ visibility: ready ? 'visible' : 'hidden' }}
          aria-hidden="true"
        />

        <div className="name-block" ref={nameRef}>
          <h1>
            Bit
            <span>Chat</span>
          </h1>
        </div>

        <div ref={floorRef} className="hero-floor" aria-hidden="true" />

        <div className="wedge" ref={wedgeRef}>
          <p>
            At the heart of <em>SMS</em>
            <br />
            is a quiet inbox
          </p>
        </div>
      </div>
    </section>
  );
}

export default Hero;
