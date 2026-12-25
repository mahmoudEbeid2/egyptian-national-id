import { NationalIdAnalysis } from "../domain";
import { ValidateOptions } from "./options";
import { validateDetailed } from "./validateDetailed";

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
// The one-argument overload comes last so that `ids.map(parse)` still compiles.
export function parse(nationalId: string | number, options: ValidateOptions | undefined): NationalIdAnalysis;
export function parse(nationalId: string | number): NationalIdAnalysis;
export function parse(nationalId: string | number, options?: ValidateOptions): NationalIdAnalysis {
  const result = validateDetailed(nationalId, options);
  if (!result.valid) {
    throw new Error("Invalid National ID format");
  }
  return result.data;
}
