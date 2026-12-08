import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useHomeMotion(animate) {
  const scope = useRef(null);

  useLayoutEffect(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => animate(scope.current), scope);
    return () => motion.revert();
  }, [animate]);

  return scope;
}

export function reveal(trigger, targets, { start = 'top 89%', ...animation } = {}) {
  return gsap.from(targets, {
    autoAlpha: 0,
    y: 26,
    duration: 0.78,
    stagger: 0.085,
    ease: 'power3.out',
    clearProps: 'opacity,visibility,transform',
    ...animation,
    scrollTrigger: { trigger, start, once: true },
  });
}
