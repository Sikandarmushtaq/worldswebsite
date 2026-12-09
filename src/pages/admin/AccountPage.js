import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { apiSuccessMessage } from '../../api/client';
import { apiConfigured, apiPaths, apiUrl } from '../../api/config';
import { getAccount, getSessions, refreshSession, revokeSession, signOut } from '../../auth/session';
import { ActionDialog, DataTable, Heading, Resource, Status, formatDate, useResource } from './adminUi';

export function AccountDetails({ user }) {
  const fields = [
    ['Name', user.full_name || [user.first_name, user.last_name].filter(Boolean).join(' ')], ['Email', user.email],
    ['Account Role', user.role || (user.is_superadmin ? 'superadmin' : null)], ['Account ID', user.id],
    ['Phone', user.phone], ['Provider', user.auth_provider], ['Email Verified', user.email_verified ? 'Yes' : 'No'],
    ['Phone Verified', user.phone_verified ? user.phone_verified_at ? formatDate(user.phone_verified_at) : 'Yes' : 'No'], ['Created', formatDate(user.created_at)],
    ['Workspaces', user.workspaces?.map((item) => `${item.name} (${item.role})`).join(', ')],
  ];
  return <dl className="admin-details">{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl>;
}

export default function AccountPage({ admin = false }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  const profile = useResource(getAccount);
  const sessions = useResource(getSessions);
  const open = (type, session) => setDialog({ type, session });
  const types = { refresh: ['Refresh Session', 'The API will rotate the current refresh token and issue a new access token.'], logout: ['Sign Out', 'End this browser session.'],
    'logout-all': ['Sign Out All Sessions', 'This signs out every active session for your account.'], revoke: ['Revoke Session', 'The selected device will need to sign in again.'] };

  async function run() {
    if (dialog.type === 'refresh') { await refreshSession(); return 'Session refreshed.'; }
    if (dialog.type === 'revoke') return apiSuccessMessage(await revokeSession(dialog.session.sessionId, dialog.session.isCurrent), 'Session revoked.');
    const all = dialog.type === 'logout-all';
    return apiSuccessMessage(await signOut(all), all ? 'All sessions signed out.' : 'Signed out successfully.');
  }

  return <section className="workspace-page admin-page">
    <Heading title="Account & Sessions" description="Review your account and manage active sessions.">
      <button type="button" className="btn-outline" onClick={() => open('logout')}><LogOut size={16} /> Sign Out</button>
    </Heading>
    <div className="admin-two-col">
      <section className="workspace-panel admin-panel"><h2><ShieldCheck size={17} /> Current Account</h2><Resource resource={profile}>{(user) => <AccountDetails user={user} />}</Resource></section>
      <section className="workspace-panel admin-panel"><h2><KeyRound size={17} /> Account Security</h2>
        <Link to="/change-password" className="btn-outline">Change Password</Link>
        {!admin && <Link to="/forgot-password" className="workspace-link">Request a reset link</Link>}
        {admin && apiConfigured && <div className="workspace-actions"><a className="workspace-link" href={apiUrl(apiPaths.docs)} target="_blank" rel="noreferrer">API docs ↗</a><a className="workspace-link" href={apiUrl(apiPaths.specification)} target="_blank" rel="noreferrer">OpenAPI JSON ↗</a></div>}
      </section>
    </div>
    <section className="workspace-panel admin-panel"><div className="workspace-heading"><h2>Active Sessions</h2><div className="workspace-actions"><button type="button" className="btn-outline" onClick={() => open('refresh')}><RefreshCw size={15} /> Refresh Session</button><button type="button" className="btn-outline" onClick={() => open('logout-all')}>Sign Out All</button></div></div>
      <Resource resource={sessions}>{(data) => <DataTable label="Active sessions" rows={data.sessions || []} columns={['Device', 'IP Address', 'Created', 'Last Activity', 'Expires', 'Action']}>
        {(item) => <tr key={item.sessionId}><th scope="row" title={item.userAgent || undefined}>{item.deviceName || 'Unknown device'} {item.isCurrent && <Status value="Current" />}<small>{[item.browser, item.os].filter(Boolean).join(' · ') || 'Unknown browser'}</small></th><td>{item.ipAddress || '—'}</td><td>{formatDate(item.createdAt)}</td><td>{formatDate(item.lastActiveAt)}</td><td>{formatDate(item.expiresAt)}</td><td><button className="workspace-link" type="button" onClick={() => open('revoke', item)}>Revoke</button></td></tr>}
      </DataTable>}</Resource>
    </section>
    {dialog && <ActionDialog title={types[dialog.type][0]} description={types[dialog.type][1]} confirm={types[dialog.type][0]} onClose={() => setDialog(null)} onSubmit={run} onSuccess={() => {
      if (dialog.type.startsWith('logout') || dialog.session?.isCurrent) navigate(admin ? '/admin/login' : '/login', { replace: true });
      else sessions.reload();
    }} />}
  </section>;
}
