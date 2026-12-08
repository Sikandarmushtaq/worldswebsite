import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, MessageSquare, Send, Files, Users,
  CircleHelp, Settings, Search, LayoutGrid, Zap, Pin, PinOff,
} from 'lucide-react';
import NotificationsMenu from './NotificationsMenu';
import SmsComposer from './SmsComposer';
import './workspace.css';
import './workflow.css';

const navMain = [
  { to: '/dashboard', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { to: '/dashboard/bulk-sms', label: 'Bulk SMS', icon: Send },
  { to: '/dashboard/templates', label: 'Templates', icon: Files },
  { to: '/dashboard/contacts', label: 'Contacts', icon: Users },
];

const navBottom = [
  { to: '/dashboard/support', label: 'Support', icon: CircleHelp },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const sidebarPinKey = 'bitchat-dashboard-sidebar-pinned';

function readSidebarPin() {
  try {
    const saved = window.localStorage.getItem(sidebarPinKey);
    if (saved === 'true' || saved === 'false') return saved === 'true';
  } catch {
    // Use the viewport default when browser storage is unavailable.
  }
  return window.innerWidth > 900;
}

export default function DashboardLayout({ themeSwitch }) {
  const { pathname, state } = useLocation();
  const [smsRecipient, setSmsRecipient] = useState(null);
  const [pinned, setPinned] = useState(readSidebarPin);
  const [senderNumber] = useState(state?.senderNumber || '+1 (320) 301-8050');
  const [workspaceName] = useState(state?.workspaceName || 'SMS workspace');
  const [previewMessages, setPreviewMessages] = useState([]);
  const [notice, setNotice] = useState(null);
  const searchRef = useRef(null);
  const nextMessageId = useRef(0);
  const isMessages = pathname.includes('/messages');

  useEffect(() => {
    document.body.classList.add('app');
    function focusSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener('keydown', focusSearch);
    return () => {
      document.body.classList.remove('app');
      document.removeEventListener('keydown', focusSearch);
    };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function addPreviewMessage({ phone, body, scheduledFor = null }) {
    const message = { phone, body, scheduledFor, id: ++nextMessageId.current, createdAt: new Date() };
    setPreviewMessages((current) => [...current, message]);
  }

  function toggleSidebarPin() {
    const next = !pinned;
    setPinned(next);
    try {
      window.localStorage.setItem(sidebarPinKey, String(next));
    } catch {
      // The pin still works for the current dashboard session.
    }
  }

  return (
    <div className="dash-shell">
      <nav className={`dash-side${pinned ? '' : ' is-collapsed'}`} aria-label="Workspace navigation">
        <div className="dash-brand-row flex items-center justify-between gap-2">
          <Link to="/" className="dash-brand flex min-w-0 items-center gap-3" aria-label="BitChat home">
            <span className="brand-mark !h-10 !w-10 shrink-0"><Zap size={19} fill="currentColor" /></span>
            <span className="side-label min-w-0"><strong className="block text-lg leading-tight">BitChat</strong><small className="s block truncate">{workspaceName}</small></span>
          </Link>
          <div className="dashboard-pin-control">
            <button type="button" className="dashboard-pin" onClick={toggleSidebarPin}
              aria-label={pinned ? 'Unpin sidebar' : 'Pin sidebar'} aria-expanded={pinned}
              aria-controls="dashboard-sidebar-links" aria-describedby="dashboard-pin-tip">
              {pinned ? <PinOff size={17} aria-hidden="true" /> : <Pin size={17} aria-hidden="true" />}
            </button>
            <span className="dashboard-pin-tip" id="dashboard-pin-tip" role="tooltip">
              {pinned ? 'Collapse to icons and make more room.' : 'Keep the sidebar open with labels.'}
            </span>
          </div>
        </div>
        <div className="dash-nav-links" id="dashboard-sidebar-links">
          {navMain.map(({ to, end, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={end} aria-label={label} className={({ isActive }) => `glass-nav-link${isActive ? ' on' : ''}`}>
              <Icon size={18} aria-hidden="true" />
              <span className="side-label">{label}</span>
            </NavLink>
          ))}
          <div className="side-bottom">
            {navBottom.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} aria-label={label} className={({ isActive }) => `glass-nav-link${isActive ? ' on' : ''}`}>
                <Icon size={18} aria-hidden="true" />
                <span className="side-label">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <div className="dash-main">
        <header className="dash-top glass-surface">
          <div className="dash-search">
            <Search size={17} aria-hidden="true" />
            <input ref={searchRef} type="search" aria-label="Search workspace" placeholder="Search messages, contacts, or campaigns" />
            <span className="kbd">Ctrl K</span>
          </div>
          <div className="dash-top-actions">
            {themeSwitch}
            <NotificationsMenu />
            <Link to="/" className="btn-outline gap-2" aria-label="Open home page">
              <LayoutGrid size={16} aria-hidden="true" /> <span className="hidden sm:inline">Portal</span>
            </Link>
          </div>
        </header>

        <main className={`dash-content${isMessages ? ' is-messages' : ''}`}>
          <Outlet context={{ openNewSms: (phone = '', body = '') => setSmsRecipient({ phone, body }), senderNumber, previewMessages, addPreviewMessage }} />
        </main>
      </div>

      {smsRecipient && <SmsComposer senderNumber={senderNumber} recipient={smsRecipient.phone} initialBody={smsRecipient.body} onClose={() => setSmsRecipient(null)} onSave={(message) => {
        addPreviewMessage(message);
        setNotice({ text: 'SMS added to the preview inbox.' });
      }} />}
      <div className={notice ? 'sms-preview-notice' : 'sr-only'} role="status">{notice?.text}</div>
    </div>
  );
}
