function messageFor(status) {
  if (status === 401) return ['Sesiune expirata', 'Autentifica-te din nou pentru a continua.'];
  if (status === 403) return ['Acces restrictionat', 'Contul curent nu are permisiunile necesare pentru aceasta zona.'];
  if (status === 404) return ['Pagina nu a fost gasita', 'Pagina cautata nu exista sau a fost mutata.'];
  return ['Eroare server', 'Aplicatia nu a putut procesa cererea. Incearca din nou peste cateva momente.'];
}

export default function ErrorPage({ status = 500, message, onBack }) {
  const [title, fallback] = messageFor(status);
  return (
    <main className="error-page">
      <div className="error-illustration" aria-hidden="true">
        <span className="material-symbols-outlined">car_crash</span>
        <strong>{status}</strong>
      </div>
      <h1>{title}</h1>
      <p>{message || fallback}</p>
      {onBack && (
        <button className="primary" type="button" onClick={onBack}>
          <span className="material-symbols-outlined">dashboard</span>
          Inapoi la Dashboard
        </button>
      )}
    </main>
  );
}
