import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import PublicRoutes from './PublicRoutes';
import DashboardRoutes from './DashboardRoutes';
import AdminRoutes from './AdminRoutes';

export default function AppRoutes() {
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
        {PublicRoutes()}
        {DashboardRoutes()}
        {AdminRoutes()}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isApp && <Footer />}
    </div>
  );
}
