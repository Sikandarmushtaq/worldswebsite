import { useCallback, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageSquare, Phone, Plus } from 'lucide-react';
import { useAdmin } from './AdminContext';
import { Field, Heading, Resource, Status, labelStatus, useResource } from './adminUi';
import OrganizationIntegrations from './OrganizationIntegrations';
import OrganizationNumbers, { assignedUser, managedId } from './OrganizationNumbers';
import NumberInventory from './NumberInventory';

const steps = [
  ['organization', 'Organization & Owner'],
  ['telnyx', 'Telnyx Setup'],
  ['numbers', 'Phone Numbers'],
  ['messaging', 'Messaging'],
];

function SetupSteps({ step, url }) {
  const current = steps.findIndex(([key]) => key === step);
  return <ol className="setup-steps" aria-label="Organization setup progress">
    {steps.map(([key, label], index) => <li key={key} aria-current={index === current ? 'step' : undefined}
      data-complete={index < current ? 'true' : undefined}>
      <span aria-hidden="true">{index < current ? <Check size={15} /> : index + 1}</span>
      {index < current && key !== 'organization' ? <Link to={key === 'telnyx' ? url : `${url}?step=${key}`}>{label}</Link> : label}
    </li>)}
  </ol>;
}

function NumberChoices({ organizationId, providerId, openPool }) {
  const { api } = useAdmin();
  const [importOpen, setImportOpen] = useState(false);
  const options = useResource(useCallback(() => api.searchOptions(providerId), [api, providerId]));
  return <>
    <section className="workspace-panel admin-panel">
      <div><h2>Choose a Phone Number</h2><p className="page-sub">Use a number from the bound provider account or acquire a new one.</p></div>
      <div className="setup-choice-grid">
        <div className="setup-choice">
          <Phone size={19} /><h3>Pooled Numbers</h3>
          <p>Assign a number from the managed inventory for this provider.</p>
          <button type="button" className="btn-primary" onClick={openPool}>Choose a Pooled Number</button>
        </div>
        <div className="setup-choice">
          <Plus size={19} /><h3>Buy New</h3>
          <Resource resource={options}>{(data) => {
            const canPurchase = data?.searchEnabled !== false && data?.purchaseImplemented === true && data?.canPurchase !== false;
            return <>
              <p>{canPurchase ? 'Search available numbers and review the provider quote.' : 'Purchasing is unavailable for this provider account.'}</p>
              {canPurchase && <Link className="btn-outline" to={`/admin/number-search?provider=${encodeURIComponent(providerId)}&setupOrganization=${organizationId}`}>Find a Number</Link>}
            </>;
          }}</Resource>
        </div>
      </div>
    </section>
    <details className="workspace-panel admin-panel setup-import" onToggle={(event) => setImportOpen(event.currentTarget.open)}>
      <summary>Import an Existing Provider Number</summary>
      <p className="page-sub">Sync, verify, and import a number you already own. Then choose it from the pool.</p>
      {importOpen && <NumberInventory providerId={providerId} />}
    </details>
  </>;
}

