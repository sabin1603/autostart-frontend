function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  return decodeURIComponent(
    atob(padded)
      .split('')
      .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
      .join('')
  );
}

export function decodeJwt(token) {
  if (!token || token.split('.').length < 2) return null;
  try {
    return JSON.parse(base64UrlDecode(token.split('.')[1]));
  } catch (error) {
    return null;
  }
}

export function userFromToken(token) {
  const payload = decodeJwt(token);
  if (!payload) return null;
  const role = payload.role || null;
  const tokenAuthorities = Array.isArray(payload.authorities)
    ? payload.authorities.map(String)
    : [];
  const authorities = tokenAuthorities.length > 0
    ? tokenAuthorities
    : role ? [`ROLE_${role}`] : [];
  return {
    email: payload.sub,
    role,
    roles: role ? [role] : [],
    authorities,
    exp: payload.exp,
  };
}
