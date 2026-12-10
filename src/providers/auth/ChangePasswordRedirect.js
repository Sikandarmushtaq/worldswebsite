import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { changePasswordPath } from '../../services/auth/changePasswordPath';
import { SessionScreen } from './RequireAccount';

export default function ChangePasswordRedirect() {
  const { phase, account, error, restore } = useAuth();
  if (phase === 'loading' || phase === 'error') return <SessionScreen error={error} retry={restore} />;
  if (account && (phase === 'authenticated' || phase === 'password-change')) {
    return <Navigate to={changePasswordPath(account)} replace />;
  }
  return <Navigate to="/login" replace />;
}