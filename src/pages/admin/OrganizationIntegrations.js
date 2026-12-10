import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { useAdmin } from "./AdminContext";
import { apiErrorMessage, apiSuccessMessage } from "../../services/http/client";
import { Toast } from "../../components/layout/ToastProvider";
import {
  ActionDialog,
  Field,
  Resource,
  Status,
  formatDate,
  itemsOf,
  useResource,
} from "./adminUi";
import {
  hasUsableTenDlcCampaign,
  tenDlcMappingSource,
  tenDlcSourceLabel,
  useProvisioningFeature,
} from "./provisioning";

function SyncOptions({ label, run, reload }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 6500);
    return () => window.clearTimeout(timer);
  }, [feedback]);
  async function sync() {
    setBusy(true);
    setFeedback(null);
    try {
      const data = await run();
      reload();
      setFeedback({
        type: "success",
        message: apiSuccessMessage(data, "List synchronized."),
      });
    } catch (error) {
      setFeedback({ type: "error", message: apiErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="btn-outline"
        onClick={sync}
        disabled={busy}
      >
        <RefreshCw size={14} /> {busy ? "Syncing…" : label}
      </button>
      {feedback && (
        <Toast
          item={{ id: "sync", ...feedback }}
          dismiss={() => setFeedback(null)}
        />
      )}
    </>
  );
}

function Options({ load, name, label, filter = () => true, syncLabel, sync }) {
  const resource = useResource(load);
  return (
    <>
      {sync && (
        <SyncOptions label={syncLabel} run={sync} reload={resource.reload} />
      )}
      <Resource resource={resource}>
        {(data) => {
          const choices = itemsOf(data).filter(filter);
          return (
            <Field
              label={label}
              name={name}
              as="select"
              required
              defaultValue=""
            >
              <option value="" disabled>
                {choices.length
                  ? "Choose an option"
                  : "No eligible records. Sync to refresh the list."}
              </option>
              {choices.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name ||
                    item.displayName ||
                    item.providerCampaignId ||
                    item.id}
                </option>
              ))}
            </Field>
          );
        }}
      </Resource>
    </>
  );
}

function ComplianceCampaignOptions({ api, providerId, brandId }) {
  const load = useCallback(
    () => api.brandCampaigns(providerId, brandId, { page: 1, pageSize: 100 }),
    [api, brandId, providerId],
  );
  return (
    <Options
      label="Campaign"
      name="campaignId"
      load={load}
      filter={(item) => item.eligible !== false}
      syncLabel="Sync Campaigns for This Brand"
      sync={() => api.syncBrandCampaigns(providerId, brandId)}
    />
  );
}

function ComplianceChoices({ api, providerId }) {
  const [brand, setBrand] = useState("");
  const resource = useResource(
    useCallback(
      () => api.brands(providerId, { page: 1, pageSize: 100 }),
      [api, providerId],
    ),
  );
  return (
    <>
      <SyncOptions
        label="Sync 10DLC Brands"
        run={() => api.syncCompliance(providerId)}
        reload={() => {
          setBrand("");
          resource.reload();
        }}
      />
      <Resource resource={resource}>
        {(data) => (
          <Field
            label="Brand"
            name="brandId"
            as="select"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            required
          >
            <option value="" disabled>
              Choose an eligible brand
            </option>
            {itemsOf(data)
              .filter((item) => item.eligible !== false)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name || item.displayName || item.id}
                </option>
              ))}
          </Field>
        )}
      </Resource>
      {brand && (
        <ComplianceCampaignOptions
          api={api}
          providerId={providerId}
          brandId={brand}
          key={brand}
        />
      )}
      <Field
        label="Business Authorization Reference"
        name="authorizationReference"
        required
      />
      <Field label="Reason" name="reason" as="textarea" required />
    </>
  );
}

