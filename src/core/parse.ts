import { NationalIdAnalysis } from "../domain";
import { ValidateOptions } from "./options";
import { validateDetailed } from "./validateDetailed";

/** Same as `parse(nationalId)`, with control over the checksum and the reference date. */
export function parse(nationalId: string | number, options: ValidateOptions | undefined): NationalIdAnalysis;
/**
 * Validates an ID and returns the data encoded in it.
 *
 * Accepts Arabic-Indic and Persian digits and surrounding whitespace. The
 * returned `nationalId` always has Western digits.
 *
 * @example
 * parse("٢٠٠٠١٠١٠١٠٠٠١٤").nationalId; // "20001010100014"
 * @throws {Error} if the ID is not valid.
 * @throws {RangeError} if `referenceDate` is not a valid date.
 */
// Keep this overload last: `ids.map(parse)` only compiles with it.
export function parse(nationalId: string | number): NationalIdAnalysis;
export function parse(nationalId: string | number, options?: ValidateOptions): NationalIdAnalysis {
  const result = validateDetailed(nationalId, options);
  if (!result.valid) {
    throw new Error("Invalid National ID format");
  }
  return result.data;
}
