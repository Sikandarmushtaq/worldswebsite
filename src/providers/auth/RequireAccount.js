import { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { apiErrorMessage } from '../../services/http/client';
import AuthMarketingLayout from '../../components/auth/AuthMarketingLayout';
import { changePasswordPath } from '../../services/auth/changePasswordPath';
import { accountArea, accountHome, useAuth } from './AuthProvider';
import { clearSession } from '../../services/auth/session';
import { readTokens, usableAccess } from '../../services/auth/tokenStore';

export function SessionScreen({ error, retry }) {
  return (
    <AuthMarketingLayout
      compact
      title={error ? 'Could not verify your session' : 'Checking your session'}
      description={error ? apiErrorMessage(error) : 'Verifying your RelayDesk account…'}
      actions={
        error ? (
          <>
            <button type="button" className="btn-primary" onClick={retry}>Retry</button>
            <Link className="btn-outline" to="/login" onClick={() => clearSession()}>Back to Sign In</Link>
          </>
        ) : null
      }
    />
  );
}

export function RequireAccount({ area }) {
  const { pathname } = useLocation();
  const { phase, account, restore, error } = useAuth();
  const needsRefresh = phase === 'authenticated' && !usableAccess(readTokens());
  useEffect(() => { if (needsRefresh) restore(); }, [needsRefresh, restore]);
  if (phase === 'loading' || phase === 'error') return <SessionScreen error={error} retry={restore} />;
  if (phase === 'signed-out' || phase === 'password-updated') return <Navigate to={area === 'admin' ? '/admin/login' : '/login'} replace />;
  if (phase === 'password-change') {
    const target = account ? changePasswordPath(account) : '/login';
    if (pathname !== target) return <Navigate to={target} replace />;
  }
  const destination = accountHome(account);
  if (accountArea(account) !== area) return <Navigate to={destination || '/login'} replace />;
  if (needsRefresh) return <SessionScreen retry={restore} />;
  return <Outlet />;
}
