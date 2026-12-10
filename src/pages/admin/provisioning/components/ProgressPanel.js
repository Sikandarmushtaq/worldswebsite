import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, X } from 'lucide-react';
import { apiErrorMessage, apiSuccessMessage } from '../../../../services/http/client';
import { useToast } from '../../../../components/layout/ToastProvider';
import { ErrorNote, Status } from '../../adminUi';
import { STEP_LABELS } from '../config';
import { useProvisioningPoll } from '../hooks/usePoll';
import { isTerminalProvisioningStatus, provisioningNeedsAction } from '../status';

function messagingProgressLabel(state) {
  const key = String(state || '').toLowerCase();
  if (key === 'ready') return 'ready';
  if (key === 'unassigned') return 'unassigned';
  if (key === 'not_requested') return 'not requested';
  if (key === 'blocked') return 'blocked';
  return 'pending';
}

function ProgressTick({ done, pending, fail, label }) {
  const Icon = fail ? X : done ? Check : Clock;
  return <li className="provisioning-tick" data-state={fail ? 'fail' : done ? 'done' : pending ? 'pending' : 'idle'}>
    <Icon size={16} aria-hidden="true" />
    <span>{label}</span>
  </li>;
}

export function ProvisioningProgress({
  api,
  provisioningId,
  initial,
  onTerminal,
  onSearchAgain,
}) {
  const notify = useToast();
  const [resumeBusy, setResumeBusy] = useState(false);
  const { data, error, loading, reload, setData } = useProvisioningPoll(api, provisioningId, {
    enabled: Boolean(provisioningId),
    onTerminal,
  });
  const snapshot = data || initial;
  const status = String(snapshot?.status || '').toLowerCase();
  const waiting = status === 'waiting';
  const progressError = snapshot?.error;
  const failed = status === 'failed' || status === 'cancelled';
  const succeeded = status === 'succeeded';
  const working = status === 'queued' || status === 'running';

  async function resume() {
    if (!provisioningId || resumeBusy) return;
    setResumeBusy(true);
    try {
      const next = await api.resumeProvisioning(provisioningId);
      setData(next);
      notify(apiSuccessMessage(next, 'Provisioning resumed.'), 'success');
      await reload();
    } catch (failure) {
      notify(apiErrorMessage(failure), 'error');
    } finally {
      setResumeBusy(false);
    }
  }

  if (!snapshot && loading) return <p className="page-sub">Loading provisioning status…</p>;

  const messaging = messagingProgressLabel(snapshot?.messagingState);

  return <section className="workspace-panel admin-panel provisioning-progress" role="status" aria-live="polite">
    <h2>Provisioning progress</h2>
    {succeeded && snapshot?.messagingState === 'not_requested' && (
      <p className="page-sub provisioning-done-banner">Organization created.</p>
    )}
    {succeeded && snapshot?.messagingState !== 'not_requested' && (
      <p className="page-sub provisioning-done-banner">Done.</p>
    )}
    {working && <p className="page-sub">Working… {STEP_LABELS[snapshot?.currentStep] || snapshot?.currentStep || ''}</p>}
    {waiting && progressError?.message && <p className="page-sub">{progressError.message}</p>}
    {failed && <p className="page-sub admin-inline-error">The purchase failed.</p>}

    <ul className="provisioning-tick-list">
      <ProgressTick done={snapshot?.organizationCreated} label="Organization ready" />
      <ProgressTick done={snapshot?.numberAcquired} label="Number bought" fail={failed && !snapshot?.numberAcquired} />
      <ProgressTick done={snapshot?.numberAssigned} label="Assigned to member" fail={failed && snapshot?.numberAcquired && !snapshot?.numberAssigned} />
      <ProgressTick
        done={messaging === 'ready' || messaging === 'unassigned'}
        pending={messaging === 'pending'}
        label={`Messaging: ${messaging}`}
      />
    </ul>

    {!succeeded && !failed && status && <p className="page-sub"><Status value={snapshot?.status} /></p>}

    {progressError && !waiting && !succeeded && (
      <div className="admin-inline-error" role="alert">
        <strong>{progressError.code || 'Notice'}</strong>
        <p>{progressError.message}</p>
        {progressError.actionRequired && <p>{progressError.actionRequired}</p>}
      </div>
    )}

    <div className="admin-row-actions">
      {snapshot?.purchaseOrderId && <Link className="btn-outline" to={`/admin/number-orders/${encodeURIComponent(snapshot.purchaseOrderId)}`}>Open order</Link>}
      {snapshot?.managedPhoneNumberId != null && <Link className="btn-outline" to={`/admin/phone-numbers/${encodeURIComponent(snapshot.managedPhoneNumberId)}`}>Open number</Link>}
      {snapshot?.organizationId != null && <Link className="btn-outline" to={`/admin/organizations/${snapshot.organizationId}/setup`}>Telnyx setup</Link>}
      {provisioningNeedsAction(status) && <button type="button" className="btn-primary" disabled={resumeBusy || loading} onClick={resume}>{resumeBusy ? 'Resuming…' : 'Resume'}</button>}
      {failed && onSearchAgain && <button type="button" className="btn-primary" onClick={onSearchAgain}>Search again</button>}
      {!isTerminalProvisioningStatus(status) && !provisioningNeedsAction(status) && (
        <button type="button" className="btn-outline" disabled={loading} onClick={reload}>{loading ? 'Refreshing…' : 'Refresh status'}</button>
      )}
    </div>
    <ErrorNote error={error} />
  </section>;
}