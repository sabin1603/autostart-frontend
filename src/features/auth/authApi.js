import { apiRequest } from '../../lib/apiClient';
import { authStorage } from '../../lib/authStorage';

export async function login(payload) {
  const session = await apiRequest('/auth/login', { method: 'POST', body: payload, auth: false });
  authStorage.saveSession(session, Boolean(payload.rememberMe));
  return session;
}

export function register(payload) {
  return apiRequest('/auth/register', { method: 'POST', body: payload, auth: false });
}

export async function logout() {
  const refreshToken = authStorage.getRefreshToken();
  if (refreshToken) {
    try {
      await apiRequest('/auth/logout', { method: 'POST', body: { refreshToken }, auth: false });
    } catch (error) {
      // Local cleanup is still correct when the server-side refresh token is already gone.
    }
  }
  authStorage.clear();
}
