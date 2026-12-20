// Friendly client-side page-range validation. The backend is authoritative:
// this only prevents obviously invalid input from being sent.

export type PageRangeResult = { ok: true; pages: number } | { ok: false; error: string };

export function validatePageRange(spec: string, totalPages: number): PageRangeResult {
  const trimmed = spec.trim();
  if (trimmed === "" || trimmed.toLowerCase() === "all") return { ok: true, pages: totalPages };
  const parts = trimmed.split(",");
  if (parts.length > 50) return { ok: false, error: "Too many page ranges." };
  const ranges: [number, number][] = [];
  for (const part of parts) {
    const m = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
    if (!m) return { ok: false, error: "Use a page range like 1-3,5." };
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < 1 || a > b) return { ok: false, error: "Page ranges must go from a lower to a higher page." };
    if (b > totalPages) return { ok: false, error: `This document has only ${totalPages} pages.` };
    ranges.push([a, b]);
  }
  ranges.sort((x, y) => x[0] - y[0]);
  const merged: [number, number][] = [];
  for (const [a, b] of ranges) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  return { ok: true, pages: merged.reduce((sum, [a, b]) => sum + (b - a + 1), 0) };
}
