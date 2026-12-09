import { useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Building2, Cable, LayoutDashboard, LayoutGrid, ListPlus, MessageSquare, Phone, ScanSearch, Settings, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { readTokens } from '../../auth/tokenStore';
import { useToast } from '../../components/layout/ToastProvider';
import WorkspaceFrame from '../../components/layout/WorkspaceFrame';
import './admin.css';

const navMain = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/organizations', label: 'Organizations', icon: Building2 },
  { to: '/admin/provision', label: 'User Provisioning', icon: ListPlus },
  { to: '/admin/providers', label: 'Provider Accounts', icon: Cable },
  { to: '/admin/phone-numbers', label: 'Number Inventory', icon: Phone },
  { to: '/admin/number-search', label: 'Number Search', icon: ScanSearch },
  { to: '/admin/number-orders', label: 'Number Orders', icon: ShoppingCart },
  { to: '/admin/messaging', label: 'Messaging Operations', icon: MessageSquare },
];

const navBottom = [{ to: '/admin/account', label: 'Account & Sessions', icon: Settings }];
let welcomedSession;

export default function AdminLayout({ themeSwitch }) {
  const navigate = useNavigate();
  const { account } = useAuth();
  const notify = useToast();
  useEffect(() => {
    const sessionId = readTokens()?.sessionId;
    if (!sessionId || welcomedSession === sessionId) return;
    welcomedSession = sessionId;
    notify(`Welcome, ${account.full_name || account.first_name || account.email || 'Admin'}.`);
  }, [account, notify]);

  return <WorkspaceFrame navMain={navMain} navBottom={navBottom} workspaceName="Admin workspace" brandTo="/admin" brandLabel="BitChat admin"
    storageKey="bitchat-admin-sidebar-pinned" searchPlaceholder="Search organizations or owners"
    onSearch={(search) => navigate(`/admin/organizations${search ? `?${new URLSearchParams({ search: search.slice(0, 150) })}` : ''}`)}
    contentClassName="relaydesk-admin" headerActions={<>
      <Link className="admin-mode" to="/admin/account" aria-label="Admin account"><ShieldCheck size={16} /><span>Admin</span></Link>
      {themeSwitch}<Link to="/" className="btn-outline gap-2" aria-label="Marketing home"><LayoutGrid size={16} /><span className="hidden sm:inline">Portal</span></Link>
    </>}><Outlet /></WorkspaceFrame>;
}

