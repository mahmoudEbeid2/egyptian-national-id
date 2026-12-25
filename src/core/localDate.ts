/** Returns local midnight of a calendar date (month 1 to 12), or null if it does not exist. */
export function toLocalDate(year: number, month: number, day: number): Date | null {
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day); // new Date(50, ...) would mean 1950

  // Date rolls invalid parts over (Feb 30 becomes Mar 1 or 2).
  const exists =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists ? date : null;
}
