import { describe, it, expect } from "vitest";
import {
  filter,
  isAdult,
  isFemale,
  isFromGovernorate,
  isFromRegion,
  isInsideEgypt,
  isMale,
  mapWithAnalysis,
  parse,
  sanitize,
  stats,
  validate,
} from "../index";

// Synthetic: male, Cairo, born 1900-01-01.
const ID = "20001010100014";

const FORMATS: Array<[string, string]> = [
  ["Arabic-Indic digits", "٢٠٠٠١٠١٠١٠٠٠١٤"],
  ["Persian digits", "۲۰۰۰۱۰۱۰۱۰۰۰۱۴"],
  ["mixed digits", "2000١٠١٠۱۰۰۰14"],
  ["surrounding whitespace", " \t20001010100014\n "],
  ["whitespace and Arabic-Indic digits", "  ٢٠٠٠١٠١٠١٠٠٠١٤  "],
];

describe.each(FORMATS)("input with %s", (_name, input) => {
  it("is accepted by validate() and normalized by parse()", () => {
    expect(validate(input)).toBe(true);
    expect(parse(input)).toEqual(parse(ID));
    expect(parse(input).nationalId).toBe(ID);
  });

  it("is accepted by the boolean helpers", () => {
    expect(isMale(input)).toBe(true);
    expect(isFemale(input)).toBe(false);
    expect(isAdult(input)).toBe(true);
    expect(isInsideEgypt(input)).toBe(true);
    expect(isFromGovernorate(input, 1)).toBe(true);
    expect(isFromRegion(input, "Cairo")).toBe(true);
  });

  it("is accepted by filter(), stats() and mapWithAnalysis()", () => {
    const rows = [{ nid: input }];
    expect(filter([input], { gender: "Male" })).toEqual([input]);
    expect(filter(rows, { key: "nid", gender: "Male" })).toEqual(rows);
    expect(stats([input]).males).toBe(1);
    expect(stats(rows, { key: "nid" }).males).toBe(1);
    expect(mapWithAnalysis([input])).toEqual([{ nationalId: ID, analysis: parse(ID) }]);
    expect(mapWithAnalysis(rows, "nid")).toEqual([{ nid: input, analysis: parse(ID) }]);
  });

  it("is cleaned by sanitize()", () => {
    expect(sanitize(input)).toBe(ID);
  });
});

describe("input that must still fail", () => {
  it.each([
    ["a letter", "2000101010001a"],
    ["an Arabic letter", "٢٠٠٠١٠١٠١٠٠٠١ب"],
    ["15 digits", "200010101000144"],
    ["13 Arabic-Indic digits", "٢٠٠٠١٠١٠١٠٠٠١"],
    ["inner whitespace", "2000101 0100014"],
    ["separators", "200010-1010-0014"],
    ["digits from another script", "२०००१०१०१०००१४"],
    ["an empty string", ""],
    ["only whitespace", "   "],
  ])("%s", (_name, input) => {
    expect(validate(input)).toBe(false);
    expect(() => parse(input)).toThrow();
  });
});

describe("sanitize()", () => {
  it("converts every Arabic-Indic and Persian digit", () => {
    expect(sanitize("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
    expect(sanitize("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
  });

  it("removes separators and letters", () => {
    expect(sanitize(" 200010-1010-00۱۴ x")).toBe(ID);
  });
});
