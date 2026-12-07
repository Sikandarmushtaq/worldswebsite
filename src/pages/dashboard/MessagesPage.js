import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Search,
  Plus,
  Send,
  Phone,
  Paperclip,
  Smile,
  FileText,
  Clock,
  Star,
  Info,
  CheckCheck,
  ChevronLeft,
} from 'lucide-react';
import gsap from 'gsap';

const tabs = ['All', 'Unread', 'Scheduled'];

const contacts = [
  {
    id: 'js',
    av: 'JS',
    name: 'John Stevenson',
    phone: '+1 (929) 655-0922',
    preview: 'Sounds good. 👍 We will confirm the shipment…',
    time: 'Just now',
    unread: true,
  },
  {
    id: 'sc',
    av: 'SC',
    name: 'Sarah Chen',
    phone: '+1 (470) 399-0112',
    preview: 'Thanks! Received the code.',
    time: '3:18 PM',
  },
  {
    id: 'du',
    av: 'DU',
    name: 'Delivery Update',
    phone: '+1 (212) 555-0182',
    preview: 'Arriving today by 9–10 AM.',
    time: '3:18 PM',
    unread: true,
  },
  {
    id: 'su',
    av: 'SU',
    name: 'Subscriber',
    phone: '+1 (213) 555-0170',
    preview: 'When does the new program launch?',
    time: 'Mon',
    unread: true,
  },
];

const seedMsgs = [
  { id: 1, me: false, text: "Hi! I'd like to know more about the new program you mentioned in your last SMS.", time: '10:02 AM' },
  { id: 2, me: true, text: 'Of course! The new program starts next Monday — I can send you the full details and a quick signup link.', time: '10:04 AM', by: 'Haseeb' },
  { id: 3, me: false, text: "That would be great. I'm mostly interested in pricing and what's included.", time: '10:05 AM' },
  { id: 4, me: true, text: 'Pricing starts at $49/mo and includes unlimited SMS to your list, templates, and inbox.', time: '10:07 AM', by: 'Haseeb' },
  { id: 'd1', date: true, text: 'Nov 22, 2026' },
  { id: 5, me: false, text: 'Yes please. Also, when does the new program launch?', time: '10:08 AM' },
];

