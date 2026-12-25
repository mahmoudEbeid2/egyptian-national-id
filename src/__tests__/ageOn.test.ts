import { describe, it, expect } from "vitest";
import { ageOn } from "../index";

// Synthetic IDs with serials 0000 and 0001.
const MAY_20_1900 = "20005200100008";
const FEB_29_1904 = "20402290100019";

describe("ageOn()", () => {
  it.each<[string, number | null]>([
    ["1900-05-19", null], // the day before birth
    ["1900-05-20", 0],
    ["1901-05-19", 0],
    ["1901-05-20", 1],
    ["1918-05-19", 17],
    ["1918-05-20", 18],
    ["1918-05-21", 18],
    ["1918-04-30", 17],
    ["1918-06-01", 18],
    ["1899-12-31", null],
    ["0050-01-01", null],
  ])("on %s is %j, for a string and for a local Date", (date, expected) => {
    expect(ageOn(MAY_20_1900, date)).toBe(expected);

    const [year, month, day] = date.split("-").map(Number);
    for (const hour of [0, 12, 23]) {
      const local = new Date(2000, 0, 1, hour, 59);
      local.setFullYear(year, month - 1, day);
      expect(ageOn(MAY_20_1900, local)).toBe(expected);
    }
  });

  it("counts a February 29 birthday from March 1 in common years", () => {
    expect(ageOn(FEB_29_1904, "1922-02-28")).toBe(17);
    expect(ageOn(FEB_29_1904, "1922-03-01")).toBe(18);
    expect(ageOn(FEB_29_1904, "1924-02-29")).toBe(20);
  });

  it("accepts the same ID formats as parse()", () => {
    expect(ageOn(20005200100008, "1918-05-20")).toBe(18);
    expect(ageOn(" ٢٠٠٠٥٢٠٠١٠٠٠٠٨ ", "1918-05-20")).toBe(18);
  });

  it("returns null for an invalid ID", () => {
    for (const id of ["", "123", "20005200100009", "39912318800002"]) {
      expect(ageOn(id, "2100-01-01")).toBeNull();
    }
  });

  it.each<[unknown]>([
    ["2018-02-30"], ["2018-13-01"], ["2018-00-10"], ["2019-02-29"], ["2018-5-20"], ["20-05-2018"],
    ["2018-05-20T00:00:00Z"], [" 2018-05-20"], ["2018-05-20\n"], [""], [new Date("nope")], [undefined], [null], [0],
  ])("throws a RangeError for the date %j, even if the ID is invalid", (date) => {
    expect(() => ageOn(MAY_20_1900, date as string)).toThrow(RangeError);
    expect(() => ageOn("123", date as string)).toThrow(RangeError);
  });
});
