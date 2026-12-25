export { parse } from "./core";
export { safeParse, validateDetailed } from "./core";
export { generateId } from "./core";
export { validate } from "./core";
export type { ValidateOptions } from "./core";
export { sanitize } from "./core";
export { mask } from "./core";
export { ageOn } from "./core";
export { NationalIdRegex, NationalIdSchemaMap } from "./core";

export { GOVERNORATES, getGovernorate } from "./data";

export { filter, mapWithAnalysis, stats } from "./engine";

export type { EconomicRegion, Gender, Governorate, NationalIdAnalysis, NationalIdFilter, NationalIdErrorCode, NationalIdValidationResult } from "./domain";

export { isMale, isFemale, isAdult, isInsideEgypt, isFromGovernorate, isFromRegion } from "./utils";
