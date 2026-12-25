import { describe, it, expect } from "vitest";
import { computeCheckDigit } from "../core/checksum";
import { validate } from "../core/validate";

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

describe("validate() with hard-coded synthetic IDs", () => {
  // Born 1900-01-01 with serials 0000/0001.
  it.each(["20001010100006", "20001010200001", "20001011200012", "20001018800007"])(
    "accepts %s and rejects every other check digit",
    (id) => {
      const accepted = [...Array(10).keys()].filter((d) => validate(id.slice(0, 13) + d));
      expect(accepted).toEqual([Number(id[13])]);
    },
  );
});
