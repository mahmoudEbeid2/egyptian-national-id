const WEIGHTS = [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

/** Weighted sum of the first 13 digits, modulo 11. */
export function checksumRemainder(digits: string): number {
  return WEIGHTS.reduce((acc, weight, i) => acc + Number(digits[i]) * weight, 0) % 11;
}

/**
 * Computes the check digit (14th digit) from the first 13 digits of an ID.
 * For remainder 0 it returns 1, but `hasValidCheckDigit()` also accepts 0.
 */
export function computeCheckDigit(digits: string): number {
  return (11 - checksumRemainder(digits)) % 10;
}

/**
 * The rule is not officially published, and public implementations disagree
 * about remainder 0: some expect 1 and others 0. Both are accepted, because
 * rejecting a genuine ID is worse than missing a typo.
 */
export function hasValidCheckDigit(nationalId: string): boolean {
  const digit = Number(nationalId[13]);
  return digit === computeCheckDigit(nationalId) || (digit === 0 && checksumRemainder(nationalId) === 0);
}
