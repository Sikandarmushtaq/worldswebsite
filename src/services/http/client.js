import axios from 'axios';
import { apiPaths, apiUrl } from './config';

const relayHttp = axios.create({
  adapter: 'xhr',
  withCredentials: false,
  responseType: 'json',
  validateStatus: () => true,
});

export class ApiError extends Error {
  constructor(message, code, status, details = []) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const messages = new WeakMap();
export const apiSuccessMessage = (data, fallback) =>
  (data && typeof data === 'object' && messages.get(data)) || fallback;

export async function relayRequest(path, { method = 'GET', body, token, query, signal, idempotencyKey, keepMessage = false } = {}) {
  const params = new URLSearchParams(Object.entries(query || {}).filter(([, value]) => value !== '' && value != null));
  const url = apiUrl(path);
  let response;
  try {
    response = await relayHttp.request({
      url,
      method,
      params,
      signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': body === undefined ? false : 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(idempotencyKey && { 'Idempotency-Key': idempotencyKey }),
      },
      data: body,
    });
  } catch (error) {
    if (axios.isCancel(error)) throw new DOMException('Request cancelled.', 'AbortError');
    throw new ApiError('Could not reach the RelayDesk API. Please try again.', 'NETWORK_ERROR');
  }
  const { data: payload, status } = response;
  if (status < 200 || status >= 300 || payload?.success === false) {
    throw new ApiError(payload?.message || `RelayDesk returned HTTP ${status}.`, payload?.code, status, payload?.data?.details);
  }
  if (payload?.success === true) {
    const data = payload.data ?? (keepMessage ? {} : payload.data);
    if (data && typeof data === 'object') messages.set(data, payload.message);
    return data;
  }
  if ((path === apiPaths.health || path === apiPaths.specification) && payload && typeof payload === 'object') return payload;
  throw new ApiError('The server did not return the RelayDesk response format. Check the API configuration.', 'INVALID_RESPONSE');
}

const errorMessages = new Map([
  ['INVALID_CREDENTIALS', 'Email or password is incorrect.'],
  ['AUTH_REQUIRED', 'Your session has expired. Sign in again.'],
  ['PASSWORD_CHANGE_REQUIRED', 'Change your initial password before continuing.'],
  ['INSUFFICIENT_PERMISSIONS', 'Your account does not have permission for this action.'],
  ['CONSENT_REQUIRED', 'This recipient needs verified consent for the selected SMS purpose.'],
  ['RECIPIENT_SUPPRESSED', 'SMS is blocked for this recipient because they are on the suppression list.'],
  ['USE_CASE_NOT_AUTHORIZED', 'The selected SMS purpose is not allowed by the sender’s messaging campaign.'],
  ['SMS_SENDING_DISABLED', 'SMS sending is disabled for this service. Contact your administrator.'],
  ['IDEMPOTENCY_KEY_CONFLICT', 'This send request was already used with different details. Close the form and try again.'],
  ['PROVIDER_ACCOUNT_IDENTITY_MISMATCH', 'The provider account could not be verified. Ask an administrator to check the account before assigning this number.'],
  ['TELNYX_VALIDATION_FAILED', 'The provider rejected the search filters. Check the country, number type, and location, then try again.'],
  ['PROVISIONING_DISABLED', 'Unified provisioning is turned off on this server. The classic admin flows still apply.'],
  ['SELECTION_EXPIRED', 'This number selection expired. Search again and confirm with a new choice.'],
  ['COMPLIANCE_REQUIRED', 'No usable 10DLC campaign: map this organization in Telnyx setup, or ask operations to enable the shared platform campaign.'],
  ['ALREADY_EXISTS', 'This email is already used. Nothing was created.'],
  ['TEN_DLC_CAMPAIGN_STALE', '10DLC campaign data is stale. Sync campaigns from Telnyx, then retry.'],
  ['TEN_DLC_BRAND_STALE', '10DLC brand data is stale. Sync brands from Telnyx, then retry.'],
  ['MESSAGING_PROFILE_STALE', 'Messaging profile data is stale. Sync messaging profiles from Telnyx, then retry.'],
]);

const fieldLabels = new Map([
  ['authorizationReference', 'authorization reference'],
  ['evidenceReference', 'evidence reference'],
  ['numberType', 'number type'],
  ['managedPhoneNumberId', 'managed number'],
  ['userId', 'workspace user'],
  ['username', 'email address'],
  ['throughMessageId', 'message'],
]);

function validationMessage({ field, message = '' }) {
  const name = typeof field === 'string' ? field.split('.').pop() : '';
  if (name === 'recipient' || name === 'to') {
    return 'Enter the recipient’s full phone number, such as 0300 1234567 or +92 300 1234567.';
  }
  if (!name) return 'Check the information you entered and try again.';
  const label = fieldLabels.get(name) ?? name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase();
  const length = /expected string to have\s*(>=|<=)\s*(\d+)\s*characters?/i.exec(message);
  if (length) {
    const [, comparison, count] = length;
    return `Use ${comparison === '>=' ? 'at least' : 'at most'} ${count} characters for ${label}.`;
  }
  if (/received undefined|required/i.test(message)) return `Enter a value for ${label}.`;
  if (/invalid option|expected one of/i.test(message)) return `Select a valid option for ${label}.`;
  if (/email/i.test(message) && /email/i.test(label)) return 'Enter a valid email address.';
  return `Check the ${label} and try again.`;
}

export function apiErrorMessage(error) {
  const friendlyMessage = errorMessages.get(error?.code);
  if (friendlyMessage) return friendlyMessage;
  if (error?.status === 403 && !error.code) return 'Your account does not have permission for this action.';
  if (error?.status === 429) return 'Too many requests. Please wait before trying again.';
  if (error?.status === 413) return 'The request is too large.';
  if (error?.status === 500) return 'The RelayDesk service could not complete the request.';
  if (error?.status >= 500) return error.code ? error.message : 'The RelayDesk service is temporarily unavailable.';
  if (Array.isArray(error?.details) && error.details.length > 0) {
    return [...new Set(error.details.map(validationMessage))].join(' ');
  }
  if (error?.code === 'VALIDATION_ERROR') return 'Check the information you entered and try again.';
  return error?.message || 'The request could not be completed.';
}
