import { Route } from 'react-router-dom';
import HomePage from '../pages/home/HomePage';
import LoginPage from '../pages/auth/LoginPage';
import { CheckResetEmailPage, ForgotPasswordPage, NewPasswordPage, PasswordUpdatedPage } from '../pages/auth/RecoveryPages';
import SignupPage from '../pages/auth/SignupPage';
import PrivacyPage from '../pages/legal/PrivacyPage';
import TermsPage from '../pages/legal/TermsPage';
import ChangePasswordRedirect from '../providers/auth/ChangePasswordRedirect';

export default function PublicRoutes() {
  return (
    <>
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
    </>
  );
}
