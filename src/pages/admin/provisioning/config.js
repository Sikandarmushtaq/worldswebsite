/**
 * Unified provisioning UI contract.
 * When docs/api_docs/provisioning.md changes, update this file first, then components.
 */

export const SEARCH_DEFAULTS = {
  countryCode: 'US',
  numberType: 'local',
  limit: 10,
  maxLimit: 50,
};

export const TEN_DLC_SOURCE = {
  PLATFORM: 'platform',
  ORGANIZATION: 'organization',
  NONE: 'null',
};

/** GET .../10dlc → data.mappingSource drives whether purchase is allowed */
export const PRECHECK = {
  blocksPurchaseWhenTenDlcMissing: true,
  messagingProfileInformationalOnly: true,
};

export const DISABLED_HTTP = 503;
export const DISABLED_CODES = new Set([
  'PROVISIONING_DISABLED',
  'TELNYX_DISABLED',
  'NUMBER_SEARCH_DISABLED',
]);

/** Poll GET .../provisioning/:id */
export const TERMINAL_STATUSES = new Set(['succeeded', 'failed', 'cancelled']);
export const ACTION_STATUSES = new Set(['blocked', 'manual_review']);
export const POLL_STATUSES = new Set([
  'queued',
  'running',
  'waiting',
  'blocked',
  'manual_review',
]);

export const POLL_MS = { initial: 2500, max: 30000, backoff: 1.35 };

export const STEP_LABELS = {
  validate: 'Validating request',
  bind_provider: 'Binding provider account',
  map_profile: 'Mapping messaging profile',
  check_compliance: 'Checking 10DLC compliance',
  resolve_number: 'Resolving number',
  quote_purchase: 'Quoting purchase',
  create_order: 'Creating carrier order',
  submit_order: 'Submitting carrier order',
  reconcile_purchase: 'Reconciling purchase',
  assign_number: 'Assigning number',
  wait_configuration: 'Configuring number',
  verify_readiness: 'Verifying messaging readiness',
  complete: 'Completing',
};

export const PROGRESS_TICKS = [
  { field: 'organizationCreated', label: 'Organization ready' },
  { field: 'numberAcquired', label: 'Number bought' },
  { field: 'numberAssigned', label: 'Assigned to member' },
  { field: 'messagingState', label: 'Messaging', type: 'messaging' },
];

/** POST confirm errors → UI action */
export const CONFIRM_ERROR_ACTIONS = {
  ALREADY_EXISTS: 'showEmailUsed',
  SELECTION_EXPIRED: 'resetSearchAndIdempotency',
  NUMBER_PRICE_CHANGED: 'resetSearchAndIdempotency',
  PROVISIONING_IN_PROGRESS: 'retrySameKey',
  PROVISIONING_CONFLICT: 'newIdempotencyKey',
  VALIDATION_ERROR: 'showFieldDetails',
};

export const STALE_ERROR_CODES = new Set([
  'TEN_DLC_CAMPAIGN_STALE',
  'TEN_DLC_BRAND_STALE',
  'MESSAGING_PROFILE_STALE',
]);