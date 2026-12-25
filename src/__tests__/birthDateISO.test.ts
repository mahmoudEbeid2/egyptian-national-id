import { describe, it, expect } from "vitest";
import { parse } from "../core";

describe("parse().birthDateISO", () => {
  it("is the calendar date encoded in the ID, in any timezone", () => {
    expect(parse("20001010100006").birthDateISO).toBe("1900-01-01");
  });

  it("survives JSON.stringify without shifting a day", () => {
    const json = JSON.parse(JSON.stringify(parse("20001010100006")));
    expect(json.birthDateISO).toBe("1900-01-01");
  });

  it("keeps birthDate as local midnight", () => {
    expect(parse("20001010100006").birthDate).toEqual(new Date(1900, 0, 1));
  });
});
