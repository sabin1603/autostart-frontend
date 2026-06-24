export function hasRole(user, role) {
  return Boolean(user?.roles?.includes(role) || user?.authorities?.includes(`ROLE_${role}`));
}

export function hasAuthority(user, authority) {
  return Boolean(user?.authorities?.includes(authority));
}

export function canManageCatalog(user) {
  return hasRole(user, 'ADMIN') || hasAuthority(user, 'POSITION_MANAGER');
}

export function canManagePeople(user) {
  return hasRole(user, 'ADMIN') || hasAuthority(user, 'POSITION_MANAGER');
}

export function canManageSales(user) {
  return hasRole(user, 'ADMIN') || hasAuthority(user, 'POSITION_MANAGER') || hasAuthority(user, 'POSITION_SALES_CONSULTANT');
}

export function canDeleteSales(user) {
  return hasRole(user, 'ADMIN') || hasAuthority(user, 'POSITION_MANAGER');
}

export function canManagePayments(user) {
  return hasRole(user, 'ADMIN') || hasAuthority(user, 'POSITION_MANAGER') || hasAuthority(user, 'POSITION_FINANCE_SPECIALIST');
}
