import { calculateAge } from "./calculateAge";
import { checkId } from "./checkId";
import { toLocalDate } from "./localDate";

function toDate(date: Date | string): Date {
  if (typeof date === "string") {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const parsed = parts && toLocalDate(Number(parts[1]), Number(parts[2]), Number(parts[3]));
    if (parsed) return parsed;
  } else if (date instanceof Date && !Number.isNaN(date.getTime())) {
    return date;
  }
  throw new RangeError('date must be a valid Date or an existing date as "YYYY-MM-DD"');
}

/**
 * Returns the age in full years on a date, for example on the day of an event
 * or a contract. Returns `null` if the ID is not valid or the date is before
 * the birth date.
 *
 * A "YYYY-MM-DD" string is a calendar date and gives the same result in every
 * timezone. A `Date` is read in local time. Someone born on February 29 gets a
 * year older on March 1 in common years.
 *
 * Accepts the same ID formats as `parse()`.
 *
 * @example
 * ageOn("20001010100014", "1917-12-31"); // 17
 * ageOn("20001010100014", "1918-01-01"); // 18
 * @throws {RangeError} if the date is not valid.
 */
export function ageOn(nationalId: string | number, date: Date | string): number | null {
  const day = toDate(date);
  const result = checkId(nationalId);
  if (!result.ok || day < result.birthDate) return null;
  return calculateAge(result.birthDate, day);
}
