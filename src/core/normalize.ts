/** Converts Arabic-Indic (٠-٩) and Persian (۰-۹) digits to Western digits. */
export function toWesternDigits(value: string): string {
  // The low 4 bits of both Unicode ranges (U+0660, U+06F0) are the digit itself.
  return value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf));
}

/**
 * Normalizes an ID before validation: trims surrounding whitespace and converts
 * Arabic-Indic and Persian digits. Everything else is kept, so letters and
 * separators still fail validation.
 */
export function normalizeId(nationalId: string | number): string {
  return toWesternDigits(String(nationalId ?? "").trim());
}
