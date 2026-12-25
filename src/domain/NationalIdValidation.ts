import { NationalIdAnalysis } from "./NationalIdAnalysis";

/**
 * Why an ID was rejected. Checks run in this order and stop at the first
 * failure, so `INVALID_CHECKSUM` means that everything else is correct.
 *
 * - `NON_NUMERIC`: contains something other than digits.
 * - `INVALID_LENGTH`: not exactly 14 digits (also used for empty input).
 * - `INVALID_CENTURY`: the first digit is not 2 or 3.
 * - `INVALID_DATE`: the birth date does not exist.
 * - `FUTURE_DATE`: the birth date is after the reference date.
 * - `INVALID_GOVERNORATE`: the governorate code is unknown.
 * - `INVALID_CHECKSUM`: the check digit does not follow the modulo 11 rule. The
 *   rule is not official, so treat this code as a warning when rejecting a
 *   genuine ID is costly.
 */
export type NationalIdErrorCode =
  | "NON_NUMERIC"
  | "INVALID_LENGTH"
  | "INVALID_CENTURY"
  | "INVALID_DATE"
  | "FUTURE_DATE"
  | "INVALID_GOVERNORATE"
  | "INVALID_CHECKSUM";

/** Result of `validateDetailed()`. Check `valid` to narrow it. */
export type NationalIdValidationResult =
  | { valid: true; data: NationalIdAnalysis }
  | {
      valid: false;
      code: NationalIdErrorCode;
      /** English message. Never contains the ID. */
      message: string;
      /** Arabic message, suitable for a form error. Never contains the ID. */
      messageAr: string;
    };
