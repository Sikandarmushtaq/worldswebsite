import { useCallback } from "react";
import { Link } from "react-router-dom";
import { Activity, Building2, Cable, Phone } from "lucide-react";
import { useAdmin } from "./AdminContext";
import { apiConfigured, apiPaths, apiUrl } from "../../services/http/config";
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
          New Organization →
        </Link>
        <Link to="/admin/provision/add-number" className="btn-outline">
          Add Phone Number
        </Link>
        <Link to="/admin/organizations" className="btn-outline">
          Manage Organizations
        </Link>
        <Link to="/admin/providers" className="btn-outline">
          Provider Accounts
        </Link>
        <Link to="/admin/phone-numbers" className="btn-outline">
          Number Inventory
        </Link>
      </Heading>
      <div className="admin-overview-stats">
        <div className="kpi">
          <label>Organizations</label>
          <strong>{organizations.data?.total ?? "—"}</strong>
          <small>On this platform</small>
        </div>
        {["Active", "Suspended", "Inactive"].map((status, index) => (
          <div className="kpi" key={status}>
            <label>{status}</label>
            <strong>{counts.data?.[index]?.total ?? "—"}</strong>
            <small>By lifecycle status</small>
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
      <div className="admin-overview-split">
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
              <Activity size={17} /> API Connection
            </h2>
            {apiConfigured && (
              <a className="btn-outline" href={apiUrl(apiPaths.health)} target="_blank" rel="noreferrer">
                View Service Health
              </a>
            )}
          </div>
          <Status value={organizations.loading ? "Checking" : organizations.error ? "Connection Unconfirmed" : "Connected"} />
        </section>
      </div>
    </section>
  );
}
