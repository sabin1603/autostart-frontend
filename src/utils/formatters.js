export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '-';
  return new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON' }).format(Number(value));
}

export function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('ro-RO').format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('ro-RO', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function formatMileage(value) {
  if (value === null || value === undefined || value === '') return '-';
  return `${Number(value).toLocaleString('ro-RO')} km`;
}

export function toLocalDateTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function fromLocalDateTimeInput(value) {
  return value ? `${value}:00` : '';
}
