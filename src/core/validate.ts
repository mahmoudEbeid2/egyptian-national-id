import { GOVERNORATES } from "../data";
import { computeCheckDigit } from "./checksum";
import { normalizeId } from "./normalize";
import { ValidateOptions, resolveOptions } from "./options";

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
// The one-argument overload comes last so that `ids.filter(validate)` still compiles.
export function validate(nationalId: string | number, options: ValidateOptions | undefined): boolean;
export function validate(nationalId: string | number): boolean;
export function validate(nationalId: string | number, options?: ValidateOptions): boolean {
  const { checksum, referenceDate } = resolveOptions(options);
  const idStr = normalizeId(nationalId);
  if (!/^\d{14}$/.test(idStr)) {
    return false;
  }

  const centuryDigit = Number(idStr[0]);
  if (![2, 3].includes(centuryDigit)) {
    return false;
  }

  const year = Number(idStr.slice(1, 3));
  const month = Number(idStr.slice(3, 5));
  const day = Number(idStr.slice(5, 7));

  const century = centuryDigit === 2 ? 1900 : 2000;
  const fullYear = century + year;

  
  if (month < 1 || month > 12) return false;
  
  
  const date = new Date(fullYear, month - 1, day);
  if (
    date.getFullYear() !== fullYear ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }

  
  if (date > referenceDate) {
     return false;
  }

  
  const govCode = Number(idStr.slice(7, 9));
  if (!GOVERNORATES[govCode]) {
    return false;
  }

  
  if (checksum && Number(idStr[13]) !== computeCheckDigit(idStr)) {
    return false;
  }

  return true;
}
