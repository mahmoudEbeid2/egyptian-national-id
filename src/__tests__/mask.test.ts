import { describe, it, expect } from "vitest";
import { mask } from "../index";

const ID = "20001010100014"; // synthetic

describe("mask()", () => {
  it("hides the serial and check digits", () => {
    expect(mask(ID)).toBe("200010101*****");
    expect(mask(Number(ID))).toBe("200010101*****");
  });

  it("normalizes the input first", () => {
    expect(mask(" ٢٠٠٠١٠١٠١٠٠٠١٤ ")).toBe("200010101*****");
    expect(mask("۲۰۰۰۱۰۱۰۱۰۰۰۱۴")).toBe("200010101*****");
  });

  it.each(["", "2000101010001", "200010101000144", "200010-1010-0014", "20001010100O14"])(
    "hides everything when the input is not 14 digits: %j",
    (input) => {
      expect(mask(input)).toBe("**************");
    },
  );

  it("does not throw for null or undefined", () => {
    expect(mask(null as any)).toBe("**************");
    expect(mask(undefined as any)).toBe("**************");
  });
});
