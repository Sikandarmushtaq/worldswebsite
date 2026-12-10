import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { changePasswordPath } from '../../services/auth/changePasswordPath';
import { getAccount, sessionEvent, signIn } from '../../services/auth/session';
import { accessExpiry, parseTokens, readTokens, tokenStorageKey } from '../../services/auth/tokenStore';

const AuthContext = createContext(null);
const signedOut = { phase: 'signed-out', account: null, error: null };

function authenticated(account) {
  return { phase: account.must_change_password ? 'password-change' : 'authenticated', account, error: null };
}

export function accountArea(account) {
  if (!account) return null;
  if (account.is_superadmin === true) return 'admin';
  if (account.is_superadmin === false || ['org_owner', 'user'].includes(account.role)) return 'user';
  return null;
}

export function accountHome(account) {
  if (account?.must_change_password) return changePasswordPath(account);
  const area = accountArea(account);
  return area === 'admin' ? '/admin' : area === 'user' ? '/dashboard' : null;
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => readTokens() ? { ...signedOut, phase: 'loading' } : signedOut);
  const revision = useRef(0);

  const restore = useCallback(async () => {
    const current = ++revision.current;
    if (!readTokens()) { setState(signedOut); return; }
    setState({ ...signedOut, phase: 'loading' });
    try {
      const account = await getAccount();
      if (current === revision.current) setState(authenticated(account));
    } catch (error) {
      if (current !== revision.current) return;
      if (error.code === 'PASSWORD_CHANGE_REQUIRED') {
        setState((previous) => ({
          phase: 'password-change',
          error: null,
          account: previous.account
            ? { ...previous.account, must_change_password: true }
            : { must_change_password: true },
        }));
        return;
      }
      else if (!readTokens()) setState(signedOut);
      else setState({ ...signedOut, phase: 'error', error });
    }
  }, []);

  useEffect(() => {
    function onSession(event) {
      revision.current += 1;
      if (event.detail === 'signed-out') setState(signedOut);
      else if (event.detail === 'password-updated') setState((current) => ({ ...signedOut, phase: 'password-updated', recoveryEmail: current.account?.email }));
      else if (event.detail === 'password-change') setState((current) => ({
        phase: 'password-change', error: null,
        account: current.account ? { ...current.account, must_change_password: true } : null,
      }));
    }

    function onStorage(event) {
      if (event.key !== tokenStorageKey && event.key !== null) return;
      const previous = parseTokens(event.oldValue);
      const next = readTokens();
      if (event.key === tokenStorageKey && next && previous?.sessionId === next.sessionId) return;
      restore();
    }

    window.addEventListener(sessionEvent, onSession);
    window.addEventListener('storage', onStorage);
    if (readTokens()) restore();
    return () => {
      revision.current += 1;
      window.removeEventListener(sessionEvent, onSession);
      window.removeEventListener('storage', onStorage);
    };
  }, [restore]);

  useEffect(() => {
    if (state.phase !== 'authenticated') return undefined;
    let timer;
    function checkExpiry() {
      window.clearTimeout(timer);
      const remaining = accessExpiry(readTokens()) - Date.now();
      if (remaining <= 0) restore();
      else if (Number.isFinite(remaining)) timer = window.setTimeout(checkExpiry, Math.min(remaining, 2147483647));
    }
    window.addEventListener('focus', checkExpiry);
    checkExpiry();
    return () => { window.clearTimeout(timer); window.removeEventListener('focus', checkExpiry); };
  }, [state.phase, restore]);

  async function login(credentials) {
    const current = ++revision.current;
    const { account } = await signIn(credentials);
    if (current === revision.current) setState(authenticated(account));
    return account;
  }

  return <AuthContext.Provider value={{ ...state, login, restore }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
