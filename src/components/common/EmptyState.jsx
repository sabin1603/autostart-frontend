export default function EmptyState({ title = 'Nu exista date', message = 'Inca nu exista inregistrari pentru aceasta sectiune.' }) {
  return (
    <div className="empty-state">
      <span className="material-symbols-outlined">inbox</span>
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}
