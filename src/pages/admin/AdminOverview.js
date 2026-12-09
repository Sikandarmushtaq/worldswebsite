import { useCallback } from "react";
import { Link } from "react-router-dom";
import { Activity, Building2, Cable, Phone, Plus } from "lucide-react";
import { useAdmin } from "./AdminContext";
import { relayRequest } from "../../api/client";
import { apiPaths } from "../../api/config";
import {
  DataTable,
  Heading,
  Resource,
  Status,
  formatDate,
  itemsOf,
  useResource,
} from "./adminUi";

export default function AdminOverview() {
  const { api } = useAdmin();
  const organizations = useResource(
    useCallback(() => api.organizations({ page: 1, pageSize: 5 }), [api]),
  );
  const counts = useResource(
    useCallback(
      () =>
        Promise.all([
          api.organizations({ status: "active", page: 1, pageSize: 1 }),
          api.organizations({ status: "suspended", page: 1, pageSize: 1 }),
          api.organizations({ status: "inactive", page: 1, pageSize: 1 }),
        ]),
      [api],
    ),
  );
  const health = useResource(
    useCallback(
      () => relayRequest(apiPaths.health),
      [],
    ),
  );
  const shortcuts = [
    [
      "/admin/organizations",
      Building2,
      "Manage Organizations",
      "Review owners, status, and lifecycle history.",
    ],
    [
      "/admin/providers",
      Cable,
      "Provider Accounts",
      "Inspect bindings, profiles, and 10DLC metadata.",
    ],
    [
      "/admin/phone-numbers",
      Phone,
      "Number Inventory",
      "Review imported numbers and verification state.",
    ],
  ];

  return (
    <section className="workspace-page admin-page">
      <Heading
        title="Admin Overview"
        description="Manage organizations, provisioning, and RelayDesk provider resources."
      >
        <Link to="/admin/provision" className="btn-primary">
          <Plus size={16} /> New Organization
        </Link>
      </Heading>
      <div className="admin-overview-stats">
        <div className="kpi">
          <label>Organizations</label>
          <strong>{organizations.data?.total ?? "—"}</strong>
        </div>
        {["Active", "Suspended", "Inactive"].map((status, index) => (
          <div className="kpi" key={status}>
            <label>{status}</label>
            <strong>{counts.data?.[index]?.total ?? "—"}</strong>
          </div>
        ))}
      </div>
      <div className="admin-shortcuts">
        {shortcuts.map(([to, Icon, name, description]) => (
          <Link to={to} className="workspace-panel admin-panel" key={to}>
            <Icon size={19} />
            <strong>{name}</strong>
            <p className="s">{description}</p>
          </Link>
        ))}
      </div>
      <section className="workspace-panel admin-panel">
        <div className="workspace-heading">
          <h2>Recent Organizations</h2>
          <Link className="workspace-link" to="/admin/organizations">
            View all →
          </Link>
        </div>
        <Resource resource={organizations}>
          {(data) => (
            <DataTable
              label="Recent organizations"
              rows={itemsOf(data)}
              columns={["Organization", "Owner", "Status", "Created"]}
            >
              {(item) => (
                <tr key={item.id}>
                  <th scope="row">
                    <Link to={`/admin/organizations/${item.id}`}>
                      {item.name}
                    </Link>
                  </th>
                  <td>{item.owner?.fullName || "No owner"}</td>
                  <td>
                    <Status value={item.status} />
                  </td>
                  <td>{formatDate(item.createdAt)}</td>
                </tr>
              )}
            </DataTable>
          )}
        </Resource>
      </section>
      <section className="workspace-panel admin-panel">
        <div className="workspace-heading">
          <h2>
            <Activity size={17} /> API Health
          </h2>
          <button className="btn-outline" type="button" onClick={health.reload}>
            Refresh
          </button>
        </div>
        <Resource resource={health}>
          {(data) => (
            <Status value={data?.status || data?.state || "Available"} />
          )}
        </Resource>
      </section>
    </section>
  );
}
