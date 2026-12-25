import { validate } from "./validate";
import { extractBirthDate } from "./extractBirthDate";
import { extractGender } from "./extractGender";
import { extractGovernorate } from "./extractGovernorate";
import { calculateAge } from "./calculateAge";
import { normalizeId } from "./normalize";
import { ValidateOptions, resolveOptions } from "./options";
import { NationalIdAnalysis } from "../domain";

/**
 * Validates an ID and returns the data encoded in it.
 *
 * Accepts Arabic-Indic and Persian digits and surrounding whitespace. The
 * returned `nationalId` always has Western digits.
 *
 * @example
 * parse("٢٠٠٠١٠١٠١٠٠٠١٤").nationalId; // "20001010100014"
 * @throws {Error} if the ID is not valid.
 * @throws {RangeError} if `referenceDate` is not a valid date.
 */
// The one-argument overload comes last so that `ids.map(parse)` still compiles.
export function parse(nationalId: string | number, options: ValidateOptions | undefined): NationalIdAnalysis;
export function parse(nationalId: string | number): NationalIdAnalysis;
export function parse(nationalId: string | number, options?: ValidateOptions): NationalIdAnalysis {
  const { checksum, referenceDate } = resolveOptions(options);
  const idStr = normalizeId(nationalId);
  if (!validate(idStr, { checksum, referenceDate })) {
    throw new Error("Invalid National ID format");
  }


  const birthDate = extractBirthDate(idStr);
  const century = idStr[0] === "2" ? "19" : "20";
  const birthDateISO = `${century}${idStr.slice(1, 3)}-${idStr.slice(3, 5)}-${idStr.slice(5, 7)}`;
  const gender = extractGender(idStr);
  const governorate = extractGovernorate(idStr);
  const age = calculateAge(birthDate, referenceDate);

  const region = governorate?.region ?? "Foreign";

  const insideEgypt = governorate?.code !== 88;
  const isAdult = age >= 18;

  return {
    nationalId: idStr,
    birthDate,
    birthDateISO,
    birthYear: birthDate.getFullYear(),
    birthMonth: birthDate.getMonth() + 1,
    birthDay: birthDate.getDate(),
    age,
    gender,
    governorate,
    region,
    insideEgypt,
    isAdult,
  };
}
