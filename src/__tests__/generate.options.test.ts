import { describe, it, expect, vi, afterEach } from "vitest";
import { generateId, GenerateOptions, parse, validate } from "../core";

afterEach(() => {
  vi.useRealTimers();
});

function setToday(year: number, month: number, day: number) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(year, month - 1, day, 12));
}

describe("generateId() never returns a future date", () => {
  it("for the current year", () => {
    setToday(2026, 1, 2);
    for (let i = 0; i < 300; i++) {
      const id = generateId({ birthYear: 2026 });
      expect(["3260101", "3260102"]).toContain(id.slice(0, 7));
      expect(validate(id)).toBe(true);
    }
  });

  it("for the current month", () => {
    setToday(2026, 3, 2);
    for (let i = 0; i < 300; i++) {
      const id = generateId({ birthYear: 2026, birthMonth: 3 });
      expect(["3260301", "3260302"]).toContain(id.slice(0, 7));
    }
  });

  it("when only the day is fixed in the current year", () => {
    setToday(2026, 3, 10);
    for (let i = 0; i < 300; i++) {
      const id = generateId({ birthYear: 2026, birthDay: 20 });
      expect(["3260120", "3260220"]).toContain(id.slice(0, 7));
    }
  });

  it("but accepts today itself", () => {
    setToday(2026, 3, 10);
    const id = generateId({ birthYear: 2026, birthMonth: 3, birthDay: 10 });
    expect(id.slice(0, 7)).toBe("3260310");
    expect(validate(id)).toBe(true);
  });
});

describe("generateId() rejects invalid options with a RangeError", () => {
  it.each<[string, GenerateOptions, RegExp]>([
    ["month 13", { birthMonth: 13 }, /birthMonth/],
    ["month 0", { birthMonth: 0 }, /birthMonth/],
    ["day 32", { birthDay: 32 }, /birthDay/],
    ["day 0", { birthDay: 0 }, /birthDay/],
    ["fractional day", { birthDay: 1.5 }, /birthDay/],
    ["NaN year", { birthYear: NaN }, /birthYear/],
    ["year 1899", { birthYear: 1899 }, /birthYear/],
    ["next year", { birthYear: 2027 }, /birthYear/],
    ["governorate 99", { governorateCode: 99 }, /governorateCode/],
    ["unknown gender", { gender: "mle" }, /gender/],
    ["Feb 30", { birthYear: 2000, birthMonth: 2, birthDay: 30 }, /does not exist/],
    ["Feb 30 without a year", { birthMonth: 2, birthDay: 30 }, /does not exist/],
    ["Feb 29 in a common year", { birthYear: 2001, birthMonth: 2, birthDay: 29 }, /does not exist/],
    ["Feb 29 in 1900", { birthYear: 1900, birthMonth: 2, birthDay: 29 }, /does not exist/],
    ["tomorrow", { birthYear: 2026, birthMonth: 3, birthDay: 11 }, /future/],
    ["a later month this year", { birthYear: 2026, birthMonth: 4 }, /future/],
    ["a day not reached this year", { birthYear: 2026, birthDay: 31, birthMonth: 3 }, /future/],
  ])("%s", (_name, options, message) => {
    setToday(2026, 3, 10);
    expect(() => generateId(options)).toThrow(RangeError);
    expect(() => generateId(options)).toThrow(message);
  });
});

describe("generateId() accepts every satisfiable combination", () => {
  it("Feb 29 in a leap year", () => {
    expect(generateId({ birthYear: 2000, birthMonth: 2, birthDay: 29 }).slice(0, 7)).toBe("3000229");
  });

  it("Feb 29 without a year picks a leap year", () => {
    setToday(2026, 3, 10); // default year would be 2001
    const id = generateId({ birthMonth: 2, birthDay: 29 });
    expect(id.slice(0, 7)).toBe("3000229");
    expect(validate(id)).toBe(true);
  });

  it("day 31 without a month picks a 31-day month", () => {
    for (let i = 0; i < 300; i++) {
      expect(parse(generateId({ birthDay: 31 })).birthDay).toBe(31);
    }
  });

  it("birth years 1900 and gender in any case", () => {
    const id = generateId({ birthYear: 1900, gender: "FEMALE" });
    expect(parse(id)).toMatchObject({ birthYear: 1900, gender: "Female" });
  });
});
