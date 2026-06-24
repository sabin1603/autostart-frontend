import { enumLabel } from '../../constants/enums';

export default function StatusBadge({ value }) {
  const token = String(value || 'unknown').toLowerCase().replace(/_/g, '-');
  return <span className={`status-badge ${token}`}>{enumLabel(value)}</span>;
}
