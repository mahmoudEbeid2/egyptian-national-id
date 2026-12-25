import { getGovernorate } from "../data";
import { Governorate } from "../domain";

export function extractGovernorate(nationalId: string): Governorate | null {
  return getGovernorate(nationalId.slice(7, 9));
}
