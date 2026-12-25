import { normalizeId } from "./normalize";

const HIDDEN_DIGITS = 5; // 4 serial digits (the last one encodes gender) + check digit

/**
 * Hides the serial and check digits (the last 5) for logs and UI.
 *
 * The century, birth date and governorate stay visible, so the result is still
 * personal data. Input that is not 14 digits is hidden completely, because a
 * mistyped ID could otherwise leak. The ID is not validated.
 *
 * @example
 * mask("20001010100014"); // "200010101*****"
 * mask("2000101010001"); // "**************"
 */
export function mask(nationalId: string | number): string {
  const id = normalizeId(nationalId);
  if (!/^\d{14}$/.test(id)) return "*".repeat(14);
  return id.slice(0, -HIDDEN_DIGITS) + "*".repeat(HIDDEN_DIGITS);
}
