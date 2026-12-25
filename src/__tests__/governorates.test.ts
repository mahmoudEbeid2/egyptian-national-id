import { describe, it, expect } from "vitest";
import { GOVERNORATES, getGovernorate } from "../index";
import type { Governorate } from "../index";
import { NationalIdRegex, parse, validate } from "../core";
import { computeCheckDigit } from "../core/checksum";

// Hard-coded on purpose: deriving it from the map would hide a missing code.
const CODES = [
  1, 2, 3, 4,
  11, 12, 13, 14, 15, 16, 17, 18, 19,
  21, 22, 23, 24, 25, 26, 27, 28, 29,
  31, 32, 33, 34, 35,
  88,
];

// Synthetic: born 1900-01-01, serial 0000.
function idFor(code: number): string {
  const base = `2000101${String(code).padStart(2, "0")}0000`;
  return `${base}${computeCheckDigit(base)}`;
}

describe("getGovernorate()", () => {
  it("returns the entry for every known code", () => {
    for (const code of CODES) expect(getGovernorate(code)).toEqual(GOVERNORATES[code]);
  });

  it("accepts a zero-padded string", () => {
    expect(getGovernorate("01")?.nameEn).toBe("Cairo");
  });

  it.each([0, 5, 99, -1, 1.5, NaN, "", "x", "constructor"])("returns null for %j", (code) => {
    expect(getGovernorate(code)).toBeNull();
  });
});

describe("governorate codes", () => {
  it("map contains exactly the known codes", () => {
    const keys = Object.keys(GOVERNORATES).map(Number).sort((a, b) => a - b);
    expect(keys).toEqual(CODES);
  });

  it("every entry's code matches its key", () => {
    for (const [key, governorate] of Object.entries(GOVERNORATES)) {
      expect(governorate.code).toBe(Number(key));
    }
  });

  it.each([...Array(100).keys()])("NationalIdRegex and validate() agree on code %i", (code) => {
    const id = idFor(code);
    const expected = CODES.includes(code);
    expect({ regex: NationalIdRegex.test(id), validate: validate(id) }).toEqual({
      regex: expected,
      validate: expected,
    });
  });

  it("parses Red Sea (31)", () => {
    expect(parse(idFor(31))).toMatchObject({
      governorate: { code: 31, nameEn: "Red Sea", nameAr: "البحر الأحمر", region: "UpperEgyptSouth" },
      region: "UpperEgyptSouth",
      insideEgypt: true,
    });
  });
});

describe("the governorate data cannot be changed from outside", () => {
  it("GOVERNORATES and its entries are frozen", () => {
    const writable = GOVERNORATES as Record<number, any>;
    expect(() => { writable[1].nameEn = "X"; }).toThrow(TypeError);
    expect(() => { writable[5] = writable[1]; }).toThrow(TypeError);
    expect(() => { delete writable[1]; }).toThrow(TypeError);
    expect(GOVERNORATES[1].nameEn).toBe("Cairo");
  });

  it.each<[string, () => Governorate]>([
    ["getGovernorate()", () => getGovernorate(1)!],
    ["parse()", () => parse(idFor(1)).governorate!],
  ])("%s returns a copy that can be edited", (_name, read) => {
    const governorate = read();
    governorate.nameEn = "X";
    expect(governorate.nameEn).toBe("X");
    expect(read().nameEn).toBe("Cairo");
    expect(getGovernorate(1)?.nameEn).toBe("Cairo");
    expect(parse(idFor(1)).governorate?.nameEn).toBe("Cairo");
    expect(GOVERNORATES[1].nameEn).toBe("Cairo");
  });
});
