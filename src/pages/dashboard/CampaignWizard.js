import { useState } from 'react';
import { ArrowLeft, ArrowRight, CircleCheck, Copy, FileText, Filter, Search, Send, SlidersHorizontal, Tag, UserRoundCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import TemplateCard from './TemplateCard';
import WorkflowDialog from './WorkflowDialog';
import { smsFields, smsLength } from './smsTemplates';
import { contactLists, contactPhoneKey } from './workspaceContacts';

const steps = ['Recipients', 'Templates', 'Editor', 'Analytics'];
const headlines = ['Select your campaign recipients', 'Choose an SMS template', 'Compose and send your campaign', 'Campaign analytics'];
const audiences = [['all', 'Send to all contacts', Users], ['selected', 'Send to selected contacts', UserRoundCheck], ['filter', 'Send to a contact filter', Filter], ['segment', 'Send to a segment', Tag]];

export default function CampaignWizard({ campaign, update, contacts, recipients, templates, selectTemplate, finish, onClose, onTest }) {
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState(false);
  const [error, setError] = useState('');
  const length = smsLength(campaign.body, campaign.format);
  const included = new Set(recipients.map(({ phone }) => contactPhoneKey(phone)));
  const matching = contacts.filter(({ name, phone }) => `${name} ${phone}`.toLowerCase().includes(query.trim().toLowerCase()));

  function changeStep(index) {
    setStep(index);
    setError('');
  }

  function changeRecipient(phone) {
    const key = contactPhoneKey(phone);
    const selected = campaign.audience === 'selected' ? campaign.selected : [...included];
    update({ audience: 'selected', selected: selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key] });
  }

  function saveCampaign() {
    const failure = finish();
    if (failure) setError(failure);
    else changeStep(3);
  }

  return (
    <WorkflowDialog title={headlines[step]} onClose={onClose} className="workflow-dialog campaign-wizard">
      {(closeButton) => <div className="workflow-frame">
        <header className="workflow-header campaign-progress">
          <h2>{headlines[step]}</h2>{closeButton}
          <ol aria-label="Campaign steps">
            {steps.map((name, index) => <li key={name} data-complete={index < step}>
              <button type="button" aria-current={step === index ? 'step' : undefined} disabled={index >= step || step === 3} onClick={() => changeStep(index)}>{name}</button>
            </li>)}
          </ol>
        </header>

        {step === 0 && <div className="workflow-body campaign-step">
          <div className="audience-options" role="group" aria-label="Audience">
            {audiences.map(([mode, label, Icon]) => <button key={mode} type="button" className="workspace-panel" aria-pressed={campaign.audience === mode} onClick={() => update({ audience: mode })}>
              <span><Icon size={20} /></span>{label}
            </button>)}
          </div>
          {campaign.audience === 'segment' && <label className="campaign-find">Recipient list <select value={campaign.segment} onChange={(event) => update({ segment: event.target.value })}>{contactLists.map((list) => <option key={list}>{list}</option>)}</select></label>}
          {campaign.audience === 'filter' && <label className="campaign-find">Name, company, or tag <input type="search" value={campaign.filter} onChange={(event) => update({ filter: event.target.value })} placeholder="e.g. Loyalty" /></label>}
          <label className="template-search"><Search size={16} /><input aria-label="Search contacts" placeholder="Search in all contacts…" type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="workspace-panel recipient-list">
            {matching.map(({ name, phone }) => <label key={contactPhoneKey(phone)}>
              <input type="checkbox" checked={included.has(contactPhoneKey(phone))} onChange={() => changeRecipient(phone)} />
              <span className="workflow-avatar">{name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')}</span><strong>{name}</strong><span className="s">{phone}</span>
            </label>)}
            {!matching.length && <p className="workspace-empty">No subscribed contacts match your search.</p>}
          </div>
          <p className="page-sub">{recipients.length} eligible {recipients.length === 1 ? 'recipient' : 'recipients'}. Opted-out contacts are excluded.</p>
        </div>}

        {step === 1 && <div className="workflow-body campaign-step">
          <header className="campaign-template-intro"><h3>Your available templates</h3><p className="page-sub">Choose a saved template or open the editor to write your own message.</p></header>
          <div className="template-grid campaign-template-grid">{templates.map((template) => <TemplateCard template={template} key={template.id}>
            <button type="button" className="btn-primary" onClick={() => { selectTemplate(template); changeStep(2); }}><Copy size={14} /> Use this template</button>
          </TemplateCard>)}</div>
        </div>}

        {step === 2 && <>
          <div className="workflow-toolbar"><label className="template-name-field"><input aria-label="Campaign name" value={campaign.name} onChange={(event) => update({ name: event.target.value })} placeholder="Campaign name" /></label>
            <div className="workflow-buttons">{[smsFields[0], smsFields[1], smsFields[3]].map(([label, value]) => <button type="button" key={value} onClick={() => update({ body: campaign.body + value })}>+ {label}</button>)}<span className="workspace-pill" data-tone="soft">{length.format}</span></div>
          </div>
          <div className="workflow-body workflow-editor-body">
            {options && <div className="campaign-schedule"><label htmlFor="wizard-schedule">Schedule (optional)</label><input id="wizard-schedule" type="datetime-local" value={campaign.schedule} onChange={(event) => update({ schedule: event.target.value })} /></div>}
            <div className="workspace-panel workflow-message-panel"><header><label htmlFor="wizard-message">Campaign SMS Message</label><small>{campaign.body.length} chars · {length.segments} SMS</small></header>
              <textarea id="wizard-message" value={campaign.body} onChange={(event) => update({ body: event.target.value })} placeholder="Write your campaign message…" />
            </div>
          </div>
        </>}

        {step === 3 && <div className="workflow-body campaign-step">
          <section className="workspace-panel workflow-analytics">
            <h3><CircleCheck size={19} /> {campaign.name}</h3>
            <p className="page-sub">{campaign.schedule ? 'Schedule saved in this browser.' : 'Draft saved in this browser.'} SMS delivery is offline in this preview.</p>
            <dl><div><dt>Recipients</dt><dd>{recipients.length}</dd></div><div><dt>SMS per recipient</dt><dd>{length.segments}</dd></div><div><dt>Delivered</dt><dd>—</dd></div></dl>
          </section>
        </div>}

        <footer className="workflow-footer">
          {step > 0 && step < 3 && <button type="button" className="btn-outline" onClick={() => changeStep(step - 1)}><ArrowLeft size={14} /> {step === 2 ? 'Templates' : 'Back'}</button>}
          {step === 2 && <button type="button" className="btn-outline" aria-pressed={options} onClick={() => setOptions(!options)}><SlidersHorizontal size={14} /> Options</button>}
          <p className="dashboard-form-error workflow-error" role="alert">{error}</p>
          {step === 0 && <button type="button" className="btn-primary" onClick={() => recipients.length ? changeStep(1) : setError('Select at least one subscribed recipient.')}>Save &amp; Next <ArrowRight size={15} /></button>}
          {step === 1 && <button type="button" className="btn-outline" onClick={() => changeStep(2)}>Ignore this step <ArrowRight size={15} /></button>}
          {step === 2 && <><button type="button" className="btn-outline" onClick={onTest} disabled={!campaign.body.trim()}><Send size={15} /> Receive Test</button><button type="button" className="btn-primary" onClick={saveCampaign}>Finish <ArrowRight size={15} /></button></>}
          {step === 3 && <Link className="btn-primary" to="/dashboard/bulk-sms"><FileText size={15} /> View campaigns</Link>}
        </footer>
      </div>}
    </WorkflowDialog>
  );
}
