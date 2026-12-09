export const tokenStorageKey = 'relaydesk-auth';

export function parseTokens(raw) {
  try {
    const value = JSON.parse(raw);
    if (typeof value?.sessionId !== 'string' || !value.sessionId) return null;
    const access_token = typeof value.access_token === 'string' ? value.access_token : '';
    const refresh_token = typeof value.refresh_token === 'string' ? value.refresh_token : '';
    if (!access_token && !refresh_token) return null;
    return { sessionId: value.sessionId, access_token, refresh_token, expiresAt: value.expiresAt };
  } catch {
    return null;
  }
}

export function readTokens() {
  try { return parseTokens(window.localStorage.getItem(tokenStorageKey)); }
  catch { return null; }
}

export function accessExpiry(tokens) {
  if (!tokens?.access_token) return 0;
  let jwtExpiry;
  try {
    const payload = tokens.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(window.atob(payload));
    if (typeof claims.exp === 'number') jwtExpiry = claims.exp * 1000;
  } catch {
    // The API also validates credentials whose expiry cannot be decoded locally.
  }
  const known = [jwtExpiry, tokens.expiresAt].filter(Number.isFinite);
  return known.length ? Math.min(...known) : Infinity;
}

export const usableAccess = (tokens) => accessExpiry(tokens) > Date.now();

export function saveTokens(tokens, sessionId) {
  const access = typeof tokens?.access_token === 'string' ? tokens.access_token : '';
  const refresh = typeof tokens?.refresh_token === 'string' ? tokens.refresh_token : '';
  if (!access && !refresh) throw new Error('RelayDesk did not return session credentials.');
  const expiresIn = Number(tokens.expires_in);
  const record = {
    sessionId,
    access_token: access,
    refresh_token: refresh,
    expiresAt: access && Number.isFinite(expiresIn) && expiresIn >= 0 ? Date.now() + expiresIn * 1000 : null,
  };
  window.localStorage.setItem(tokenStorageKey, JSON.stringify(record));
  return record;
}

export function removeTokens(expected) {
  const current = readTokens();
  if (expected && !sameCredentials(current, expected)) return false;
  window.localStorage.removeItem(tokenStorageKey);
  return true;
}

export function sameCredentials(left, right) {
  return Boolean(left && right && left.sessionId === right.sessionId
    && left.access_token === right.access_token && left.refresh_token === right.refresh_token);
}
