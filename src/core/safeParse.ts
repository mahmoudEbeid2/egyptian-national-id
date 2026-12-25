import { NationalIdAnalysis } from "../domain";
import { ValidateOptions } from "./options";
import { parse } from "./parse";

/** Same as `safeParse(nationalId)`, with control over the checksum and the reference date. */
export function safeParse(nationalId: string | number, options: ValidateOptions | undefined): NationalIdAnalysis | null;
/**
 * Like `parse()`, but returns `null` instead of throwing. It never throws, not
 * even for an invalid `referenceDate` or input of the wrong type.
 *
 * @example
 * safeParse("20001010100014")?.birthYear; // 1900
 * safeParse("123"); // null
 */
// Keep this overload last: `ids.map(safeParse)` only compiles with it.
export function safeParse(nationalId: string | number): NationalIdAnalysis | null;
export function safeParse(nationalId: string | number, options?: ValidateOptions): NationalIdAnalysis | null {
  try {
    return parse(nationalId, options);
  } catch {
    return null;
  }
}
