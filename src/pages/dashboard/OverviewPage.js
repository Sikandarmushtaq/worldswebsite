import { useEffect, useRef } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Download, Plus } from 'lucide-react';
import gsap from 'gsap';
import { downloadCsv, formatCount } from './bulkCampaigns';
import { readWorkspaceSettings } from './workspaceSettings';
import './overview.css';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const trend = 'M10,132 C57,80 83,92 119,77 S185,17 221,43 S270,108 305,72 S347,21 385,23 S430,36 467,39 S525,56 550,100';

const threads = [
  { phone: '(833) 794-7369', text: 'Can you confirm order #48291 delivery window?' },
  { phone: '(415) 602-1940', text: 'What time does support close today?' },
  { phone: '(312) 489-2215', text: 'Need to update shipping details.' },
  { phone: '(646) 918-0432', text: 'Got the verification code. Thank you!' },
];

const metrics = [
  { label: 'Messages Sent (30d)', value: 24850, detail: '+14.2%', tone: 'up' },
  { label: 'Bulk SMS Sent', value: 18420, detail: '6 campaigns', tone: 'campaign-count' },
  { label: 'Delivery Rate', value: 99.4, suffix: '%', detail: 'Healthy', tone: 'up' },
  { label: 'SMS Credits Left', value: 1250 },
  { label: 'Active Conversations', value: 48, detail: '12 unread' },
];

function formatMetric(value, suffix = '') {
  return (suffix ? value.toFixed(1) : formatCount(value)) + suffix;
}

function exportOverview(metrics) {
  downloadCsv('bitchat-messaging-overview.csv', [
    ['Metric', 'Value', 'Details'],
    ...metrics.map(({ label, value, suffix, detail }) => [label, formatMetric(value, suffix), detail]),
  ]);
}

export default function OverviewPage() {
  const pageRef = useRef(null);
  const { senderNumber } = useOutletContext();
  const { credits, pendingNumbers } = readWorkspaceSettings();
  const senderNumbers = [{ number: senderNumber, status: 'Active' }, ...pendingNumbers.map((number) => ({ number, status: 'Pending' }))];
  const visibleMetrics = metrics.map((item) => item.label === 'SMS Credits Left' ? { ...item, value: credits } : item);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const motion = gsap.context(() => {
      gsap.utils.toArray('.n-count').forEach((element, index) => {
        const metric = metrics[index];
        const { suffix } = metric;
        const value = metric.label === 'SMS Credits Left' ? credits : metric.value;
        const progress = { value: 0 };
        gsap.to(progress, {
          value, duration: 1.2, ease: 'power2.out',
          onUpdate: () => { element.textContent = formatMetric(progress.value, suffix); },
        });
      });
      gsap.from('.area-chart svg', { scaleY: 0, transformOrigin: '50% 100%', duration: .8, ease: 'power2.out' });
      gsap.from('.trend-point', { opacity: 0, delay: .75 });
    }, pageRef);
    return () => motion.revert();
  }, [credits]);

  return (
    <div className="dashboard-overview" ref={pageRef}>
      <header className="overview-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Messaging Overview</h1>
          <p className="page-sub">Track SMS delivery, credits, and campaign performance.</p>
        </div>
        <div className="overview-actions flex flex-wrap gap-3">
          <button type="button" className="btn-outline" onClick={() => exportOverview(visibleMetrics)}>
            <Download size={16} aria-hidden="true" /> Export Report
          </button>
          <Link to="/dashboard/bulk-sms/new" className="btn-primary">
            <Plus size={16} aria-hidden="true" /> New Bulk SMS
          </Link>
        </div>
      </header>

      <div className="kpi-scroll">
        {visibleMetrics.map(({ label, value, suffix, detail, tone }) => (
          <div className="kpi" key={label}>
            <span className="kpi-label">{label}</span>
            <strong className="n-count">{formatMetric(value, suffix)}</strong>
            {detail ? <small className={tone}>{detail}</small> : <Link to="/dashboard/settings" className="credit-top-up">Top up</Link>}
          </div>
        ))}
      </div>

      <div className="dash-grid-3">
        <section className="panel">
          <header className="overview-chart-head"><h3>SMS Volume &amp; Delivery Trend</h3><small>Last 7 days</small></header>
          <div className="area-chart">
            <svg viewBox="0 0 560 160" preserveAspectRatio="none" role="img" aria-label="Illustrative SMS volume trend across seven days">
              <defs>
                <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--trend-green)" stopOpacity=".24" />
                  <stop offset="58%" stopColor="var(--trend-violet)" stopOpacity=".3" />
                  <stop offset="100%" stopColor="var(--trend-violet)" stopOpacity=".02" />
                </linearGradient>
                <linearGradient id="volStroke">
                  <stop offset="0%" stopColor="var(--trend-violet)" />
                  <stop offset="52%" stopColor="var(--trend-amber)" />
                  <stop offset="100%" stopColor="var(--trend-green)" />
                </linearGradient>
              </defs>
              <path d={`${trend} L550,160 L10,160 Z`} fill="url(#volGrad)" />
              <path d={trend} fill="none" stroke="url(#volStroke)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="trend-point" aria-hidden="true" />
          </div>
          <div className="trend-days">
            {days.map((day) => <span key={day} className={day === 'Fri' ? 'trend-day-highlight' : undefined}>{day}</span>)}
          </div>
        </section>

        <section className="panel">
          <h3>Active Sender Numbers</h3>
          {senderNumbers.map(({ number, status }) => (
            <div className="sender-row" key={number}>
              <strong>{number}</strong>
              <span className="sender-status" data-status={status}>{status}</span>
            </div>
          ))}
        </section>

        <section className="panel">
          <h3>Recent Unread Threads</h3>
          {threads.map(({ phone, text }) => (
            <div className="thread" key={phone}>
              <div className="overview-thread-copy"><strong>{phone}</strong><small>{text}</small></div>
              <Link to="/dashboard/messages">Reply →</Link>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
