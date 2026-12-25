import { NationalIdErrorCode } from "../domain";

/** Texts are static on purpose: an error message must never contain the ID. */
export const ERROR_MESSAGES: Record<NationalIdErrorCode, { message: string; messageAr: string }> = {
  NON_NUMERIC: {
    message: "National ID must contain digits only.",
    messageAr: "يجب أن يحتوي الرقم القومي على أرقام فقط.",
  },
  INVALID_LENGTH: {
    message: "National ID must be exactly 14 digits.",
    messageAr: "يجب أن يتكون الرقم القومي من 14 رقمًا.",
  },
  INVALID_CENTURY: {
    message: "National ID must start with 2 or 3.",
    messageAr: "يجب أن يبدأ الرقم القومي بالرقم 2 أو 3.",
  },
  INVALID_DATE: {
    message: "The birth date in the National ID does not exist.",
    messageAr: "تاريخ الميلاد في الرقم القومي غير صحيح.",
  },
  FUTURE_DATE: {
    message: "The birth date in the National ID is in the future.",
    messageAr: "تاريخ الميلاد في الرقم القومي يقع في المستقبل.",
  },
  INVALID_GOVERNORATE: {
    message: "The governorate code in the National ID is not valid.",
    messageAr: "كود المحافظة في الرقم القومي غير صحيح.",
  },
  INVALID_CHECKSUM: {
    message: "The National ID is not correct. Check the digits and try again.",
    messageAr: "الرقم القومي غير صحيح. يُرجى مراجعة الأرقام والمحاولة مرة أخرى.",
  },
};
