import { ACTION_STATUSES, POLL_STATUSES, TERMINAL_STATUSES } from './config';

export function isTerminalProvisioningStatus(status) {
  return TERMINAL_STATUSES.has(String(status || '').toLowerCase());
}

export function provisioningNeedsAction(status) {
  return ACTION_STATUSES.has(String(status || '').toLowerCase());
}

export function shouldPollProvisioning(status) {
  return POLL_STATUSES.has(String(status || '').toLowerCase());
}