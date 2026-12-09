import { useEffect } from 'react';
import { Link, Navigate, Outlet } from 'react-router-dom';
import { apiErrorMessage } from '../api/client';
import { accountArea, accountHome, useAuth } from './AuthProvider';
import { clearSession } from './session';
import { readTokens, usableAccess } from './tokenStore';

function SessionScreen({ error, retry }) {
  return <main className="auth-page reference-auth"><section className="auth-card reference-card session-screen">
    <h1>{error ? 'Could not verify your session' : 'Checking your session'}</h1>
    {error ? <><p className="sub" role="alert">{apiErrorMessage(error)}</p><div className="workspace-actions">
      <button type="button" className="btn-primary" onClick={retry}>Retry</button>
      <Link className="btn-outline" to="/login" onClick={() => clearSession()}>Back to Sign In</Link>
    </div></> : <p className="sub" role="status">Verifying your RelayDesk account…</p>}
  </section></main>;
}

export function RequireAccount({ area }) {
  const { phase, account, restore, error } = useAuth();
  const needsRefresh = phase === 'authenticated' && !usableAccess(readTokens());
  useEffect(() => { if (needsRefresh) restore(); }, [needsRefresh, restore]);
  if (phase === 'loading' || phase === 'error') return <SessionScreen error={error} retry={restore} />;
  if (phase === 'signed-out' || phase === 'password-updated') return <Navigate to={area === 'admin' ? '/admin/login' : '/login'} replace />;
  if (phase === 'password-change') return <Navigate to="/change-password" replace />;
  const destination = accountHome(account);
  if (accountArea(account) !== area) return <Navigate to={destination || '/login'} replace />;
  if (needsRefresh) return <SessionScreen retry={restore} />;
  return <Outlet />;
}

export function RequirePasswordSession({ children }) {
  const { phase, error, restore, recoveryEmail } = useAuth();
  if (phase === 'loading' || phase === 'error') return <SessionScreen error={error} retry={restore} />;
  if (phase === 'password-updated') return <Navigate to="/password-updated" replace state={{ completed: true, email: recoveryEmail }} />;
  if (phase === 'signed-out') return <Navigate to="/login" replace />;
  return children;
}
