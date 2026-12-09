import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Send, Files, Users, CircleHelp, Settings, LayoutGrid, UserRoundPlus, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import CountryCodeOptions from '../../components/inputs/CountryCodeOptions';
import WorkspaceFrame from '../../components/layout/WorkspaceFrame';
import { isOrganizationOwner } from '../admin/ProvisionPage';
import { normalizePhoneSearch, phoneSearchCountry } from './recipientNumber';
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

export default function DashboardLayout({ themeSwitch }) {
  const { account } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const country = phoneSearchCountry(new URLSearchParams(search).get('phoneCountry'));
  const links = isOrganizationOwner(account) ? [...navMain,
    { to: '/dashboard/messaging-policy', label: 'Messaging Consent', icon: ShieldCheck },
    { to: '/dashboard/users/new', label: 'Add Workspace User', icon: UserRoundPlus },
  ] : navMain;

  return <WorkspaceFrame navMain={links} navBottom={navBottom} workspaceName={account?.workspaces?.[0]?.name || 'Workspace'}
    storageKey="bitchat-dashboard-sidebar-pinned"
    contentClassName={pathname === '/dashboard/messages' ? 'is-messages' : ''}
    searchPlaceholder="Search conversations"
    searchControl={<select key={country} name="phoneCountry" aria-label="Country code for conversation search" defaultValue={country}>
      <CountryCodeOptions />
    </select>}
    onSearch={(value, form) => {
      const selectedCountry = phoneSearchCountry(form.get('phoneCountry'));
      const term = normalizePhoneSearch(value, selectedCountry);
      const query = new URLSearchParams({ ...(term && { search: term }), ...(selectedCountry !== 'PK' && { phoneCountry: selectedCountry }) }).toString();
      navigate(query ? `/dashboard/messages?${query}` : '/dashboard/messages');
    }}
    headerActions={<>{themeSwitch}<Link to="/" className="btn-outline gap-2" aria-label="Open home page"><LayoutGrid size={16} aria-hidden="true" /> <span className="hidden sm:inline">Portal</span></Link></>}>
    <Outlet />
  </WorkspaceFrame>;
}
