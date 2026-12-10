import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import {
  canPurchaseNumbers,
  hasMappedMessagingProfile,
  tenDlcMappingSource,
} from '../compliance';
import { TEN_DLC_SOURCE } from '../config';

export function PrecheckChecklist({ profile, compliance, orgId }) {
  const canBuy = canPurchaseNumbers(compliance.data);
  const profileMapped = hasMappedMessagingProfile(profile.data);
  const source = tenDlcMappingSource(compliance.data);
  let tenDlcLine = 'No 10DLC campaign';
  if (source === TEN_DLC_SOURCE.PLATFORM) tenDlcLine = 'Shared 10DLC campaign';
  if (source === TEN_DLC_SOURCE.ORGANIZATION) tenDlcLine = 'Own 10DLC campaign';

  return <section className="workspace-panel admin-panel">
    <h2>Pre-checks</h2>
    <ul className="precheck-list">
      <li data-ok={canBuy ? 'true' : 'false'}>
        {canBuy ? <Check size={17} aria-hidden="true" /> : <X size={17} aria-hidden="true" />}
        <span>{tenDlcLine}{!canBuy && ' — buying is disabled until a campaign is available.'}</span>
      </li>
      <li data-ok="true">
        <Check size={17} aria-hidden="true" />
        <span>Messaging profile: {profile.loading ? 'checking…' : profileMapped ? 'mapped' : 'not mapped yet (informational; the server may map during purchase)'}</span>
      </li>
    </ul>
    {!canBuy && orgId && (
      <p className="page-sub">Map 10DLC in Telnyx setup or ask operations to enable the shared platform campaign.</p>
    )}
    {!canBuy && orgId && <Link className="workspace-link" to={`/admin/organizations/${orgId}/setup`}>Open Telnyx setup →</Link>}
  </section>;
}

export const ProvisioningPrecheckChecklist = PrecheckChecklist;