import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export function SortableTable({
  columns,
  rows,
  rowKey,
  sortBy,
  sortOrder,
  onSortChange,
  loading = false,
  emptyMessage = 'No matching records found.',
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => {
              const isSorted = col.sortKey && col.sortKey === sortBy;
              return (
                <th key={col.key}>
                  {col.sortKey ? (
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => onSortChange(col.sortKey)}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp size={14} />
                        ) : (
                          <ArrowDown size={14} />
                        )
                      ) : (
                        <ArrowUpDown size={14} opacity={0.45} />
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="empty-state">
                Loading records...
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="empty-state">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((col) => (
                  <td key={col.key}>{col.render(row)}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
