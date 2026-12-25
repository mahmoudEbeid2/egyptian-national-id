import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import * as zod3 from "zod-v3";
import * as zod4 from "zod";
import { ERROR_MESSAGES } from "../core/messages";

const ID = "20001010100014"; // synthetic, born 1900-01-01
const BAD_CHECKSUM = "20001010100015";

describe.each([
  ["zod 3", zod3 as unknown as typeof zod4],
  ["zod 4", zod4],
])("egyptianNationalId() with %s", (name, zod) => {
  const { z } = zod;
  let egyptianNationalId: typeof import("../zod").egyptianNationalId;

  beforeAll(async () => {
    vi.resetModules();
    vi.doMock("zod", () => zod);
    ({ egyptianNationalId } = await import("../zod"));
  });

  afterAll(() => {
    vi.doUnmock("zod");
  });

  const issues = (schema: any, value: unknown): any[] => {
    const result = schema.safeParse(value);
    expect(result.success).toBe(false);
    return result.error.issues;
  };

  it("runs against the intended major version", () => {
    expect("_zod" in egyptianNationalId()).toBe(name === "zod 4");
  });

  it("outputs the normalized ID", () => {
    for (const input of [ID, ` ${ID}\n`, "٢٠٠٠١٠١٠١٠٠٠١٤", "۲۰۰۰۱۰۱۰۱۰۰۰۱۴"]) {
      expect(egyptianNationalId().parse(input)).toBe(ID);
    }
  });

  it.each([
    ["NON_NUMERIC", "2000101010001x"],
    ["INVALID_LENGTH", ""],
    ["INVALID_CENTURY", "10001010100010"],
    ["INVALID_DATE", "20002300100010"],
    ["FUTURE_DATE", "39912318800002"],
    ["INVALID_GOVERNORATE", "20001019900010"],
    ["INVALID_CHECKSUM", BAD_CHECKSUM],
  ] as const)("reports %s once, in English by default and in Arabic on request", (code, input) => {
    const { message, messageAr } = ERROR_MESSAGES[code];
    for (const [options, expected] of [
      [undefined, message],
      [{ locale: "en" }, message],
      [{ locale: "ar" }, messageAr],
    ] as const) {
      const found = issues(egyptianNationalId(options), input);
      expect(found).toHaveLength(1);
      expect(found[0]).toMatchObject({ code: "custom", message: expected, params: { code } });
    }
  });

  it("uses the chosen language for missing and non-string values", () => {
    for (const value of [undefined, null, 123]) {
      const [issue] = issues(egyptianNationalId({ locale: "ar" }), value);
      expect(issue.message).toBe(ERROR_MESSAGES.INVALID_LENGTH.messageAr);
    }
  });

  it("does not leak the ID in the error", () => {
    const result = egyptianNationalId().safeParse(BAD_CHECKSUM);
    expect(JSON.stringify(result.error)).not.toContain(BAD_CHECKSUM);
    expect(result.error?.message).not.toContain(BAD_CHECKSUM);
  });

  it("honours checksum and referenceDate", () => {
    expect(egyptianNationalId({ checksum: false }).parse(BAD_CHECKSUM)).toBe(BAD_CHECKSUM);
    const past = egyptianNationalId({ referenceDate: new Date(1899, 0, 1) });
    expect(issues(past, ID)[0].params).toEqual({ code: "FUTURE_DATE" });
    expect(() => egyptianNationalId({ referenceDate: new Date("nope") })).toThrow(RangeError);
  });

  it("composes with objects and optional()", () => {
    const form = z.object({
      nationalId: egyptianNationalId(),
      spouseId: egyptianNationalId().optional(),
    });
    expect(form.parse({ nationalId: ` ${ID} ` })).toEqual({ nationalId: ID });
    expect(issues(form, { nationalId: "1" })[0].path).toEqual(["nationalId"]);
  });
});

it("stays a ZodString in zod 4", async () => {
  vi.resetModules();
  const { egyptianNationalId } = await import("../zod");
  const schema: zod4.ZodString = egyptianNationalId();
  expect(schema.describe("ID").parse(ID)).toBe(ID);
});
