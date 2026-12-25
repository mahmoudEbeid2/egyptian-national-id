import { NationalIdAnalysis, NationalIdValidationResult } from "../domain";
import { calculateAge } from "./calculateAge";
import { checkId } from "./checkId";
import { extractGender } from "./extractGender";
import { extractGovernorate } from "./extractGovernorate";
import { ERROR_MESSAGES } from "./messages";
import { ValidateOptions } from "./options";

function analyze(nationalId: string, birthDate: Date, referenceDate: Date): NationalIdAnalysis {
  const governorate = extractGovernorate(nationalId);
  const age = calculateAge(birthDate, referenceDate);
  const century = nationalId[0] === "2" ? "19" : "20";

  return {
    nationalId,
    birthDate,
    // Built from the digits: toISOString() would shift the day in some timezones.
    birthDateISO: `${century}${nationalId.slice(1, 3)}-${nationalId.slice(3, 5)}-${nationalId.slice(5, 7)}`,
    birthYear: birthDate.getFullYear(),
    birthMonth: birthDate.getMonth() + 1,
    birthDay: birthDate.getDate(),
    age,
    gender: extractGender(nationalId),
    governorate,
    region: governorate?.region ?? "Foreign",
    insideEgypt: governorate?.code !== 88,
    isAdult: age >= 18,
  };
}

/**
 * Validates an ID and explains the result. On success it returns the same data
 * as `parse()`. On failure it returns a code and a message in English and
 * Arabic that can be shown in a form. Messages never contain the ID.
 *
 * The check digit is checked last, so `INVALID_CHECKSUM` means that everything
 * else is correct.
 *
 * @example
 * const result = validateDetailed("20001010100015");
 * if (!result.valid) {
 *   result.code; // "INVALID_CHECKSUM"
 *   result.messageAr; // "الرقم القومي غير صحيح. ..."
 * }
 * @throws {RangeError} if `referenceDate` is not a valid date.
 */
// The one-argument overload comes last so that `ids.map(validateDetailed)` compiles.
export function validateDetailed(nationalId: string | number, options: ValidateOptions | undefined): NationalIdValidationResult;
export function validateDetailed(nationalId: string | number): NationalIdValidationResult;
export function validateDetailed(nationalId: string | number, options?: ValidateOptions): NationalIdValidationResult {
  const result = checkId(nationalId, options);
  if (!result.ok) {
    return { valid: false, code: result.code, ...ERROR_MESSAGES[result.code] };
  }
  return { valid: true, data: analyze(result.nationalId, result.birthDate, result.referenceDate) };
}