function MessagesPage() {
  const pageRef = useRef(null);
  const { openNewSms } = useOutletContext() || {};
  const [tab, setTab] = useState('All');

  useEffect(() => {
    const root = pageRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.from(root.querySelectorAll('.msg-list-col, .msg-chat-col'), {
      y: 12,
      opacity: 0,
      stagger: 0.08,
      duration: 0.4,
      clearProps: 'all',
    });
  }, []);
  const [active, setActive] = useState('js');
  const [threadOpen, setThreadOpen] = useState(false);
  const [msgs, setMsgs] = useState(seedMsgs);
  const [draft, setDraft] = useState('');

  const activeContact = contacts.find((c) => c.id === active) || contacts[0];

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const id = Date.now();
    setMsgs((m) => [...m, { id, me: true, text, time: 'Just now', by: 'You' }]);
    setDraft('');
    requestAnimationFrame(() => {
      const el = pageRef.current?.querySelector('.msg-bubble.me:last-of-type');
      if (el && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.from(el, { y: 20, scale: 0.9, opacity: 0, duration: 0.4, ease: 'back.out(2)' });
      }
    });
  };

  const pick = (id) => {
    setActive(id);
    setThreadOpen(true);
    if (!pageRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    pageRef.current.querySelectorAll('.msg-bubble').forEach((el, i) => {
      gsap.from(el, { y: 10, opacity: 0, delay: i * 0.04, duration: 0.35, clearProps: 'all' });
    });
  };

  return (
    <div ref={pageRef} className={`msg-layout${threadOpen ? ' thread-open' : ''}`}>
      <aside className="msg-list-col">
        <div className="inbox-head">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h2 className="page-title" style={{ fontSize: 18 }}>
              Inbox <span className="status-pill" style={{ fontSize: 10, marginLeft: 6 }}>3 unread</span>
            </h2>
            <button type="button" className="btn-primary" style={{ padding: '8px 12px', fontSize: 13 }} onClick={() => openNewSms?.()}>
              <Plus size={16} /> New SMS
            </button>
          </div>
          <div className="input-wrap" style={{ marginTop: 12 }}>
            <input type="search" placeholder="Search conversations..." style={{ paddingLeft: 14, width: '100%' }} />
            <Search className="input-icon" size={16} />
          </div>
          <div className="inbox-tabs">
            {tabs.map((t) => (
              <button key={t} type="button" className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="conv-scroll">
          {contacts.map((c) => (
            <button type="button" key={c.id} className={`conv-item ${active === c.id ? 'on' : ''}`} onClick={() => pick(c.id)}>
              <span className="av">{c.av}</span>
              <span className="conv-meta">
                <span className="conv-top">
                  <strong>{c.name}</strong>
                  <span className="s">{c.time}</span>
                </span>
                <small className="s" style={{ display: 'block' }}>
                  {c.phone}
                </small>
                <small className="s" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {c.preview}
                </small>
              </span>
              {c.unread && (
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'var(--blue)',
                    flexShrink: 0,
                    marginTop: 6,
                  }}
                />
              )}
            </button>
          ))}
        </div>
        <div className="inbox-foot">
          <span>
            From: <strong>+1 (320) 301-8050</strong>
          </span>
          <span>
            <span style={{ color: 'var(--green)' }}>● </span>1,250 credits left
          </span>
        </div>
      </aside>

      <section className="msg-chat-col">
        <header className="chat-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="inbox-back btn-outline !p-2" aria-label="Back to inbox" onClick={() => setThreadOpen(false)}>
              <ChevronLeft size={18} />
            </button>
            <span className="av">{activeContact.av}</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong>{activeContact.name}</strong>
                <span className="status-pill">Active</span>
              </div>
              <small className="s">{activeContact.phone} · Opted in</small>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <button type="button" className="btn-outline" style={{ padding: '8px 12px', display: 'flex', gap: 6, alignItems: 'center' }}>
              <Phone size={16} color="var(--green)" /> Call
            </button>
            <button type="button" className="btn-outline" style={{ padding: 8 }}>
              <Search size={16} />
            </button>
            <button type="button" className="btn-outline" style={{ padding: 8 }}>
              <Info size={16} />
            </button>
            <button type="button" className="btn-outline" style={{ padding: 8 }}>
              <Star size={16} />
            </button>
          </div>
        </header>

        <div className="chat-body">
          {msgs.map((m) =>
            m.date ? (
              <div key={m.id} className="msg-date">
                {m.text}
              </div>
            ) : (
              <div key={m.id} className={`msg-bubble ${m.me ? 'me' : ''}`}>
                {m.text}
                <small>
                  {m.me ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      Sent by {m.by} <CheckCheck size={12} />
                    </span>
                  ) : (
                    m.time
                  )}
                </small>
              </div>
            )
          )}
        </div>

        <footer className="chat-compose">
          <div className="chat-toolbar">
            <button type="button" aria-label="Attach">
              <Paperclip size={18} />
            </button>
            <button type="button" aria-label="Emoji">
              <Smile size={18} />
            </button>
            <button type="button" aria-label="Template">
              <FileText size={18} />
            </button>
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Type an SMS reply to ${activeContact.name}...`}
          />
          <div className="compose-foot">
            <label className="compose-schedule">
              <input type="checkbox" /> <Clock size={14} /> Schedule
            </label>
            <span className="s">
              {draft.length} / 160 · {Math.max(1, Math.ceil(draft.length / 160))} SMS
            </span>
            <button type="button" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={send}>
              Send SMS <Send size={16} />
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default MessagesPage;
