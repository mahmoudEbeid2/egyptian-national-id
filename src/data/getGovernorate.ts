import { Governorate } from "../domain/Governorate";
import { GOVERNORATES } from "./governorates.map";

/**
 * Returns the governorate for a code (digits 8 and 9 of an ID), or `null` if
 * the code is unknown. The result is a new object, so editing it is safe.
 *
 * @example
 * getGovernorate(1)?.nameAr; // "القاهرة"
 * getGovernorate("01")?.nameEn; // "Cairo"
 * getGovernorate(99); // null
 */
export function getGovernorate(code: number | string): Governorate | null {
  const governorate = GOVERNORATES[Number(code)];
  return governorate ? { ...governorate } : null;
}
