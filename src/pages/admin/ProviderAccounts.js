import { useCallback, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, ScanSearch } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { ActionDialog, DataTable, Heading, Pager, Resource, Status, formatDate, itemsOf, useResource } from './adminUi';
import NumberInventory from './NumberInventory';

const tabs = [['overview', 'Overview'], ['profiles', 'Messaging Profiles'], ['10dlc', '10DLC'], ['inventory', 'Discovered Numbers']];

export default function ProviderAccounts() {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const resource = useResource(useCallback(() => api.providers({ page, pageSize: 20 }), [api, page]));
  return <section className="workspace-page admin-page">
    <Heading title="Provider Accounts" description="Review local provider accounts and their organization bindings, including restricted organizations." />
    <Resource resource={resource}>{(data) => <div className="workspace-panel admin-panel">
      <DataTable label="Provider accounts" rows={itemsOf(data)} columns={['Account', 'Provider', 'Local Status', 'Organizations', 'Last Synced', 'Action']}>
        {(item) => <tr key={item.id}><th scope="row">{item.name || item.displayName || `Account #${item.id}`}<small>ID {item.id}</small></th>
          <td>{item.provider || item.providerName || '—'}</td><td><Status value={item.status} /></td><td>{item.organizationCount ?? item.boundOrganizationCount ?? '—'}</td>
          <td>{formatDate(item.lastSyncedAt)}</td><td><Link className="workspace-link" to={`/admin/providers/${item.id}`}>View account →</Link></td></tr>}
      </DataTable><Pager page={page} data={data} setPage={setPage} />
    </div>}</Resource>
  </section>;
}

function MessagingProfileDetails({ id, profileId, onClose }) {
  const { api } = useAdmin();
  const resource = useResource(useCallback(() => api.messagingProfile(id, profileId), [api, id, profileId]));
  return <section className="workspace-panel admin-panel"><div className="workspace-heading"><h2>Messaging Profile Detail</h2><button type="button" className="btn-outline" onClick={onClose}>Close detail</button></div>
    <Resource resource={resource}>{(item) => <dl className="admin-details"><div><dt>Name</dt><dd>{item.name || item.displayName || item.id}</dd></div><div><dt>Provider Profile ID</dt><dd>{item.providerProfileId || '—'}</dd></div>
      <div><dt>Enabled</dt><dd>{item.enabled ? 'Yes' : 'No'}</dd></div><div><dt>Sync Status</dt><dd><Status value={item.syncStatus} /></dd></div><div><dt>Last Synced</dt><dd>{formatDate(item.lastSyncedAt)}</dd></div></dl>}</Resource>
  </section>;
}

function MessagingProfiles({ id }) {
  const { api } = useAdmin();
  const [sync, setSync] = useState(false);
  const [detail, setDetail] = useState(null);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const resource = useResource(useCallback(() => api.messagingProfiles(id, { page, pageSize: 20 }), [api, id, page]));
  return <>
    <section className="workspace-panel admin-panel"><div className="workspace-heading"><h2>Cached Messaging Profiles</h2><button type="button" className="btn-outline" onClick={() => setSync(true)}><RefreshCw size={15} /> Sync Profiles</button></div>
      {notice && <p className="workspace-notice" role="status">{notice}</p>}
      <Resource resource={resource}>{(data) => <><DataTable label="Messaging profiles" rows={itemsOf(data)} columns={['Profile', 'Enabled', 'Sync Status', 'Last Synced', 'Action']}>
        {(item) => <tr key={item.id}><th scope="row">{item.name || item.displayName || item.id}<small>{item.providerProfileId}</small></th><td>{item.enabled == null ? '—' : item.enabled ? 'Yes' : 'No'}</td><td><Status value={item.syncStatus} /></td>
          <td>{formatDate(item.lastSyncedAt)}</td><td><button type="button" className="workspace-link" onClick={() => setDetail(item.id)}>View details →</button></td></tr>}
      </DataTable><Pager data={data} page={page} setPage={setPage} /></>}</Resource>
    </section>
    {detail && <MessagingProfileDetails id={id} profileId={detail} onClose={() => setDetail(null)} />}
    {sync && <ActionDialog title="Sync Messaging Profiles" description="Refresh the synchronized profile cache for this provider account." confirm="Sync profiles" onClose={() => setSync(false)} onSubmit={() => api.syncProfiles(id)} onSuccess={() => { resource.reload(); setDetail(null); setNotice('Messaging profiles refreshed.'); }} />}
  </>;
}

