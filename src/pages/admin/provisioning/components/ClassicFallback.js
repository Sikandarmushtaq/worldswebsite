import { Link } from 'react-router-dom';

export function ClassicFallback({ orgId, title = 'Classic admin flows' }) {
  return <section className="workspace-panel admin-panel">
    <h2>{title}</h2>
    <p className="page-sub">Unified provisioning is turned off on this server. Use the existing Telnyx setup, number search, quotes, and orders until it is enabled.</p>
    <div className="admin-row-actions">
      {orgId ? <>
        <Link className="btn-primary" to={`/admin/organizations/${orgId}/setup`}>Organization setup</Link>
        <Link className="btn-outline" to={`/admin/number-search?setupOrganization=${orgId}`}>Number search &amp; purchase</Link>
        <Link className="workspace-link" to={`/admin/organizations/${orgId}`}>View organization</Link>
      </> : <>
        <Link className="btn-primary" to="/admin/provision">Create organization (classic)</Link>
        <Link className="btn-outline" to="/admin/number-search">Number search</Link>
        <Link className="btn-outline" to="/admin/organizations">Organizations</Link>
      </>}
    </div>
  </section>;
}

export const ClassicProvisioningFallback = ClassicFallback;