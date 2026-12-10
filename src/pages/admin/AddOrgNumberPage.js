import { useCallback, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { apiErrorMessage, apiSuccessMessage } from '../../services/http/client';
import { useToast } from '../../components/layout/ToastProvider';
import { useAdmin } from './AdminContext';
import {
  ErrorNote,
  Field,
  Heading,
  Resource,
  itemsOf,
  useResource,
} from './adminUi';
import {
  ProvisioningProgress,
  PrecheckChecklist,
  NumberPicker,
  ClassicFallback,
  buildPurchaseNumberBody,
  canPurchaseNumbers,
  handleConfirmError,
  isProvisioningDisabled,
  provisioningIdFromResponse,
  provisioningIdempotencyKey,
  useProvisioningFeature,
} from './provisioning';

export default function AddOrgNumberPage() {
  const { api } = useAdmin();
  const notify = useToast();
  const unifiedProbe = useProvisioningFeature();
  const [params, setParams] = useSearchParams();
  const orgId = params.get('orgId') || '';
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmError, setConfirmError] = useState(null);
  const [selectedToken, setSelectedToken] = useState(null);
  const [assignUserId, setAssignUserId] = useState('');
  const [accepted, setAccepted] = useState(null);
  const [unifiedDisabled, setUnifiedDisabled] = useState(false);
  const [searchGeneration, setSearchGeneration] = useState(0);
  const idempotencyRef = useRef(null);

  const organizations = useResource(useCallback(() => api.organizations({ status: 'active', page: 1, pageSize: 100 }), [api]));
  const assigneesResource = useResource(useCallback(() => (orgId ? api.assignees(orgId) : null), [api, orgId]));
  const profile = useResource(useCallback(() => (orgId ? api.profileMapping(orgId) : null), [api, orgId]));
  const compliance = useResource(useCallback(() => (orgId ? api.compliance(orgId) : null), [api, orgId]));

  const unifiedAvailable = unifiedProbe.enabled && !unifiedDisabled;
  const canBuy = canPurchaseNumbers(compliance.data);

  const assignees = itemsOf(assigneesResource.data?.assignees ?? assigneesResource.data?.users ?? assigneesResource.data)
    .filter((item) => item.managedPhoneNumberId == null);

  function resetOrgFlow() {
    setSelectedToken(null);
    setAccepted(null);
    setAssignUserId('');
    idempotencyRef.current = null;
    setSearchGeneration((n) => n + 1);
  }

  function onSearchStateChange(meta) {
    if (meta?.unifiedDisabled) setUnifiedDisabled(true);
    if (meta?.resetIdempotency) idempotencyRef.current = null;
  }

  function searchAgain() {
    idempotencyRef.current = null;
    setSelectedToken(null);
    setAccepted(null);
    setSearchGeneration((n) => n + 1);
  }

  async function confirmPurchase(event) {
    event.preventDefault();
    if (confirmBusy || !orgId || !selectedToken || !unifiedAvailable || !canBuy) return;
    if (!idempotencyRef.current) idempotencyRef.current = provisioningIdempotencyKey(`num-${orgId}`);
    const userValue = assignUserId === 'unassigned' ? null : Number(assignUserId);
    if (assignUserId === '') {
      setConfirmError(new Error('Select a member or Unassigned.'));
      return;
    }
    if (assignUserId !== 'unassigned' && !Number.isFinite(userValue)) {
      setConfirmError(new Error('Select a valid assignee from the list.'));
      return;
    }
    setConfirmBusy(true);
    setConfirmError(null);
    try {
      const body = buildPurchaseNumberBody({
        selectionToken: selectedToken.selectionToken,
        assignUserId: userValue,
      });
      const data = await api.purchaseOrgNumberProvisioning(orgId, body, idempotencyRef.current);
      setAccepted(data);
      notify(apiSuccessMessage(data, 'Purchase accepted.'), 'success');
    } catch (failure) {
      setConfirmError(failure);
      notify(apiErrorMessage(failure), 'error');
      if (isProvisioningDisabled(failure)) setUnifiedDisabled(true);
      handleConfirmError(failure.code, {
        resetIdempotency: () => { idempotencyRef.current = null; },
        resetSearch: () => setSelectedToken(null),
      });
    } finally {
      setConfirmBusy(false);
    }
  }

  const provisioningId = provisioningIdFromResponse(accepted);
  const showProgress = Boolean(provisioningId);

  return <section className="workspace-page admin-page">
    <Heading title="Add number" description="Buy and assign a US local number for an existing organization.">
      <Link to="/admin/number-search" className="btn-outline">Advanced number search</Link>
      <Link to="/admin/organizations" className="btn-outline">Organizations</Link>
    </Heading>
    <div className="admin-two-col">
      <div style={{ display: 'grid', gap: 16 }}>
        <Resource resource={organizations}>{(orgData) => <section className="workspace-panel admin-panel">
          <h2>Organization</h2>
          <Field
            label="Active organization"
            as="select"
            value={orgId}
            onChange={(event) => {
              setParams(event.target.value ? { orgId: event.target.value } : {});
              resetOrgFlow();
            }}
          >
            <option value="">Select organization</option>
            {itemsOf(orgData).map((item) => (
              <option key={item.id} value={item.id}>{item.name} (ID {item.id})</option>
            ))}
          </Field>
        </section>}</Resource>
        {unifiedProbe.ready && !unifiedAvailable && <ClassicFallback orgId={orgId || undefined} />}
        {orgId && unifiedAvailable && <>
          <PrecheckChecklist orgId={orgId} profile={profile} compliance={compliance} />
          <Resource resource={assigneesResource}>{() => <section className="workspace-panel admin-panel">
            <h2>Assign to member</h2>
            <Field label="Workspace member" as="select" value={assignUserId} onChange={(event) => setAssignUserId(event.target.value)} required disabled={!canBuy}>
              <option value="">Select assignee</option>
              <option value="unassigned">Unassigned</option>
              {assignees.map((item) => <option key={item.userId ?? item.id} value={item.userId ?? item.id}>{item.fullName || item.email || item.userId}</option>)}
            </Field>
          </section>}</Resource>
          <NumberPicker
            key={`${orgId}-${searchGeneration}`}
            api={api}
            organizationId={orgId}
            onSelect={setSelectedToken}
            selected={selectedToken}
            onSearchStateChange={onSearchStateChange}
            disabled={!canBuy || assignUserId === ''}
          />
          {selectedToken && canBuy && assignUserId !== '' && <form className="workspace-panel admin-panel" onSubmit={confirmPurchase}>
            <h2><Phone size={18} aria-hidden="true" /> Confirm</h2>
            <p className="page-sub">Number <strong>{selectedToken.phoneNumber}</strong> · upfront {selectedToken.upfrontCost} · monthly {selectedToken.monthlyCost}</p>
            <ErrorNote error={confirmError} />
            <button type="submit" className="btn-primary" disabled={confirmBusy}>{confirmBusy ? 'Buying…' : 'Buy'}</button>
          </form>}
        </>}
      </div>
      {showProgress && <ProvisioningProgress
        api={api}
        provisioningId={provisioningId}
        initial={accepted?.status ? { status: accepted.status, organizationId: Number(orgId) } : null}
        onSearchAgain={searchAgain}
        onTerminal={(snapshot) => {
          if (snapshot?.status === 'succeeded') notify('Provisioning finished.', 'success');
        }}
      />}
    </div>
  </section>;
}