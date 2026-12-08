import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Megaphone, MessageSquare, ShieldCheck, Wallet } from 'lucide-react';
import './notifications.css';

const notifications = [
  { id: 'inbound', title: 'Inbound SMS • (833) 794-7369', detail: '“Can you confirm order #48291 delivery window?”', time: '4m ago', icon: MessageSquare, tone: 'lime', to: '/dashboard/messages' },
  { id: 'credits', title: 'Low SMS Credits (1,250 left)', detail: 'Balance dipped below your 1,500 credit alert.', time: '40m ago', icon: Wallet, tone: 'amber', to: '/dashboard/settings' },
  { id: 'campaign', title: 'Spring Loyalty Blast Sent', detail: '3,420 delivered at 99.4% carrier rate.', time: '2h ago', icon: Megaphone, tone: 'violet', to: '/dashboard/bulk-sms', campaign: true },
  { id: 'route', title: 'Route +1 (888) 412-0940 Pending', detail: 'Toll-free carrier verification under review.', time: '3h ago', icon: ShieldCheck, tone: 'neutral', to: '/dashboard/settings' },
];

export default function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const [unread, setUnread] = useState(['inbound', 'credits', 'campaign']);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function dismiss(event) {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const visible = notifications.filter((item) => filter === 'All'
    || (filter === 'Unread' && unread.includes(item.id))
    || (filter === 'Campaigns' && item.campaign));

  function follow(id) {
    setUnread((current) => current.filter((item) => item !== id));
    setOpen(false);
  }

  return (
    <div ref={menuRef} className="notifications">
      <button type="button" className="notification-trigger" ref={triggerRef} aria-expanded={open}
        aria-controls={open ? 'notification-dropdown' : undefined} aria-label={`Notifications, ${unread.length} unread`}
        onClick={() => setOpen(!open)}>
        <Bell size={19} aria-hidden="true" />
        {unread.length > 0 && <span aria-hidden="true" />}
      </button>
      {open && (
        <section className="notification-dropdown glass-surface" id="notification-dropdown" aria-labelledby="notification-title">
          <header className="notification-heading">
            <h2 id="notification-title">Notifications</h2>
            {unread.length > 0 && <span className="notification-count">{unread.length} new</span>}
            <button type="button" onClick={() => setUnread([])} disabled={!unread.length}>Mark all read</button>
          </header>
          <div className="notification-filters" role="group" aria-label="Filter notifications">
            {['All', 'Unread', 'Campaigns'].map((item) => (
              <button type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} key={item}>
                {item === 'Unread' ? `Unread (${unread.length})` : item}
              </button>
            ))}
          </div>
          <ul className="notification-list">
            {visible.map(({ id, title, detail, time, icon: Icon, tone, to }) => (
              <li key={id}>
                <Link to={to} onClick={() => follow(id)} className="notification-item" data-unread={unread.includes(id)}>
                  <span className="notification-icon" data-tone={tone}><Icon size={16} aria-hidden="true" /></span>
                  <span className="notification-copy"><strong>{title}</strong><span>{detail}</span><small>{time}</small></span>
                  {unread.includes(id) && <span className="notification-unread" aria-label="Unread" />}
                </Link>
              </li>
            ))}
            {!visible.length && <li className="notification-empty">You’re all caught up.</li>}
          </ul>
          <footer className="notification-footer">
            <Link to="/dashboard/messages" onClick={() => setOpen(false)}>Open Messages Inbox →</Link>
            <Link to="/dashboard/settings" onClick={() => setOpen(false)}>Settings</Link>
          </footer>
        </section>
      )}
    </div>
  );
}
