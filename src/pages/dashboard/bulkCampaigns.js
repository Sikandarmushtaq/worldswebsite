const defaultSender = 'From +1 (320) 301-8050';

export const sampleCampaigns = [
  { id: 'spring-loyalty', name: 'Spring Loyalty Blast', detail: defaultSender, status: 'Completed', recipients: 3440, delivered: 99.4, replies: 18, schedule: 'Today, 8:15 AM' },
  { id: 'vip-access', name: 'VIP Early Access Drop', detail: defaultSender, status: 'Running', recipients: 5200, delivered: 74.2, replies: 42, schedule: 'Active now' },
  { id: 'cart-reminder', name: 'Abandoned Cart Reminder', detail: 'Automated drip sequence', status: 'Running', recipients: 1850, delivered: 98.9, replies: 31, schedule: 'Daily trigger' },
  { id: 'weekend-offer', name: 'Weekend Flash Offer', detail: 'Segment: Q2 VIP Customers', status: 'Scheduled', recipients: 4100, delivered: null, replies: null, schedule: 'Sat, 10:00 AM' },
  { id: 'q2-renewal', name: 'Q2 Renewal Notice', detail: defaultSender, status: 'Completed', recipients: 2980, delivered: 99.2, replies: 14, schedule: '3 days ago' },
  { id: 'beta-feedback', name: 'Beta Feedback Invite', detail: 'Segment: Early Adopters', status: 'Paused', recipients: 850, delivered: 41.0, replies: 9, schedule: '5 days ago' },
];

const storageKey = 'bitchat-bulk-campaigns';
export const formatCount = new Intl.NumberFormat('en-US').format;
export const formatDelivery = (rate) => rate === null ? '—' : `${rate.toFixed(1)}%`;

export function readLocalCampaigns() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function saveLocalCampaign(campaigns, draft) {
  const campaign = {
    ...draft,
    id: draft.id || window.crypto.randomUUID(),
    detail: draft.sender ? `From ${draft.sender}` : defaultSender,
    status: draft.scheduledAt ? 'Scheduled' : 'Draft',
    recipients: draft.phoneNumbers.length,
    delivered: null,
    replies: null,
    schedule: draft.scheduledAt ? new Date(draft.scheduledAt).toLocaleString([], {
      dateStyle: 'medium', timeStyle: 'short',
    }) : '—',
  };
  const updated = [campaign, ...campaigns.filter(({ id }) => id !== campaign.id)];
  window.localStorage.setItem(storageKey, JSON.stringify(updated));
  return updated;
}

function quoteCsvCell(value) {
  const cell = String(value ?? '');
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(cell) ? `'${cell}` : cell;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function downloadCsv(filename, data) {
  const csv = data.map((row) => row.map(quoteCsvCell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportCampaigns(campaigns) {
  const data = [
    ['Campaign', 'Details', 'Status', 'Recipients', 'Delivered', 'Replies', 'Schedule'],
    ...campaigns.map(({ name, detail, status, recipients, delivered, replies, schedule }) => [
      name, detail, status, recipients, delivered === null ? '' : formatDelivery(delivered), replies, schedule,
    ]),
  ];
  downloadCsv('bitchat-bulk-sms-logs.csv', data);
}
