import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiErrorMessage, apiSuccessMessage } from '../../services/http/client';
import { apiPaths } from '../../services/http/config';
import { useAuth } from '../../providers/auth/AuthProvider';
import { authenticatedRequest } from '../../services/auth/session';
import { validatePassword } from '../../services/auth/passwordRules';
import { useToast } from '../../components/layout/ToastProvider';
import { ErrorNote, Field, Heading, formatDate } from './adminUi';
import { useAdmin } from './AdminContext';
import {
  ProvisioningProgress,
  ClassicFallback,
  NumberPicker,
  buildCreateAccountBody,
  handleConfirmError,
  isProvisioningDisabled,
  provisioningIdFromResponse,
  provisioningIdempotencyKey,
  useProvisioningFeature,
} from './provisioning';

export function isOrganizationOwner(account) {
  return account?.role === 'org_owner' || Boolean(account?.workspaces?.some((item) => item.role === 'org_owner'));
}

async function legacyCreate(body) {
  return authenticatedRequest(apiPaths.adminUsers, { method: 'POST', body, keepMessage: true });
}

export default function ProvisionPage({ member = false }) {
  const { account } = useAuth();
  const { api } = useAdmin();
  const navigate = useNavigate();
  const notify = useToast();
  const unifiedProbe = useProvisioningFeature();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [accepted, setAccepted] = useState(null);
  const [unified, setUnified] = useState(null);
  const [addNumberNow, setAddNumberNow] = useState(false);
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [unifiedDisabled, setUnifiedDisabled] = useState(false);
  const [searchGeneration, setSearchGeneration] = useState(0);
  const idempotencyRef = useRef(null);
  const ownerWorkspaces = (account?.workspaces || []).filter((item) => item.role === 'org_owner');

  const unifiedAvailable = unifiedProbe.enabled && !unifiedDisabled;

  if (member && !isOrganizationOwner(account)) return <Navigate to="/dashboard" replace />;

  function resetIdempotency() {
    idempotencyRef.current = null;
  }

  function onSearchStateChange(meta) {
    if (meta?.unifiedDisabled) setUnifiedDisabled(true);
    if (meta?.resetIdempotency) resetIdempotency();
  }

  function searchAgain() {
    resetIdempotency();
    setSelectedNumber(null);
    setAccepted(null);
    setSearchGeneration((n) => n + 1);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError(null);
    setResult(null);
    setAccepted(null);
    try {
      validatePassword(values.password);
      const owner = {
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      };
      if (!owner.fullName) throw new Error('Enter a full name.');

      if (member) {
        const data = await authenticatedRequest(apiPaths.organizationUsers, { method: 'POST', body: owner, keepMessage: true });
        setResult(data);
        notify(apiSuccessMessage(data, 'Workspace user created.'), 'success');
        form.reset();
        return;
      }

      const organizationName = values.organizationName.trim();
      if (!organizationName) throw new Error('Enter an organization name.');

      const purchase = addNumberNow;
      if (purchase && !selectedNumber?.selectionToken) {
        throw new Error('Search and select a number first.');
      }

      if (unifiedAvailable) {
        if (!idempotencyRef.current) idempotencyRef.current = provisioningIdempotencyKey('acct');

        const body = buildCreateAccountBody({
          organizationName,
          owner,
          selectionToken: purchase ? selectedNumber.selectionToken : null,
        });

        try {
          const data = await api.createAccountProvisioning(body, idempotencyRef.current);
          setUnified(true);
          setAccepted(data);
          const msg = data?.status === 'succeeded' && !purchase
            ? 'Organization created.'
            : purchase ? 'Account and number purchase accepted.' : 'Account provisioning accepted.';
          notify(apiSuccessMessage(data, msg), 'success');
          form.reset();
          setSelectedNumber(null);
          setAddNumberNow(false);
          return;
        } catch (failure) {
          if (!isProvisioningDisabled(failure)) throw failure;
          setUnifiedDisabled(true);
          setUnified(false);
          if (purchase) {
            notify('Unified purchase is unavailable. Create without a number, then use Add number.', 'error');
          }
        }
      }

      if (purchase && !unifiedAvailable) {
        throw new Error('Number purchase at create time needs unified provisioning enabled.');
      }

      const legacyBody = { ...owner, organizationName };
      const data = await legacyCreate(legacyBody);
      setResult(data);
      notify(apiSuccessMessage(data, 'Organization and owner created.'), 'success');
      form.reset();
      if (data?.organization?.id) {
        navigate(`/admin/organizations/${data.organization.id}/setup`, { replace: true });
      }
    } catch (failure) {
      setError(failure);
      notify(apiErrorMessage(failure), 'error');
      handleConfirmError(failure.code, {
        resetIdempotency,
        resetSearch: () => {
          setSelectedNumber(null);
          setSearchGeneration((n) => n + 1);
        },
      });
    } finally {
      const password = form.elements.namedItem('password');
      if (password) password.value = '';
      setBusy(false);
    }
  }

  const user = result?.owner || result;
  const provisioningId = provisioningIdFromResponse(accepted);
  const showProgress = !member && provisioningId;

  return <section className="workspace-page admin-page">
    <Heading
      title={member ? 'Workspace User Provisioning' : 'New organization'}
      description={member
        ? 'Provision a regular user in your RelayDesk organization.'
        : 'Create an organization and owner in one confirmation.'}
    >
      {!member && <Link to="/admin/provision/add-number" className="btn-outline">Add number</Link>}
    </Heading>
    {!member && unifiedProbe.ready && !unifiedAvailable && <ClassicFallback title="Unified provisioning off" />}
    <div className="admin-two-col">
      <div style={{ display: 'grid', gap: 16 }}>
        {!member && unifiedAvailable && addNumberNow && <NumberPicker
          key={searchGeneration}
          api={api}
          onSelect={setSelectedNumber}
          selected={selectedNumber}
          onSearchStateChange={onSearchStateChange}
        />}
        <form className="workspace-panel admin-panel" onSubmit={submit}>
          <h2>{member ? 'Create a Workspace User' : 'Create an Organization & Owner'}</h2>
          {member ? <p className="page-sub">Organization: {ownerWorkspaces.map((item) => item.name).join(', ') || 'Determined by the signed-in owner'}</p>
            : <Field label="Organization Name" name="organizationName" required maxLength={150} />}
          <div className="admin-form-grid"><Field label="Full Name" name="fullName" required maxLength={100} autoComplete="off" /><Field label="Email Address" name="email" type="email" required autoComplete="off" /></div>
          <Field label="Temporary Password" name="password" type="password" required minLength={12} autoComplete="new-password" />
          <p className="page-sub">At least 12 characters. The owner must change it on first sign-in.</p>
          {!member && unifiedAvailable && (
            <label className="check-line">
              <input type="checkbox" checked={addNumberNow} onChange={(event) => {
                setAddNumberNow(event.target.checked);
                setSelectedNumber(null);
                resetIdempotency();
                if (!event.target.checked) setSearchGeneration((n) => n + 1);
              }} />
              Add a number now
            </label>
          )}
          {selectedNumber && addNumberNow && <p className="page-sub">Selected: <strong>{selectedNumber.phoneNumber}</strong> · {selectedNumber.upfrontCost} upfront · {selectedNumber.monthlyCost} / month</p>}
          <ErrorNote error={error} />
          <button className="btn-primary" type="submit" disabled={busy || (!member && addNumberNow && !selectedNumber)}>
            {busy ? 'Creating…' : member ? 'Create User' : 'Create'}
          </button>
          {!member && unified === false && <p className="page-sub">Using the classic create flow and setup wizard.</p>}
        </form>
      </div>
      {showProgress && <ProvisioningProgress
        api={api}
        provisioningId={provisioningId}
        initial={accepted}
        onSearchAgain={searchAgain}
        onTerminal={(snapshot) => {
          if (snapshot?.status === 'succeeded' && snapshot.organizationId && snapshot.messagingState === 'not_requested') {
            notify('Organization created.', 'success');
          }
        }}
      />}
      {user && !accepted && <section className="workspace-panel admin-panel" role="status"><h2>{result.organization ? 'Organization and owner created' : 'User created'}</h2>
        <dl className="admin-details"><div><dt>Name</dt><dd>{user.fullName}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div><div><dt>Role</dt><dd>{user.role}</dd></div><div><dt>Created</dt><dd>{formatDate(user.createdAt)}</dd></div></dl>
        {result.organization && <Link className="workspace-link" to={`/admin/organizations/${result.organization.id}`}>View organization →</Link>}
      </section>}
    </div>
  </section>;
}