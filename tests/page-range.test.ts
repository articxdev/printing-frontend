import { describe, expect, it } from "vitest";

import { validatePageRange } from "@/lib/page-range";

describe("validatePageRange", () => {
  it("treats blank and 'all' as the whole document", () => {
    expect(validatePageRange("", 10)).toEqual({ ok: true, pages: 10 });
    expect(validatePageRange("all", 10)).toEqual({ ok: true, pages: 10 });
  });
  it("parses ranges and singles", () => {
    expect(validatePageRange("1-3,5", 10)).toEqual({ ok: true, pages: 4 });
    expect(validatePageRange("7", 10)).toEqual({ ok: true, pages: 1 });
  });
  it("merges overlapping ranges", () => {
    expect(validatePageRange("1-3,2-5", 10)).toEqual({ ok: true, pages: 5 });
    expect(validatePageRange("1-3,4-5", 10)).toEqual({ ok: true, pages: 5 });
  });
  it("rejects bad input", () => {
    expect(validatePageRange("abc", 10)).toMatchObject({ ok: false });
    expect(validatePageRange("3-1", 10)).toMatchObject({ ok: false });
    expect(validatePageRange("0", 10)).toMatchObject({ ok: false });
    expect(validatePageRange("1-11", 10)).toMatchObject({ ok: false });
  });
});
