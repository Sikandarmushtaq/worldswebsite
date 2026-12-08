import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Search, CheckCheck, ChevronLeft, Clock, FileText, Paperclip, Send, Smile, SquarePen, UserRound } from 'lucide-react';
import { smsCount } from './SmsComposer';
import './messages.css';

const tabs = ['All', 'Unread', 'Scheduled'];
const contacts = [
  { name: 'John Stevenson', initials: 'JS', phone: '(855) 909-8918', preview: 'All SMS queues are active and ready.', time: '10:18 AM' },
  { name: 'Sarah Chen', initials: 'SC', phone: '(210) 239-2619', preview: 'Confirmed the webhook payload format.', time: 'Nov 20' },
  { name: 'Marcus Vance', initials: 'MV', phone: '(260) 239-0369', preview: 'Order #3912 delivery confirmed.', time: 'Oct 19' },
  { name: 'Elena Rostova', initials: 'ER', phone: '(385) 402-6077', preview: 'Thanks for the quick status update!', time: 'Oct 19' },
];
const john = contacts[0];
const johnMessages = [
  { id: 'in-1', text: "Hey, quick check—is the SMS gateway ready for tomorrow's scheduled maintenance alert?", time: '10:12 AM' },
  { id: 'out-1', text: 'Hi John, yes—our +1 (320) 301-8050 sender route is verified and queued for 9:00 AM EST.', time: '10:15 AM', outgoing: true, by: 'Sent by john' },
  { id: 'in-2', text: "Perfect. Reminder from John Stevenson: all SMS queues are active and ready for tomorrow's batch.", time: '10:18 AM' },
];

function phoneKey(phone) {
  return phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
}

