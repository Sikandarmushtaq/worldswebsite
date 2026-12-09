const configuredOrigin = (process.env.REACT_APP_RELAYDESK_API_ORIGIN || '').trim();
const healthPath = (process.env.REACT_APP_RELAYDESK_HEALTH_PATH || '').trim();

export const apiOrigin = configuredOrigin.replace(/\/+$/, '');
export const apiPrefix = (process.env.REACT_APP_RELAYDESK_API_PREFIX || '').trim().replace(/\/+$/, '');
export const apiConfigured = Boolean(configuredOrigin && apiPrefix && healthPath);
export const apiPaths = {
  health: healthPath,
  docs: `${apiPrefix}/docs`,
  specification: `${apiPrefix}/openapi.json`,
  auth: `${apiPrefix}/auth`,
  organizations: `${apiPrefix}/admin/organizations`,
  adminUsers: `${apiPrefix}/admin/users`,
  organizationUsers: `${apiPrefix}/organization/users`,
  providers: `${apiPrefix}/admin/provider-accounts`,
  phoneNumbers: `${apiPrefix}/admin/phone-numbers`,
  numberOrders: `${apiPrefix}/admin/number-orders`,
  numberJobs: `${apiPrefix}/admin/number-provisioning-jobs`,
  messagingAdmin: `${apiPrefix}/admin/messaging`,
  workspace: `${apiPrefix}/organization`,
};

export function apiUrl(path) {
  if (!apiConfigured) throw new Error('RelayDesk API origin and paths are not configured.');
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Invalid RelayDesk API path.');
  return `${apiOrigin}${path}`;
}
