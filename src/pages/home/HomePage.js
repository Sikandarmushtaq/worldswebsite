import GlassHero from '../../components/home/GlassHero';
import Features from '../../components/home/Features';
import Portfolio from '../../components/home/Portfolio';
import Articles from '../../components/home/Articles';
import Principles from '../../components/home/Principles';
import Help from '../../components/home/Help';
import Pricing from '../../components/home/Pricing';
import './landing.css';

export default function HomePage({ theme }) {
  return (
    <main className="landing site-width" id="main-content">
      <GlassHero theme={theme} />
      <Features />
      <Portfolio theme={theme} />
      <Articles />
      <Principles />
      <Help />
      <Pricing />
    </main>
  );
}
