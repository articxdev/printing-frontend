import { describe, expect, it } from "vitest";

import { formatBytes, formatRupees, parseRupeesToPaise, timeAgo } from "@/lib/format";

describe("formatRupees", () => {
  it("formats paise as en-IN rupees", () => {
    expect(formatRupees(200)).toMatch(/2/);
    expect(formatRupees(2550)).toMatch(/25\.5/);
    expect(formatRupees(0)).toMatch(/0/);
  });
  it("handles missing values", () => {
    expect(formatRupees(null)).toBe("—");
    expect(formatRupees(undefined)).toBe("—");
  });
});

describe("parseRupeesToPaise", () => {
  it("converts rupees to integer paise without float drift", () => {
    expect(parseRupeesToPaise("2")).toBe(200);
    expect(parseRupeesToPaise("2.5")).toBe(250);
    expect(parseRupeesToPaise("2.50")).toBe(250);
    expect(parseRupeesToPaise("₹1,234.05")).toBe(123405);
  });
  it("rejects junk", () => {
    expect(parseRupeesToPaise("abc")).toBeNull();
    expect(parseRupeesToPaise("")).toBeNull();
    expect(parseRupeesToPaise("1.234")).toBeNull();
  });
});

describe("formatBytes", () => {
  it("uses sensible units", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(20 * 1024 * 1024)).toBe("20.0 MB");
  });
});

describe("timeAgo", () => {
  it("describes recent times", () => {
    const now = new Date("2026-01-01T12:00:00Z").getTime();
    expect(timeAgo(new Date(now - 30_000).toISOString(), now)).toBe("30s ago");
    expect(timeAgo(new Date(now - 5 * 60_000).toISOString(), now)).toBe("5m ago");
    expect(timeAgo(new Date(now - 3 * 3600_000).toISOString(), now)).toBe("3h ago");
    expect(timeAgo(null, now)).toBe("never");
  });
});
