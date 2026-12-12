import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: DataTableColumn<T>[];
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  pageSize?: number;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  toolbarExtras?: React.ReactNode;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  searchFilter,
  pageSize = 10,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  toolbarExtras,
  onRowClick,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search or filter criteria.',
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!query.trim() || !searchFilter) return data;
    const q = query.trim().toLowerCase();
    return data.filter((row) => searchFilter(row, q));
  }, [data, query, searchFilter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col || !col.sortValue) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const va = col.sortValue!(a);
      const vb = col.sortValue!(b);
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const allOnPageSelected =
    paged.length > 0 && paged.every((row) => selectedIds.includes(row.id));

  const toggleAllOnPage = () => {
    if (!onSelectionChange) return;
    if (allOnPageSelected) {
      const pageSet = new Set(paged.map((r) => r.id));
      onSelectionChange(selectedIds.filter((id) => !pageSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...paged.map((r) => r.id)]);
      onSelectionChange(Array.from(merged));
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  return (
    <div className="oasis-card overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-[#E6DDCB] flex flex-col lg:flex-row lg:items-center gap-3 justify-between bg-[#FAF6EE]/50">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#6F6B60] absolute left-3.5 top-1/2 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            className="oasis-input pl-10 bg-white"
          />
        </div>
        {toolbarExtras && <div className="flex flex-wrap items-center gap-2.5">{toolbarExtras}</div>}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E6DDCB] bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60]">
              {selectable && (
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleAllOnPage}
                    aria-label="Select all on page"
                    className="w-4 h-4 accent-[#2F5D3A] rounded"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th key={col.key} className={`py-3.5 px-4 font-semibold ${col.className || ''}`}>
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1.5 hover:text-[#2B2B26] transition"
                    >
                      {col.label}
                      <ArrowUpDown className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6DDCB]/60 text-sm">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-12 px-6 text-center">
                  <p className="font-serif text-xl font-semibold text-[#2B2B26]">{emptyTitle}</p>
                  <p className="text-sm text-[#6F6B60] mt-1">{emptyDescription}</p>
                </td>
              </tr>
            ) : (
              paged.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  className={`transition-colors hover:bg-[#FAF6EE]/80 ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {selectable && (
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleRow(row.id)}
                        aria-label="Select row"
                        className="w-4 h-4 accent-[#2F5D3A] rounded"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={`py-3.5 px-4 ${col.className || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 sm:px-5 py-3.5 border-t border-[#E6DDCB] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6F6B60] bg-[#FAF6EE]/40">
        <span>
          Showing {paged.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
          {Math.min(safePage * pageSize, sorted.length)} of {sorted.length} records
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-9 h-9 rounded-full border border-[#E6DDCB] bg-white flex items-center justify-center hover:bg-[#E8DCC4]/50 disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <span className="px-2 font-medium text-[#2B2B26]">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="w-9 h-9 rounded-full border border-[#E6DDCB] bg-white flex items-center justify-center hover:bg-[#E8DCC4]/50 disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