function BoundResources({
  id,
  binding,
  bindingPanel,
  providerId,
  onNotice,
  setup,
}) {
  const { api } = useAdmin();
  const unifiedProbe = useProvisioningFeature();
  const unifiedAvailable = unifiedProbe.enabled;
  const [dialog, setDialog] = useState(null);
  const profile = useResource(
    useCallback(() => api.profileMapping(id), [api, id]),
  );
  const compliance = useResource(
    useCallback(() => api.compliance(id), [api, id]),
  );
  const loadProfiles = useCallback(
    () => api.messagingProfiles(providerId, { page: 1, pageSize: 100 }),
    [api, providerId],
  );
  const currentProfile =
    profile.data?.messagingProfile ||
    (profile.data?.messagingProfileId ? profile.data : null);
  const mappedCampaign =
    compliance.data?.campaignId ?? compliance.data?.campaign?.id;
  const configured =
    String(compliance.data?.complianceStatus ?? "").toUpperCase() ===
    "CONFIGURED";
  const tenDlcReady =
    hasUsableTenDlcCampaign(compliance.data) || configured || Boolean(mappedCampaign);
  const platformTenDlc = tenDlcMappingSource(compliance.data) === "platform";
  const profileOptionalForUnified = unifiedAvailable && platformTenDlc && tenDlcReady;
  const profileOk =
    currentProfile && currentProfile.enabled !== false;
  const canContinue = Boolean(
    binding.bindingStatus === "bound" &&
    tenDlcReady &&
    (profileOptionalForUnified || profileOk),
  );

  if (setup && setup.step !== "telnyx" && canContinue)
    return setup.showNext(providerId);

  return (
    <>
      {setup?.telnyxSteps}
      {unifiedAvailable && (
        <section className="workspace-panel admin-panel">
          <h2>Unified provisioning</h2>
          <p className="page-sub">
            To buy a number, use <strong>Add number</strong> in the sidebar. The server maps the
            messaging profile during purchase — you do not need to save this popup first.
            Manual profile mapping below is for recovery only (stale data, blocked requests).
          </p>
        </section>
      )}
      <div className="admin-two-col">
        {bindingPanel}
        <section className="workspace-panel admin-panel">
          <h2>Messaging Profile</h2>
          {profileOptionalForUnified && !profileOk && (
            <p className="page-sub">
              Optional while platform 10DLC is active. Unified purchase will map a profile in the background.
            </p>
          )}
          <Resource resource={profile}>
            {(data) => {
              const current =
                data?.messagingProfile ||
                (data?.messagingProfileId ? data : null);
              return (
                <>
                  {current ? (
                    <dl className="admin-details">
                      <div>
                        <dt>Profile</dt>
                        <dd>
                          {current.name ||
                            current.messagingProfileId ||
                            current.id}
                        </dd>
                      </div>
                      <div>
                        <dt>Enabled</dt>
                        <dd>
                          {current.enabled == null
                            ? "—"
                            : current.enabled
                              ? "Yes"
                              : "No"}
                        </dd>
                      </div>
                      <div>
                        <dt>Sync Status</dt>
                        <dd>
                          <Status value={current.syncStatus} />
                        </dd>
                      </div>
                      <div>
                        <dt>Last Synced</dt>
                        <dd>{formatDate(current.lastSyncedAt)}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="s">No messaging profile is mapped.</p>
                  )}
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setDialog("profile")}
                  >
                    {unifiedAvailable ? "Recovery: map profile manually" : "Map Messaging Profile"}
                  </button>
                </>
              );
            }}
          </Resource>
        </section>
        <section className="workspace-panel admin-panel">
          <h2>10DLC Compliance</h2>
          <Resource resource={compliance}>
            {(data) => (
              <>
                <dl className="admin-details">
                  <div>
                    <dt>Compliance Status</dt>
                    <dd>
                      <Status
                        value={data?.complianceStatus || "UNCONFIGURED"}
                      />
                    </dd>
                  </div>
                  <div>
                    <dt>Campaign source</dt>
                    <dd>{tenDlcSourceLabel(data)}</dd>
                  </div>
                  <div>
                    <dt>Brand</dt>
                    <dd>{data?.brand?.name || data?.brandId || "—"}</dd>
                  </div>
                  <div>
                    <dt>Campaign</dt>
                    <dd>{data?.campaign?.name || data?.campaignId || "—"}</dd>
                  </div>
                  <div>
                    <dt>Authorization Reference</dt>
                    <dd>{data?.authorizationReference || "—"}</dd>
                  </div>
                </dl>
                <p className="page-sub">
                  This mapping tracks organization compliance. Number
                  registration and SMS readiness are separate.
                </p>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setDialog("compliance")}
                  disabled={Boolean(setup && !currentProfile)}
                >
                  Map 10DLC Compliance
                </button>
              </>
            )}
          </Resource>
        </section>
      </div>
      {dialog === "profile" && (
        <ActionDialog
          title="Map Messaging Profile"
          onClose={() => setDialog(null)}
          onSubmit={({ messagingProfileId }) => {
            if (!messagingProfileId)
              throw new Error("Choose a messaging profile.");
            return api.mapProfile(id, Number(messagingProfileId));
          }}
          onSuccess={(data) => {
            onNotice(
              data?.changed === false
                ? "Messaging profile is already mapped."
                : "Messaging profile mapping saved.",
            );
            profile.reload();
          }}
        >
          <Options
            label="Messaging Profile"
            name="messagingProfileId"
            load={loadProfiles}
            filter={(item) => item.enabled !== false}
            syncLabel="Sync Messaging Profiles"
            sync={() => api.syncProfiles(providerId)}
          />
        </ActionDialog>
      )}
      {dialog === "compliance" && (
        <ActionDialog
          title="Map 10DLC Compliance"
          onClose={() => setDialog(null)}
          onSubmit={(fields) => {
            const authorizationReference = fields.authorizationReference.trim();
            const reason = fields.reason.trim();
            if (
              !fields.brandId ||
              !fields.campaignId ||
              !authorizationReference ||
              !reason
            )
              throw new Error(
                "Choose a brand and campaign, then enter the business authorization reference and reason.",
              );
            return api.mapCompliance(id, {
              brandId: Number(fields.brandId),
              campaignId: Number(fields.campaignId),
              authorizationReference,
              reason,
            });
          }}
          onSuccess={(data) => {
            onNotice(
              data?.changed === false
                ? "10DLC mapping already exists."
                : "10DLC mapping saved.",
            );
            compliance.reload();
          }}
        >
          <ComplianceChoices api={api} providerId={providerId} />
        </ActionDialog>
      )}
      {setup && (
        <div className="workspace-panel admin-panel setup-next">
          {canContinue ? (
            <Link className="btn-primary" to={setup.numbersLink}>
              Continue to Phone Numbers
            </Link>
          ) : (
            <p className="page-sub">
              Bind the provider, map an enabled messaging profile, and link an
              eligible 10DLC campaign to continue.
            </p>
          )}
        </div>
      )}
    </>
  );
}

