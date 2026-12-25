import { GOVERNORATES } from "../data";
import { NationalIdErrorCode } from "../domain";
import { computeCheckDigit } from "./checksum";
import { toBirthDate } from "./extractBirthDate";
import { normalizeId } from "./normalize";
import { ValidateOptions, resolveOptions } from "./options";

export type CheckResult =
  | { ok: false; code: NationalIdErrorCode }
  | { ok: true; nationalId: string; birthDate: Date; referenceDate: Date };

const fail = (code: NationalIdErrorCode): CheckResult => ({ ok: false, code });

/** The single implementation of the validation rules. The checksum stays last. */
export function checkId(input: string | number, options?: ValidateOptions): CheckResult {
  const { checksum, referenceDate } = resolveOptions(options);
  const nationalId = normalizeId(input);

  if (/\D/.test(nationalId)) return fail("NON_NUMERIC");
  if (nationalId.length !== 14) return fail("INVALID_LENGTH");
  if (nationalId[0] !== "2" && nationalId[0] !== "3") return fail("INVALID_CENTURY");

  const birthDate = toBirthDate(nationalId);
  if (!birthDate) return fail("INVALID_DATE");
  if (birthDate > referenceDate) return fail("FUTURE_DATE");

  if (!GOVERNORATES[Number(nationalId.slice(7, 9))]) return fail("INVALID_GOVERNORATE");

  if (checksum && Number(nationalId[13]) !== computeCheckDigit(nationalId)) {
    return fail("INVALID_CHECKSUM");
  }

  return { ok: true, nationalId, birthDate, referenceDate };
}
