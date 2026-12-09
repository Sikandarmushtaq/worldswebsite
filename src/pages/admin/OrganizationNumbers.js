import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CountryCodeOptions from '../../components/inputs/CountryCodeOptions';
import { normalizePhoneSearch } from '../dashboard/recipientNumber';
import { useAdmin } from './AdminContext';
import { NumberJob } from './ManagedNumberDetail';
import { ActionDialog, DataTable, Field, Pager, Resource, Status, itemsOf, useResource } from './adminUi';

export const managedId = (item) => item.managedPhoneNumberId ?? item.id;
export const assignedUser = (item) => item.user?.fullName || item.assignee?.fullName || item.userId || item.assignee?.userId || item.assignee?.id || item.user?.id;

function AssignmentDialog({ id, providerId, assignment, onClose, onSuccess }) {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const [number, setNumber] = useState(assignment ?? null);
  const [country, setCountry] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const users = useResource(useCallback(() => api.assignees(id), [api, id]));
  const inventory = useResource(useCallback(() => assignment ? null : api.inventory({
    page, pageSize: 20, providerAccountId: providerId, ...filters,
  }), [api, assignment, filters, page, providerId]));
  const assignees = itemsOf(users.data?.assignees ?? users.data?.users ?? users.data);

  function applySearch() {
    setNumber(null);
    setPage(1);
    setFilters({ country, search: normalizePhoneSearch(search, country) });
  }

  return <ActionDialog title={assignment ? 'Change Number Assignee' : 'Assign Phone Number'} confirm="Save Assignment" onClose={onClose} onSuccess={onSuccess}
    disabled={!number || users.loading || Boolean(users.error)}
    description="Select an active workspace user. Moving the number opens a fresh inbox for the new assignee."
    onSubmit={({ user, configureMessaging }) => {
      const eligible = assignees.find((item) => String(item.userId ?? item.id) === user);
      if (!eligible && user !== 'unassigned') throw new Error('Select a current assignee from the list.');
      return api.assignNumber(id, {
        managedPhoneNumberId: managedId(number),
        userId: eligible ? eligible.userId ?? eligible.id : null,
        configureMessaging: Boolean(eligible && configureMessaging),
      });
    }}>
    {!assignment && providerId && <div className="setup-inventory-search">
      <div className="admin-form-grid">
        <Field label="Country" as="select" value={country} onChange={(event) => setCountry(event.target.value)}>
          <option value="">All countries</option><CountryCodeOptions />
        </Field>
        <Field label="Area Code or Phone Number" type="tel" value={search} onChange={(event) => setSearch(event.target.value)}
          placeholder="e.g. 571" onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applySearch(); } }} />
      </div>
      <button className="btn-outline" type="button" onClick={applySearch}>Search Pool</button>
    </div>}
    {!assignment && <Resource resource={inventory}>{(data) => <>
      <Field label="Managed Number" as="select" required value={number ? String(managedId(number)) : ''} onChange={(event) => setNumber(itemsOf(data).find((item) => String(managedId(item)) === event.target.value) ?? null)}>
        <option value="">Select number</option>
        {itemsOf(data).map((item) => <option key={managedId(item)} value={managedId(item)} disabled={['unassignment_pending', 'release_pending', 'released'].includes(item.managementStatus ?? item.status)}>{item.phoneNumber ?? managedId(item)}</option>)}
      </Field>
      <Pager data={data} page={page} setPage={(next) => { setNumber(null); setPage(next); }} />
    </>}</Resource>}
    {assignment && <p className="page-sub">{assignment.phoneNumber ?? managedId(assignment)}</p>}
    <Resource resource={users}>{() => <Field label="Workspace User" as="select" name="user" required defaultValue="">
      <option value="">Select assignee</option>
      {assignment && <option value="unassigned">Clear user assignment</option>}
      {assignees.map((item) => <option key={item.userId ?? item.id} value={item.userId ?? item.id}
        disabled={item.managedPhoneNumberId != null && String(item.managedPhoneNumberId) !== String(number && managedId(number))}>
        {item.fullName || item.email || item.userId || item.id}{item.managedPhoneNumberId != null ? ' · Has a number' : ''}
      </option>)}
    </Field>}</Resource>
    <label className="check-line"><input type="checkbox" name="configureMessaging" /> Configure messaging for the selected user</label>
  </ActionDialog>;

}

export default function OrganizationNumbers({ id, providerId, beforeAssignments, children }) {
  const { api } = useAdmin();
  const [selection, setSelection] = useState(undefined);
  const [jobId, setJobId] = useState(null);
  const resource = useResource(useCallback(() => api.assignments(id), [api, id]));
  const rows = itemsOf(resource.data?.assignments ?? resource.data?.phoneNumbers ?? resource.data);
  const pending = rows.some((item) => ['pending', 'queued', 'processing', 'configuring'].includes(item.configurationStatus));
  useEffect(() => {
    if (!pending || selection !== undefined) return undefined;
    const timer = window.setTimeout(resource.reload, 8000);
    return () => window.clearTimeout(timer);
  }, [pending, resource.data, resource.reload, selection]);

  return <>
  {beforeAssignments?.(() => setSelection(null))}
  <section className="workspace-panel admin-panel">
    <div className="workspace-heading"><h2>Assigned Phone Numbers</h2>
      <div className="workspace-actions"><button type="button" className="btn-outline" onClick={resource.reload}>Refresh</button>
        <button type="button" className="btn-primary" onClick={() => setSelection(null)}>Assign Number</button></div>
    </div>
    <Resource resource={resource}>{() => <DataTable label="Organization number assignments" columns={['Number', 'Assignee', 'Status', 'Configuration', 'Action']} rows={rows}>
      {(item) => <tr key={item.assignmentId ?? item.id}><th scope="row"><Link className="workspace-link" to={`/admin/phone-numbers/${encodeURIComponent(managedId(item))}`} state={{ phoneNumber: item.phoneNumber }}>{item.phoneNumber ?? managedId(item)}</Link></th>
        <td>{assignedUser(item) ?? 'Unassigned'}</td><td><Status value={item.status} /></td>
        <td><Status value={item.configurationStatus} />{item.configurationError && <small>{item.configurationError.code || item.configurationError.message || String(item.configurationError)}</small>}</td>
        <td><button type="button" className="workspace-link" disabled={item.status === 'unassignment_pending'} onClick={() => setSelection(item)}>Change Assignee</button>{item.jobId && <button type="button" className="workspace-link" onClick={() => setJobId(item.jobId)}>View Job</button>}</td></tr>}
    </DataTable>}</Resource>
    {jobId && <NumberJob id={jobId} onComplete={resource.reload} />}
    {selection !== undefined && <AssignmentDialog id={id} providerId={providerId} assignment={selection} onClose={() => setSelection(undefined)}
      onSuccess={(data) => { if (data?.jobId) setJobId(data.jobId); resource.reload(); }} />}
  </section>
  {children?.(resource.loading || resource.error ? null : rows)}
  </>;
}
