import { GOVERNORATES } from "../data";
import { computeCheckDigit } from "./checksum";
import { normalizeId } from "./normalize";

export function validate(nationalId: string | number): boolean {
  const idStr = normalizeId(nationalId);
  if (!/^\d{14}$/.test(idStr)) {
    return false;
  }

  const centuryDigit = Number(idStr[0]);
  if (![2, 3].includes(centuryDigit)) {
    return false;
  }

  const year = Number(idStr.slice(1, 3));
  const month = Number(idStr.slice(3, 5));
  const day = Number(idStr.slice(5, 7));

  const century = centuryDigit === 2 ? 1900 : 2000;
  const fullYear = century + year;

  
  if (month < 1 || month > 12) return false;
  
  
  const date = new Date(fullYear, month - 1, day);
  if (
    date.getFullYear() !== fullYear ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }

  
  if (date > new Date()) {
     return false;
  }

  
  const govCode = Number(idStr.slice(7, 9));
  if (!GOVERNORATES[govCode]) {
    return false;
  }

  
  if (Number(idStr[13]) !== computeCheckDigit(idStr)) {
    return false;
  }

  return true;
}
