import { checkId } from "./checkId";
import { ValidateOptions } from "./options";

/** Same as `validate(nationalId)`, with control over the checksum and the reference date. */
export function validate(nationalId: string | number, options: ValidateOptions | undefined): boolean;
/**
 * Checks whether an ID is structurally valid: 14 digits, a birth date that
 * exists and is not in the future, a known governorate and a consistent check
 * digit. It does not prove that the ID was ever issued.
 *
 * Accepts Arabic-Indic and Persian digits and surrounding whitespace.
 *
 * @example
 * validate("20001010100014"); // true
 * validate("20001010100015", { checksum: false }); // true
 * @throws {RangeError} if `referenceDate` is not a valid date.
 */
// Keep this overload last: `ids.filter(validate)` only compiles with it.
export function validate(nationalId: string | number): boolean;
export function validate(nationalId: string | number, options?: ValidateOptions): boolean {
  return checkId(nationalId, options).ok;
}
