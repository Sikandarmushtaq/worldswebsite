import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/home/HomePage';
import LoginPage from './pages/auth/LoginPage';
import { CheckResetEmailPage, ForgotPasswordPage, NewPasswordPage, PasswordUpdatedPage } from './pages/auth/RecoveryPages';
import { AuthProvider } from './auth/AuthProvider';
import ChangePasswordRedirect from './auth/ChangePasswordRedirect';
import { RequireAccount } from './auth/RequireAccount';
import { ToastProvider } from './components/layout/ToastProvider';
import SignupPage from './pages/auth/SignupPage';
import SetupPage from './pages/auth/SetupPage';
import PrivacyPage from './pages/legal/PrivacyPage';
import TermsPage from './pages/legal/TermsPage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import { UserOverview, UserProfile, WorkspaceFeaturePage } from './pages/dashboard/LiveWorkspacePages';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import OrganizationsPage from './pages/admin/OrganizationsPage';
import OrganizationDetail from './pages/admin/OrganizationDetail';
import OrganizationSetup from './pages/admin/OrganizationSetup';
import ProvisionPage from './pages/admin/ProvisionPage';
import ProviderAccounts, { ProviderDetail } from './pages/admin/ProviderAccounts';
import NumberInventory from './pages/admin/NumberInventory';
import NumberSearch from './pages/admin/NumberSearch';
import AccountPage from './pages/admin/AccountPage';
import NumberOrders, { NumberOrderDetail } from './pages/admin/NumberOrders';
import ManagedNumberDetail from './pages/admin/ManagedNumberDetail';
import MessagingOperations from './pages/admin/MessagingOperations';
import ChangePasswordPage from './pages/dashboard/ChangePasswordPage';
import LiveMessagesPage from './pages/dashboard/LiveMessagesPage';
import { MessagingPolicyPage, WorkspaceSenderPage } from './pages/dashboard/MessagingPolicyPages';
import './styles/glass.css';
import './styles/reference.css';
import './styles/dashboard-reference.css';
import './styles/auth-reference.css';

function AppRoutes() {
  const { pathname, hash, key } = useLocation();
  const isApp = /^\/(dashboard|admin)(?:\/|$)/.test(pathname) && pathname !== '/admin/login';
  const isHome = pathname === '/';

  useEffect(() => {
    if (isApp) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const section = hash && document.getElementById(hash.slice(1));
      if (section) section.scrollIntoView();
      else window.scrollTo({ top: 0, behavior: 'instant' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isApp, hash, key]);

  return (
    <div className={isApp ? undefined : `marketing-wrap${isHome ? ' home-shell' : ''}`}>
      {!isApp && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<LoginPage admin />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/forgot-password/check-email" element={<CheckResetEmailPage />} />
        <Route path="/reset-password" element={<NewPasswordPage />} />
        <Route path="/password/reset" element={<NewPasswordPage />} />
        <Route path="/auth/reset-password" element={<NewPasswordPage />} />
        <Route path="/change-password" element={<ChangePasswordRedirect />} />
        <Route path="/password-updated" element={<PasswordUpdatedPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route element={<RequireAccount area="user" />}>
          <Route path="/setup" element={<SetupPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<UserOverview />} />
            {['bulk-sms', 'bulk-sms/new', 'templates', 'contacts', 'contacts/new', 'more', 'support'].map((feature) => (
              <Route key={feature} path={feature} element={<WorkspaceFeaturePage feature={feature} />} />
            ))}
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
        <Route element={<RequireAccount area="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="organizations" element={<OrganizationsPage />} />
            <Route path="organizations/:id" element={<OrganizationDetail />} />
            <Route path="organizations/:id/setup" element={<OrganizationSetup />} />
            <Route path="provision" element={<ProvisionPage />} />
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isApp && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="glass-theme concept-2" data-theme="light">
        <ToastProvider><AuthProvider><AppRoutes /></AuthProvider></ToastProvider>
      </div>
    </BrowserRouter>
  );
}