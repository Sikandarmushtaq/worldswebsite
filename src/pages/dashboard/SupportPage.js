import { useEffect, useRef, useState } from 'react';
import { ChevronDown, CircleHelp, Mail, MessageSquare, Phone, Plus, Send, X } from 'lucide-react';

const ticketKey = 'bitchat-support-tickets';
const sampleTickets = [
  { id: 4821, subject: 'Toll-Free verification', detail: 'Updated 2h ago', status: 'In Review' },
  { id: 4794, subject: 'CSV phone import', detail: 'Closed Dec 4', status: 'Resolved' },
];

const faqs = [
  ['How long does 10DLC or Toll-Free verification take?', 'Review times vary by registration type and carrier. If a verification request is pending, include the sender number and registration reference in your support ticket.'],
  ['Why was my message blocked with carrier error 30007?', 'Check the delivery log for the carrier response. Include the message ID and sender number in your support ticket so the block can be investigated.'],
  ['How are multi-part SMS segments billed?', 'A long message can use more than one SMS segment. Check the segment estimate in the composer and the recorded credits in your delivery logs.'],
];

function readTickets() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(ticketKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    // The example tickets are still available in browsers without site storage.
  }
  return [];
}

export default function SupportPage() {
  const [tickets, setTickets] = useState(readTickets);
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState('');
  const [ticketError, setTicketError] = useState('');
  const [notice, setNotice] = useState('');
  const ticketDialog = useRef(null);
  const transcript = useRef(null);
  const recentTickets = [...tickets, ...sampleTickets];

  useEffect(() => {
    if (chat.length) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [chat]);

  function sendMessage(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    setChat((current) => [...current, text]);
    setMessage('');
  }

  function createTicket(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const subject = fields.get('subject').trim();
    const description = fields.get('description').trim();
    if (!subject || !description) {
      setTicketError('Enter a subject and tell us what happened.');
      return;
    }
    try {
      const saved = readTickets();
      const id = Math.max(4821, ...saved.map((ticket) => ticket.id)) + 1;
      const next = [{ id, subject, description, detail: 'Saved in this browser', status: 'Draft' }, ...saved];
      window.localStorage.setItem(ticketKey, JSON.stringify(next));
      setTickets(next);
      setNotice(`Ticket #${id} saved in this browser.`);
      form.reset();
      ticketDialog.current.close();
    } catch {
      setTicketError('This browser could not save the ticket.');
    }
  }

  return (
    <section className="workspace-page support-page" aria-labelledby="support-title">
      <header className="workspace-heading">
        <div className="support-title"><span className="support-mark"><CircleHelp size={20} /></span>
          <div><h1 id="support-title" className="page-title">Support</h1><p className="page-sub">Live chat, recent tickets, and direct contact.</p></div>
        </div>
        <button type="button" className="btn-primary" onClick={() => ticketDialog.current.showModal()}><Plus size={16} /> New Ticket</button>
      </header>
      <p className={notice ? 'workspace-notice' : 'sr-only'} role="status">{notice}</p>

      <div className="support-columns">
        <section className="workspace-panel support-chat" aria-labelledby="support-chat-title">
          <header className="workspace-panel-heading"><h2 id="support-chat-title"><MessageSquare size={18} /> Live support</h2><span className="workspace-pill" data-tone="soft">Preview</span></header>
          <div className="support-transcript" ref={transcript} role="log" aria-label="Support conversation" tabIndex={0}>
            <div className="support-bubble"><strong>BitChat Support</strong><p>Hi! How can we help with your SMS workspace today?</p></div>
            {chat.map((text, index) => <div className="support-bubble support-reply" key={index}><strong>You · Preview</strong><p>{text}</p></div>)}
          </div>
          <form className="support-compose" onSubmit={sendMessage}>
            <input aria-label="Support message" placeholder="Write a message..." value={message} onChange={(event) => setMessage(event.target.value)} />
            <button type="submit" className="btn-primary" disabled={!message.trim()}><Send size={15} /> Send</button>
          </form>
        </section>

        <div className="support-aside">
          <section className="workspace-panel" aria-labelledby="recent-tickets-title">
            <header className="workspace-panel-heading"><h2 id="recent-tickets-title">Recent Tickets</h2><small className="s">{recentTickets.length} tickets</small></header>
            <ul className="support-tickets">
              {recentTickets.map(({ id, subject, description, detail, status }) => (
                <li key={id}>
                  {description ? <details><summary>#{id} · {subject}</summary><p>{description}</p></details> : <strong>#{id} · {subject}</strong>}
                  <span className="workspace-pill" data-tone={status === 'Resolved' ? 'lime' : 'soft'}>{status}</span>
                  <small className="s">{detail}</small>
                </li>
              ))}
            </ul>
          </section>
          <section className="workspace-panel support-contact" aria-labelledby="contact-us-title">
            <h2 id="contact-us-title">Contact us</h2>
            <a href="tel:+18885550194"><Phone size={16} /> <span>Phone</span><strong>+1 (888) 555-0194</strong></a>
            <a href="mailto:support@bitchat.io"><Mail size={16} /> <span>Email</span><strong>support@bitchat.io</strong></a>
          </section>
        </div>
      </div>

      <section className="workspace-panel support-faq" aria-labelledby="support-faq-title">
        <header className="workspace-panel-heading"><h2 id="support-faq-title">Frequently Asked Questions</h2><small className="s">Quick answers</small></header>
        {faqs.map(([question, answer]) => <details key={question}>
          <summary>{question}<ChevronDown size={16} aria-hidden="true" /></summary><p>{answer}</p>
        </details>)}
      </section>

      <dialog ref={ticketDialog} className="modal-card dashboard-dialog" aria-labelledby="new-ticket-title" onClose={() => setTicketError('')}>
        <form onSubmit={createTicket}>
          <header className="modal-head"><h2 id="new-ticket-title">New Ticket</h2><button type="button" className="dashboard-dialog-close" aria-label="Close" onClick={() => ticketDialog.current.close()}><X size={20} /></button></header>
          <div className="modal-body">
            <p className="page-sub">Tickets are saved in this browser as drafts.</p>
            <div className="field"><label htmlFor="ticket-subject">Subject</label><input id="ticket-subject" name="subject" required maxLength={120} /></div>
            <div className="field"><label htmlFor="ticket-description">Description</label><textarea id="ticket-description" name="description" required rows={4} /></div>
            {ticketError && <p className="dashboard-form-error" role="alert">{ticketError}</p>}
          </div>
          <footer className="modal-acts"><button type="button" className="btn-outline" onClick={() => ticketDialog.current.close()}>Cancel</button><button type="submit" className="btn-primary">Save ticket</button></footer>
        </form>
      </dialog>
    </section>
  );
}
