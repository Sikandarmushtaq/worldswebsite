import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useMarketingMotion() {
  const scope = useRef(null);

  useLayoutEffect(() => {
    const root = scope.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.hero > div:first-child > *', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.11,
        ease: 'power3.out',
      });

      gsap.from('.hero .ref-art img', {
        x: 40,
        y: 24,
        opacity: 0,
        scale: 0.96,
        duration: 1.15,
        ease: 'power3.out',
        delay: 0.15,
      });

      gsap.from('.features > div', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.features', start: 'top 90%', once: true },
      });

      gsap.utils.toArray('.block').forEach((section) => {
        const children = Array.from(section.children).filter(
          (el) => !el.classList.contains('journey-line') && !el.classList.contains('features'),
        );
        if (!children.length) return;
        gsap.from(children, {
          y: 36,
          opacity: 0,
          duration: 0.72,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 86%', once: true },
        });
      });

      gsap.utils.toArray('.grid3').forEach((grid) => {
        gsap.from(grid.children, {
          y: 30,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: { trigger: grid, start: 'top 88%', once: true },
        });
      });

      gsap.from('.mock', {
        y: 40,
        opacity: 0,
        rotate: -2,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.mock', start: 'top 88%', once: true },
      });

      gsap.from('.barplot i', {
        scaleY: 0,
        opacity: 0.6,
        duration: 0.55,
        stagger: 0.035,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.barplot', start: 'top 85%', once: true },
      });

      gsap.from('.journey-track article', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.journey-track', start: 'top 86%', once: true },
      });

      gsap.fromTo(
        '.journey-line',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.journey-track',
            start: 'top 82%',
            end: 'center 58%',
            scrub: 0.55,
          },
        },
      );

      gsap.fromTo(
        '.credit-ticket',
        { rotation: -4, y: 28, opacity: 0.85 },
        {
          rotation: -2,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.credit-story',
            start: 'top 88%',
            end: 'center 52%',
            scrub: 0.65,
          },
        },
      );

      gsap.from('#section-faq details', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '#section-faq', start: 'top 88%', once: true },
      });

      gsap.from('.cta', {
        y: 32,
        opacity: 0,
        scale: 0.98,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.cta', start: 'top 92%', once: true },
      });
    }, root);

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => ctx.revert();
  }, []);

  return scope;
}