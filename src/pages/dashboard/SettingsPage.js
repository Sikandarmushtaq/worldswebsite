import { useState } from 'react';
import { CircleCheck, Clock, Plus } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import WorkflowDialog from './WorkflowDialog';
import { formatCount } from './bulkCampaigns';
import { contactPhoneKey } from './workspaceContacts';
import { profileInitials, readWorkspaceSettings, saveWorkspaceSettings } from './workspaceSettings';

export default function SettingsPage() {
  const { senderNumber } = useOutletContext();
  const [settings, setSettings] = useState(readWorkspaceSettings);
  const [popup, setPopup] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { credits, autoTopUp, pendingNumbers, profile } = settings;

  function open(type) {
    setError('');
    setPopup(type);
  }

  function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    try {
      if (popup === 'credit') {
        const amount = Number(fields.get('credits'));
        if (![500, 1000, 2500].includes(amount)) throw new Error('Choose a credit amount.');
        setSettings(saveWorkspaceSettings({ credits: readWorkspaceSettings().credits + amount }));
        setNotice(`${formatCount(amount)} preview credits added.`);
      } else {
        const phone = fields.get('phone').trim();
        if (!/^\+?\d{7,15}$/.test(phone.replace(/[\s().-]/g, ''))) throw new Error('Enter a valid sender phone number.');
        const numbers = readWorkspaceSettings().pendingNumbers;
        if ([senderNumber, ...numbers].some((number) => contactPhoneKey(number) === contactPhoneKey(phone))) throw new Error('This sender number is already listed.');
        setSettings(saveWorkspaceSettings({ pendingNumbers: [...numbers, phone] }));
        setNotice('Sender request saved locally. Carrier verification is offline in this preview.');
      }
      setPopup(null);
    } catch (failure) {
      setError(failure.name === 'QuotaExceededError' ? 'This browser could not save the change.' : failure.message);
    }
  }

  function toggleAutoTopUp() {
    try {
      setSettings(saveWorkspaceSettings({ autoTopUp: !autoTopUp }));
      setNotice(`Auto-top-up preference saved. Automatic purchases are offline in this preview.`);
    } catch {
      setNotice('This browser could not save the preference.');
    }
  }

  return (
    <section className="workspace-page" aria-labelledby="workspace-settings-title">
      <header className="workspace-heading"><div><h1 id="workspace-settings-title" className="page-title">Workspace Settings</h1><p className="page-sub">Manage verified SMS sender numbers, credit balance, and carrier opt-out rules.</p></div>
        <button type="button" className="btn-primary" onClick={() => open('credit')}>Top Up Credits</button></header>
      {notice && <p className="workspace-notice" role="status">{notice}</p>}
      <div className="campaign-columns">
        <section className="workspace-panel workflow-panel">
          <div className="workflow-panel-heading"><div><h2>Active Sender Numbers</h2><p className="page-sub">10DLC and Toll-Free numbers provisioned for this workspace.</p></div>
            <button className="btn-outline" type="button" onClick={() => open('number')}><Plus size={14} /> Request Number</button></div>
          <ul className="settings-senders">
            <li><div><strong>{senderNumber}</strong><small>10DLC Local · Primary outbound &amp; two-way</small></div><span className="workspace-pill" data-tone="lime"><CircleCheck size={13} /> Active</span></li>
            {pendingNumbers.map((number) => <li key={number}><div><strong>{number}</strong><small>Toll-Free · Carrier verification in review</small></div><span className="workspace-pill settings-pending"><Clock size={13} /> Pending</span></li>)}
          </ul>
        </section>
        <div className="campaign-stack">
          <section className="workspace-panel workflow-panel settings-profile-summary">
            {profile.photo ? <img className="workflow-avatar" src={profile.photo} alt="" /> : <span className="workflow-avatar">{profileInitials(profile.name)}</span>}
            <div><h2>{profile.name}</h2><p className="page-sub">{profile.role} · {profile.email}</p></div><Link className="btn-outline" to="/dashboard/settings/profile">Edit Profile</Link>
          </section>
          <section className="workspace-panel workflow-panel settings-credit-panel"><h2>SMS Credits &amp; Opt-Out</h2>
            <div className="settings-credit-row"><div><small>Remaining Balance</small><strong>{formatCount(credits)} credits</strong></div>
              <button type="button" role="switch" aria-label="Auto-top-up" aria-checked={autoTopUp} className="workspace-pill" data-tone="soft" onClick={toggleAutoTopUp}>Auto-top-up {autoTopUp ? 'On' : 'Off'}</button></div>
            <div className="settings-opt-out"><div><strong>Automatic STOP Handling</strong><small>Enabled</small></div><p>Contacts marked as opted out are excluded from Bulk SMS audiences.</p></div>
          </section>
        </div>
      </div>
      {popup && <WorkflowDialog title={popup === 'credit' ? 'Top Up Credits' : 'Request Number'} onClose={() => setPopup(null)} className="modal-card dashboard-dialog">
        {(closeButton) => <form onSubmit={save}>
          <header className="modal-head"><h2>{popup === 'credit' ? 'Top Up Credits' : 'Request Number'}</h2>{closeButton}</header>
          <div className="modal-body">
            <p className="page-sub">{popup === 'credit' ? 'Add preview credits locally. No payment will be collected.' : 'Save a preview sender request. No number will be provisioned.'}</p>
            {popup === 'credit' ? <div className="field"><label htmlFor="credit-amount">Credit amount</label><select id="credit-amount" name="credits"><option value="500">500 credits</option><option value="1000">1,000 credits</option><option value="2500">2,500 credits</option></select></div>
              : <div className="field"><label htmlFor="request-number">Sender phone number</label><input id="request-number" name="phone" type="tel" required placeholder="+1 (555) 000-0000" /></div>}
            {error && <p className="dashboard-form-error" role="alert">{error}</p>}
          </div>
          <footer className="modal-acts"><button type="submit" className="btn-primary">{popup === 'credit' ? 'Add preview credits' : 'Save request'}</button></footer>
        </form>}
      </WorkflowDialog>}
    </section>
  );
}
