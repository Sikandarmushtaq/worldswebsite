import { useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import {
  Building2,
  Cable,
  LayoutDashboard,
  ListPlus,
  MessageSquare,
  Phone,
  ScanSearch,
  Settings,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../../providers/auth/AuthProvider';
import { readTokens } from '../../services/auth/tokenStore';
import { useToast } from '../../components/layout/ToastProvider';
import WorkspaceFrame from '../../components/layout/WorkspaceFrame';
import '../dashboard/workspace.css';
import './admin.css';
import '../../styles/dashboard-reference-late.css';

const navMain = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/organizations', label: 'Organizations', icon: Building2 },
  { to: '/admin/provision', end: true, label: 'New organization', icon: ListPlus },
  { to: '/admin/provision/add-number', label: 'Add Phone Number', icon: Phone },
  { to: '/admin/providers', label: 'Provider Accounts', icon: Cable },
  { to: '/admin/phone-numbers', label: 'Number Inventory', icon: Phone },
  { to: '/admin/number-search', label: 'Number Search', icon: ScanSearch },
  { to: '/admin/number-orders', label: 'Number Orders', icon: ShoppingCart },
  { to: '/admin/messaging', label: 'Messaging Operations', icon: MessageSquare },
];

const navBottom = [{ to: '/admin/account', label: 'Account & Sessions', icon: Settings }];
let welcomedSession;

export default function AdminLayout() {
  const navigate = useNavigate();
  const { account } = useAuth();
  const notify = useToast();
  useEffect(() => {
    const sessionId = readTokens()?.sessionId;
    if (!sessionId || welcomedSession === sessionId) return;
    welcomedSession = sessionId;
    notify(`Welcome, ${account.full_name || account.first_name || account.email || 'Admin'}.`);
  }, [account, notify]);

  return (
    <WorkspaceFrame
      navMain={navMain}
      navBottom={navBottom}
      workspaceName="Admin workspace"
      navLabel="Operations"
      changePasswordPath="/admin/change-password"
      brandTo="/admin"
      brandLabel="BitChat admin"
      storageKey="bitchat-admin-sidebar-pinned"
      searchPlaceholder="Search organizations or owners"
      onSearch={(search) =>
        navigate(`/admin/organizations${search ? `?${new URLSearchParams({ search: search.slice(0, 150) })}` : ''}`)
      }
      contentClassName="relaydesk-admin"
      accountPath="/admin/account"
      loginPath="/admin/login"
      headerActions={
        <Link to="/" className="btn-outline" aria-label="Marketing home">
          Portal
        </Link>
      }
    >
      <Outlet />
    </WorkspaceFrame>
  );
}