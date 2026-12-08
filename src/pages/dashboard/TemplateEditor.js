import { useRef, useState } from 'react';
import { CircleCheck, CircleHelp, Pencil, Plus } from 'lucide-react';
import WorkflowDialog from './WorkflowDialog';
import { formatOptions, renderSmsPreview, smsFields, smsLength } from './smsTemplates';

export default function TemplateEditor({ template, onSave, onClose }) {
  const [draft, setDraft] = useState(template);
  const [preview, setPreview] = useState(false);
  const [notice, setNotice] = useState('');
  const [guide, setGuide] = useState(false);
  const [error, setError] = useState('');
  const bodyRef = useRef(null);
  const length = smsLength(draft.body, draft.format);

  function insert(value) {
    const cursor = bodyRef.current?.selectionStart ?? draft.body.length;
    const end = bodyRef.current?.selectionEnd ?? cursor;
    setDraft({ ...draft, body: `${draft.body.slice(0, cursor)}${value}${draft.body.slice(end)}` });
    setPreview(false);
    requestAnimationFrame(() => {
      bodyRef.current?.focus();
      bodyRef.current?.setSelectionRange(cursor + value.length, cursor + value.length);
    });
  }

  function save(event) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.body.trim()) {
      setError('Enter a template name and a message.');
      return;
    }
    try {
      onSave({ ...draft, name: draft.name.trim(), body: draft.body.trim() });
      setNotice('Template saved.');
      setError('');
    } catch {
      setError('This browser could not save the template.');
    }
  }

  return (
    <WorkflowDialog title="Template editor" onClose={onClose} className="workflow-dialog template-editor">
      {(closeButton) => <form className="workflow-frame" onSubmit={save}>
        <header className="workflow-header editor-title">
          <label className="template-name-field"><input aria-label="Template name" value={draft.name} maxLength={120} required
            onChange={(event) => setDraft({ ...draft, name: event.target.value })} /><Pencil size={15} /></label>
          {closeButton}
        </header>
        <div className="workflow-toolbar">
          <div className="workflow-buttons">{smsFields.map(([label, value]) => <button type="button" key={value} onClick={() => insert(value)}><Plus size={13} /> {label}</button>)}
            <button type="button" onClick={() => insert(' Reply STOP to opt out.')}>+ STOP Footer</button>
          </div>
          <div className="workflow-buttons">
            <select aria-label="SMS encoding" value={draft.format} onChange={(event) => setDraft({ ...draft, format: event.target.value })}>{formatOptions.map(([value]) => <option key={value}>{value}</option>)}</select>
            <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>Editor</button>
            <button type="button" aria-pressed={preview} onClick={() => setPreview(true)}>Preview</button>
          </div>
        </div>
        <div className="workflow-body workflow-editor-body">
          {guide && <p className="page-sub" id="editor-sms-guide">Personalization fields fill in per recipient. GSM-7 allows up to 160 units in a single message and Unicode allows up to 70.</p>}
          <div className="workspace-panel workflow-message-panel">
            <header><label htmlFor={preview ? undefined : 'template-body'}>{preview ? 'Message preview' : `${length.format === 'UCS-2' ? 'Unicode' : 'Plain-Text'} SMS Body`}</label><small>{draft.body.length} chars · {length.segments} SMS</small></header>
            {preview ? <p className="workflow-preview-text">{renderSmsPreview(draft.body) || 'Your message preview will appear here.'}</p>
              : <textarea id="template-body" ref={bodyRef} value={draft.body} placeholder="Write your SMS template…" onChange={(event) => setDraft({ ...draft, body: event.target.value })} />}
          </div>
        </div>
        <footer className="workflow-footer">
          <p className={error ? 'dashboard-form-error' : 'workflow-notice'} role="status">{error || notice}</p>
          <button type="button" className="btn-outline" aria-expanded={guide} aria-controls={guide ? 'editor-sms-guide' : undefined} onClick={() => setGuide(!guide)}><CircleHelp size={15} /> SMS Guide</button>
          <button type="submit" className="btn-primary"><CircleCheck size={16} /> Save Template</button>
        </footer>
      </form>}
    </WorkflowDialog>
  );
}
