import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { DataTable, Heading, Pager, Resource, Status, formatDate, itemsOf, useResource } from './adminUi';

export default function OrganizationsPage() {
  const { api } = useAdmin();
  const [params, setParams] = useSearchParams();
  const search = (params.get('search') || '').slice(0, 150);
  const status = ['active', 'suspended', 'inactive'].includes(params.get('status')) ? params.get('status') : '';
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 1000000 ? requestedPage : 1;
  const pageSize = [20, 50, 100].includes(Number(params.get('pageSize'))) ? Number(params.get('pageSize')) : 20;
  const resource = useResource(useCallback(() => api.organizations({ search, status, page, pageSize }), [api, page, pageSize, search, status]));

  function filters(values) {
    const next = { search, status, pageSize, page: 1, ...values };
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
  }

  return <section className="workspace-page admin-page">
    <Heading title="Organizations" description="Find workspaces, review owners, and manage organization lifecycle."><Link className="btn-primary" to="/admin/provision"><Plus size={16} /> New Organization</Link></Heading>
    <div className="workspace-panel admin-panel">
      <form className="admin-filters" key={search} onSubmit={(event) => { event.preventDefault(); filters({ search: new FormData(event.currentTarget).get('search').trim() }); }}>
        <label className="admin-search-field"><Search size={17} aria-hidden="true" /><input type="search" placeholder="Organization, owner, or email" aria-label="Search organizations" name="search" maxLength={150} defaultValue={search} /></label>
        <button type="submit" className="btn-outline">Search</button>
        <label>Status<select value={status} onChange={(event) => filters({ status: event.target.value })}><option value="">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="inactive">Inactive</option></select></label>
        <label>Rows<select value={pageSize} onChange={(event) => filters({ pageSize: Number(event.target.value) })}>{[20, 50, 100].map((size) => <option key={size}>{size}</option>)}</select></label>
        {(search || status) && <button type="button" className="workspace-link" onClick={() => filters({ search: '', status: '' })}>Clear filters</button>}
      </form>
      <Resource resource={resource}>{(data) => <>
        <DataTable label="Organizations" columns={['Organization', 'Status', 'Owner', 'Users', 'Created', 'Action']} rows={itemsOf(data)} empty="No organizations match these filters.">
          {(item) => <tr key={item.id}><th scope="row"><Link to={`/admin/organizations/${item.id}`}>{item.name}</Link><small>ID {item.id}</small></th>
            <td><Status value={item.status} /></td><td>{item.owner?.fullName || 'No owner'}{item.owner && <small>{item.owner.email}</small>}</td>
            <td>{item.userCount ?? '—'}</td><td>{formatDate(item.createdAt)}</td><td><Link className="workspace-link" to={`/admin/organizations/${item.id}`}>View organization →</Link></td></tr>}
        </DataTable>
        <Pager data={data} page={page} setPage={(next) => filters({ page: next })} />
      </>}</Resource>
    </div>
  </section>;
}
