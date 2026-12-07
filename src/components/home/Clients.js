import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const orbs = [
  { title: 'WE_CHALLENGE', sub: 'inbox', x: '12%', y: '42%', size: 150, tone: '' },
  { title: 'LIFE HOUSE', sub: 'bulk', x: '26%', y: '58%', size: 172, tone: 'dark' },
  { title: 'Stanislav', sub: 'desk', x: '40%', y: '36%', size: 188, tone: 'sage' },
  { title: 'Stacked', sub: '2026', x: '48%', y: '62%', size: 136, tone: '' },
  { title: 'netrix', sub: 'send', x: '60%', y: '48%', size: 204, tone: 'lime' },
  { title: 'Relay', sub: 'quiet', x: '70%', y: '28%', size: 158, tone: '' },
  { title: 'SPACE NEED', sub: 'credits', x: '78%', y: '54%', size: 164, tone: 'dark' },
];

function Clients() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.set(root, { perspective: 1100 });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = [...root.querySelectorAll('.bowl-ball')];

    const balls = nodes.map((el) => ({
      el,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      r: el.offsetWidth / 2,
      baseX: el.offsetLeft,
      baseY: el.offsetTop,
    }));

    const layout = () => {
      balls.forEach((b) => {
        b.r = b.el.offsetWidth / 2;
        b.baseX = b.el.offsetLeft;
        b.baseY = b.el.offsetTop;
      });
    };
    layout();

    let live = reduced;
    balls.forEach((b, i) => {
      b.x = reduced ? 0 : 720 + i * 82;
      b.y = reduced ? 0 : i % 2 === 0 ? -22 : 26;
    });

    const st = reduced
      ? null
      : ScrollTrigger.create({
          trigger: root,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            live = true;
            balls.forEach((b, i) => {
              b.vx = -16 - i * 0.5;
            });
          },
        });

    let mx = null;
    let my = null;
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const onLeave = () => {
      mx = null;
      my = null;
    };

    const tick = () => {
      if (!live) {
        balls.forEach((b) => gsap.set(b.el, { x: b.x, y: b.y, z: 0, scale: 1, force3D: true }));
        return;
      }
      const rootRect = root.getBoundingClientRect();
      balls.forEach((b) => {
        b.vx += (0 - b.x) * 0.055;
        b.vy += (0 - b.y) * 0.055;
        b.vx *= 0.86;
        b.vy *= 0.86;
        let targetZ = 0;
        if (mx != null) {
          const cx = rootRect.left + b.baseX + b.r + b.x;
          const cy = rootRect.top + b.baseY + b.r + b.y;
          const dist = Math.hypot(mx - cx, my - cy);
          const near = b.r + 42;
          if (dist < near) targetZ = 150 * (1 - dist / near) ** 2;
        }
        b.z += (targetZ - b.z) * 0.2;
        b.x += b.vx;
        b.y += b.vy;
      });

      for (let i = 0; i < balls.length; i += 1) {
        for (let j = i + 1; j < balls.length; j += 1) {
          const a = balls[i];
          const c = balls[j];
          const dx = a.baseX + a.x + a.r - (c.baseX + c.x + c.r);
          const dy = a.baseY + a.y + a.r - (c.baseY + c.y + c.r);
          const dist = Math.hypot(dx, dy) || 0.001;
          const min = a.r + c.r + 8;
          if (dist < min) {
            const nx = dx / dist;
            const ny = dy / dist;
            const push = (min - dist) * 0.52;
            a.x += nx * push;
            a.y += ny * push;
            c.x -= nx * push;
            c.y -= ny * push;
            a.vx += nx * 1.35;
            a.vy += ny * 1.35;
            c.vx -= nx * 1.35;
            c.vy -= ny * 1.35;
          }
        }
      }

      const hot = balls.reduce((best, b) => (b.z > (best?.z || 18) ? b : best), null);
      if (hot && hot.z > 18) {
        balls.forEach((b) => {
          if (b === hot) return;
          const dx = b.baseX + b.x + b.r - (hot.baseX + hot.x + hot.r);
          const dy = b.baseY + b.y + b.r - (hot.baseY + hot.y + hot.r);
          const dist = Math.hypot(dx, dy) || 0.001;
          const reach = hot.r + b.r + 90;
          if (dist < reach) {
            const force = ((reach - dist) / reach) * 3.1 * (hot.z / 150);
            b.vx += (dx / dist) * force;
            b.vy += (dy / dist) * force;
          }
        });
      }

      balls.forEach((b) => {
        b.el.style.zIndex = String(4 + Math.round(b.z / 7));
        gsap.set(b.el, { x: b.x, y: b.y - b.z * 0.16, z: b.z, scale: 1, force3D: true });
      });
    };

    root.addEventListener('mousemove', onMove);
    root.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', layout);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st?.kill();
      root.removeEventListener('mousemove', onMove);
      root.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', layout);
    };
  }, []);

  return (
    <section className="clients-scene" data-role="Mentor" ref={rootRef}>
      <div className="clients-copy">
        <h2>
          About <em>working</em>
          <br />
          with us
        </h2>
        <p>Teams who send with BitChat — inbox, bulk, templates, and quiet delivery.</p>
      </div>
      {orbs.map((o) => (
        <div
          key={o.title}
          className={`bowl-ball ${o.tone}`.trim()}
          style={{ left: o.x, top: o.y, width: o.size, height: o.size }}
        >
          {o.title}
          <span>{o.sub}</span>
        </div>
      ))}
    </section>
  );
}

export default Clients;
