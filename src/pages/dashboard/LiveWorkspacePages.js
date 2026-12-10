import { Link } from 'react-router-dom';
import { KeyRound, ShieldCheck, UserRoundPlus } from 'lucide-react';
import { useAuth } from '../../auth/AuthProvider';
import { getAccount, getSessions } from '../../auth/session';
import { AccountDetails } from '../admin/AccountPage';
import { DataTable, Heading, Resource, Status, useResource } from '../admin/adminUi';
import { isOrganizationOwner } from '../admin/ProvisionPage';

export function UserOverview() {
  const { account } = useAuth();
  const sessions = useResource(getSessions);
  const workspaces = account.workspaces || [];
  return (
    <section className="workspace-page admin-page">
      <Heading title="Messaging Overview" description={`Signed in as ${account.full_name || account.email}.`}>
        <Link className="btn-primary" to="/dashboard/account">
          <ShieldCheck size={16} /> Account &amp; Sessions →
        </Link>
        {isOrganizationOwner(account) && (
          <Link className="btn-outline" to="/dashboard/users/new">
            <UserRoundPlus size={16} /> Add Workspace User
          </Link>
        )}
      </Heading>
      <div className="admin-overview-stats">
        <div className="kpi">
          <label>Workspaces</label>
          <strong>{workspaces.length}</strong>
          <small>Assigned to this account</small>
        </div>
        <div className="kpi">
          <label>Active Sessions</label>
          <strong>{sessions.data?.sessions?.length ?? '—'}</strong>
          <small>Signed-in devices</small>
        </div>
        <div className="kpi">
          <label>Account Role</label>
          <strong>{account.role === 'org_owner' ? 'Organization Owner' : 'Workspace User'}</strong>
          <small>RelayDesk access</small>
        </div>
      </div>
      <section className="workspace-panel admin-panel">
        <h2>Your Workspaces</h2>
        {workspaces.length ? (
          <DataTable label="Your workspaces" rows={workspaces} columns={['Workspace', 'Role']}>
            {(workspace) => (
              <tr key={workspace.id}>
                <th scope="row">{workspace.name}</th>
                <td>
                  <Status value={workspace.role} />
                </td>
              </tr>
            )}
          </DataTable>
        ) : (
          <p className="s">No workspaces are assigned to your account.</p>
        )}
      </section>
    </section>
  );
}

export function UserProfile() {
  const profile = useResource(getAccount);
  return (
    <section className="workspace-page admin-page">
      <Heading title="My Profile" description="Your account details from RelayDesk.">
        <Link className="btn-primary" to="/dashboard/change-password">
          <KeyRound size={15} /> Change Password →
        </Link>
      </Heading>
      <div className="workspace-panel admin-panel">
        <h2>Current Account</h2>
        <Resource resource={profile}>{(user) => <AccountDetails user={user} />}</Resource>
      </div>
    </section>
  );
}

const features = {
  messages: ['Messages', 'Inbox and message delivery become available when the messaging API is enabled.'],
  'bulk-sms': ['Bulk SMS', 'Campaign creation and delivery require the messaging API.', { bar: 'New Bulk SMS', to: '/dashboard/bulk-sms/new' }],
  'bulk-sms/new': ['New Bulk SMS', 'Campaign creation and delivery require the messaging API.'],
  templates: ['Templates', 'Message templates become available when the templates API is enabled.'],
  contacts: ['Contacts', 'Subscriber records become available when the contacts API is enabled.', { bar: 'Add Contact', to: '/dashboard/contacts/new' }],
  'contacts/new': ['Add Contact', 'Saving a subscriber requires the contacts API.'],
  support: ['Support', 'For help with your account or workspace, contact your organization owner.', { title: 'Workspace help' }],
  more: ['Workspace Tools', 'Manage your profile and active sessions from Account Settings.'],
};

export function WorkspaceFeaturePage({ feature }) {
  const [title, detail, extra = {}] = features[feature];
  return (
    <section className="workspace-page admin-page">
      <Heading title={title} description={detail}>
        <Link className="btn-primary" to="/dashboard/account">
          Account Settings →
        </Link>
      </Heading>
      <div className="workspace-panel admin-panel feature-empty">
        <span className="feature-empty-mark" aria-hidden="true" />
        <h2>{extra.title || 'Workspace access'}</h2>
        <p className="s">{detail}</p>
        <Link className="btn-outline" to="/dashboard/account">
          Account Settings
        </Link>
      </div>
      {extra.bar && (
        <Link className="feature-action-bar" to={extra.to}>
          {extra.bar}
        </Link>
      )}
    </section>
  );
}
