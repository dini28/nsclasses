"use client";

import { Button } from "./ui";

export function ExportButtons({ filename, rows, headers }: { filename: string; headers: string[]; rows: string[][] }) {
  function csv() {
    const body = [headers, ...rows].map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([body], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  function pdf() {
    const html = `<html><head><title>${filename}</title><style>body{font-family:sans-serif;padding:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;text-align:left}</style></head><body><h1>${filename}</h1><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></body></html>`;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.focus();
    w.print();
  }
  return (
    <div className="flex gap-2">
      <Button type="button" variant="secondary" onClick={csv}>
        Export CSV
      </Button>
      <Button type="button" variant="secondary" onClick={pdf}>
        Export PDF
      </Button>
    </div>
  );
}
