export default function DataTable({ columns, rows, getRowKey, actions, loading }) {
  if (loading) {
    return (
      <div className="table-card">
        <div className="table-skeleton">Se incarca datele...</div>
      </div>
    );
  }

  return (
    <div className="table-card">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.align === 'right' ? 'align-right' : ''}>{column.label}</th>
            ))}
            {actions && <th className="align-right">Actiuni</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={column.align === 'right' ? 'align-right' : ''}>
                  {column.render ? column.render(row) : row[column.key] ?? '-'}
                </td>
              ))}
              {actions && <td className="row-actions align-right">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
