import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlassHero from '../../components/home/GlassHero';
import Features from '../../components/home/Features';
import Portfolio from '../../components/home/Portfolio';
import Principles from '../../components/home/Principles';
import Pricing from '../../components/home/Pricing';
import Help from '../../components/home/Help';
import Articles from '../../components/home/Articles';
import './landing.css';

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const pageRef = useRef(null);
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  useEffect(() => {
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.landing-hero-copy > *, .landing-workspace', {
        y: 16, opacity: 0.55, duration: 0.65, stagger: 0.07, ease: 'power2.out', clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('[data-reveal]').forEach((section) => {
        gsap.from(section.children, {
          y: 22, opacity: 0.68, duration: 0.65, stagger: 0.09, ease: 'power2.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: section, start: 'top 89%', once: true },
        });
      });

      gsap.to('.preview-light', {
        y: 56,
        ease: 'none',
        scrollTrigger: { trigger: '.landing-hero', start: 'top top', end: 'bottom top', scrub: 0.7 },
      });
    }, pageRef);
    return () => motion.revert();
  }, []);

  return (
    <main className="landing mx-auto w-full max-w-7xl px-5 sm:px-10" ref={pageRef}>
      <GlassHero />
      <Features />
      <Portfolio />
      <Principles />
      <Pricing />
      <Articles />
      <Help />
    </main>
  );
}
