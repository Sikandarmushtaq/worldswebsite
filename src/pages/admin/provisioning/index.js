/**
 * Public API for unified provisioning UI.
 * Pages should import from here — not from adminApi shapes directly.
 */

export { SEARCH_DEFAULTS, PRECHECK, STALE_ERROR_CODES } from './config';
export {
  tenDlcMappingSource,
  hasUsableTenDlcCampaign,
  canPurchaseNumbers,
  tenDlcSourceLabel,
  hasMappedMessagingProfile,
  platformTenDlcActive,
  provisioningPrecheckReady,
} from './compliance';
export {
  buildNumberSearchBody,
  buildCreateAccountBody,
  buildPurchaseNumberBody,
} from './apiShapes';
export {
  isProvisioningDisabled,
  provisioningIdFromResponse,
  provisioningIdempotencyKey,
  confirmErrorAction,
} from './response';
export {
  isTerminalProvisioningStatus,
  provisioningNeedsAction,
  shouldPollProvisioning,
} from './status';
export { useProvisioningFeature, useUnifiedProvisioningAvailable } from './hooks/useFeatureAvailable';
export { useProvisioningPoll } from './hooks/usePoll';
export { handleConfirmError } from './hooks/useConfirmMutation';
export { ProvisioningProgress } from './components/ProgressPanel';
export { NumberPicker, UnifiedNumberSearch } from './components/NumberPicker';
export { PrecheckChecklist, ProvisioningPrecheckChecklist } from './components/PrecheckChecklist';
export { ClassicFallback, ClassicProvisioningFallback } from './components/ClassicFallback';