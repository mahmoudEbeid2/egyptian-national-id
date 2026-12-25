/**
 * Whether the check digit is verified when `checksum` is not given.
 * This is the only place that defines the default.
 */
export const DEFAULT_CHECKSUM = true;

/** Options shared by every function that validates an ID. */
export interface ValidateOptions {
  /**
   * Verify the check digit (14th digit). The algorithm is not officially
   * published, so set this to `false` to accept IDs that do not follow the
   * modulo 11 rule.
   * @defaultValue `true`
   */
  checksum?: boolean;
  /**
   * The date treated as "today" for the age and the future-date check.
   *
   * It is read in local time. `new Date("2018-05-20")` is midnight in UTC, which
   * is still the previous day in the Americas. Use `new Date(2018, 4, 20)` for
   * a calendar day (months start at 0).
   * @defaultValue the current date
   */
  referenceDate?: Date;
}

/** @internal */
export function resolveOptions(options?: ValidateOptions): Required<ValidateOptions> {
  const referenceDate = options?.referenceDate ?? new Date();
  if (!(referenceDate instanceof Date) || Number.isNaN(referenceDate.getTime())) {
    throw new RangeError("referenceDate must be a valid Date");
  }
  return { checksum: options?.checksum ?? DEFAULT_CHECKSUM, referenceDate };
}
