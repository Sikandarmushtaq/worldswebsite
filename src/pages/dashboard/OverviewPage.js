import { useEffect, useRef } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Download, Plus } from 'lucide-react';
import gsap from 'gsap';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const threads = [
  { phone: '+1 (929) 326-2380', msg: 'Sounds good. We will…', when: 'about 1 hour ago' },
  { phone: '+1 (212) 555-0198', msg: 'Can you send the…', when: '2 hours ago' },
  { phone: '+1 (415) 555-0142', msg: 'Thanks for confirming…', when: 'Yesterday' },
];

function KpiCard({ label, n, suffix, extra }) {
  return (
    <div className="kpi card">
      <label>{label}</label>
      <strong className="n n-count" data-n={n} data-s={suffix || ''}>
        0
      </strong>
      {extra}
    </div>
  );
}

function OverviewPage() {
  const pageRef = useRef(null);
  const { openNewSms } = useOutletContext() || {};

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    root.querySelectorAll('.n-count').forEach((el) => {
      const n = parseFloat(el.dataset.n, 10);
      const suffix = el.dataset.s || '';
      const fmt = (v) => (n % 1 ? v.toFixed(1) : Math.round(v).toLocaleString()) + suffix;
      if (reduced) {
        el.textContent = fmt(n);
        return;
      }
      const obj = { v: 0 };
      gsap.to(obj, {
        v: n,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = fmt(obj.v);
        },
      });
    });

    if (reduced) return;
    gsap.from(root.querySelectorAll('.area-chart svg path:last-of-type, .bars i'), {
      scaleY: 0,
      transformOrigin: '50% 100%',
      stagger: 0.08,
      duration: 0.9,
      ease: 'back.out(1.5)',
    });
  }, []);

  return (
    <div ref={pageRef}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h1 className="page-title">Messaging Overview</h1>
          <p className="page-sub">Track SMS delivery, credits, and campaign performance.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Download size={16} /> Export Report
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            onClick={() => openNewSms?.()}
          >
            <Plus size={16} /> New Bulk SMS
          </button>
        </div>
      </div>

      <div className="kpi-scroll">
        <KpiCard label="Messages Sent (30d)" n="24850" extra={<small className="up">+14.2%</small>} />
        <KpiCard label="Bulk SMS Sent" n="18420" extra={<small>6 campaigns</small>} />
        <KpiCard label="Delivery Rate" n="99.4" suffix="%" extra={<small className="up">Healthy</small>} />
        <KpiCard
          label="SMS Credits Left"
          n="1250"
          extra={
            <button type="button" className="link-blue" style={{ fontSize: 12 }}>
              Top up
            </button>
          }
        />
        <KpiCard label="Active Conversations" n="48" extra={<small>12 unread</small>} />
      </div>

      <div className="dash-grid-3">
        <div className="panel card k">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h3>SMS Volume &amp; Delivery Trend</h3>
              <p className="page-sub" style={{ marginTop: 4 }}>Last 7 days</p>
            </div>
            <small className="up" style={{ fontSize: 12 }}>+12.4%</small>
          </div>
          <div className="area-chart">
            <svg viewBox="0 0 560 160" preserveAspectRatio="none">
              <defs>
                <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ad8ae9" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#ad8ae9" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="volStroke">
                  <stop offset="0%" stopColor="#ae87ef" />
                  <stop offset="53%" stopColor="#ffc057" />
                  <stop offset="100%" stopColor="var(--lime)" />
                </linearGradient>
              </defs>
              <path
                d="M0,120 C40,110 80,95 120,88 S200,70 280,55 S400,35 480,28 S520,22 560,18 L560,160 L0,160 Z"
                fill="url(#volGrad)"
              />
              <path
                d="M0,120 C40,110 80,95 120,88 S200,70 280,55 S400,35 480,28 S520,22 560,18"
                fill="none"
                stroke="url(#volStroke)"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: 'var(--muted)',
              marginTop: 8,
            }}
          >
            {days.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
        </div>

        <div className="panel card k">
          <h3>Active Sender Numbers</h3>
          <p className="page-sub" style={{ marginTop: 4 }}>Primary business line</p>
          <div className="sender-row">
            <strong>+1 (320) 301-8050</strong>
            <span className="badge-green">Active</span>
          </div>
        </div>

        <div className="panel card k">
          <h3>Recent Unread Threads</h3>
          <p className="page-sub" style={{ marginTop: 4 }}>Reply quickly to improve engagement</p>
          {threads.map((t) => (
            <div className="thread" key={t.phone}>
              <div>
                <strong style={{ fontSize: 14 }}>{t.phone}</strong>
                <small className="s" style={{ display: 'block' }}>
                  {t.msg}
                </small>
                <small className="s" style={{ fontSize: 11 }}>
                  {t.when}
                </small>
              </div>
              <Link to="/dashboard/messages">Reply →</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OverviewPage;
