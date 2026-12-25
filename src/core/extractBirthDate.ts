/** Returns local midnight of the encoded birth date, or null if it does not exist. */
export function toBirthDate(nationalId: string): Date | null {
  const century = nationalId[0] === "2" ? 1900 : 2000;
  const year = century + Number(nationalId.slice(1, 3));
  const month = Number(nationalId.slice(3, 5));
  const day = Number(nationalId.slice(5, 7));

  const date = new Date(year, month - 1, day);

  // Date rolls invalid parts over (Feb 30 becomes Mar 1 or 2).
  const exists =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return exists ? date : null;
}

export function extractBirthDate(nationalId: string): Date {
  const date = toBirthDate(nationalId);
  if (!date) throw new Error("Invalid birth date");
  return date;
}
