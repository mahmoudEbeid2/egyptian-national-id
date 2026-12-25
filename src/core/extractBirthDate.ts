import { toLocalDate } from "./localDate";

/** Returns local midnight of the encoded birth date, or null if it does not exist. */
export function toBirthDate(nationalId: string): Date | null {
  const century = nationalId[0] === "2" ? 1900 : 2000;
  const year = century + Number(nationalId.slice(1, 3));
  const month = Number(nationalId.slice(3, 5));
  const day = Number(nationalId.slice(5, 7));

  return toLocalDate(year, month, day);
}

export function extractBirthDate(nationalId: string): Date {
  const date = toBirthDate(nationalId);
  if (!date) throw new Error("Invalid birth date");
  return date;
}
