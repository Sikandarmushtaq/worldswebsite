import { MessageSquare } from 'lucide-react';
import { smsLength } from './smsTemplates';

export default function TemplateCard({ template, children }) {
  const length = smsLength(template.body, template.format);
  return (
    <article className="template-card workspace-panel">
      <div className="template-card-message">
        {template.preset ? <small className="template-source"><MessageSquare size={15} /> BitChat</small>
          : <small className="template-count" data-multipart={length.segments > 1}>{template.body.length} chars · {length.segments} SMS</small>}
        <p>{template.body || 'Empty template'}</p>
      </div>
      <div className="template-card-title">
        <h3>{template.name}</h3>
        <span className="workspace-pill" data-tone="soft">{length.segments > 1 ? `${length.segments} SMS` : template.preset || length.format === 'UCS-2' ? length.format : 'SMS'}</span>
        {template.preset && <span className="workspace-pill">BitChat</span>}
      </div>
      <div className="template-card-actions">{children}</div>
    </article>
  );
}
