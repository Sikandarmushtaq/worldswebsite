import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { useToast } from '../../components/layout/ToastProvider';
import { apiErrorMessage, apiSuccessMessage } from '../../services/http/client';
import CountryCodeOptions from '../../components/inputs/CountryCodeOptions';
import { OrderQuoteDialog } from './NumberOrders';
import { DataTable, ErrorNote, Field, Heading, Resource, Status, formatDate, itemsOf, useResource } from './adminUi';

const filterFields = { areaCode: 'Area Code', locality: 'Locality', administrativeArea: 'State / Province', rateCenter: 'Rate Center', startsWith: 'Starts With', endsWith: 'Ends With', contains: 'Contains' };
const optionValue = (item) => typeof item === 'string' ? item : item?.value || item?.code || item?.name;

function Price({ pricing }) {
  if (pricing == null) return <span className="s">Unavailable</span>;
  if (typeof pricing !== 'object') return <span>{String(pricing)}</span>;
  const currency = pricing.currency ? ` ${pricing.currency}` : '';
  const monthly = pricing.monthlyCost ?? pricing.monthly_cost ?? pricing.monthly ?? pricing.recurringCost ?? pricing.recurring_cost;
  const upfront = pricing.upfrontCost ?? pricing.upfront_cost ?? pricing.upfront ?? pricing.setupCost ?? pricing.setup_cost;
  if (monthly == null && upfront == null) return <span>{Object.entries(pricing).filter(([, amount]) => amount != null && typeof amount !== 'object').map(([key, amount]) => `${key} ${amount}`).join(' · ') || 'Unavailable'}</span>;
  return <>{monthly != null && <span>{String(monthly)}{currency} / month</span>}{upfront != null && <small>Upfront {String(upfront)}{currency}</small>}</>;
}

