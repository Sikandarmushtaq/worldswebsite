import { Route, Navigate } from 'react-router-dom';
import { RequireAccount } from '../providers/auth/RequireAccount';
import SetupPage from '../pages/auth/SetupPage';
import DashboardLayout from '../pages/dashboard/DashboardLayout';
import { UserOverview, UserProfile } from '../pages/dashboard/LiveWorkspacePages';
import LiveMessagesPage from '../pages/dashboard/LiveMessagesPage';
import { MessagingPolicyPage, WorkspaceSenderPage } from '../pages/dashboard/MessagingPolicyPages';
import ChangePasswordPage from '../pages/dashboard/ChangePasswordPage';
import ProvisionPage from '../pages/admin/ProvisionPage';
import AccountPage from '../pages/admin/AccountPage';

export default function DashboardRoutes() {
  return (
    <Route element={<RequireAccount area="user" />}>
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<UserOverview />} />
        <Route path="messages" element={<LiveMessagesPage />} />
        <Route path="sender" element={<WorkspaceSenderPage />} />
        <Route path="messaging-policy" element={<MessagingPolicyPage />} />
        <Route path="users/new" element={<ProvisionPage member />} />
        <Route path="change-password" element={<ChangePasswordPage />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="settings" element={<Navigate to="/dashboard/settings/profile" replace />} />
        <Route path="settings/profile" element={<UserProfile />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Route>
  );
}
