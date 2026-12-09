import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiErrorMessage, apiSuccessMessage } from '../../api/client';
import { apiPaths } from '../../api/config';
import { useAuth } from '../../auth/AuthProvider';
import { authenticatedRequest } from '../../auth/session';
import { validatePassword } from '../../auth/passwordRules';
import { useToast } from '../../components/layout/ToastProvider';
import { ErrorNote, Field, Heading, formatDate } from './adminUi';

export function isOrganizationOwner(account) {
  return account?.role === 'org_owner' || Boolean(account?.workspaces?.some((item) => item.role === 'org_owner'));
}

export default function ProvisionPage({ member = false }) {
  const { account } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const ownerWorkspaces = (account?.workspaces || []).filter((item) => item.role === 'org_owner');

  if (member && !isOrganizationOwner(account)) return <Navigate to="/dashboard" replace />;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true); setError(null); setResult(null);
    try {
      validatePassword(values.password);
      const body = { fullName: values.fullName.trim(), email: values.email.trim().toLowerCase(), password: values.password };
      if (!body.fullName) throw new Error('Enter a full name.');
      if (!member) {
        body.organizationName = values.organizationName.trim();
        if (!body.organizationName) throw new Error('Enter an organization name.');
      }
      const data = await authenticatedRequest(member ? apiPaths.organizationUsers : apiPaths.adminUsers, { method: 'POST', body });
      setResult(data);
      notify(apiSuccessMessage(data, member ? 'Workspace user created.' : 'Organization and owner created.'));
      form.reset();
      if (!member && data?.organization?.id) {
        navigate(`/admin/organizations/${data.organization.id}/setup`, { replace: true });
      }
    } catch (failure) {
      setError(failure);
      notify(apiErrorMessage(failure), 'error');
    } finally {
      const password = form.elements.namedItem('password');
      if (password) password.value = '';
      setBusy(false);
    }
  }

  const user = result?.owner || result;
  return <section className="workspace-page admin-page">
    <Heading title={member ? 'Workspace User Provisioning' : 'User Provisioning'} description={member ? 'Provision a regular user in your RelayDesk organization.' : 'Create an organization and its initial owner.'} />
    <div className="admin-two-col">
      <form className="workspace-panel admin-panel" onSubmit={submit}>
        <h2>{member ? 'Create a Workspace User' : 'Create an Organization & Owner'}</h2>
        {member ? <p className="page-sub">Organization: {ownerWorkspaces.map((item) => item.name).join(', ') || 'Determined by the signed-in owner'}</p>
          : <Field label="Organization Name" name="organizationName" required maxLength={150} />}
        <div className="admin-form-grid"><Field label="Full Name" name="fullName" required maxLength={100} autoComplete="off" /><Field label="Email Address" name="email" type="email" required autoComplete="off" /></div>
        <Field label="Temporary Password" name="password" type="password" required minLength={12} autoComplete="new-password" />
        <p className="page-sub">At least 12 characters, up to 72 UTF-8 bytes. The account must change it on first sign-in.</p>
        <ErrorNote error={error} />
        <button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Creating…' : member ? 'Create User' : 'Create Organization'}</button>
      </form>
      {user && <section className="workspace-panel admin-panel" role="status"><h2>{result.organization ? 'Organization and owner created' : 'User created'}</h2>
        <dl className="admin-details"><div><dt>Name</dt><dd>{user.fullName}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Role</dt><dd>{user.role}</dd></div><div><dt>Created</dt><dd>{formatDate(user.createdAt)}</dd></div><div><dt>Password change</dt><dd>{user.mustChangePassword ? 'Required' : 'Optional'}</dd></div></dl>
        {result.organization && <Link className="workspace-link" to={`/admin/organizations/${result.organization.id}`}>View organization →</Link>}
      </section>}
    </div>
  </section>;
}
