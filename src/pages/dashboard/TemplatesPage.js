import { useState } from 'react';
import { Bot, ChevronDown, CircleHelp, FileText, Plus, Search, Tag, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadCsv } from './bulkCampaigns';
import { formatOptions, readTemplates, storeTemplate } from './smsTemplates';
import TemplateCard from './TemplateCard';
import TemplateEditor from './TemplateEditor';
import WorkflowDialog from './WorkflowDialog';

const typeOptions = [['All Types', Search], ['Automated', Bot], ['One-Shot', Zap]];
const groups = ['All Templates', 'BitChat Presets', 'Your Templates'];
const inGroup = (template, group) => group === groups[0] || Boolean(template.preset) === (group === groups[1]);

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(readTemplates);
  const [type, setType] = useState('All Types');
  const [group, setGroup] = useState(groups[0]);
  const [tag, setTag] = useState('All Tags');
  const [query, setQuery] = useState('');
  const [popup, setPopup] = useState(null);
  const [editing, setEditing] = useState(null);
  const [createError, setCreateError] = useState('');
  const tags = [...new Set(templates.flatMap((template) => template.tag ? [template.tag] : []))];
  const visible = templates.filter((template) => inGroup(template, group) && (type === 'All Types' || template.type === type)
    && (tag === 'All Tags' || template.tag === tag) && `${template.name} ${template.body}`.toLowerCase().includes(query.trim().toLowerCase()));

  function create(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim();
    if (!name) {
      setCreateError('Enter a template name.');
      return;
    }
    setPopup(null);
    setEditing({ id: window.crypto.randomUUID(), name, format: fields.get('format'), type: 'One-Shot', body: '' });
  }

  function exportVisible(event) {
    downloadCsv('bitchat-sms-templates.csv', [['Name', 'Format', 'Message'], ...visible.map(({ name, format, body }) => [name, format, body])]);
    event.currentTarget.closest('details').open = false;
  }

  return (
    <section className="templates-page" aria-label="SMS templates">
      <aside className="template-filters" aria-label="Template filters">
        <div><h2>Types</h2>{typeOptions.map(([name, Icon]) => <button type="button" key={name} aria-pressed={type === name} onClick={() => setType(name)}><Icon size={15} /> {name}<small>{templates.filter((item) => name === 'All Types' || item.type === name).length}</small></button>)}</div>
        <div><label htmlFor="template-tag"><Tag size={14} /> Tags</label><select id="template-tag" value={tag} onChange={(event) => setTag(event.target.value)}>{['All Tags', ...tags].map((item) => <option key={item}>{item}</option>)}</select></div>
        <div><h2>Templates</h2>{groups.map((name) => <button type="button" key={name} aria-pressed={group === name} onClick={() => setGroup(name)}><FileText size={15} /> {name}<small>{templates.filter((item) => inGroup(item, name)).length}</small></button>)}</div>
      </aside>
      <div className="template-library">
        <header className="template-toolbar">
          <h1><FileText size={17} /> {visible.length} {visible.length === 1 ? 'Template' : 'Templates'}</h1>
          <label className="template-search"><Search size={15} /><input aria-label="Search templates" placeholder="Search templates…" type="search" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="workspace-actions">
            <button type="button" className="btn-outline" onClick={() => setPopup('guide')}><CircleHelp size={15} /> Documentation</button>
            <button type="button" className="btn-primary" onClick={() => { setCreateError(''); setPopup('new'); }}><Plus size={16} /> New Template</button>
            <details className="template-actions-menu"><summary>Actions <ChevronDown size={14} /></summary><button type="button" onClick={exportVisible}>Export templates</button></details>
          </div>
        </header>
        <div className="template-grid">
          {visible.map((template) => <TemplateCard key={template.id} template={template}>
            <Link className="workspace-link" to="/dashboard/bulk-sms/new" state={{ templateId: template.id, openWizard: true }}>Use in Campaign →</Link>
            <button type="button" className="btn-outline" onClick={() => setEditing(template)}>Open Editor</button>
          </TemplateCard>)}
          {!visible.length && <p className="workspace-empty">No templates match your filters.</p>}
        </div>
      </div>
      {popup === 'new' && <WorkflowDialog title="Create a New Template" onClose={() => setPopup(null)} className="modal-card dashboard-dialog">
        {(closeButton, close) => <form onSubmit={create}>
          <header className="modal-head"><div><h2>Create a New Template</h2><p className="page-sub">Name your SMS template and choose its encoding format.</p></div>{closeButton}</header>
          <div className="modal-body"><div className="field"><label htmlFor="new-template-name">Name</label><input id="new-template-name" name="name" required maxLength={120} placeholder="Order Shipped Update" /></div>
            <div className="field"><label htmlFor="new-template-format">Format <small className="s">(can be changed afterwards)</small></label><select id="new-template-format" name="format">{formatOptions.map(([value, label]) => <option value={value} key={value}>{value} · {label}</option>)}</select></div>
            {createError && <p className="dashboard-form-error" role="alert">{createError}</p>}</div>
          <footer className="modal-acts"><button type="button" className="btn-outline" onClick={close}>Cancel</button><button type="submit" className="btn-primary">Create Template →</button></footer>
        </form>}
      </WorkflowDialog>}
      {popup === 'guide' && <WorkflowDialog title="SMS template documentation" onClose={() => setPopup(null)} className="modal-card dashboard-dialog">
        {(closeButton) => <><header className="modal-head"><h2>SMS Template Guide</h2>{closeButton}</header><div className="modal-body"><p>Use fields such as {'{{first_name}}'} to personalize a message. Preview the rendered text before saving.</p><p className="mt-3">GSM-7 supports up to 160 units in one segment. Unicode starts at 70 units. Multipart messages use smaller segments.</p></div></>}
      </WorkflowDialog>}
      {editing && <TemplateEditor template={editing} onSave={(template) => setTemplates(storeTemplate(template))} onClose={() => setEditing(null)} />}
    </section>
  );
}
