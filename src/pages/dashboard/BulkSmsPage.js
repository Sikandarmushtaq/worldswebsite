import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { exportCampaigns, formatCount, formatDelivery, readLocalCampaigns, sampleCampaigns } from './bulkCampaigns';
import { readWorkspaceSettings } from './workspaceSettings';
import './bulk-sms.css';

const filters = ['All', 'Running', 'Scheduled', 'Completed', 'Paused', 'Draft'];

export default function BulkSmsPage() {
  const { state } = useLocation();
  const [localCampaigns] = useState(readLocalCampaigns);
  const [filter, setFilter] = useState('All');
  const campaigns = [...localCampaigns, ...sampleCampaigns];
  const counts = { All: campaigns.length };
  for (const campaign of campaigns) {
    counts[campaign.status] = (counts[campaign.status] ?? 0) + 1;
  }
  const visible = filter === 'All' ? campaigns : campaigns.filter((campaign) => campaign.status === filter);
  const stats = [
    { label: 'Total Campaigns', value: formatCount(counts.All), detail: `${counts.Running ?? 0} running`, tone: 'positive' },
    { label: 'Messages Sent (30d)', value: '18,420', detail: '+14.2%', tone: 'positive' },
    { label: 'Delivery Rate', value: '99.4%', detail: 'Healthy', tone: 'positive' },
    { label: 'SMS Credits Left', value: formatCount(readWorkspaceSettings().credits), detail: 'Available', tone: 'positive' },
  ];

  return (
    <section className="bulk-page" aria-labelledby="bulk-page-title">
      <header className="bulk-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="bulk-page-title" className="page-title">Bulk SMS</h1>
          <p className="page-sub">Create, schedule, and track multi-recipient SMS broadcasts.</p>
        </div>
        <div className="bulk-actions flex flex-wrap gap-2 sm:gap-3">
          <button type="button" className="btn-outline" onClick={() => exportCampaigns(visible)}>
            <Download size={16} aria-hidden="true" /> Export Logs
          </button>
          <Link className="btn-primary" to="/dashboard/bulk-sms/new"><Plus size={17} aria-hidden="true" /> New Bulk SMS</Link>
        </div>
      </header>

      <dl className="bulk-stats">
        {stats.map(({ label, value, detail, tone }) => (
          <div className="glass-surface bulk-stat" key={label}>
            <dt>{label}</dt>
            <dd>
              <strong>{value}</strong>
              <span className={`bulk-stat-${tone}`}>{detail}</span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="bulk-filters flex flex-wrap gap-2" role="group" aria-label="Campaign status">
        {filters.filter((status) => status !== 'Draft' || counts.Draft).map((status) => (
          <button type="button" className="bulk-filter" aria-pressed={filter === status} key={status} onClick={() => setFilter(status)}>
            {status} ({counts[status] ?? 0})
          </button>
        ))}
      </div>
      <p className="bulk-notice" role="status">{state?.campaignSaved && 'Campaign draft saved.'}</p>

      <div className="glass-surface bulk-table-wrap" role="region" aria-label="Campaign table" tabIndex={0}>
        <table className="bulk-table">
          <caption className="sr-only">Bulk SMS campaigns</caption>
          <thead>
            <tr>
              {['Campaign', 'Status', 'Recipients', 'Delivered', 'Replies', 'Schedule'].map((label) => <th key={label} scope="col">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {visible.map((campaign) => (
              <tr key={campaign.id}>
                <th scope="row">{campaign.status === 'Draft' ? <Link className="workspace-link" to={`/dashboard/bulk-sms/new?draft=${encodeURIComponent(campaign.id)}`}>{campaign.name}</Link> : <strong>{campaign.name}</strong>}<small>{campaign.detail}</small></th>
                <td><span className="bulk-status" data-status={campaign.status}>{campaign.status}</span></td>
                <td>{formatCount(campaign.recipients)}</td>
                <td className={campaign.delivered >= 95 ? 'bulk-stat-positive' : undefined}>{formatDelivery(campaign.delivered)}</td>
                <td>{campaign.replies === null ? '—' : formatCount(campaign.replies)}</td>
                <td className={campaign.schedule === 'Active now' ? 'bulk-stat-positive' : undefined}>{campaign.schedule}</td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan={6} className="bulk-empty">No campaigns match this status.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
