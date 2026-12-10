import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../providers/auth/AuthProvider';
import { apiErrorMessage, apiSuccessMessage } from '../../services/http/client';
import { useToast } from '../../components/layout/ToastProvider';
import { ActionDialog, DataTable, Field, Heading, Pager, Resource, Status, formatDate, itemsOf, labelStatus, useResource } from '../admin/adminUi';
import { isOrganizationOwner } from '../admin/ProvisionPage';
import { messagingApi, smsUseCases } from '../../services/dashboard/messaging.api';
import { normalizeRecipient } from './recipientNumber';
import RecipientField from './RecipientField';

function ConsentManager() {
  const notify = useToast();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ recipient: '', purpose: '' });
  const submittedFilter = useRef(null);
  const [requests, setRequests] = useState(null);
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState(null);
  const consents = useResource(useCallback(() => messagingApi.consents({ ...filters, page, pageSize: 20 }), [filters, page]));

  useEffect(() => {
    if (submittedFilter.current !== filters || consents.loading || consents.error) return;
    submittedFilter.current = null;
    notify(apiSuccessMessage(consents.data, 'Consent records loaded.'));
  }, [consents.data, consents.error, consents.loading, filters, notify]);

  function filterConsents(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const recipient = form.get('recipient').trim();
      const next = { recipient: recipient ? normalizeRecipient(recipient, form.get('recipientCountry')) : '', purpose: form.get('purpose') };
      submittedFilter.current = next;
      setPage(1);
      setFilters(next);
    } catch (failure) {
      notify(apiErrorMessage(failure), 'error');
    }
  }

  async function lookup(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true); setRequests(null);
    try {
      const recipient = normalizeRecipient(fields.get('recipient'), fields.get('recipientCountry'));
      const data = await messagingApi.resubscriptionRequests(recipient);
      setRequests({ recipient, items: itemsOf(data?.requests ?? data) });
      notify(apiSuccessMessage(data, 'Resubscription requests loaded.'));
    } catch (failure) { notify(apiErrorMessage(failure), 'error'); }
    finally { setBusy(false); }
  }

  const purposeField = (name, includeAll = false) => <Field label="Purpose" name={name} as="select">
    {includeAll && <option value="">Any purpose</option>}
    {smsUseCases.map((purpose) => <option value={purpose} key={purpose}>{labelStatus(purpose)}</option>)}
  </Field>;

  return <section className="workspace-page admin-page">
    <Heading title="SMS Consent &amp; Suppression" description="Review consent evidence and recipient resubscription requests.">
      <button type="button" className="btn-outline" onClick={() => setAction({ type: 'suppress' })}>Suppress Recipient</button>
      <button type="button" className="btn-primary" onClick={() => setAction({ type: 'consent' })}>Record Consent</button>
    </Heading>
    <section className="workspace-panel admin-panel"><h2>Consent Records</h2>
      <form className="workspace-actions" onSubmit={filterConsents}>
        <RecipientField />
        {purposeField('purpose', true)}
        <button type="submit" className="btn-outline">Filter</button>
      </form>
      <Resource resource={consents} errorMessage="Could not load consent records.">{(data) => <>
        <DataTable label="SMS consent records" columns={['Recipient', 'Purpose', 'Scope', 'Status', 'Source', 'Updated']} rows={itemsOf(data?.consents ?? data)}>
          {(item) => <tr key={item.id}><th scope="row">{item.recipient}</th><td>{labelStatus(item.purpose)}</td><td>{item.scope}</td>
            <td><Status value={item.status} /></td><td>{item.source}</td><td>{formatDate(item.grantedAt ?? item.updatedAt ?? item.createdAt)}</td></tr>}
        </DataTable>
        <Pager data={data} page={page} setPage={setPage} />
      </>}</Resource>
    </section>
    <section className="workspace-panel admin-panel"><h2>Resubscription Requests</h2>
      <form className="workspace-actions" onSubmit={lookup}><RecipientField required />
        <button type="submit" className="btn-outline" disabled={busy}>Find Requests</button></form>
      {requests && <DataTable label="Resubscription requests" columns={['Event', 'Status', 'Received', 'Action']} rows={requests.items}>
        {(item) => {
          const id = item.resubscriptionEventId ?? item.eventId ?? item.id;
          return <tr key={id}><th scope="row">{id}</th><td><Status value={item.status} /></td><td>{formatDate(item.createdAt ?? item.receivedAt)}</td>
            <td><button type="button" className="workspace-link" disabled={!id} onClick={() => setAction({ type: 'consent', recipient: requests.recipient, eventId: id })}>Record Verified Consent</button></td></tr>;
        }}
      </DataTable>}
    </section>
    {action?.type === 'suppress' && <ActionDialog title="Suppress Recipient" confirm="Suppress" onClose={() => setAction(null)} onSuccess={consents.reload}
      onSubmit={({ recipient, recipientCountry, reason, source }) => messagingApi.suppress({ recipient: normalizeRecipient(recipient, recipientCountry), reason: reason.trim(), ...(source.trim() && { source: source.trim() }) })}>
      <RecipientField required /><Field label="Reason" name="reason" required /><Field label="Source (optional)" name="source" />
    </ActionDialog>}
    {action?.type === 'consent' && <ActionDialog title="Record Consent" confirm="Save Consent" onClose={() => setAction(null)} onSuccess={consents.reload}
      onSubmit={({ recipient, recipientCountry, purpose, scope, status, source, evidenceReference }) => {
        const reference = evidenceReference.trim();
        if (status === 'verified' && !reference) throw new Error('Verified consent requires an independent evidence reference.');
        return messagingApi.recordConsent({
          recipient: normalizeRecipient(recipient, recipientCountry), purpose, scope: scope.trim(), status, source: source.trim(),
          ...(reference && { evidenceReference: reference }),
          ...(action.eventId && { resubscriptionEventId: action.eventId }),
        });
      }}>
      <RecipientField defaultValue={action.recipient} readOnly={Boolean(action.eventId)} required />
      {purposeField('purpose')}
      <Field label="Scope" name="scope" required />
      {action.eventId ? <Field label="Status" name="status" readOnly value="verified" /> :
        <Field label="Status" name="status" as="select">{['verified', 'unverified', 'revoked'].map((status) => <option key={status} value={status}>{labelStatus(status)}</option>)}</Field>}
      <Field label="Source" name="source" required /><Field label="Evidence Reference" name="evidenceReference" required={Boolean(action.eventId)} />
    </ActionDialog>}
  </section>;
}

