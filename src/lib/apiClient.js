import { authStorage } from './authStorage';

export class ApiError extends Error {
  constructor(status, message, validationErrors = {}, body = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors || {};
    this.body = body;
  }
}

const API_BASE = (process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/$/, '');
let refreshPromise = null;
let unauthorizedHandler = null;
let csrfPromise = null;
let csrfToken = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function queryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const serialized = search.toString();
  return serialized ? `?${serialized}` : '';
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    return { message: text };
  }
}

function isUnsafeMethod(method = 'GET') {
  return !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method.toUpperCase());
}

function readCookie(name) {
  return document.cookie
    .split('; ')
    .find((part) => part.startsWith(`${name}=`))
    ?.split('=')
    .slice(1)
    .join('=');
}

async function ensureCsrfToken() {
  const cookieToken = readCookie('XSRF-TOKEN');
  if (cookieToken) {
    csrfToken = decodeURIComponent(cookieToken);
    return csrfToken;
  }

  if (!csrfPromise) {
    csrfPromise = fetch(`${API_BASE}/auth/csrf`, { credentials: 'include' })
      .then(async (response) => {
        const body = await parseResponse(response);
        if (!response.ok) throw new ApiError(response.status, friendlyMessage(response.status, body), body?.validationErrors, body);
        csrfToken = decodeURIComponent(readCookie('XSRF-TOKEN') || body?.token || '');
        return csrfToken;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

function friendlyMessage(status, body) {
  if (body?.message) return body.message;
  if (status === 400) return 'Cererea nu este valida.';
  if (status === 401) return 'Sesiunea a expirat. Autentifica-te din nou.';
  if (status === 403) return 'Nu ai permisiuni pentru aceasta operatie.';
  if (status === 404) return 'Resursa nu a fost gasita.';
  if (status === 409) return 'Resursa intra in conflict cu date existente.';
  return 'A aparut o eroare la comunicarea cu serverul.';
}

async function refreshSession() {
  if (!refreshPromise) {
    const token = await ensureCsrfToken();
    const refreshToken = authStorage.getRefreshToken();
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': token },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        const body = await parseResponse(response);
        if (!response.ok) throw new ApiError(response.status, friendlyMessage(response.status, body), body?.validationErrors, body);
        authStorage.saveSession(body, authStorage.isRemembered());
        return body;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { auth = true, retry = true, csrf = true, body, headers: extraHeaders, ...rest } = options;
  const headers = { ...(extraHeaders || {}) };
  const method = (rest.method || 'GET').toUpperCase();
  if (body !== undefined && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = authStorage.getAccessToken();
    if (token) headers.Authorization = `${authStorage.getTokenType()} ${token}`;
  }
  if (csrf && isUnsafeMethod(method)) {
    const token = await ensureCsrfToken();
    if (token) headers['X-XSRF-TOKEN'] = token;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      method,
      credentials: 'include',
      headers,
      body: body !== undefined && !(body instanceof FormData) ? JSON.stringify(body) : body,
    });
  } catch (error) {
    throw new ApiError(0, 'Serverul nu este disponibil momentan.');
  }

  const parsed = await parseResponse(response);
  if (response.ok) return parsed;

  const expired = response.status === 401 && auth && retry && authStorage.getRefreshToken() && !path.startsWith('/auth/');
  if (expired) {
    try {
      await refreshSession();
      return apiRequest(path, { ...options, retry: false });
    } catch (error) {
      authStorage.clear();
      if (unauthorizedHandler) unauthorizedHandler();
      throw error;
    }
  }

  throw new ApiError(response.status, friendlyMessage(response.status, parsed), parsed?.validationErrors, parsed);
}

export function withPagination(path, params) {
  return `${path}${queryString(params)}`;
}
