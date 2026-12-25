import { z } from "zod";
import { validateDetailed } from "./core";
import { ERROR_MESSAGES } from "./core/messages";
import { normalizeId } from "./core/normalize";
import { ValidateOptions, resolveOptions } from "./core/options";

/** Options for `egyptianNationalId()`. */
export interface EgyptianNationalIdOptions extends ValidateOptions {
  /**
   * Language of the error messages.
   * @defaultValue `"en"`
   */
  locale?: "ar" | "en";
}

/**
 * The schema type of the installed Zod version: `ZodString` in Zod 4 and
 * `ZodEffects<ZodString, string, string>` in Zod 3. Input and output are strings.
 */
export type EgyptianNationalIdSchema = ReturnType<z.ZodString["superRefine"]>;

/**
 * Creates a Zod string schema for an Egyptian National ID. Works with Zod 3 and 4.
 *
 * The output is the normalized ID: trimmed, with Western digits. A failure is
 * reported as one `custom` issue with the `validateDetailed()` message, and its
 * code in `params.code`. A missing or non-string value gets the same message as
 * an empty one.
 *
 * @example
 * import { z } from "zod";
 * import { egyptianNationalId } from "egypt-natid/zod";
 *
 * const form = z.object({ nationalId: egyptianNationalId({ locale: "ar" }) });
 * form.parse({ nationalId: "٢٠٠٠١٠١٠١٠٠٠١٤" }); // { nationalId: "20001010100014" }
 * @throws {RangeError} if `referenceDate` is not a valid date.
 */
export function egyptianNationalId(options: EgyptianNationalIdOptions = {}): EgyptianNationalIdSchema {
  resolveOptions(options); // Fail here, not on the first parse.

  const messageKey = options.locale === "ar" ? "messageAr" : "message";

  const check = (value: string, ctx: z.RefinementCtx): void => {
    const result = validateDetailed(value, options);
    if (!result.valid) {
      ctx.addIssue({ code: "custom", message: result[messageKey], params: { code: result.code } });
    }
  };

  const base = z.string({ message: ERROR_MESSAGES.INVALID_LENGTH[messageKey] });

  // Zod 4 can normalize in place and stay a ZodString. Zod 3 needs a transform.
  if (typeof base.overwrite === "function") {
    return base.overwrite(normalizeId).superRefine(check);
  }
  return (base as z.ZodString).transform((value, ctx) => {
    check(value, ctx as z.RefinementCtx);
    return normalizeId(value);
  }) as unknown as EgyptianNationalIdSchema;
}
