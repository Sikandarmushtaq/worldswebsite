import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAdmin } from './AdminContext';
import { ActionDialog, DataTable, Field, Heading, Resource, Status, formatDate, itemsOf, useResource } from './adminUi';

const lifecycleActions = {
  reconcile: ['Reconcile Number', 'Refresh the provider observations for this number.'],
  suspend: ['Suspend Number', 'Suspend sending while retaining the current assignment.'],
  resume: ['Resume Number', 'Resume this number if the readiness checks pass.'],
  unassign: ['Detach Provider Assignment', 'Queue provider configuration removal. The number cannot be reassigned until the job completes.'],
  release: ['Release Number', 'Release this number from the provider. Enter its exact E.164 number to confirm.'],
};
const jobStates = ['queued', 'pending', 'processing', 'running', 'retrying', 'retry_scheduled'];

export function NumberJob({ id, onComplete }) {
  const { api } = useAdmin();
  const resource = useResource(useCallback(() => api.numberJob(id), [api, id]));
  const job = resource.data?.job ?? resource.data;
  useEffect(() => {
    if (!job) return undefined;
    if (!jobStates.includes(job.status)) {
      onComplete?.();
      return undefined;
    }
    const delay = Date.parse(job.nextAttemptAt) - Date.now();
    const timer = window.setTimeout(resource.reload, Math.max(5000, Math.min(2147483647, delay || 5000)));
    return () => window.clearTimeout(timer);
  }, [job, onComplete, resource.reload]);

  return <Resource resource={resource}>{() => <section className="workspace-panel admin-panel">
    <h2>Provisioning Job</h2>
    <dl className="admin-details">
      <div><dt>Job ID</dt><dd>{id}</dd></div>
      <div><dt>Status</dt><dd><Status value={job.status} /></dd></div>
      <div><dt>Current Step</dt><dd>{job.currentStep ?? job.step ?? '—'}</dd></div>
      <div><dt>Next Attempt</dt><dd>{formatDate(job.nextAttemptAt)}</dd></div>
      {job.errorCode && <div><dt>Error Code</dt><dd>{job.errorCode}</dd></div>}
    </dl>
  </section>}</Resource>;
}

export default function ManagedNumberDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { api } = useAdmin();
  const [action, setAction] = useState(null);
  const [jobId, setJobId] = useState(null);
  const readiness = useResource(useCallback(() => api.numberReadiness(id), [api, id]));
  const history = useResource(useCallback(() => api.numberHistory(id), [api, id]));
  const record = readiness.data?.readiness ?? readiness.data;
  const phoneNumber = record?.phoneNumber ?? state?.phoneNumber;
  const status = record?.numberStatus ?? record?.status ?? state?.status;
  const actions = Object.keys(lifecycleActions).filter((key) => {
    if (status === 'released') return false;
    if (status === 'unassignment_pending' || status === 'release_pending') return key === 'reconcile';
    if (key === 'suspend') return status !== 'suspended';
    if (key === 'resume') return status === 'suspended';
    if (key === 'release') return record?.releaseImplemented !== false;
    return true;
  });
  const { reload: reloadReadiness } = readiness;
  const { reload: reloadHistory } = history;
  const refresh = useCallback(() => {
    reloadReadiness();
    reloadHistory();
  }, [reloadReadiness, reloadHistory]);

  function run({ reason, confirmationPhoneNumber }) {
    if (action === 'reconcile') return api.reconcileNumber(id);
    const body = { reason: reason.trim() };
    if (!body.reason) throw new Error('Enter a reason for this change.');
    if (action === 'suspend') return api.suspendNumber(id, body);
    if (action === 'resume') return api.resumeNumber(id, body);
    if (action === 'unassign') return api.unassignNumber(id, { ...body, confirmUnassignment: true });
    const confirmation = confirmationPhoneNumber.trim();
    if (!/^\+[1-9]\d{1,14}$/.test(confirmation) || (phoneNumber && confirmation !== phoneNumber)) throw new Error('Enter the exact E.164 number to release.');
    return api.releaseNumber(id, { ...body, confirmRelease: true, confirmationPhoneNumber: confirmation });
  }

  return <section className="workspace-page admin-page">
    <Link className="workspace-back" to="/admin/phone-numbers">← Back to Number Inventory</Link>
    <Heading title={phoneNumber || 'Managed Phone Number'} description={`Inventory ID ${id}`}>
      <Link to="/admin/organizations" className="btn-outline">Manage Organization Assignments</Link>
      <button type="button" className="btn-outline" onClick={refresh}>Refresh</button>
    </Heading>
    <Resource resource={readiness}>{() => <section className="workspace-panel admin-panel">
      <h2>Messaging Readiness</h2>
      <dl className="admin-details">
        <div><dt>Readiness</dt><dd><Status value={record.configurationReady === true ? 'Ready' : 'Not Ready'} /></dd></div>
        <div><dt>Configuration</dt><dd><Status value={record.configurationStatus} /></dd></div>
        <div><dt>Checked</dt><dd>{formatDate(record.checkedAt)}</dd></div>
        {record.configurationError && <div><dt>Configuration Error</dt><dd>{record.configurationError.code || record.configurationError.message || String(record.configurationError)}</dd></div>}
        {!!record.reasonCodes?.length && <div><dt>Reason Codes</dt><dd>{record.reasonCodes.join(', ')}</dd></div>}
      </dl>
      <div className="workspace-actions">{actions.map((key) => <button key={key} type="button" className="btn-outline" onClick={() => setAction(key)}>{lifecycleActions[key][0]}</button>)}</div>
    </section>}</Resource>
    {(jobId || record?.jobId) && <NumberJob id={jobId || record.jobId} onComplete={jobId ? refresh : undefined} />}
    <section className="workspace-panel admin-panel"><h2>Operation History</h2>
      <Resource resource={history}>{(data) => <DataTable label="Number operation history" columns={['Operation', 'Status', 'Reason', 'Date']} rows={itemsOf(data)}>
        {(item, index) => <tr key={item.id ?? index}><th scope="row">{item.operation ?? item.action ?? item.type}</th><td><Status value={item.status} /></td><td>{item.reason || item.errorCode || '—'}</td><td>{formatDate(item.createdAt)}</td></tr>}
      </DataTable>}</Resource>
    </section>
    {action && <ActionDialog title={lifecycleActions[action][0]} description={lifecycleActions[action][1]} confirm={lifecycleActions[action][0]}
      onClose={() => setAction(null)} onSubmit={run} onSuccess={(result) => { if (result?.jobId) setJobId(result.jobId); refresh(); }}>
      {action !== 'reconcile' && <Field name="reason" label="Reason" as="textarea" required maxLength={500} />}
      {action === 'release' && <Field name="confirmationPhoneNumber" label="Confirm Phone Number" type="tel" required placeholder={phoneNumber} />}
    </ActionDialog>}
  </section>;
}
