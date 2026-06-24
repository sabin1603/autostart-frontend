export const USER_ROLES = ['USER', 'ADMIN'];
export const CUSTOMER_STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'BANNED'];
export const EMPLOYEE_POSITIONS = ['MANAGER', 'SALES_CONSULTANT', 'SERVICE_ADVISOR', 'MECHANIC', 'FINANCE_SPECIALIST', 'ADMINISTRATOR'];
export const VEHICLE_STATUSES = ['AVAILABLE', 'RESERVED', 'SOLD', 'IN_SERVICE', 'IN_DELIVERY'];
export const CONTRACT_STATUSES = ['PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED'];
export const PAYMENT_STATUSES = ['ACCEPTED', 'DECLINED', 'ABORTED', 'FAILED'];
export const PAYMENT_TYPES = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'MOBILE_PAYMENT'];

export function enumLabel(value) {
  return String(value || '-').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}