const formatTime = (date) => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export default function MessagesPage() {
  const { openNewSms, senderNumber, previewMessages, addPreviewMessage } = useOutletContext();
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(phoneKey(john.phone));
  const [threadOpen, setThreadOpen] = useState(false);
  const [unread, setUnread] = useState(() => contacts.slice(0, 3).map(({ phone }) => phoneKey(phone)));
  const [drafts, setDrafts] = useState({});
  const [showContact, setShowContact] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [sendError, setSendError] = useState('');
  const chatBodyRef = useRef(null);
  const draft = drafts[active] || '';
  const threads = new Map(contacts.map((contact) => [phoneKey(contact.phone), { ...contact, messages: [] }]));

  for (const message of previewMessages) {
    const key = phoneKey(message.phone);
    const contact = threads.get(key) || { name: message.phone, phone: message.phone, initials: 'SMS', messages: [] };
    contact.messages.push(message);
    threads.set(key, { ...contact, preview: message.body, time: message.scheduledFor ? 'Scheduled' : formatTime(message.createdAt) });
  }

  const contact = threads.get(active);
  const shown = [...threads].filter(([id, item]) => {
    const matchesTab = tab === 'All' || (tab === 'Unread' && unread.includes(id))
      || (tab === 'Scheduled' && item.messages.some((message) => message.scheduledFor));
    return matchesTab && `${item.name} ${item.phone} ${item.preview}`.toLowerCase().includes(query.trim().toLowerCase());
  });
  const original = contacts.find((item) => item.phone === contact.phone);
  const seed = original === john ? johnMessages
    : original ? [{ id: 'seed', text: original.preview, time: original.time }] : [];
  const messages = [...seed, ...contact.messages.map((message) => ({
    id: message.id, text: message.body, outgoing: true,
    time: message.scheduledFor ? `Scheduled · ${message.scheduledFor.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}` : formatTime(message.createdAt),
    by: message.scheduledFor ? null : 'Preview',
  }))];
  const canMarkRead = unread.includes(active);

  useEffect(() => {
    const body = chatBodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [active, threadOpen, messages.length]);

  function setDraft(value) {
    setDrafts((values) => ({ ...values, [active]: value }));
  }

  function pick(id) {
    setActive(id);
    setThreadOpen(true);
    setShowContact(false);
    setScheduleOpen(false);
    setSendError('');
  }

  function send(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    const value = new FormData(event.currentTarget).get('schedule');
    const scheduledFor = value ? new Date(value) : null;
    if (scheduleOpen && !(scheduledFor?.getTime() > Date.now())) {
      setSendError('Choose a time in the future.');
      return;
    }
    addPreviewMessage({ phone: contact.phone, body: draft.trim(), scheduledFor });
    setDraft('');
    setScheduleOpen(false);
    setSendError('');
  }

  return (
    <div className={`msg-layout reference-inbox${threadOpen ? ' thread-open' : ''}`}>
      <aside className="msg-list-col" aria-label="Inbox conversations">
        <div className="inbox-head">
          <div className="inbox-heading">
            <h1>Inbox {unread.length > 0 && <span className="inbox-unread-count">{unread.length} unread</span>}</h1>
            <button type="button" className="btn-primary" onClick={() => openNewSms()}><SquarePen size={14} /> New SMS</button>
          </div>
          <div className="inbox-search">
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label="Search conversations" placeholder="Search conversations…" value={query}
              onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="inbox-tabs" role="group" aria-label="Filter conversations">
            {tabs.map((item) => <button type="button" key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}
          </div>
        </div>
        <div className="conv-scroll">
          {shown.map(([id, item]) => (
            <button type="button" key={id} className={`conv-item${active === id ? ' on' : ''}`} aria-pressed={active === id} onClick={() => pick(id)}>
              <span className="av">{item.initials}</span>
              <span className="conv-meta">
                <span className="conv-top"><strong>{item.name}</strong><time>{item.time}</time></span>
                <small className="s block">{item.phone}</small>
                <small className="conv-excerpt">{item.preview}</small>
              </span>
              {unread.includes(id) && <span className="conv-unread" aria-label="Unread" />}
            </button>
          ))}
          {!shown.length && <p className="inbox-empty" role="status">No conversations found.</p>}
        </div>
        <footer className="inbox-foot"><span>From: {senderNumber}</span><span className="glass-accent">● 1,250 left</span></footer>
      </aside>

      <section className="msg-chat-col" aria-label={`Conversation with ${contact.name}`}>
        <header className="chat-head">
          <div className="chat-contact">
            <button type="button" className="inbox-back btn-outline" aria-label="Back to inbox" onClick={() => setThreadOpen(false)}><ChevronLeft size={18} /></button>
            <span className="av">{contact.initials}</span>
            <div>
              <div className="chat-contact-name"><h2>{contact.name}</h2><span className="chat-active">● Active</span></div>
              <small className="s">{contact.phone}{contact.initials !== 'SMS' && ' · Opted in'}</small>
            </div>
          </div>
          <div className="chat-actions">
            <button type="button" className="btn-outline" disabled={!canMarkRead}
              onClick={() => setUnread((current) => current.filter((id) => id !== active))}><CheckCheck size={15} /> Mark Read</button>
            <button type="button" className="btn-outline" aria-expanded={showContact} onClick={() => setShowContact(!showContact)}>
              <UserRound size={14} /> View Contact
            </button>
          </div>
        </header>
        {showContact && <div className="chat-contact-details"><strong>{contact.name}</strong><span>{contact.phone}</span></div>}

        <div className="chat-body" ref={chatBodyRef}>
          {active === phoneKey(john.phone) && <div className="msg-date"><span>Nov 22, 2026</span></div>}
          {messages.map(({ id, text, time, outgoing, by }) => (
            <div key={id} className={`chat-message${outgoing ? ' outgoing' : ''}`}>
              <div className={`msg-bubble${outgoing ? ' me' : ''}`}>{text}</div>
              <div className="bubble-meta">{by && `${by} • `}{time}{outgoing && by && <CheckCheck size={13} aria-hidden="true" />}</div>
            </div>
          ))}
        </div>

        <form className="chat-compose" onSubmit={send}>
          <textarea aria-label={`Reply to ${contact.name}`} placeholder={`Type an SMS reply to ${contact.name}…`}
            value={draft} onChange={(event) => setDraft(event.target.value)} />
          {scheduleOpen && <div className="reply-schedule"><label htmlFor="reply-schedule">Schedule for</label><input id="reply-schedule" name="schedule" type="datetime-local" required /></div>}
          {sendError && <p className="reply-error" role="alert">{sendError}</p>}
          <div className="compose-foot">
            <div className="chat-toolbar">
              <button type="button" disabled title="Attachments are unavailable for SMS" aria-label="Attach file (unavailable for SMS)"><Paperclip size={16} /></button>
              <button type="button" aria-label="Add a smile emoji" onClick={() => setDraft(`${draft}🙂`)}><Smile size={16} /></button>
              <button type="button" aria-label="Insert reply template" onClick={() => setDraft(`${draft ? `${draft}\n` : ''}Thanks for reaching out. We’ll get back to you shortly.`)}><FileText size={16} /></button>
              <button type="button" className="compose-schedule" aria-pressed={scheduleOpen} onClick={() => { setScheduleOpen(!scheduleOpen); setSendError(''); }}>
                <Clock size={15} /> Schedule
              </button>
            </div>
            <div className="compose-send"><span className="s">{smsCount(draft)}</span>
              <button type="submit" className="btn-primary" disabled={!draft.trim()}>{scheduleOpen ? 'Schedule SMS' : 'Send SMS'} <Send size={15} /></button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