function BrandCampaigns({ id, brand, onClose }) {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const [sync, setSync] = useState(false);
  const resource = useResource(useCallback(() => api.brandCampaigns(id, brand.id, { page, pageSize: 20 }), [api, brand.id, id, page]));
  return <section className="workspace-panel admin-panel"><div className="workspace-heading"><h2>Campaigns · {brand.name || brand.id}</h2><button className="btn-outline" type="button" onClick={onClose}>Close campaigns</button></div>
    <button className="btn-outline" type="button" onClick={() => setSync(true)}><RefreshCw size={15} /> Sync Campaigns</button>
    <Resource resource={resource}>{(data) => <><DataTable label="Brand campaigns" columns={['Campaign', 'Use Case', 'Status', 'Last Synced']} rows={itemsOf(data)}>
      {(item) => <tr key={item.id}><th scope="row">{item.name || item.providerCampaignId || item.id}</th><td>{item.useCase || '—'}</td><td><Status value={item.status} /></td><td>{formatDate(item.lastSyncedAt)}</td></tr>}
    </DataTable><Pager data={data} page={page} setPage={setPage} /></>}</Resource>
    {sync && <ActionDialog title="Sync Brand Campaigns" description={`Refresh campaigns for ${brand.name || brand.id}.`} confirm="Sync campaigns"
      onClose={() => setSync(false)} onSubmit={() => api.syncBrandCampaigns(id, brand.id)} onSuccess={resource.reload} />}
  </section>;
}

function ProviderCompliance({ id }) {
  const { api } = useAdmin();
  const [brand, setBrand] = useState(null);
  const [page, setPage] = useState(1);
  const [sync, setSync] = useState(false);
  const [notice, setNotice] = useState('');
  const resource = useResource(useCallback(() => api.brands(id, { page, pageSize: 20 }), [api, id, page]));
  return <>
    <section className="workspace-panel admin-panel"><div className="workspace-heading"><h2>10DLC Brands</h2><button className="btn-outline" type="button" onClick={() => setSync(true)}><RefreshCw size={15} /> Sync Brands</button></div>
      {notice && <p className="workspace-notice" role="status">{notice}</p>}
      <Resource resource={resource}>{(data) => <><DataTable label="10DLC brands" columns={['Brand', 'Status', 'Eligibility', 'Last Synced', 'Action']} rows={itemsOf(data)}>
        {(item) => <tr key={item.id}><th scope="row">{item.name || item.displayName || item.id}<small>{item.providerBrandId}</small></th><td><Status value={item.status} /></td><td>{item.eligible == null ? '—' : item.eligible ? 'Eligible' : 'Ineligible'}</td><td>{formatDate(item.lastSyncedAt)}</td><td><button type="button" className="workspace-link" onClick={() => setBrand(item)}>View campaigns →</button></td></tr>}
      </DataTable><Pager data={data} page={page} setPage={setPage} /></>}</Resource>
    </section>
    {brand && <BrandCampaigns key={brand.id} id={id} brand={brand} onClose={() => setBrand(null)} />}
    {sync && <ActionDialog title="Sync 10DLC Brands" description="Refresh the brand list from the provider for this account." confirm="Sync brands" onClose={() => setSync(false)} onSubmit={() => api.syncCompliance(id)} onSuccess={() => { setBrand(null); resource.reload(); setNotice('10DLC brands refreshed.'); }} />}
  </>;
}

export function ProviderDetail() {
  const { id } = useParams();
  const { api } = useAdmin();
  const [query, setQuery] = useSearchParams();
  const tab = tabs.some(([value]) => value === query.get('tab')) ? query.get('tab') : 'overview';
  const resource = useResource(useCallback(() => api.provider(id), [api, id]));
  return <section className="workspace-page admin-page">
    <Link className="workspace-back" to="/admin/providers"><ArrowLeft size={15} /> Back to Provider Accounts</Link>
    <Resource resource={resource}>{(item) => <>
      <Heading title={item.name || item.displayName || `Provider Account #${id}`} description={`Provider account #${id}`}><Status value={item.status} /><Link className="btn-primary" to={`/admin/number-search?provider=${encodeURIComponent(id)}`}><ScanSearch size={16} /> Search Available Numbers</Link></Heading>
      <div className="admin-tabs" role="group" aria-label="Provider account sections">{tabs.map(([value, label]) => <button key={value} type="button" aria-pressed={tab === value} onClick={() => setQuery(value === 'overview' ? {} : { tab: value })}>{label}</button>)}</div>
      {tab === 'overview' && <section className="workspace-panel admin-panel"><h2>Provider Account Details</h2><dl className="admin-details"><div><dt>Provider</dt><dd>{item.provider || item.providerName || '—'}</dd></div><div><dt>Account ID</dt><dd>{item.id}</dd></div>
        <div><dt>Local Status</dt><dd><Status value={item.status} /></dd></div><div><dt>Bound Organizations</dt><dd>{item.organizationCount ?? item.boundOrganizationCount ?? '—'}</dd></div><div><dt>Created</dt><dd>{formatDate(item.createdAt)}</dd></div><div><dt>Last Synced</dt><dd>{formatDate(item.lastSyncedAt)}</dd></div></dl></section>}
      {tab === 'profiles' && <MessagingProfiles id={id} key={id} />}
      {tab === '10dlc' && <ProviderCompliance id={id} key={id} />}
      {tab === 'inventory' && <NumberInventory providerId={id} key={id} />}
    </>}</Resource>
  </section>;
}
