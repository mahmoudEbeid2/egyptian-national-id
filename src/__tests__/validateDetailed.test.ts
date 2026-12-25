import { describe, it, expect } from "vitest";
import {
  NationalIdErrorCode,
  ValidateOptions,
  parse,
  safeParse,
  validate,
  validateDetailed,
} from "../index";
import { ERROR_MESSAGES } from "../core/messages";

const ID = "20001010100014"; // synthetic, born 1900-01-01

// Every row has a wrong check digit too, except the last, so each one also
// proves that the checksum is checked last.
const FAILURES: Array<[NationalIdErrorCode, string, string]> = [
  ["NON_NUMERIC", "a letter", "2000101010001x"],
  ["NON_NUMERIC", "separators", "200010-10100014"],
  ["INVALID_LENGTH", "an empty string", ""],
  ["INVALID_LENGTH", "13 digits", "2000101010001"],
  ["INVALID_LENGTH", "15 digits", "200010101000144"],
  ["INVALID_CENTURY", "century 1", "10001010100010"],
  ["INVALID_CENTURY", "century 4", "40001010100010"],
  ["INVALID_DATE", "month 13", "20013010100010"],
  ["INVALID_DATE", "month 0", "20000010100010"],
  ["INVALID_DATE", "February 30", "20002300100010"],
  ["INVALID_DATE", "February 29 in 1900", "20002290100010"],
  ["FUTURE_DATE", "2099-12-31", "39912318800009"],
  ["INVALID_GOVERNORATE", "governorate 99", "20001019900010"],
  ["INVALID_CHECKSUM", "a wrong check digit", "20001010100015"],
];

describe("validateDetailed()", () => {
  it("returns the parse() data for a valid ID", () => {
    expect(validateDetailed(ID)).toEqual({ valid: true, data: parse(ID) });
  });

  it.each(FAILURES)("returns %s for %s", (code, _name, input) => {
    expect(validateDetailed(input)).toEqual({ valid: false, code, ...ERROR_MESSAGES[code] });
  });

  it.each(FAILURES)("agrees with validate(), parse() and safeParse() on %s for %s", (_c, _n, input) => {
    expect(validate(input)).toBe(false);
    expect(() => parse(input)).toThrow("Invalid National ID format");
    expect(safeParse(input)).toBeNull();
  });

  it("treats null and undefined as empty input", () => {
    for (const input of [null, undefined] as any[]) {
      expect(validateDetailed(input)).toMatchObject({ code: "INVALID_LENGTH" });
    }
  });

  it("never puts the ID in the result of a failure or in the parse() error", () => {
    for (const [, , input] of FAILURES.filter(([, , value]) => value !== "")) {
      expect(JSON.stringify(validateDetailed(input))).not.toContain(input);
      expect(() => parse(input)).not.toThrow(input);
    }
  });

  it("has an Arabic and an English message for every code", () => {
    for (const { message, messageAr } of Object.values(ERROR_MESSAGES)) {
      expect(message).toMatch(/^[\x20-\x7e]+$/);
      expect(messageAr).toMatch(/[\u0600-\u06ff]/);
      expect(messageAr).not.toMatch(/[a-z]/i);
    }
  });

  it("honours the options", () => {
    expect(validateDetailed("20001010100015", { checksum: false }).valid).toBe(true);
    expect(validateDetailed(ID, { referenceDate: new Date(1899, 0, 1) })).toMatchObject({
      code: "FUTURE_DATE",
    });
  });
});

describe("safeParse()", () => {
  it("returns the analysis for a valid ID and passes the options on", () => {
    const options: ValidateOptions = { referenceDate: new Date(1950, 5, 1) };
    expect(safeParse(ID)).toEqual(parse(ID));
    expect(safeParse(ID, options)?.age).toBe(50);
  });

  it("never throws", () => {
    const inputs: any[] = [null, undefined, NaN, {}, [], Symbol("x"), Object.create(null)];
    for (const input of inputs) expect(safeParse(input)).toBeNull();
    expect(safeParse(ID, { referenceDate: new Date("nope") })).toBeNull();
  });

  it("works as an array callback", () => {
    expect([ID, "123"].map(safeParse)).toEqual([parse(ID), null]);
  });
});
