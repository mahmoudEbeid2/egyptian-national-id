import { describe, it, expect } from "vitest";
import { parse, validate } from "../index";
import { DEFAULT_CHECKSUM } from "../core/options";

const ID = "20001010100014"; // synthetic, born 1900-01-01
const BAD_CHECKSUM = "20001010100015";
const FUTURE = "39912318800002"; // synthetic, born 2099-12-31

describe("checksum option", () => {
  it("defaults to DEFAULT_CHECKSUM, which is true", () => {
    expect(DEFAULT_CHECKSUM).toBe(true);
    for (const options of [undefined, {}, { checksum: undefined }]) {
      expect(validate(BAD_CHECKSUM, options)).toBe(false);
    }
  });

  it("false skips only the check digit", () => {
    expect(validate(BAD_CHECKSUM, { checksum: false })).toBe(true);
    expect(parse(BAD_CHECKSUM, { checksum: false }).nationalId).toBe(BAD_CHECKSUM);
    expect(validate("20013010100014", { checksum: false })).toBe(false); // month 13
  });
});

describe("referenceDate option", () => {
  it("controls the age and isAdult", () => {
    const at = (year: number, month: number, day: number) =>
      parse(ID, { referenceDate: new Date(year, month - 1, day) });
    expect(at(1917, 12, 31)).toMatchObject({ age: 17, isAdult: false });
    expect(at(1918, 1, 1)).toMatchObject({ age: 18, isAdult: true });
  });

  it("controls the future-date check", () => {
    expect(validate(FUTURE)).toBe(false);
    expect(validate(FUTURE, { referenceDate: new Date(2099, 11, 30) })).toBe(false);
    expect(validate(FUTURE, { referenceDate: new Date(2099, 11, 31) })).toBe(true);
    expect(validate(ID, { referenceDate: new Date(1899, 11, 31) })).toBe(false);
  });

  it("is read in local time", () => {
    const birthday = (referenceDate: Date) => parse(ID, { referenceDate }).age;
    expect(birthday(new Date(1918, 0, 1))).toBe(18);
    // Midnight UTC is still December 31 west of Greenwich.
    const isWest = new Date("1918-01-01").getDate() === 31;
    expect(birthday(new Date("1918-01-01"))).toBe(isWest ? 17 : 18);
  });

  it("rejects an invalid date instead of ignoring it", () => {
    const options = { referenceDate: new Date("nope") };
    expect(() => validate(ID, options)).toThrow(RangeError);
    expect(() => parse(ID, options)).toThrow(RangeError);
  });
});

describe("use as array callbacks", () => {
  // Compile-time check too: the index must not be rejected as `options`.
  it("map(parse) and filter(validate) ignore the index", () => {
    const ids = [ID, ID];
    expect(ids.map(parse).map((a) => a.nationalId)).toEqual(ids);
    expect([...ids, BAD_CHECKSUM].filter(validate)).toEqual(ids);
  });
});
