import { describe, it, expect } from "vitest";
import { computeCheckDigit } from "../core/checksum";
import { parse, validateDetailed } from "../core";
import { validate } from "../core/validate";
import { egyptianNationalId } from "../zod";

// Synthetic vectors, computed independently of this package.
// Birth date 2099-12-31 is in the future, so none can be a real person's ID.
// One vector per possible value of (weighted sum % 11).
const VECTORS: Array<[remainder: number, base: string, checkDigit: number]> = [
  [0, "3991231880001", 1],
  [1, "3991231880007", 0],
  [2, "3991231880002", 9],
  [3, "3991231880008", 8],
  [4, "3991231880003", 7],
  [5, "3991231880009", 6],
  [6, "3991231880004", 5],
  [7, "3991231880013", 4],
  [8, "3991231880005", 3],
  [9, "3991231880000", 2],
  [10, "3991231880006", 1],
];

describe("computeCheckDigit()", () => {
  it.each(VECTORS)("returns the known check digit when sum %% 11 is %i", (_r, base, expected) => {
    expect(computeCheckDigit(base)).toBe(expected);
  });

  it("ignores a 14th digit", () => {
    expect(computeCheckDigit("39912318800019")).toBe(1);
  });
});

describe("accepted check digits", () => {
  // Remainder 0 is ambiguous: public implementations expect either 0 or 1.
  const ACCEPTED: Array<[remainder: number, base: string, digits: number[]]> = [
    [0, "3991231880001", [0, 1]],
    [1, "3991231880007", [0]],
    [2, "3991231880002", [9]],
    [3, "3991231880008", [8]],
    [4, "3991231880003", [7]],
    [5, "3991231880009", [6]],
    [6, "3991231880004", [5]],
    [7, "3991231880013", [4]],
    [8, "3991231880005", [3]],
    [9, "3991231880000", [2]],
    [10, "3991231880006", [1]],
  ];
  const options = { referenceDate: new Date(2100, 0, 1) };

  it.each(ACCEPTED)("remainder %i, base %s: only %j", (_r, base, digits) => {
    const accepted = [...Array(10).keys()].filter((digit) => validate(base + digit, options));
    expect(accepted).toEqual(digits);
  });

  it("every entry point accepts both digits for remainder 0", () => {
    for (const id of ["39912318800010", "39912318800011"]) {
      expect(parse(id, options).nationalId).toBe(id);
      expect(validateDetailed(id, options).valid).toBe(true);
      expect(egyptianNationalId(options).parse(id)).toBe(id);
    }
    expect(validateDetailed("39912318800012", options)).toMatchObject({ code: "INVALID_CHECKSUM" });
  });
});

describe("validate() with hard-coded synthetic IDs", () => {
  // Born 1900-01-01 with serials 0000/0001.
  it.each<[string, number[]]>([
    ["2000101010000", [6]],
    ["2000101020000", [0, 1]], // remainder 0
    ["2000101120001", [2]],
    ["2000101880000", [7]],
  ])("%s accepts only the check digits %j", (base, digits) => {
    const accepted = [...Array(10).keys()].filter((digit) => validate(base + digit));
    expect(accepted).toEqual(digits);
  });
});
