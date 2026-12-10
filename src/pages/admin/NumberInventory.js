import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import CountryCodeOptions from '../../components/inputs/CountryCodeOptions';
import { normalizePhoneSearch } from '../dashboard/recipientNumber';
import { useAdmin } from './AdminContext';
import { ActionDialog, DataTable, Field, Heading, Pager, Resource, Status, formatDate, itemsOf, useResource } from './adminUi';
import { apiSuccessMessage } from '../../services/http/client';

export default function NumberInventory({ providerId }) {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ country: '', search: '' });
  const [action, setAction] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useResource(useCallback(() => {
    const query = { ...filters, page, pageSize: 20 };
    return providerId ? api.providerNumbers(providerId, query) : api.inventory(query);
  }, [api, filters, providerId, page]));
  const title = action?.type === 'sync' ? 'Sync Provider Numbers' : action?.type === 'verify' ? 'Verify Phone Number' : 'Import Phone Number';

  function searchInventory(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const country = form.get('country');
    setPage(1);
    setFilters({ country, search: normalizePhoneSearch(form.get('search'), country) });
  }

  function submitAction(fields) {
    if (action.type === 'sync') return api.syncNumbers(providerId);
    if (action.type === 'verify') return api.verifyNumber(providerId, action.row.id);

    const authorizationReference = fields.authorizationReference.trim();
    const reason = fields.reason.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9._:/-]{2,127}$/.test(authorizationReference)) {
      throw new Error('Enter a valid authorization reference with 3 to 128 characters.');
    }
    if (reason.length < 10 || reason.length > 500) {
      throw new Error('Enter an import reason with 10 to 500 characters.');
    }
    return api.importNumber(providerId, action.row.id, {
      authorizationReference,
      reason,
      confirmExternalConfig: fields.confirmExternalConfig === 'on',
    });
  }

  const panel = <section className="workspace-panel admin-panel">
    {providerId && <div className="workspace-heading"><h2>Discovered Provider Numbers</h2><button className="btn-outline" type="button" onClick={() => setAction({ type: 'sync' })}><RefreshCw size={15} /> Sync Numbers</button></div>}
    <form className="admin-filters" onSubmit={searchInventory}>
      <Field label="Country" name="country" as="select">
        <option value="">All countries</option><CountryCodeOptions />
      </Field>
      <Field label="Phone number" name="search" type="search" placeholder="Search phone numbers" />
      <button type="submit" className="btn-outline">Search</button>
    </form>
    {notice && <p className="workspace-notice" role="status">{notice}</p>}
    <Resource resource={resource}>{(data) => <>
      <DataTable label={providerId ? 'Discovered provider numbers' : 'Managed phone numbers'} rows={itemsOf(data)} columns={['Phone Number', 'Type', 'Features', 'Verification', '10DLC Association', 'Verified At', ...(providerId ? ['Actions'] : ['Provider'])]}>
        {(item) => {
          const imported = item.imported === true || item.managedPhoneNumberId != null;
          const features = Array.isArray(item.features) ? item.features.join(', ') : item.features;
          const supported = [item.smsCapability === 'supported' && 'SMS', item.mmsCapability === 'supported' && 'MMS'].filter(Boolean).join(', ');
          return <tr key={item.id}><th scope="row">{providerId ? item.phoneNumber || item.number || item.id :
          <Link className="workspace-link" to={`/admin/phone-numbers/${encodeURIComponent(item.id)}`} state={{ phoneNumber: item.phoneNumber || item.number, status: item.status }}>{item.phoneNumber || item.number || item.id}</Link>}</th><td>{item.countryCode || '—'} · {item.numberType || '—'}</td>
          <td>{features || supported || '—'}</td><td><Status value={item.verificationStatus || item.syncStatus || item.status} /></td>
          <td><Status value={item.associationStatus || item.tenDlcAssociationStatus || item.observedCampaignState} /></td>
          <td>{formatDate(item.verifiedAt ?? item.messagingVerifiedAt)}</td>
          <td>{providerId ? <div className="admin-row-actions"><button className="workspace-link" type="button" onClick={() => setAction({ type: 'verify', row: item })}>Verify</button>
            <button className="workspace-link" type="button" onClick={() => setAction({ type: 'import', row: item })} disabled={imported}>{imported ? 'Imported' : 'Import'}</button></div>
            : item.providerAccountId ? <Link className="workspace-link" to={`/admin/providers/${item.providerAccountId}?tab=inventory`}>Account #{item.providerAccountId}</Link> : '—'}</td></tr>;
        }}
      </DataTable><Pager data={data} page={page} setPage={setPage} />
    </>}</Resource>
    {action && <ActionDialog title={title} description={action.type === 'sync' ? 'Refresh the discovered provider inventory.' : action.type === 'verify' ? `Refresh capabilities and association metadata for ${action.row.phoneNumber || 'this number'}.` : 'Import requires existing-number import to be enabled on the server.'} confirm={action.type === 'sync' ? 'Sync numbers' : action.type === 'verify' ? 'Verify number' : 'Import number'}
      onClose={() => setAction(null)} onSubmit={submitAction}
      onSuccess={(result) => {
        const fallback = action.type === 'sync' ? 'Provider numbers refreshed.' : action.type === 'verify' ? 'Number verification refreshed.' : 'Import request completed.';
        setNotice(apiSuccessMessage(result, fallback));
        resource.reload();
      }}>
      {action.type === 'import' && <>
        <Field label="Authorization reference" name="authorizationReference" required minLength={3} maxLength={128} />
        <Field label="Import reason" name="reason" as="textarea" required minLength={10} maxLength={500} />
        <label className="check-line">
          <input type="checkbox" name="confirmExternalConfig" /> I confirm the existing external configuration for this number.
        </label>
      </>}
    </ActionDialog>}
  </section>;

  return providerId ? panel : <section className="workspace-page admin-page"><Heading title="Managed Phone Numbers" description="Review provider numbers imported into RelayDesk-managed inventory."><Link to="/admin/providers" className="btn-outline">Browse Provider Accounts</Link></Heading>{panel}</section>;
}