function SearchForm({ providerId, setupOrganization }) {
  const { api } = useAdmin();
  const notify = useToast();
  const options = useResource(useCallback(() => api.searchOptions(providerId), [api, providerId]));
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [purchase, setPurchase] = useState(null);
  const canPurchase = options.data?.purchaseImplemented === true && options.data?.canPurchase !== false;
  const countryCodes = (options.data?.supportedCountries || []).map(optionValue).filter(Boolean);

  async function search(event, policy) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const query = Object.fromEntries(['countryCode', 'numberType', ...Object.keys(filterFields)].filter((key) => form.has(key)).map((key) => [key, form.get(key).trim()]));
    const features = [...new Set([...(policy.requiredFeatures || []).map(optionValue), ...form.getAll('features')])].filter(Boolean);
    if (features.length) query.features = features.join(',');
    query.limit = Number(form.get('limit'));
    query.bestEffort = form.has('bestEffort');
    setBusy(true); setError(null); setResult(null);
    try {
      const data = await api.searchNumbers(providerId, query);
      setResult(data);
      const count = data.returnedCount ?? itemsOf(data).length;
      notify(apiSuccessMessage(data, `${count} ${count === 1 ? 'number' : 'numbers'} found.`));
    } catch (failure) { setError(failure); notify(apiErrorMessage(failure), 'error'); }
    finally { setBusy(false); }
  }

  return <>
    <Resource resource={options}>{(policy) => <form className="workspace-panel admin-panel" onSubmit={(event) => search(event, policy)}>
      <h2>Search Criteria</h2>
      <div className="admin-form-grid admin-search-grid">
        <Field label="Country" name="countryCode" as="select" defaultValue={countryCodes.length === 1 ? countryCodes[0] : ''}>
          <option value="">Any supported country</option><CountryCodeOptions allowedCodes={countryCodes} />
        </Field>
        <Field label="Number Type" name="numberType" as="select"><option value="">Any supported type</option>{(policy.supportedNumberTypes || []).map((choice) => <option key={optionValue(choice)} value={optionValue(choice)}>{choice?.label || optionValue(choice)}</option>)}</Field>
        {Object.entries(filterFields).filter(([key]) => !policy.supportedFilters || policy.supportedFilters.some((item) => optionValue(item) === key)).map(([key, label]) => (
          <Field key={key} label={label} name={key} {...(['areaCode', 'startsWith', 'endsWith', 'contains'].includes(key) && { inputMode: 'numeric', pattern: key === 'areaCode' ? '[0-9]{3}' : '[0-9]+' })} />
        ))}
        <Field label="Result Limit" name="limit" type="number" min="1" max={policy.maxLimit} defaultValue={policy.defaultLimit || 10} required />
      </div>
      <div className="admin-checks">
        {(policy.requiredFeatures || []).map((item) => <label key={optionValue(item)}><input type="checkbox" checked disabled readOnly /> {String(optionValue(item)).toUpperCase()} required</label>)}
        {(policy.optionalFeatures || []).map((item) => <label key={optionValue(item)}><input type="checkbox" name="features" value={optionValue(item)} /> {String(optionValue(item)).toUpperCase()}</label>)}
        <label><input type="checkbox" name="bestEffort" defaultChecked={Boolean(policy.bestEffortDefault)} /> Include best-effort matches</label>
      </div>
      <button type="submit" className="btn-primary" disabled={busy}><Search size={16} /> {busy ? 'Searching…' : 'Search Numbers'}</button>
      <ErrorNote error={error} />
    </form>}</Resource>
    {result && <section className="workspace-panel admin-panel"><div className="workspace-heading"><h2>Available Numbers</h2><small className="s">{result.returnedCount ?? itemsOf(result).length} results · {formatDate(result.searchedAt)}</small></div>
      <p className="page-sub">Availability may change after a search.</p>
      <DataTable label="Available numbers" columns={['Phone Number', 'Location', 'Type', 'Features', 'Pricing', 'Match', ...(canPurchase ? ['Purchase'] : [])]} rows={itemsOf(result)}>
        {(item) => <tr key={item.phoneNumber || item.number}><th scope="row">{item.phoneNumber || item.number}</th>
          <td>{[item.locality, item.administrativeArea, item.countryCode].filter(Boolean).join(', ') || '—'}</td><td>{item.numberType || '—'}</td>
          <td>{item.features?.join?.(', ') || item.features || '—'}</td><td><Price pricing={item.pricing} /></td><td><Status value={item.exactMatch === true ? 'Exact Match' : item.exactMatch === false ? 'Best Effort' : null} /></td>
          {canPurchase && <td><button type="button" className="workspace-link" onClick={() => setPurchase(item.phoneNumber || item.number)}>Buy</button></td>}</tr>}
      </DataTable>
    </section>}
    {purchase && <OrderQuoteDialog providerId={providerId} phoneNumber={purchase} setupOrganization={setupOrganization} onClose={() => setPurchase(null)} />}
  </>;
}

export default function NumberSearch() {
  const { api } = useAdmin();
  const [params, setParams] = useSearchParams();
  const setupOrganization = params.get('setupOrganization');
  const providers = useResource(useCallback(() => api.providers({ page: 1, pageSize: 100 }), [api]));

  return <section className="workspace-page admin-page">
    {/^[1-9]\d*$/.test(setupOrganization || '') && <Link className="workspace-back" to={`/admin/organizations/${setupOrganization}/setup?step=numbers`}>← Back to Organization Setup</Link>}
    <Heading title="Available Number Search" description="Search a provider’s available numbers using its supported policy and filters."><Link to="/admin/phone-numbers" className="btn-outline">Managed Inventory</Link></Heading>
    <Resource resource={providers}>{(data) => {
      const accounts = itemsOf(data);
      const account = accounts.find((item) => String(item.id) === params.get('provider')) || accounts[0];
      return <><div className="workspace-panel admin-panel"><Field label="Provider Account" name="provider" as="select" value={account?.id || ''} onChange={(event) => setParams((current) => { current.set('provider', event.target.value); return current; })}>
        {!accounts.length && <option value="">No provider accounts available</option>}{accounts.map((item) => <option key={item.id} value={item.id}>{item.name || item.displayName || `Account #${item.id}`}</option>)}
      </Field></div>
      {account && <SearchForm key={account.id} providerId={account.id} setupOrganization={setupOrganization} />}</>;
    }}</Resource>
  </section>;
}