function ProviderChoices({ load }) {
  const resource = useResource(load);
  return (
    <Resource resource={resource}>
      {(data) => {
        const accounts = itemsOf(data);
        return accounts.length ? (
          <fieldset className="setup-account-options">
            <legend>Telnyx Provider Account</legend>
            <div className="setup-choice-grid">
              {accounts.map((account) => (
                <label className="setup-choice" key={account.id}>
                  <input
                    type="radio"
                    name="providerAccountId"
                    value={account.id}
                    required
                    disabled={
                      account.status != null && account.status !== "active"
                    }
                  />
                  <strong>
                    {account.name ||
                      account.displayName ||
                      `Account #${account.id}`}
                  </strong>
                  <span>
                    {account.accountType === "mother"
                      ? "Shared (mother) account"
                      : account.accountType
                        ? "Existing sub-account"
                        : "Registered provider account"}
                  </span>
                  <Status value={account.status} />
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="admin-empty">
            No registered provider accounts are available.
          </p>
        );
      }}
    </Resource>
  );
}

export default function OrganizationIntegrations({ id, setup }) {
  const { api } = useAdmin();
  const [bind, setBind] = useState(false);
  const [notice, setNotice] = useState("");
  const resource = useResource(useCallback(() => api.binding(id), [api, id]));
  const providers = useCallback(
    () => api.providers({ page: 1, pageSize: 100 }),
    [api],
  );
  return (
    <>
      {notice && (
        <p role="status" className="workspace-notice">
          {notice}
        </p>
      )}
      <Resource resource={resource}>
        {(data) => {
          const providerId = data.providerAccount?.id ?? data.providerAccountId;
          const bindingPanel = (
            <section className="workspace-panel admin-panel">
              <h2>Provider Account Binding</h2>
              <Status value={data.bindingStatus} />
              {data.providerAccount ? (
                <>
                  <Link
                    className="workspace-link"
                    to={`/admin/providers/${data.providerAccount.id}`}
                  >
                    {data.providerAccount.name || data.providerAccount.id} →
                  </Link>
                  <p className="s">
                    Account availability:{" "}
                    {data.providerAccount.status || "Unknown"}
                  </p>
                </>
              ) : (
                <p className="s">This organization has no provider binding.</p>
              )}
              <button
                type="button"
                className="btn-outline"
                onClick={() => setBind(true)}
              >
                {data.providerAccount
                  ? "Verify Binding"
                  : "Bind Provider Account"}
              </button>
            </section>
          );
          return providerId ? (
            <BoundResources
              key={providerId}
              id={id}
              binding={data}
              bindingPanel={bindingPanel}
              providerId={providerId}
              onNotice={setNotice}
              setup={setup}
            />
          ) : (
            <>{setup?.telnyxSteps}<div className="admin-two-col">{bindingPanel}</div></>
          );
        }}
      </Resource>
      {bind && (
        <ActionDialog
          title="Bind Provider Account"
          description="Use this action to repair a missing binding. An existing different binding cannot be replaced."
          confirm="Save binding"
          onClose={() => setBind(false)}
          onSubmit={({ providerAccountId }) => {
            if (!providerAccountId)
              throw new Error("Choose a provider account.");
            return api.bind(id, Number(providerAccountId));
          }}
          onSuccess={(data) => {
            setNotice(
              data?.changed === false
                ? "Provider binding was already in place."
                : "Provider account bound.",
            );
            resource.reload();
          }}
        >
          {setup ? (
            <ProviderChoices load={providers} />
          ) : (
            <Options
              label="Provider Account"
              name="providerAccountId"
              load={providers}
            />
          )}
        </ActionDialog>
      )}
    </>
  );
}
