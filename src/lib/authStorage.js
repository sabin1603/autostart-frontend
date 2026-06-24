const ACCESS_TOKEN_KEY = 'autostart.accessToken';
const REFRESH_TOKEN_KEY = 'autostart.refreshToken';
const TOKEN_TYPE_KEY = 'autostart.tokenType';

export const authStorage = {
  hasSession() {
    return Boolean(this.getAccessToken() && this.getRefreshToken());
  },
  getAccessToken() {
    return localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem('accessToken');
  },
  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY) || localStorage.getItem('refreshToken');
  },
  getTokenType() {
    return localStorage.getItem(TOKEN_TYPE_KEY) || localStorage.getItem('tokenType') || 'Bearer';
  },
  saveSession(session) {
    localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    localStorage.setItem(TOKEN_TYPE_KEY, session.tokenType || 'Bearer');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('tokenType');
  },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(TOKEN_TYPE_KEY);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('tokenType');
  },
};
