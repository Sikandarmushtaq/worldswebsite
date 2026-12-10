import { apiPaths } from '../http/config';
import { ApiError, relayRequest } from '../http/client';
import { readTokens, removeTokens, sameCredentials, saveTokens, tokenStorageKey, usableAccess } from './tokenStore';

export const sessionEvent = 'relaydesk:session';
const auth = apiPaths.auth;
let refreshing = null;

function signal(state) {
  window.dispatchEvent(new CustomEvent(sessionEvent, { detail: state }));
}

export function clearSession(expected, signalName = 'signed-out') {
  if (removeTokens(expected)) signal(signalName);
}

function expired(message = 'Your session has expired. Sign in again.') {
  return new ApiError(message, 'AUTH_REQUIRED', 401);
}

function currentSession(expected) {
  const tokens = readTokens();
  if (!tokens || (expected && tokens.sessionId !== expected.sessionId)) throw expired();
  return tokens;
}

export function refreshSession(snapshot = currentSession()) {
  if (refreshing?.id === snapshot.sessionId) return refreshing.promise;

  async function rotate() {
    const current = currentSession(snapshot);
    if (!sameCredentials(snapshot, current) && usableAccess(current)) return current;
    if (!current.refresh_token) throw expired('There is no refresh token for this session.');
    try {
      const data = await relayRequest(`${auth}/refresh-token`, { method: 'POST', body: { refresh_token: current.refresh_token } });
      const latest = currentSession(current);
      if (!sameCredentials(current, latest)) return latest;
      if (!data?.tokens?.access_token || !data.tokens.refresh_token) {
        clearSession(current);
        throw new ApiError('The API did not return both rotated tokens. Sign in again.', 'INVALID_RESPONSE');
      }
      return saveTokens(data.tokens, current.sessionId);
    } catch (error) {
      // Keep storage intact when the API is temporarily unreachable or rate-limited.
      if ([400, 401, 422].includes(error.status)) clearSession(current);
      throw error;
    }
  }

  // Browser locks serialize rotation across tabs. A second tab then uses the new pair.
  const promise = Promise.resolve().then(() => navigator.locks?.request
    ? navigator.locks.request(`${tokenStorageKey}:${snapshot.sessionId}`, rotate)
    : rotate()).finally(() => {
    if (refreshing?.promise === promise) refreshing = null;
  });
  refreshing = { id: snapshot.sessionId, promise };
  return promise;
}

async function accessFor(snapshot) {
  if (usableAccess(snapshot)) return snapshot;
  if (!snapshot.refresh_token) {
    clearSession(snapshot);
    throw expired();
  }
  return refreshSession(snapshot);
}

export async function authenticatedRequest(path, options) {
  const snapshot = currentSession();
  let tokens = await accessFor(snapshot);
  try {
    const result = await relayRequest(path, { ...options, token: tokens.access_token });
    currentSession(snapshot);
    return result;
  } catch (error) {
    currentSession(snapshot);
    if (error.code === 'PASSWORD_CHANGE_REQUIRED') signal('password-change');
    if (error.status !== 401) throw error;
    if (!tokens.refresh_token) {
      clearSession(tokens);
      throw error;
    }
    tokens = await refreshSession(tokens);
    currentSession(snapshot);
    try {
      const result = await relayRequest(path, { ...options, token: tokens.access_token });
      currentSession(snapshot);
      return result;
    } catch (retry) {
      if (retry.status === 401) clearSession(tokens);
      if (retry.code === 'PASSWORD_CHANGE_REQUIRED' && readTokens()?.sessionId === snapshot.sessionId) signal('password-change');
      throw retry;
    }
  }
}

export async function signIn(credentials) {
  const data = await relayRequest(`${auth}/login`, { method: 'POST', body: credentials });
  if (!data?.user) throw new ApiError('The sign-in response did not include an account.', 'INVALID_RESPONSE');
  const sessionId = window.crypto.randomUUID?.() || Array.from(window.crypto.getRandomValues(new Uint32Array(4))).join('-');
  const tokens = saveTokens(data.tokens, sessionId);
  return {
    tokens,
    account: { ...data.user, must_change_password: Boolean(data.must_change_password ?? data.user.must_change_password) || data.goto === 'change_password' },
  };
}

export async function signOut(all = false) {
  const snapshot = currentSession();
  if (all) {
    const data = await authenticatedRequest(`${auth}/logout-all`, { method: 'POST', keepMessage: true });
    if (readTokens()?.sessionId === snapshot.sessionId) clearSession();
    return data;
  }
  // Use the refresh-only logout contract when there is no usable access token.
  try {
    if (refreshing?.id === snapshot.sessionId) await refreshing.promise.catch(() => {});
    const current = currentSession(snapshot);
    if (usableAccess(current)) {
      try {
        return await relayRequest(`${auth}/logout`, { method: 'POST', token: current.access_token, keepMessage: true });
      } catch (error) {
        if (error.status !== 401) throw error;
      }
    }
    if (current.refresh_token) return await relayRequest(`${auth}/logout-refresh`, { method: 'POST', body: { refresh_token: current.refresh_token }, keepMessage: true });
  } finally {
    if (readTokens()?.sessionId === snapshot.sessionId) clearSession();
  }
}

export async function revokeSession(id, current) {
  const snapshot = currentSession();
  const data = await authenticatedRequest(`${auth}/sessions/${encodeURIComponent(id)}`, { method: 'DELETE', keepMessage: true });
  if (current && readTokens()?.sessionId === snapshot.sessionId) clearSession();
  return data;
}

export async function updatePassword(body) {
  const snapshot = currentSession();
  const tokens = await accessFor(snapshot);
  await relayRequest(`${auth}/password/change`, { method: 'POST', body, token: tokens.access_token });
  if (readTokens()?.sessionId === snapshot.sessionId) clearSession(undefined, 'password-updated');
}

export const getAccount = () => authenticatedRequest(`${auth}/me`);
export const getSessions = () => authenticatedRequest(`${auth}/sessions`);
export const requestReset = (email) => relayRequest(`${auth}/password/forgot`, { method: 'POST', body: { email } });
export const resetPassword = ({ token, newPassword }) => relayRequest(`${auth}/password/reset`, { method: 'POST', body: { token, newPassword } });
