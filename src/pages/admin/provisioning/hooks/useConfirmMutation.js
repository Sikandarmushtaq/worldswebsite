import { confirmErrorAction } from '../response';

/** Map API confirm errors to UI resets (see config CONFIRM_ERROR_ACTIONS). */
export function handleConfirmError(code, { resetIdempotency, resetSearch } = {}) {
  const action = confirmErrorAction(code);
  if (action === 'resetSearchAndIdempotency') {
    resetIdempotency?.();
    resetSearch?.();
  }
}