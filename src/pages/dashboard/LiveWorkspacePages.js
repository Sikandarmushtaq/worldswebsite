import { Link } from 'react-router-dom';
import { Building2, CircleHelp, KeyRound, ShieldCheck, UserRoundPlus } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { getAccount, getSessions } from '../../auth/session';
import { AccountDetails } from '../admin/AccountPage';
import { Heading, Resource, Status, useResource } from '../admin/adminUi';
import { isOrganizationOwner } from '../admin/ProvisionPage';

export function UserOverview() {
  const { account } = useAuth();
  const sessions = useResource(getSessions);
  return <section className="workspace-page admin-page">
    <Heading title="Messaging Overview" description={`Signed in as ${account.full_name || account.email}.`}><Link className="btn-outline" to="/dashboard/account"><ShieldCheck size={16} /> Account &amp; Sessions</Link>
      {isOrganizationOwner(account) && <Link className="btn-primary" to="/dashboard/users/new"><UserRoundPlus size={16} /> Add Workspace User</Link>}
    </Heading>
    <div className="admin-overview-stats">
      <div className="kpi"><label>Workspaces</label><strong>{account.workspaces?.length ?? 0}</strong></div>
      <div className="kpi"><label>Active Sessions</label><strong>{sessions.data?.sessions?.length ?? '—'}</strong></div>
      <div className="kpi"><label>Account Role</label><strong>{account.role === 'org_owner' ? 'Organization Owner' : 'Workspace User'}</strong></div>
    </div>
    <section className="workspace-panel admin-panel"><h2><Building2 size={17} /> Your Workspaces</h2>
      {account.workspaces?.length ? <ul className="live-workspaces">{account.workspaces.map((workspace) => <li key={workspace.id}><strong>{workspace.name}</strong><Status value={workspace.role} /></li>)}</ul>
        : <p className="s">No workspaces are assigned to your account.</p>}
    </section>
  </section>;
}

export function UserProfile() {
  const profile = useResource(getAccount);
  return <section className="workspace-page admin-page">
    <Heading title="My Profile" description="Your account details from RelayDesk."><Link className="btn-outline" to="/change-password"><KeyRound size={15} /> Change Password</Link></Heading>
    <div className="workspace-panel admin-panel"><Resource resource={profile}>{(user) => <AccountDetails user={user} />}</Resource></div>
  </section>;
}

const features = {
  messages: ['Messages', 'Inbox and message delivery become available when the messaging API is enabled.'],
  'bulk-sms': ['Bulk SMS', 'Campaign creation and delivery require the messaging API.'],
  'bulk-sms/new': ['New Bulk SMS', 'Campaign creation and delivery require the messaging API.'],
  templates: ['Templates', 'Message templates become available when the templates API is enabled.'],
  contacts: ['Contacts', 'Subscriber records become available when the contacts API is enabled.'],
  'contacts/new': ['Add Contact', 'Saving a subscriber requires the contacts API.'],
  support: ['Support', 'For help with your account or workspace, contact your organization owner.'],
  more: ['Workspace Tools', 'Manage your profile and active sessions from Account Settings.'],
};

export function WorkspaceFeaturePage({ feature }) {
  const [title, detail] = features[feature];
  return <section className="workspace-page admin-page">
    <Heading title={title} />
    <div className="workspace-panel admin-panel"><h2><CircleHelp size={17} /> {feature === 'support' ? 'Workspace help' : 'Workspace access'}</h2><p className="s">{detail}</p>
      <Link className="btn-outline" to="/dashboard/account">Account Settings</Link>
    </div>
  </section>;
}
