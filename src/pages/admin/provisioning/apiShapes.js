import { SEARCH_DEFAULTS } from './config';

/** POST /admin/accounts/search-numbers */
export function buildNumberSearchBody({ organizationId, areaCode, limit, bestEffort } = {}) {
  const body = {
    countryCode: SEARCH_DEFAULTS.countryCode,
    numberType: SEARCH_DEFAULTS.numberType,
    limit: Number(limit) || SEARCH_DEFAULTS.limit,
    bestEffort: Boolean(bestEffort),
  };
  if (organizationId != null && organizationId !== '') {
    body.organizationId = Number(organizationId);
  }
  if (areaCode) body.areaCode = areaCode;
  return body;
}

/** POST /admin/accounts — server owns profile/campaign/provider */
export function buildCreateAccountBody({ organizationName, owner, selectionToken }) {
  const body = {
    organizationName,
    owner,
    number: selectionToken
      ? {
        source: 'purchase',
        selectionToken,
        confirmPurchase: true,
        assignTo: 'owner',
      }
      : { source: 'none' },
  };
  return body;
}

/** POST /admin/organizations/:id/numbers */
export function buildPurchaseNumberBody({ selectionToken, assignUserId }) {
  return {
    source: 'purchase',
    selectionToken,
    confirmPurchase: true,
    assignUserId,
  };
}

export function featureProbeSearchBody() {
  return buildNumberSearchBody({ limit: 1 });
}