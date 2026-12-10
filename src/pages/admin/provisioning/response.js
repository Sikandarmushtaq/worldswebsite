import { CONFIRM_ERROR_ACTIONS, DISABLED_CODES, DISABLED_HTTP } from './config';

export function isProvisioningDisabled(error) {
  if (error?.status !== DISABLED_HTTP) return false;
  const code = error?.code;
  if (!code) return true;
  return DISABLED_CODES.has(code);
}

export function provisioningIdFromResponse(data) {
  if (data?.provisioningId) return data.provisioningId;
  const url = data?.statusUrl;
  if (typeof url === 'string') {
    const match = /\/provisioning\/([^/?]+)/.exec(url);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
}

export function provisioningIdempotencyKey(prefix) {
  const id = window.crypto.randomUUID?.()
    || Array.from(window.crypto.getRandomValues(new Uint32Array(4))).join('-');
  return `${prefix}-${id}`.slice(0, 128);
}

export function confirmErrorAction(code) {
  return CONFIRM_ERROR_ACTIONS[code] || 'showMessage';
}