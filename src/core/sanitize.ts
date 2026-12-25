import { toWesternDigits } from "./normalize";

/**
 * Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to Western digits and
 * removes every other character. It does not validate the result.
 *
 * @example
 * sanitize(" 200010-101000١٤ "); // "20001010100014"
 */
export function sanitize(nationalId: string | number): string {
  if (nationalId === null || nationalId === undefined) return "";

  return toWesternDigits(String(nationalId)).replace(/\D/g, "");
}