function SenderReadiness({ number, showMessaging, url }) {
  const { api } = useAdmin();
  const id = managedId(number);
  const resource = useResource(useCallback(() => api.numberReadiness(id), [api, id]));
  return <>
    <div className="workspace-heading">
      <h2>Messaging Readiness</h2>
      <button type="button" className="btn-outline" disabled={resource.loading} onClick={resource.reload}>Check Readiness</button>
    </div>
    <Resource resource={resource}>{(data) => {
      const readiness = data?.readiness ?? data;
      const ready = readiness?.configurationReady === true;
      const sendingEnabled = data?.smsSendingEnabled !== false && readiness?.smsSendingEnabled !== false;
      return <>
        <p className="page-sub">{number.phoneNumber || `Number #${id}`} · {assignedUser(number)}</p>
        <Status value={ready ? 'Ready' : 'Not Ready'} />
        {readiness?.configurationStatus && <p className="page-sub">Configuration: {labelStatus(readiness.configurationStatus)}</p>}
        {readiness?.reasonCodes?.length > 0 && <ul className="setup-instructions">{readiness.reasonCodes.map((code) => <li key={code}>{labelStatus(code)}</li>)}</ul>}
        {!ready && <p className="page-sub">Resolve the readiness issues before handing the workspace to the owner.</p>}
        {!sendingEnabled && <p className="page-sub">SMS sending is disabled by the service.</p>}
        {ready && sendingEnabled && !showMessaging && <Link className="btn-primary" to={`${url}?step=messaging&number=${encodeURIComponent(id)}`}>Continue to Messaging</Link>}
        {ready && sendingEnabled && showMessaging && <div className="setup-handoff">
          <h2><MessageSquare size={18} /> Owner Handoff</h2>
          <ol className="setup-instructions">
            <li>The workspace owner signs in, changes the temporary password, and records verified recipient consent in <strong>Messaging Consent</strong>.</li>
            <li>The assigned user opens <strong>Messages</strong> and selects this sender to send and receive SMS.</li>
          </ol>
        </div>}
      </>;
    }}</Resource>
  </>;
}

function SetupReadiness({ rows, showMessaging, numberId, url }) {
  const [chosenId, setChosenId] = useState(numberId);
  if (!rows) return null;
  const senders = rows.filter((item) => managedId(item) != null && assignedUser(item) != null &&
    !['unassigned', 'unassignment_pending', 'release_pending', 'released'].includes(item.status));
  const number = senders.find((item) => String(managedId(item)) === chosenId) ?? senders[0];
  return <section className="workspace-panel admin-panel">
    {senders.length > 1 && <Field label="Assigned Number" as="select" value={managedId(number)} onChange={(event) => setChosenId(event.target.value)}>
      {senders.map((item) => <option key={managedId(item)} value={managedId(item)}>{item.phoneNumber ?? managedId(item)}</option>)}
    </Field>}
    {number ? <SenderReadiness number={number} showMessaging={showMessaging} url={url} />
      : <><h2>Messaging Readiness</h2><p className="page-sub">Assign a phone number to a workspace user to check its SMS readiness.</p></>}
  </section>;
}

export default function OrganizationSetup() {
  const { id } = useParams();
  const [query] = useSearchParams();
  const { api } = useAdmin();
  const resource = useResource(useCallback(() => {
    if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) throw new Error('Enter a valid organization ID.');
    return api.organization(id);
  }, [api, id]));
  const requestedStep = query.get('step');
  const step = ['numbers', 'messaging'].includes(requestedStep) ? requestedStep : 'telnyx';
  const organizationUrl = `/admin/organizations/${encodeURIComponent(id)}`;
  const url = `${organizationUrl}/setup`;
  const numbersLink = `${url}?step=numbers`;
  const numberId = query.get('number');

  return <section className="workspace-page admin-page">
    <Link to={organizationUrl} className="workspace-back"><ArrowLeft size={15} /> Back to Organization</Link>
    <Resource resource={resource}>{(organization) => <>
      <Heading title="Set Up Organization" description={`${organization.name} · Organization #${organization.id}`}>
        <Status value={organization.status} />
      </Heading>
      {organization.owner && <p className="page-sub">Workspace owner: {organization.owner.fullName || organization.owner.email}</p>}
      <OrganizationIntegrations key={id} id={id} setup={{
        step,
        numbersLink,
        telnyxSteps: <SetupSteps step="telnyx" url={url} />,
        showNext: (providerId) => <>
          {step === 'numbers' && <SetupSteps step="numbers" url={url} />}
          <OrganizationNumbers id={id} providerId={providerId}
            beforeAssignments={step === 'numbers' ? (openPool) => <NumberChoices organizationId={id} providerId={providerId} openPool={openPool} />
              : () => <SetupSteps step="messaging" url={url} />}>
            {(rows) => <SetupReadiness key={`${step}:${numberId}`} rows={rows} showMessaging={step === 'messaging'} numberId={numberId} url={url} />}
          </OrganizationNumbers>
        </>,
      }} />
    </>}</Resource>
  </section>;
}
