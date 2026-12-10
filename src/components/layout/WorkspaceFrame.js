import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Menu, Pin, PinOff, Search, Settings, X } from 'lucide-react';
import { apiSuccessMessage } from '../../services/http/client';
import { useAuth } from '../../providers/auth/AuthProvider';
import { signOut } from '../../services/auth/session';
import { ActionDialog } from '../../pages/admin/adminUi';

function readSidebarPin(storageKey) {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === 'true' || saved === 'false') return saved === 'true';
  } catch {
    // Use the viewport default when browser storage is unavailable.
  }
  return window.innerWidth > 900;
}

function initials(account) {
  const name = account?.full_name || account?.first_name || account?.email || 'U';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2 && parts[0][0] && parts[1][0]) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return String(name).slice(0, 2).toUpperCase();
}

export default function WorkspaceFrame({
  navMain,
  navBottom,
  workspaceName,
  navLabel = 'Workspace',
  changePasswordPath,
  brandTo = '/',
  brandLabel = 'BitChat home',
  storageKey,
  searchPlaceholder,
  searchControl,
  onSearch,
  headerActions,
  accountPath,
  loginPath,
  contentClassName = '',
  children,
  overlay,
}) {
  const { account } = useAuth();
  const { pathname, search } = useLocation();
  const [pinned, setPinned] = useState(() => readSidebarPin(storageKey));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const searchRef = useRef(null);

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
    setMobileNavOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    function onResize() {
      if (window.innerWidth > 900) setMobileNavOpen(false);
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') setMobileNavOpen(false);
    }
    if (!mobileNavOpen) return undefined;
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileNavOpen]);

  function toggleSidebarPin() {
    const next = !pinned;
    setPinned(next);
    try {
      window.localStorage.setItem(storageKey, String(next));
    } catch {
      // The pin still works for the current dashboard session.
    }
  }

  return (
    <div className={`dash-shell${mobileNavOpen ? ' is-nav-open' : ''}`}>
      <button
        type="button"
        className="dash-side-backdrop"
        aria-label="Close navigation"
        tabIndex={mobileNavOpen ? 0 : -1}
        onClick={() => setMobileNavOpen(false)}
      />
      <nav className={`dash-side${pinned ? '' : ' is-collapsed'}`} aria-label="Workspace navigation">
        <Link to={brandTo} className="dash-side-logo dash-brand" aria-label={brandLabel} onClick={() => setMobileNavOpen(false)}>
          <span className="brand-mark" aria-hidden="true" />
          <strong className="side-label">BitChat</strong>
        </Link>
        <div className="dashboard-pin-control">
          <button
            type="button"
            className="dashboard-pin"
            onClick={toggleSidebarPin}
            aria-label={pinned ? 'Unpin sidebar' : 'Pin sidebar'}
            aria-expanded={pinned}
            aria-controls="dashboard-sidebar-links"
            aria-describedby="dashboard-pin-tip"
          >
            {pinned ? <PinOff size={17} aria-hidden="true" /> : <Pin size={17} aria-hidden="true" />}
          </button>
          <span className="dashboard-pin-tip" id="dashboard-pin-tip" role="tooltip">
            {pinned ? 'Collapse to icons and make more room.' : 'Keep the sidebar open with labels.'}
          </span>
        </div>
        <div className="workspace side-label">{workspaceName}</div>
        <div className="dash-nav-block">
          <p className="navlabel side-label">{navLabel}</p>
          <div className="dash-nav-main" id="dashboard-sidebar-links">
            {navMain.map(({ to, end, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                aria-label={label}
                className={({ isActive }) => `glass-nav-link${isActive ? ' on' : ''}`}
                onClick={() => setMobileNavOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="side-label">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
        {navBottom.length > 0 && (
          <div className="side-bottom">
            {navBottom.map(({ to, end, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                aria-label={label}
                className={({ isActive }) => `glass-nav-link${isActive ? ' on' : ''}`}
                onClick={() => setMobileNavOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span className="side-label">{label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="dash-main">
        <header className="dash-top glass-surface">
          <button
            type="button"
            className="dash-menu-btn"
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="dashboard-sidebar-links"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
          <p className="dash-top-title">{workspaceName}</p>
          <form
            className={`dash-search${searchControl ? ' phone-search' : ''}`}
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              onSearch?.(searchRef.current.value.trim(), new FormData(event.currentTarget));
            }}
          >
            {searchControl || <Search size={17} aria-hidden="true" />}
            <input ref={searchRef} type="search" aria-label={searchPlaceholder} name="search" placeholder={searchPlaceholder} />
            <span className="kbd">Ctrl K</span>
          </form>
          <div className="dash-top-actions">
            {headerActions}
            <WorkspaceAccountMenu
              account={account}
              accountPath={accountPath}
              changePasswordPath={changePasswordPath}
              loginPath={loginPath}
            />
          </div>
        </header>

        <main className={`dash-content ${contentClassName}`}>{children}</main>
      </div>
      {overlay}
    </div>
  );
}

function WorkspaceAccountMenu({ account, accountPath, changePasswordPath, loginPath }) {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="dash-account-menu" ref={rootRef}>
      <button
        type="button"
        className="avatar dash-avatar-btn"
        aria-label="Account and sessions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {initials(account)}
      </button>
      {open && (
        <div className="dash-account-popover" role="menu">
          <Link to={accountPath} className="dash-account-item" role="menuitem" onClick={() => setOpen(false)}>
            <Settings size={16} aria-hidden="true" />
            Account &amp; Sessions
          </Link>
          {changePasswordPath && (
            <Link to={changePasswordPath} className="dash-account-item" role="menuitem" onClick={() => setOpen(false)}>
              <KeyRound size={16} aria-hidden="true" />
              Change Password
            </Link>
          )}
          <button
            type="button"
            className="dash-account-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setSignOutOpen(true);
            }}
          >
            <LogOut size={16} aria-hidden="true" />
            Sign Out
          </button>
        </div>
      )}
      {signOutOpen && (
        <ActionDialog
          title="Sign Out"
          description="End this browser session."
          confirm="Sign Out"
          onClose={() => setSignOutOpen(false)}
          onSubmit={async () => apiSuccessMessage(await signOut(false), 'Signed out successfully.')}
          onSuccess={() => navigate(loginPath, { replace: true })}
        />
      )}
    </div>
  );
}