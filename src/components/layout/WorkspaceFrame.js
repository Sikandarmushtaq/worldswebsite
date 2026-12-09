import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Zap, Pin, PinOff } from 'lucide-react';

function readSidebarPin(storageKey) {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === 'true' || saved === 'false') return saved === 'true';
  } catch {
    // Use the viewport default when browser storage is unavailable.
  }
  return window.innerWidth > 900;
}

export default function WorkspaceFrame({ navMain, navBottom, workspaceName, brandTo = '/', brandLabel = 'BitChat home', storageKey, searchPlaceholder, searchControl, onSearch, headerActions, contentClassName = '', children, overlay }) {
  const [pinned, setPinned] = useState(() => readSidebarPin(storageKey));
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
    <div className="dash-shell">
      <nav className={`dash-side${pinned ? '' : ' is-collapsed'}`} aria-label="Workspace navigation">
        <div className="dash-brand-row flex items-center justify-between gap-2">
          <Link to={brandTo} className="dash-brand flex min-w-0 items-center gap-3" aria-label={brandLabel}>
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
          <form className={`dash-search${searchControl ? ' phone-search' : ''}`} role="search" onSubmit={(event) => {
            event.preventDefault();
            onSearch?.(searchRef.current.value.trim(), new FormData(event.currentTarget));
          }}>
            {searchControl || <Search size={17} aria-hidden="true" />}
            <input ref={searchRef} type="search" aria-label={searchPlaceholder} name="search" placeholder={searchPlaceholder} />
            <span className="kbd">Ctrl K</span>
          </form>
          <div className="dash-top-actions">
            {headerActions}
          </div>
        </header>

        <main className={`dash-content ${contentClassName}`}>{children}</main>
      </div>
      {overlay}
    </div>
  );
}
