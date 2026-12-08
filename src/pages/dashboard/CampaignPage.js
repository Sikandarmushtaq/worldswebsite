import { useState } from 'react';
import { ArrowLeft, FileUp, Send, Users } from 'lucide-react';
import { Link, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import CampaignWizard from './CampaignWizard';
import { formatCount, readLocalCampaigns, saveLocalCampaign } from './bulkCampaigns';
import { readTemplates, renderSmsPreview, smsFields, smsLength } from './smsTemplates';
import { contactLists, contactPhoneKey, parseContactCsv, readContacts } from './workspaceContacts';
import { profileInitials, readWorkspaceSettings } from './workspaceSettings';

function initialCampaign(template, stored, senderNumber) {
  const date = stored?.scheduledAt && new Date(stored.scheduledAt);
  return {
    id: stored?.id,
    name: stored?.name || '', sender: stored?.sender || senderNumber, body: stored?.message ?? template?.body ?? '',
    format: stored?.format || template?.format || 'GSM-7', audience: stored?.audience || (stored ? 'selected' : 'all'),
    selected: (stored?.phoneNumbers || []).map(contactPhoneKey), segment: stored?.segment || contactLists[0], filter: stored?.filter || '',
    schedule: stored?.scheduleInput || (date ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''),
  };
}

function audienceContains(campaign, contact) {
  switch (campaign.audience) {
    case 'selected': return campaign.selected.includes(contactPhoneKey(contact.phone));
    case 'segment': return campaign.segment === contact.list;
    case 'filter': return `${contact.name} ${contact.company || ''} ${(contact.tags || []).join(' ')}`.toLowerCase().includes(campaign.filter.trim().toLowerCase());
    default: return true;
  }
}

export default function CampaignPage() {
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const { senderNumber, openNewSms } = useOutletContext();
  const [templates] = useState(readTemplates);
  const [saved] = useState(() => readLocalCampaigns().find(({ id }) => id === new URLSearchParams(search).get('draft')));
  const [campaign, setCampaign] = useState(() => initialCampaign(templates.find(({ id }) => id === state?.templateId), saved, senderNumber));
  const [contacts] = useState(readContacts);
  const [imported, setImported] = useState(() => saved?.imported || []);
  const [wizard, setWizard] = useState(Boolean(state?.openWizard));
  const [timing, setTiming] = useState(campaign.schedule ? 'later' : 'now');
  const [error, setError] = useState('');
  const { credits, profile } = readWorkspaceSettings();
  const uniqueContacts = new Map([...imported, ...contacts].map((item) => [contactPhoneKey(item.phone), item]));
  const excluded = new Set([...contacts, ...imported].filter(({ status }) => status !== 'Subscribed').map(({ phone }) => contactPhoneKey(phone)));
  const eligible = [...uniqueContacts].filter(([phone]) => !excluded.has(phone)).map(([, contact]) => contact);
  const recipients = eligible.filter((contact) => audienceContains(campaign, contact));
  const previewName = recipients[0]?.name || profile.name;
  const length = smsLength(campaign.body, campaign.format);
  const required = recipients.reduce((total, contact) => total + smsLength(renderSmsPreview(campaign.body, {
    first_name: contact.name.split(/\s+/)[0], company: contact.company,
  }), campaign.format).segments, 0);

  function update(changes) {
    setCampaign((current) => ({ ...current, ...changes }));
  }

  function chooseTemplate(template) {
    update({ body: template.body, format: template.format });
  }

  async function upload(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = '';
    if (!file) return;
    try {
      const rows = parseContactCsv(await file.text());
      setImported(rows);
      update({ audience: 'selected', selected: rows.map(({ phone }) => contactPhoneKey(phone)) });
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }

  function save(requireReady) {
    const name = campaign.name.trim();
    if (!name) return 'Enter a campaign name.';
    const date = campaign.schedule ? new Date(campaign.schedule) : null;
    if (requireReady) {
      if (!recipients.length) return 'Choose at least one subscribed recipient.';
      if (!campaign.body.trim()) return 'Write a message before finishing.';
      if ((date || timing === 'later') && !(date?.getTime() > Date.now())) return 'Choose a schedule in the future.';
      if (required > credits) return 'The selected recipients require more credits than are available.';
    }
    try {
      const [entry] = saveLocalCampaign(readLocalCampaigns(), {
        id: campaign.id, name, sender: campaign.sender, message: campaign.body.trim(), format: campaign.format,
        phoneNumbers: recipients.map(({ phone }) => phone), audience: campaign.audience, segment: campaign.segment, filter: campaign.filter, imported,
        scheduleInput: campaign.schedule, scheduledAt: requireReady && date ? date.toISOString() : null,
      });
      update({ id: entry.id });
      return '';
    } catch {
      return 'This browser could not save the campaign.';
    }
  }

  function testMessage() {
    openNewSms('', renderSmsPreview(campaign.body, { first_name: previewName.split(/\s+/)[0] }));
  }

  return (
    <section className="workspace-page campaign-page" aria-labelledby="campaign-title">
      <Link to="/dashboard/bulk-sms" className="workspace-back"><ArrowLeft size={15} /> Bulk SMS</Link>
      <header className="workspace-heading">
        <div><h1 id="campaign-title" className="page-title">New Bulk SMS</h1><p className="page-sub">Configure your sender number, audience, and SMS message.</p></div>
        <div className="workspace-actions"><button type="button" className="btn-outline" onClick={() => { const failure = save(false); if (failure) setError(failure); else navigate('/dashboard/bulk-sms', { state: { campaignSaved: true } }); }}>Save Draft</button>
          <button type="button" className="btn-primary" onClick={() => setWizard(true)}><Send size={16} /> Launch Campaign</button></div>
      </header>
      <div className="campaign-columns">
        <div className="campaign-stack">
          <section className="workspace-panel workflow-panel campaign-details"><h2>Campaign Details</h2>
            <div className="workflow-field-grid"><label>Campaign Name<input value={campaign.name} onChange={(event) => update({ name: event.target.value })} placeholder="Q2 VIP Flash Drop" maxLength={120} /></label>
              <label>From Sender Number<select value={campaign.sender} onChange={(event) => update({ sender: event.target.value })}>{[...new Set([senderNumber, campaign.sender])].map((number) => <option key={number} value={number}>{number} · Active</option>)}</select></label></div>
            <h3 className="workflow-field-title">Audience Segment</h3>
            <div className="campaign-audience-grid" role="group" aria-label="Audience segment">
              {contactLists.map((list) => <button type="button" key={list} aria-pressed={campaign.audience === 'segment' && campaign.segment === list} onClick={() => update({ audience: 'segment', segment: list })}>{list}<small>{eligible.filter((contact) => contact.list === list).length} eligible</small></button>)}
              <button type="button" aria-pressed={campaign.audience === 'all'} onClick={() => update({ audience: 'all' })}>All Contacts<small>{eligible.length} eligible</small></button>
              <label className="workflow-upload"><FileUp size={15} /> Upload CSV<input type="file" accept=".csv,text/csv" aria-label="Upload campaign recipients CSV" onChange={upload} /></label>
            </div>
            <button type="button" className="workspace-link" onClick={() => setWizard(true)}><Users size={14} /> Choose recipients or a template</button>
          </section>
          <section className="workspace-panel workflow-panel"><div className="workflow-panel-heading"><h2>Plain-Text SMS Message</h2><div className="workflow-buttons">{[smsFields[0], smsFields[4]].map(([label, value]) => <button type="button" key={value} onClick={() => update({ body: campaign.body + value })}>+ {label}</button>)}</div></div>
            <label className="sr-only" htmlFor="campaign-message">Campaign message</label><textarea id="campaign-message" className="campaign-text" rows={5} value={campaign.body} onChange={(event) => update({ body: event.target.value })} placeholder="Write your SMS message…" />
            <p className="page-sub">{length.count} / {length.limit} units · {length.segments} SMS {length.segments === 1 ? 'segment' : 'segments'}</p>
            <div className="workflow-panel-heading campaign-timing"><strong>Delivery Timing</strong><div className="workflow-buttons"><button type="button" aria-pressed={timing === 'now'} onClick={() => { setTiming('now'); update({ schedule: '' }); }}>Send Now</button><button type="button" aria-pressed={timing === 'later'} onClick={() => setTiming('later')}>Schedule Later</button></div></div>
            {timing === 'later' && <label className="campaign-find">Scheduled time<input type="datetime-local" value={campaign.schedule} onChange={(event) => update({ schedule: event.target.value })} /></label>}
          </section>
        </div>
        <div className="campaign-stack">
          <section className="workspace-panel workflow-panel"><div className="workflow-panel-heading"><h2>Live Mobile Preview</h2><small className="s">{previewName}</small></div>
            <div className="campaign-phone-preview"><header><span className="workflow-avatar">{profileInitials(previewName)}</span><div><strong>BitChat</strong><small>{campaign.sender}</small></div><small className="s">Now</small></header>
              <p>{renderSmsPreview(campaign.body, { first_name: previewName.split(/\s+/)[0], company: recipients[0]?.company }) || 'Your SMS preview will appear here.'}</p><small>{length.format} SMS</small></div>
          </section>
          <section className="workspace-panel workflow-panel"><h2>Credit Summary</h2><dl className="campaign-credit"><div><dt>Recipients</dt><dd>{formatCount(recipients.length)}</dd></div><div><dt>Required</dt><dd className="glass-accent">{formatCount(campaign.body.trim() ? required : 0)}</dd></div><div><dt>Remaining</dt><dd>{formatCount(credits - (campaign.body.trim() ? required : 0))}</dd></div></dl>
            <button type="button" className="btn-outline full" onClick={testMessage} disabled={!campaign.body.trim()}>Send Test SMS</button>
          </section>
        </div>
      </div>
      {error && <p className="dashboard-form-error" role="alert">{error}</p>}
      {wizard && <CampaignWizard campaign={campaign} update={update} contacts={eligible} recipients={recipients} templates={templates} selectTemplate={chooseTemplate} finish={() => save(true)} onClose={() => setWizard(false)} onTest={testMessage} />}
    </section>
  );
}
