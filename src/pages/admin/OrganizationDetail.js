import { useCallback, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, History, Pencil, ShieldAlert } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { ActionDialog, DataTable, Field, Heading, Pager, Resource, Status, formatDate, itemsOf, labelStatus, useResource } from './adminUi';
import OrganizationIntegrations from './OrganizationIntegrations';
import OrganizationNumbers from './OrganizationNumbers';

const tabs = [['overview', 'Overview'], ['history', 'Status History'], ['integrations', 'Provider & Compliance'], ['numbers', 'Phone Numbers']];
const transitions = { active: ['suspended', 'inactive'], suspended: ['active', 'inactive'], inactive: ['active'] };

function LifecycleHistory({ id }) {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const resource = useResource(useCallback(() => api.history(id, { page, pageSize: 20 }), [api, id, page]));
  return <Resource resource={resource}>{(data) => <div className="workspace-panel admin-panel">
    <h2><History size={17} /> Status History</h2>
    <DataTable rows={itemsOf(data)} columns={['Event ID', 'Transition', 'Reason', 'Actor', 'Date']} label="Organization status history" empty="This organization has no lifecycle transitions yet.">
      {(event) => <tr key={event.id}><th scope="row">{event.id}</th><td><Status value={event.previousStatus} /> → <Status value={event.status} /></td>
        <td className="admin-wrap-cell">{event.reason || '—'}</td><td>{event.actor?.fullName || 'Unknown'}<small>{event.actor?.email}</small></td><td>{formatDate(event.createdAt)}</td></tr>}
    </DataTable>
    <Pager data={data} page={page} setPage={setPage} />
  </div>}</Resource>;
}

function Profile({ item }) {
  const actor = item.statusChangedBy;
  return <div className="admin-two-col">
    <section className="workspace-panel admin-panel"><h2>Organization Profile</h2><dl className="admin-details">
      <div><dt>Organization ID</dt><dd>{item.id}</dd></div><div><dt>Status</dt><dd><Status value={item.status} /></dd></div>
      <div><dt>Total Users</dt><dd>{item.userCount ?? '—'}</dd></div><div><dt>Created</dt><dd>{formatDate(item.createdAt)}</dd></div>
      <div><dt>Last Updated</dt><dd>{formatDate(item.updatedAt)}</dd></div><div><dt>Status Changed</dt><dd>{formatDate(item.statusChangedAt)}</dd></div>
      <div><dt>Changed By</dt><dd>{actor?.fullName || actor?.email || actor?.id || (typeof actor === 'number' ? actor : '—')}</dd></div><div><dt>Status Reason</dt><dd>{item.statusReason || '—'}</dd></div>
    </dl></section>
    <section className="workspace-panel admin-panel"><h2>Organization Owner</h2>{item.owner ? <dl className="admin-details">
      <div><dt>Name</dt><dd>{item.owner.fullName}</dd></div><div><dt>Email</dt><dd>{item.owner.email}</dd></div><div><dt>Account ID</dt><dd>{item.owner.id}</dd></div>
      <div><dt>Account Status</dt><dd><Status value={item.owner.status} /></dd></div><div><dt>Password Change</dt><dd>{item.owner.mustChangePassword ? 'Required' : 'Optional'}</dd></div>
    </dl> : <p className="admin-empty">No owner is recorded for this organization.</p>}</section>
  </div>;
}

export default function OrganizationDetail() {
  const { id } = useParams();
  const { api } = useAdmin();
  const [query, setQuery] = useSearchParams();
  const tab = tabs.some(([value]) => value === query.get('tab')) ? query.get('tab') : 'overview';
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useResource(useCallback(() => {
    if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) throw new Error('Enter a valid organization ID.');
    return api.organization(id);
  }, [api, id]));

  function saved(data) {
    setNotice(data.changed === false ? 'No changes were needed.' : dialog === 'name' ? 'Organization name updated.' : `Organization ${labelStatus(data.status).toLowerCase()}. ${data.revokedSessionCount ?? 0} sessions revoked.`);
    resource.reload();
  }

  return <section className="workspace-page admin-page">
    <Link to="/admin/organizations" className="workspace-back"><ArrowLeft size={15} /> Back to Organizations</Link>
    <Resource resource={resource}>{(item) => <>
      <Heading title={item.name} description={`Organization #${item.id}`}><Status value={item.status} /><Link className="btn-outline" to={`/admin/organizations/${id}/setup`}>Workspace Setup</Link><button type="button" className="btn-outline" onClick={() => setDialog('name')}><Pencil size={16} /> Edit Name</button>
        <button type="button" className="btn-primary" onClick={() => setDialog('status')}><ShieldAlert size={16} /> Change Status</button></Heading>
      {notice && <p className="workspace-notice" role="status">{notice}</p>}
      <div className="admin-tabs" role="group" aria-label="Organization sections">{tabs.map(([value, label]) => <button key={value} type="button" aria-pressed={tab === value} onClick={() => setQuery(value === 'overview' ? {} : { tab: value })}>{label}</button>)}</div>
      {tab === 'overview' && <Profile item={item} />}
      {tab === 'history' && <LifecycleHistory id={id} key={id} />}
      {tab === 'integrations' && <OrganizationIntegrations id={id} key={id} />}
      {tab === 'numbers' && <OrganizationNumbers id={id} key={id} />}
      {dialog === 'name' && <ActionDialog title="Edit Organization Name" confirm="Save name" onClose={() => setDialog(null)} onSuccess={saved} onSubmit={({ name }) => {
        const trimmed = name.trim();
        if (!trimmed) throw new Error('Enter an organization name.');
        return api.rename(id, { name: trimmed });
      }}><Field label="Display Name" name="name" defaultValue={item.name} required maxLength={150} /></ActionDialog>}
      {dialog === 'status' && <ActionDialog title="Change Organization Status" description="Suspending or deactivating revokes active organization sessions and pending password resets. Reactivation requires a new sign-in." confirm="Update status"
        onClose={() => setDialog(null)} onSuccess={saved} onSubmit={({ status, reason }) => {
          const trimmed = reason.trim();
          if (status !== item.status && !trimmed) throw new Error('Enter a reason for the lifecycle change.');
          return api.setStatus(id, { status, ...(trimmed ? { reason: trimmed } : {}) });
        }}>
        <Field label="Status" name="status" as="select" defaultValue={item.status}>{[item.status, ...(transitions[item.status] || [])].map((status) => <option value={status} key={status}>{labelStatus(status)}</option>)}</Field>
        <Field label="Reason (required for a change)" name="reason" as="textarea" maxLength={500} />
      </ActionDialog>}
    </>}</Resource>
  </section>;
}
