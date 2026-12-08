import { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { contactSmsStatus } from './workspaceContacts';
import './dashboard-dialog.css';

export function smsCount(text) {
  return `${text.length} / 160 · ${Math.max(1, Math.ceil(text.length / 160))} SMS`;
}

export default function SmsComposer({ senderNumber, recipient, initialBody = '', onClose, onSave }) {
  const dialogRef = useRef(null);
  const [body, setBody] = useState(initialBody);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  function submit(event) {
    event.preventDefault();
    const phone = new FormData(event.currentTarget).get('phone').trim();
    if (!/^\+?\d{7,15}$/.test(phone.replace(/[\s().-]/g, ''))) {
      setError('Enter a valid recipient phone number.');
      return;
    }
    const status = contactSmsStatus(phone);
    if (status && status !== 'Subscribed') {
      setError(status === 'Opted Out' ? 'This contact opted out of SMS.' : 'This contact is pending SMS consent.');
      return;
    }
    if (!body.trim()) return;
    onSave({ phone, body: body.trim() });
    dialogRef.current.close();
  }

  return (
    <dialog ref={dialogRef} className="modal-card dashboard-dialog sms-composer" aria-labelledby="sms-composer-title" onClose={onClose}>
      <form onSubmit={submit}>
        <header className="modal-head">
          <h2 id="sms-composer-title">New SMS</h2>
          <button type="button" className="dashboard-dialog-close" aria-label="Close" onClick={() => dialogRef.current.close()}><X size={20} /></button>
        </header>
        <div className="modal-body">
          <div className="field">
            <label htmlFor="from-num">From</label>
            <select id="from-num" name="sender"><option>{senderNumber}</option></select>
          </div>
          <div className="field">
            <label htmlFor="to-num">To</label>
            <input id="to-num" name="phone" type="tel" placeholder="+1 (555) 000-0000" defaultValue={recipient} required />
          </div>
          <div className="field">
            <div className="dashboard-field-heading">
              <label htmlFor="sms-body">Message</label>
              <small className="s">{smsCount(body)}</small>
            </div>
            <textarea id="sms-body" name="message" rows={4} placeholder="Type your SMS message..." required
              value={body} onChange={(event) => setBody(event.target.value)} />
          </div>
          {error && <p role="alert" className="dashboard-form-error sms-composer-error">{error}</p>}
        </div>
        <footer className="modal-acts">
          <button type="button" className="btn-outline" onClick={() => dialogRef.current.close()}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={!body.trim()}>Send SMS <Send size={15} aria-hidden="true" /></button>
        </footer>
      </form>
    </dialog>
  );
}
