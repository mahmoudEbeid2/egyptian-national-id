const WEIGHTS = [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

/** Computes the check digit (14th digit) from the first 13 digits of an ID. */
export function computeCheckDigit(digits: string): number {
  const sum = WEIGHTS.reduce((acc, weight, i) => acc + Number(digits[i]) * weight, 0);
  return (11 - (sum % 11)) % 10;
}
