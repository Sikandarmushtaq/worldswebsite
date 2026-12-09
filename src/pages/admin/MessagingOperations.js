import { useCallback, useState } from 'react';
import { useAdmin } from './AdminContext';
import { ActionDialog, DataTable, Field, Heading, Pager, Resource, Status, formatDate, itemsOf, labelStatus, useResource } from './adminUi';

function QueueCounts({ data, prefix = '' }) {
  const stats = Object.entries(data ?? {}).filter(([, value]) => typeof value === 'number' && Number.isFinite(value));
  const groups = Object.entries(data ?? {}).filter(([, value]) => value && typeof value === 'object' && !Array.isArray(value));
  return <>
    {stats.length > 0 && <dl className="admin-details">{stats.map(([key, value]) => <div key={key}><dt>{prefix}{labelStatus(key.replace(/([a-z])([A-Z])/g, '$1 $2'))}</dt><dd>{value}</dd></div>)}</dl>}
    {groups.map(([key, value]) => <QueueCounts key={key} data={value} prefix={`${prefix}${labelStatus(key.replace(/([a-z])([A-Z])/g, '$1 $2'))} · `} />)}
    {!prefix && !stats.length && !groups.length && <p className="admin-empty">No operation counts returned.</p>}
  </>;
}

function DispatchJob({ id }) {
  const { api } = useAdmin();
  const resource = useResource(useCallback(() => api.dispatchJob(id), [api, id]));
  return <Resource resource={resource}>{(data) => {
    const job = data.job ?? data;
    return <dl className="admin-details">
      <div><dt>Job ID</dt><dd>{job.id ?? job.jobId ?? id}</dd></div>
      <div><dt>Message ID</dt><dd>{job.messageId ?? '—'}</dd></div>
      <div><dt>Dispatch Status</dt><dd><Status value={job.dispatchStatus ?? job.status} /></dd></div>
      <div><dt>Delivery Status</dt><dd><Status value={job.deliveryStatus} /></dd></div>
      <div><dt>Next Attempt</dt><dd>{formatDate(job.nextAttemptAt)}</dd></div>
      {job.errorCode && <div><dt>Error Code</dt><dd>{job.errorCode}</dd></div>}
    </dl>;
  }}</Resource>;
}

export default function MessagingOperations() {
  const { api } = useAdmin();
  const [page, setPage] = useState(1);
  const [job, setJob] = useState(null);
  const [action, setAction] = useState(null);
  const counts = useResource(api.messagingOperations);
  const events = useResource(useCallback(() => api.messagingEvents({ page, pageSize: 20 }), [api, page]));
  const refresh = () => { events.reload(); counts.reload(); };

  return <section className="workspace-page admin-page">
    <Heading title="Messaging Operations" description="Monitor dispatch and webhook processing.">
      <button type="button" className="btn-outline" onClick={refresh}>Refresh</button>
      <button type="button" className="btn-primary" onClick={() => setAction({ type: 'reconcile' })}>Reconcile Message</button>
    </Heading>
    <div className="admin-two-col">
      <section className="workspace-panel admin-panel"><h2>Queue Counts</h2>
        <Resource resource={counts}>{(data) => <QueueCounts data={data} />}</Resource>
      </section>
      <section className="workspace-panel admin-panel"><h2>Dispatch Job</h2>
        <form className="workspace-actions" onSubmit={(event) => {
          event.preventDefault();
          const id = new FormData(event.currentTarget).get('jobId').trim();
          if (id) setJob({ id, version: (job?.version ?? 0) + 1 });
        }}>
          <Field label="Job ID" name="jobId" required maxLength={191} />
          <button type="submit" className="btn-outline">Look Up Job</button>
        </form>
        {job && <DispatchJob key={job.version} id={job.id} />}
      </section>
    </div>
    <section className="workspace-panel admin-panel"><h2>Webhook Events</h2>
      <Resource resource={events}>{(data) => <>
        <DataTable label="Messaging webhook events" columns={['Event', 'Type', 'Status', 'Received', 'Error', 'Action']} rows={itemsOf(data?.events ?? data)}>
          {(item) => {
            const id = item.id ?? item.eventId;
            return <tr key={id}><th scope="row">{item.providerEventId ?? id}</th><td>{item.eventType ?? item.type ?? '—'}</td>
              <td><Status value={item.processingStatus ?? item.status} /></td><td>{formatDate(item.receivedAt ?? item.createdAt)}</td>
              <td>{item.errorCode ?? item.lastErrorCode ?? '—'}</td>
              <td><button className="workspace-link" type="button" disabled={id == null} onClick={() => setAction({ type: 'reprocess', id })}>Reprocess</button></td></tr>;
          }}
        </DataTable>
        <Pager data={data} page={page} setPage={setPage} />
      </>}</Resource>
    </section>
    {action && <ActionDialog title={action.type === 'reconcile' ? 'Reconcile Message' : 'Reprocess Webhook Event'}
      description={action.type === 'reconcile' ? 'Check the current provider outcome for an existing message.' : `Reprocess webhook event ${action.id}.`}
      onClose={() => setAction(null)} onSuccess={refresh}
      onSubmit={({ messageId }) => {
        if (action.type === 'reprocess') return api.reprocessEvent(action.id);
        const id = messageId.trim();
        if (!/^\d+$/.test(id)) throw new Error('Enter a valid message ID.');
        return api.reconcileMessage(id);
      }}>
      {action.type === 'reconcile' && <Field name="messageId" label="Message ID" inputMode="numeric" required />}
    </ActionDialog>}
  </section>;
}
