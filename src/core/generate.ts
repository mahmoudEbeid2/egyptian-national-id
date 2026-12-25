import { GOVERNORATES } from "../data";
import { Gender } from "../domain/Gender";
import { checksumRemainder, computeCheckDigit } from "./checksum";

export interface GenerateOptions {
  birthYear?: number;
  birthMonth?: number;
  birthDay?: number;
  governorateCode?: number;
  gender?: Gender;
}

const MIN_YEAR = 1900;
const LEAP_YEAR = 2000;

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function range(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function assertInteger(name: string, value: number | undefined, min: number, max: number): void {
  if (value == null) return;
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer between ${min} and ${max}, received ${value}`);
  }
}

/** Picks a random existing, non-future date that honours the given parts. */
function pickBirthDate(options: GenerateOptions): { year: number; month: number; day: number } {
  const { birthYear, birthMonth, birthDay } = options;
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;

  assertInteger("birthYear", birthYear, MIN_YEAR, currentYear);
  assertInteger("birthMonth", birthMonth, 1, 12);
  assertInteger("birthDay", birthDay, 1, 31);

  if (
    birthMonth != null &&
    birthDay != null &&
    birthDay > daysInMonth(birthYear ?? LEAP_YEAR, birthMonth)
  ) {
    const date = [birthYear, birthMonth, birthDay].filter((part) => part != null).join("-");
    throw new RangeError(`Birth date ${date} does not exist`);
  }

  let year = birthYear ?? currentYear - 25;
  if (birthYear == null && birthMonth === 2 && birthDay === 29) {
    while (daysInMonth(year, 2) < 29) year--;
  }

  // Last selectable day of a month: 0 once the month is in the future.
  const lastDay = (month: number): number => {
    if (year < currentYear || month < currentMonth) return daysInMonth(year, month);
    return month === currentMonth ? today.getDate() : 0;
  };

  const months = (birthMonth != null ? [birthMonth] : range(1, 12)).filter(
    (month) => lastDay(month) >= (birthDay ?? 1),
  );
  if (months.length === 0) {
    throw new RangeError("Birth date must not be in the future");
  }

  const month = pick(months);
  return { year, month, day: birthDay ?? pick(range(1, lastDay(month))) };
}

/**
 * Generates a random, structurally valid ID for testing. It avoids serials for
 * which implementations disagree about the check digit (see
 * `ValidateOptions.checksum`), so the ID also passes other validators.
 * @throws {RangeError} if an option is invalid or the birth date is in the future.
 */
export function generateId(options?: GenerateOptions): string {
  const { year, month, day } = pickBirthDate(options ?? {});

  const governorateCode = options?.governorateCode ?? pick(Object.keys(GOVERNORATES).map(Number));
  if (!GOVERNORATES[governorateCode]) {
    throw new RangeError(`governorateCode ${governorateCode} is not a known governorate`);
  }

  const gender = options?.gender?.toLowerCase();
  if (gender && gender !== "male" && gender !== "female") {
    throw new RangeError(`gender must be "Male" or "Female", received "${options?.gender}"`);
  }

  // Odd digits are male, even digits are female.
  let genderDigit = Math.floor(Math.random() * 10);
  if (gender === "male") genderDigit = pick([1, 3, 5, 7, 9]);
  if (gender === "female") genderDigit = pick([0, 2, 4, 6, 8]);

  const pad = (value: number, length: number) => String(value).padStart(length, "0");
  const prefix = [
    year >= 2000 ? 3 : 2,
    pad(year % 100, 2),
    pad(month, 2),
    pad(day, 2),
    pad(governorateCode, 2),
  ].join("");
  const serial = Math.floor(Math.random() * 1000);

  let base = `${prefix}${pad(serial, 3)}${genderDigit}`;
  if (checksumRemainder(base) === 0) {
    // The next serial never gives remainder 0 again, whichever digits carry over.
    base = `${prefix}${pad((serial + 1) % 1000, 3)}${genderDigit}`;
  }

  return `${base}${computeCheckDigit(base)}`;
}
