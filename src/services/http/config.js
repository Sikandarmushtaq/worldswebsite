const configuredOrigin = (process.env.REACT_APP_API_ORIGIN || '').trim();
const healthPath = (process.env.REACT_APP_API_HEALTH_PATH || '').trim();

export const apiOrigin = configuredOrigin.replace(/\/+$/, '');
export const apiPrefix = (process.env.REACT_APP_API_PREFIX || '').trim().replace(/\/+$/, '');
export const apiConfigured = Boolean(apiOrigin && apiPrefix && healthPath);
export const apiPaths = {
  health: healthPath,
  docs: `${apiPrefix}/docs`,
  specification: `${apiPrefix}/openapi.json`,
  auth: `${apiPrefix}/auth`,
  organizations: `${apiPrefix}/admin/organizations`,
  adminUsers: `${apiPrefix}/admin/users`,
  adminAccounts: `${apiPrefix}/admin/accounts`,
  adminAccountsSearchNumbers: `${apiPrefix}/admin/accounts/search-numbers`,
  adminProvisioning: (id) => `${apiPrefix}/admin/provisioning/${encodeURIComponent(id)}`,
  organizationUsers: `${apiPrefix}/organization/users`,
  providers: `${apiPrefix}/admin/provider-accounts`,
  phoneNumbers: `${apiPrefix}/admin/phone-numbers`,
  numberOrders: `${apiPrefix}/admin/number-orders`,
  numberJobs: `${apiPrefix}/admin/number-provisioning-jobs`,
  messagingAdmin: `${apiPrefix}/admin/messaging`,
  workspace: `${apiPrefix}/organization`,
};

export function apiUrl(path) {
  if (!apiConfigured) throw new Error('API origin and paths are not configured.');
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Invalid API path.');
  return `${apiOrigin}${path}`;
}
