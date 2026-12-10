import { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { apiErrorMessage, apiSuccessMessage } from '../../../../services/http/client';
import { useToast } from '../../../../components/layout/ToastProvider';
import { DataTable, ErrorNote, Field, Status, formatDate, itemsOf } from '../../adminUi';
import { buildNumberSearchBody } from '../apiShapes';
import { isProvisioningDisabled } from '../response';

export function NumberPicker({
  api,
  organizationId,
  onSelect,
  selected,
  onSearchStateChange,
  disabled = false,
}) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const formRef = useRef(null);
  const lastAreaRef = useRef('');

  async function executeSearch({ areaCode = '', limit = 10, bestEffort = false } = {}) {
    if (busy || disabled) return;
    const body = buildNumberSearchBody({ organizationId, areaCode, limit, bestEffort });
    setBusy(true);
    setError(null);
    setResult(null);
    onSelect?.(null);
    onSearchStateChange?.({ resetIdempotency: true });
    try {
      const data = await api.searchProvisioningNumbers(body);
      setResult(data);
      const count = itemsOf(data?.numbers).length;
      notify(apiSuccessMessage(data, count ? `${count} numbers available.` : 'No numbers in this area code.'), 'success');
    } catch (failure) {
      setError(failure);
      notify(apiErrorMessage(failure), 'error');
      if (isProvisioningDisabled(failure)) onSearchStateChange?.({ unifiedDisabled: true, error: failure });
    } finally {
      setBusy(false);
    }
  }

  async function runSearch(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const areaCode = String(form.get('areaCode') || '').trim();
    if (areaCode && !/^\d{3}$/.test(areaCode)) {
      setError(new Error('Area code must be exactly 3 digits.'));
      return;
    }
    lastAreaRef.current = areaCode;
    await executeSearch({
      areaCode,
      limit: Number(form.get('limit')) || 10,
      bestEffort: form.has('bestEffort'),
    });
  }

  const numbers = itemsOf(result?.numbers);

  return <>
    <form ref={formRef} className="workspace-panel admin-panel" onSubmit={runSearch}>
      <h2><Search size={18} aria-hidden="true" /> Search numbers</h2>
      <p className="page-sub">
        {organizationId ? 'Search uses this organization’s provider binding.' : 'Search uses the platform default provider for new accounts.'}
        {' '}Prices are decimal strings as returned. Tokens expire after five minutes.
      </p>
      <div className="admin-form-grid">
        <Field label="Area code (optional)" name="areaCode" inputMode="numeric" pattern="[0-9]{3}" placeholder="e.g. 212" maxLength={3} disabled={disabled} />
        <Field label="Result limit" name="limit" type="number" min={1} max={50} defaultValue={10} disabled={disabled} />
      </div>
      <label className="check-line"><input type="checkbox" name="bestEffort" disabled={disabled} /> Include nearby numbers if the area code is out of stock</label>
      <button type="submit" className="btn-primary" disabled={busy || disabled}>{busy ? 'Searching…' : 'Search'}</button>
      <ErrorNote error={error} />
    </form>
    {result && <section className="workspace-panel admin-panel">
      <div className="workspace-heading"><h2>Available numbers</h2><small className="s">{numbers.length} results</small></div>
      {numbers.length === 0 ? <div className="admin-row-actions">
        <p className="page-sub">No numbers in this area code.</p>
        <button type="button" className="btn-outline" disabled={busy || disabled} onClick={() => executeSearch({ areaCode: lastAreaRef.current, limit: 10, bestEffort: true })}>Search nearby</button>
        <button type="button" className="btn-outline" disabled={busy || disabled} onClick={() => executeSearch({ areaCode: '', limit: 10, bestEffort: false })}>Search without area code</button>
      </div>
        : <DataTable label="Purchasable numbers" columns={['Select', 'Number', 'Match', 'Upfront', 'Monthly', 'Expires']} rows={numbers}>
          {(item) => {
            const picked = selected?.selectionToken === item.selectionToken;
            return <tr key={item.phoneNumber}>
              <td><input type="radio" name="unified-pick" checked={picked} disabled={disabled} onChange={() => {
                onSelect?.(item);
                onSearchStateChange?.({ resetIdempotency: true });
              }} aria-label={`Select ${item.phoneNumber}`} /></td>
              <th scope="row">{item.phoneNumber}</th>
              <td><Status value={item.exactMatch ? 'Exact match' : 'Best effort'} /></td>
              <td>{item.upfrontCost} {item.currency}</td>
              <td>{item.monthlyCost} {item.currency}</td>
              <td>{item.expiresAt ? formatDate(item.expiresAt) : '—'}</td>
            </tr>;
          }}
        </DataTable>}
    </section>}
  </>;
}

/** @deprecated */
export const UnifiedNumberSearch = NumberPicker;