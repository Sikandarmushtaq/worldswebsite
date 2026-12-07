import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/home/HomePage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import SetupPage from './pages/auth/SetupPage';
import PrivacyPage from './pages/legal/PrivacyPage';
import TermsPage from './pages/legal/TermsPage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import MessagesPage from './pages/dashboard/MessagesPage';
import PlaceholderPage from './pages/dashboard/PlaceholderPage';
import './styles/glass.css';

function AppRoutes() {
  const { pathname } = useLocation();
  const isApp = pathname.startsWith('/dashboard');

  return (
    <div className={isApp ? '' : 'marketing-wrap'}>
      {!isApp && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="bulk-sms" element={<PlaceholderPage title="Bulk SMS" />} />
          <Route path="templates" element={<PlaceholderPage title="Templates" />} />
          <Route path="contacts" element={<PlaceholderPage title="Contacts" />} />
          <Route path="more" element={<PlaceholderPage title="More" />} />
          <Route path="support" element={<PlaceholderPage title="Support" />} />
          <Route path="settings" element={<PlaceholderPage title="Settings" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isApp && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="glass-theme">
        <AppRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
