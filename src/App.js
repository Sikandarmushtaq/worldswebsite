import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ThemeSwitch from './components/layout/ThemeSwitch';
import HomePage from './pages/home/HomePage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import SetupPage from './pages/auth/SetupPage';
import PrivacyPage from './pages/legal/PrivacyPage';
import TermsPage from './pages/legal/TermsPage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import OverviewPage from './pages/dashboard/OverviewPage';
import MessagesPage from './pages/dashboard/MessagesPage';
import BulkSmsPage from './pages/dashboard/BulkSmsPage';
import CampaignPage from './pages/dashboard/CampaignPage';
import ContactsPage from './pages/dashboard/ContactsPage';
import AddContactPage from './pages/dashboard/AddContactPage';
import SupportPage from './pages/dashboard/SupportPage';
import TemplatesPage from './pages/dashboard/TemplatesPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import ProfilePage from './pages/dashboard/ProfilePage';
import PlaceholderPage from './pages/dashboard/PlaceholderPage';
import './styles/glass.css';

const themeStorageKey = 'bitchat-theme';

function readTheme() {
  try {
    return window.localStorage.getItem(themeStorageKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function AppRoutes({ theme, toggleTheme }) {
  const { pathname, hash, key } = useLocation();
  const isApp = pathname.startsWith('/dashboard');
  const isHome = pathname === '/';
  const themeSwitch = <ThemeSwitch isDark={theme === 'dark'} onToggle={toggleTheme} />;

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
      {!isApp && <Navbar themeSwitch={themeSwitch} />}
      <Routes>
        <Route path="/" element={<HomePage theme={theme} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/dashboard" element={<DashboardLayout themeSwitch={themeSwitch} />}>
          <Route index element={<OverviewPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="bulk-sms" element={<BulkSmsPage />} />
          <Route path="bulk-sms/new" element={<CampaignPage />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="contacts/new" element={<AddContactPage />} />
          <Route path="more" element={<PlaceholderPage title="More" />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="settings/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isApp && <Footer />}
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }, [theme]);

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');

  return (
    <BrowserRouter>
      <div className="glass-theme" data-theme={theme}>
        <AppRoutes theme={theme} toggleTheme={toggleTheme} />
      </div>
    </BrowserRouter>
  );
}

export default App;
