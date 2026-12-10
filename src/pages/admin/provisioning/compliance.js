import { PRECHECK, TEN_DLC_SOURCE } from './config';

export function tenDlcMappingSource(compliance) {
  if (!compliance || typeof compliance !== 'object') return TEN_DLC_SOURCE.NONE;
  const raw = compliance.mappingSource;
  if (raw != null && String(raw).trim() !== '') return String(raw).toLowerCase();
  if (compliance.campaignId ?? compliance.campaign?.id) return TEN_DLC_SOURCE.ORGANIZATION;
  return TEN_DLC_SOURCE.NONE;
}

export function hasUsableTenDlcCampaign(compliance) {
  const source = tenDlcMappingSource(compliance);
  return source === TEN_DLC_SOURCE.ORGANIZATION || source === TEN_DLC_SOURCE.PLATFORM;
}

/** API: purchase allowed when mappingSource is platform | organization */
export function canPurchaseNumbers(compliance) {
  if (!PRECHECK.blocksPurchaseWhenTenDlcMissing) return true;
  return hasUsableTenDlcCampaign(compliance);
}

export function tenDlcSourceLabel(compliance) {
  const labels = {
    [TEN_DLC_SOURCE.ORGANIZATION]: 'Organization campaign',
    [TEN_DLC_SOURCE.PLATFORM]: 'Platform campaign (shared)',
    [TEN_DLC_SOURCE.NONE]: 'None — purchase may block',
  };
  return labels[tenDlcMappingSource(compliance)] || tenDlcMappingSource(compliance);
}

export function hasMappedMessagingProfile(profileData) {
  if (!profileData || typeof profileData !== 'object') return false;
  const profile = profileData.messagingProfile;
  if (profile && profileData.bindingStatus === 'bound') return true;
  if (profile?.id || profile?.externalProfileId) return true;
  return Boolean(profileData.messagingProfileId ?? profileData.profileId ?? profileData.mappedProfileId);
}

export function platformTenDlcActive(compliance) {
  return tenDlcMappingSource(compliance) === TEN_DLC_SOURCE.PLATFORM;
}

/** Legacy helper — unified purchase does not require profile when server maps during flow */
export function provisioningPrecheckReady(profileData, complianceData) {
  if (PRECHECK.messagingProfileInformationalOnly) {
    return canPurchaseNumbers(complianceData);
  }
  return hasMappedMessagingProfile(profileData) && canPurchaseNumbers(complianceData);
}