export function MessagingPolicyPage() {
  const { account } = useAuth();
  return isOrganizationOwner(account) ? <ConsentManager /> : <Navigate to="/dashboard" replace />;
}

function AssignedNumber({ id, phone }) {
  const resource = useResource(useCallback(() => messagingApi.sender(id), [id]));
  return <Resource resource={resource}>{(data) => {
    const number = data.number ?? (typeof data.phoneNumber === 'object' ? data.phoneNumber : data);
    const readiness = data.readiness ?? number.readiness ?? number;
    return <section className="workspace-panel admin-panel"><div className="workspace-heading">
      <h2>{number.phoneNumber || phone || 'Assigned Sender'}</h2><button type="button" className="btn-outline" onClick={resource.reload}>Refresh Readiness</button>
    </div><dl className="admin-details">
      <div><dt>Number Status</dt><dd><Status value={number.status ?? data.status} /></dd></div>
      <div><dt>Configuration Ready</dt><dd>{readiness.configurationReady === true ? 'Yes' : 'No'}</dd></div>
      <div><dt>Checked</dt><dd>{formatDate(readiness.checkedAt)}</dd></div>
      {!!readiness.reasonCodes?.length && <div><dt>Reason Codes</dt><dd>{readiness.reasonCodes.join(', ')}</dd></div>}
      {readiness.configurationError && <div><dt>Configuration Error</dt><dd>{readiness.configurationError.code ?? readiness.configurationError.message ?? String(readiness.configurationError)}</dd></div>}
    </dl></section>;
  }}</Resource>;
}

export function WorkspaceSenderPage() {
  const list = useResource(messagingApi.numbers);
  return <section className="workspace-page admin-page">
    <Heading title="Sender Number" description="Review the assigned number and messaging readiness.">
      <button type="button" className="btn-primary" onClick={() => list.reload()}>Refresh Readiness</button>
    </Heading>
    <Resource resource={list}>{(data) => {
      const item = itemsOf(data?.numbers ?? data?.phoneNumbers ?? data?.assignments ?? data)[0] ?? data?.sender ?? data?.number;
      const id = item?.managedPhoneNumberId ?? item?.id;
      return id != null ? <AssignedNumber id={id} phone={item.phoneNumber ?? item.number} /> :
        <p className="admin-empty">There is no sender number assigned to your account.</p>;
    }}</Resource>
  </section>;
}
