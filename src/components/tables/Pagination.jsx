export default function Pagination({ page, size, onPage, onSize }) {
  const totalPages = Math.max(page.totalPages || 0, 1);
  const current = (page.page || 0) + 1;
  return (
    <div className="pagination-bar">
      <span>Afisare pagina <strong>{current}</strong> din <strong>{totalPages}</strong>, {page.totalElements || 0} rezultate</span>
      <div className="pagination-actions">
        <label>
          Randuri
          <select value={size} onChange={(event) => onSize(Number(event.target.value))}>
            {[10, 25, 50].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <button className="icon-button" type="button" disabled={page.first} onClick={() => onPage((page.page || 0) - 1)} aria-label="Pagina anterioara">
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <button className="icon-button" type="button" disabled={page.last} onClick={() => onPage((page.page || 0) + 1)} aria-label="Pagina urmatoare">
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>
    </div>
  );
}
