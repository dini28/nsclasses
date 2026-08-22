"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Button } from "./ui";

export type DataTableHeader = {
  key: string;
  label: string;
  sortable?: boolean;
};

export type DataTableRow = {
  id: string;
  searchText?: string;
  sortValues?: Record<string, string | number>;
  cells: ReactNode[];
  mobile?: ReactNode;
};

export function DataTable({
  headers,
  rows,
  searchable = false,
  defaultSort,
  empty,
}: {
  headers: DataTableHeader[];
  rows: DataTableRow[];
  searchable?: boolean;
  defaultSort?: string;
  empty?: ReactNode;
}) {
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState(defaultSort ?? "");
  const [dir, setDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const per = 12;

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    let list = rows;
    if (ql && searchable) {
      list = list.filter((r) => (r.searchText ?? "").toLowerCase().includes(ql));
    }
    if (sortKey) {
      list = [...list].sort((a, b) => {
        const av = a.sortValues?.[sortKey] ?? "";
        const bv = b.sortValues?.[sortKey] ?? "";
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv));
        return dir === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [rows, q, sortKey, dir, searchable]);

  const pages = Math.max(1, Math.ceil(filtered.length / per));
  const pageSlice = filtered.slice((page - 1) * per, page * per);

  return (
    <div className="space-y-4">
      {searchable ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="table-search">
            Search
          </label>
          <input
            id="table-search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Filter this list"
            className="h-10 w-full rounded-[8px] border border-line bg-bg px-3 text-sm sm:max-w-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          />
          <p className="text-sm text-muted tabular font-mono">{filtered.length} rows</p>
        </div>
      ) : null}

      <div className="hidden overflow-x-auto rounded-[10px] border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-surface text-muted z-[1]">
            <tr>
              {headers.map((h) => (
                <th key={h.key} className="px-4 py-3 font-medium">
                  {h.sortable ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-[4px] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-sort={sortKey === h.key ? (dir === "asc" ? "ascending" : "descending") : "none"}
                      onClick={() => {
                        if (sortKey === h.key) setDir((d) => (d === "asc" ? "desc" : "asc"));
                        else {
                          setSortKey(h.key);
                          setDir("asc");
                        }
                      }}
                    >
                      {h.label}
                      <span className="text-xs font-mono text-muted" aria-hidden>
                        {sortKey === h.key ? (dir === "asc" ? "↑" : "↓") : "↕"}
                      </span>
                    </button>
                  ) : (
                    h.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageSlice.map((row) => (
              <tr key={row.id} className="border-t border-line">
                {row.cells.map((cell, i) => (
                  <td key={`${row.id}-${headers[i]?.key ?? i}`} className="px-4 py-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {pageSlice.map((row) => (
          <div key={row.id} className="rounded-[10px] border border-line p-4">
            {row.mobile
              ? row.mobile
              : headers.map((h, i) => (
                  <div key={h.key} className="flex justify-between gap-4 py-1.5 text-sm border-b border-line last:border-b-0 last:pb-0 first:pt-0">
                    <span className="text-muted shrink-0">{h.label || "—"}</span>
                    <span className="text-right min-w-0">{row.cells[i]}</span>
                  </div>
                ))}
          </div>
        ))}
      </div>

      {pages > 1 ? (
        <div className="flex items-center justify-between">
          <Button variant="secondary" type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <p className="text-sm text-muted tabular font-mono">
            {page} / {pages}
          </p>
          <Button variant="secondary" type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      ) : null}

      {!pageSlice.length
        ? empty ?? <p className="py-8 text-center text-sm text-muted">Nothing matches this filter.</p>
        : null}
    </div>
  );
}
