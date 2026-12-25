import { Governorate } from "../domain/Governorate";
import { GOVERNORATES } from "./governorates.map";

/**
 * Returns the governorate for a code (digits 8 and 9 of an ID), or `null` if
 * the code is unknown.
 *
 * @example
 * getGovernorate(1)?.nameAr; // "القاهرة"
 * getGovernorate("01")?.nameEn; // "Cairo"
 * getGovernorate(99); // null
 */
export function getGovernorate(code: number | string): Governorate | null {
  return GOVERNORATES[Number(code)] ?? null;
}
