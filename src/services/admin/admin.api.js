import { ApiError, relayRequest } from "../http/client";
import { apiPaths, apiPrefix } from "../http/config";

const idPart = (id) => encodeURIComponent(id);
const org = (id) => `${apiPaths.organizations}/${idPart(id)}`;
const provider = (id) => `${apiPaths.providers}/${idPart(id)}`;
const number = (id) => `${apiPaths.phoneNumbers}/${idPart(id)}`;
const order = (id) => `${apiPaths.numberOrders}/${idPart(id)}`;

export function makeAdminApi(request) {
  let specification;
  const get = (path, query) => request(path, { query });
  const write = (method, path, body) => request(path, { method, body, keepMessage: true });

  async function provisioningPost(path, body, idempotencyKey) {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      try {
        return await request(path, {
          method: "POST",
          body,
          idempotencyKey,
          keepMessage: true,
        });
      } catch (error) {
        if (error.code === "PROVISIONING_IN_PROGRESS" && attempt < 5) {
          await new Promise((resolve) => {
            setTimeout(resolve, 1500);
          });
          continue;
        }
        throw error;
      }
    }
    throw new ApiError("Provisioning is still in progress. Try again shortly.", "PROVISIONING_IN_PROGRESS");
  }

  async function discovered(method, pattern, ids, body, query) {
    if (!specification) specification = relayRequest(apiPaths.specification);
    const spec = await specification.catch((error) => {
      specification = null;
      throw error;
    });
    const raw = Object.entries(spec?.paths || {}).find(
      ([path, operations]) =>
        operations[method.toLowerCase()] && pattern.test(path),
    )?.[0];
    if (!raw)
      throw new ApiError(
        "This operation is not exposed in the connected server’s OpenAPI document.",
      );
    let index = 0;
    const path = raw.replace(/\{[^}]+\}/g, () => idPart(ids[index++]));
    return request(path.startsWith(apiPrefix + "/") ? path : apiPrefix + path, {
      method,
      body,
      query,
      keepMessage: method !== "GET",
    });
  }

  const profilePath =
    /\/admin\/provider-accounts\/\{[^}]+\}\/messaging-profiles$/;
  const profileDetail =
    /\/admin\/provider-accounts\/\{[^}]+\}\/messaging-profiles\/\{[^}]+\}$/;
  const profileSync =
    /\/admin\/provider-accounts\/\{[^}]+\}\/messaging-profiles\/sync$/;
  const orgProfile =
    /\/admin\/organizations\/\{[^}]+\}\/(?:messaging-profile|messaging-profile-mapping)$/;
  const complianceSync =
    /\/admin\/provider-accounts\/\{[^}]+\}\/10dlc\/(?:brands\/)?sync$/;

  return {
    organizations: (query) => get(apiPaths.organizations, query),
    organization: (id) => get(org(id)),
    createOrganization: (body) => write("POST", apiPaths.adminUsers, body),
    rename: (id, body) => write("PATCH", org(id), body),
    setStatus: (id, body) => write("PATCH", `${org(id)}/status`, body),
    history: (id, query) => get(`${org(id)}/status-history`, query),
    providers: (query) => get(apiPaths.providers, query),
    provider: (id) => get(provider(id)),
    binding: (id) => get(`${org(id)}/provider-account`),
    bind: (id, providerAccountId) =>
      write("POST", `${org(id)}/provider-account`, { providerAccountId }),
    messagingProfiles: (id, query) =>
      discovered("GET", profilePath, [id], undefined, query),
    messagingProfile: (id, profileId) =>
      discovered("GET", profileDetail, [id, profileId]),
    syncProfiles: (id) => discovered("POST", profileSync, [id], {}),
    profileMapping: (id) => discovered("GET", orgProfile, [id]),
    mapProfile: (id, messagingProfileId) =>
      discovered("POST", orgProfile, [id], { messagingProfileId }),
    brands: (id, query) => get(`${provider(id)}/10dlc/brands`, query),
    brandCampaigns: (id, brandId, query) =>
      get(`${provider(id)}/10dlc/brands/${idPart(brandId)}/campaigns`, query),
    syncBrandCampaigns: (id, brandId) =>
      write("POST", `${provider(id)}/10dlc/brands/${idPart(brandId)}/campaigns/sync`, {}),
    syncCompliance: (id) => discovered("POST", complianceSync, [id], {}),
    compliance: (id) => get(`${org(id)}/10dlc`),
    mapCompliance: (id, body) => write("POST", `${org(id)}/10dlc`, body),
    inventory: (query) => get(apiPaths.phoneNumbers, query),
    providerNumbers: (id, query) => get(`${provider(id)}/phone-numbers`, query),
    syncNumbers: (id) =>
      write("POST", `${provider(id)}/phone-numbers/sync`, {}),
    verifyNumber: (id, numberId) =>
      write("POST", `${provider(id)}/phone-numbers/${idPart(numberId)}/verify`, {}),
    importNumber: (id, numberId, body) =>
      write("POST", `${provider(id)}/phone-numbers/${idPart(numberId)}/import`, body),
    searchOptions: (id) =>
      get(`${provider(id)}/available-phone-numbers/options`),
    searchNumbers: (id, query) =>
      get(`${provider(id)}/available-phone-numbers`, query),
    quoteNumber: (id, phoneNumber) =>
      write("POST", `${provider(id)}/number-purchase-quotes`, { phoneNumber }),
    createOrder: (id, body, idempotencyKey) =>
      request(`${provider(id)}/number-orders`, { method: "POST", body, idempotencyKey }),
    orders: (query) => get(apiPaths.numberOrders, query),
    order: (id) => get(order(id)),
    submitOrder: (id) => write("POST", `${order(id)}/submit`),
    reconcileOrder: (id) => write("POST", `${order(id)}/reconcile`),
    cancelOrder: (id) => write("POST", `${order(id)}/cancel`),
    assignments: (id) => get(`${org(id)}/phone-numbers`),
    assignees: (id) => get(`${org(id)}/phone-number-assignees`),
    assignNumber: (id, body) => write("POST", `${org(id)}/phone-numbers`, body),
    numberReadiness: (id) => get(`${number(id)}/readiness`),
    numberHistory: (id) => get(`${number(id)}/history`),
    numberJob: (id) => get(`${apiPaths.numberJobs}/${idPart(id)}`),
    suspendNumber: (id, body) => write("POST", `${number(id)}/suspend`, body),
    resumeNumber: (id, body) => write("POST", `${number(id)}/resume`, body),
    unassignNumber: (id, body) => write("POST", `${number(id)}/unassign`, body),
    releaseNumber: (id, body) => write("POST", `${number(id)}/release`, body),
    reconcileNumber: (id) => write("POST", `${number(id)}/reconcile`, {}),
    messagingOperations: () => get(`${apiPaths.messagingAdmin}/operations`),
    messagingEvents: (query) => get(`${apiPaths.messagingAdmin}/webhook-events`, query),
    dispatchJob: (id) => get(`${apiPaths.messagingAdmin}/dispatch-jobs/${idPart(id)}`),
    reconcileMessage: (id) => write("POST", `${apiPaths.messagingAdmin}/messages/${idPart(id)}/reconcile`, {}),
    reprocessEvent: (id) => write("POST", `${apiPaths.messagingAdmin}/webhook-events/${idPart(id)}/reprocess`, {}),
    searchProvisioningNumbers: (body) =>
      write("POST", apiPaths.adminAccountsSearchNumbers, body),
    createAccountProvisioning: (body, idempotencyKey) =>
      provisioningPost(apiPaths.adminAccounts, body, idempotencyKey),
    purchaseOrgNumberProvisioning: (orgId, body, idempotencyKey) =>
      provisioningPost(`${org(orgId)}/numbers`, body, idempotencyKey),
    provisioningStatus: (id) => get(apiPaths.adminProvisioning(id)),
    resumeProvisioning: (id) => write("POST", `${apiPaths.adminProvisioning(id)}/resume`, {}),
  };
}
