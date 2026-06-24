const ACCESS_TOKEN_KEY = 'autostart.accessToken';
const REFRESH_TOKEN_KEY = 'autostart.refreshToken';
const TOKEN_TYPE_KEY = 'autostart.tokenType';

function findValue(key, legacyKey) {
  return localStorage.getItem(key)
    || sessionStorage.getItem(key)
    || localStorage.getItem(legacyKey)
    || sessionStorage.getItem(legacyKey);
}

function clearStorage() {
  [localStorage, sessionStorage].forEach((storage) => {
    storage.removeItem(ACCESS_TOKEN_KEY);
    storage.removeItem(REFRESH_TOKEN_KEY);
    storage.removeItem(TOKEN_TYPE_KEY);
    storage.removeItem('accessToken');
    storage.removeItem('refreshToken');
    storage.removeItem('tokenType');
  });
}

export const authStorage = {
  hasSession() {
    return Boolean(this.getAccessToken() && this.getRefreshToken());
  },
  isRemembered() {
    return Boolean(localStorage.getItem(REFRESH_TOKEN_KEY) || localStorage.getItem('refreshToken'));
  },
  getAccessToken() {
    return findValue(ACCESS_TOKEN_KEY, 'accessToken');
  },
  getRefreshToken() {
    return findValue(REFRESH_TOKEN_KEY, 'refreshToken');
  },
  getTokenType() {
    return findValue(TOKEN_TYPE_KEY, 'tokenType') || 'Bearer';
  },
  saveSession(session, rememberMe = false) {
    clearStorage();
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
    storage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    storage.setItem(TOKEN_TYPE_KEY, session.tokenType || 'Bearer');
  },
  clear() {
    clearStorage();
  },
};
