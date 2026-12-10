import { Route, Navigate } from 'react-router-dom';
import { RequireAccount } from '../providers/auth/RequireAccount';
import AdminLayout from '../pages/admin/AdminLayout';
import AdminOverview from '../pages/admin/AdminOverview';
import OrganizationsPage from '../pages/admin/OrganizationsPage';
import OrganizationDetail from '../pages/admin/OrganizationDetail';
import OrganizationSetup from '../pages/admin/OrganizationSetup';
import ProvisionPage from '../pages/admin/ProvisionPage';
import AddOrgNumberPage from '../pages/admin/AddOrgNumberPage';
import ProviderAccounts, { ProviderDetail } from '../pages/admin/ProviderAccounts';
import NumberInventory from '../pages/admin/NumberInventory';
import NumberSearch from '../pages/admin/NumberSearch';
import AccountPage from '../pages/admin/AccountPage';
import NumberOrders, { NumberOrderDetail } from '../pages/admin/NumberOrders';
import ManagedNumberDetail from '../pages/admin/ManagedNumberDetail';
import MessagingOperations from '../pages/admin/MessagingOperations';
import ChangePasswordPage from '../pages/dashboard/ChangePasswordPage';

export default function AdminRoutes() {
  return (
    <Route element={<RequireAccount area="admin" />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverview />} />
        <Route path="organizations" element={<OrganizationsPage />} />
        <Route path="organizations/:id" element={<OrganizationDetail />} />
        <Route path="organizations/:id/setup" element={<OrganizationSetup />} />
        <Route path="provision" element={<ProvisionPage />} />
        <Route path="provision/add-number" element={<AddOrgNumberPage />} />
        <Route path="providers" element={<ProviderAccounts />} />
        <Route path="providers/:id" element={<ProviderDetail />} />
        <Route path="phone-numbers" element={<NumberInventory />} />
        <Route path="phone-numbers/:id" element={<ManagedNumberDetail />} />
        <Route path="number-search" element={<NumberSearch />} />
        <Route path="number-orders" element={<NumberOrders />} />
        <Route path="number-orders/:id" element={<NumberOrderDetail />} />
        <Route path="messaging" element={<MessagingOperations />} />
        <Route path="change-password" element={<ChangePasswordPage admin />} />
        <Route path="account" element={<AccountPage admin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Route>
  );
}
