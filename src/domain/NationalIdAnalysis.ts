import { Gender } from "./Gender";
import { Governorate } from "./Governorate";
import { EconomicRegion } from "./Region";

export interface NationalIdAnalysis {
  nationalId: string;
  /** Local midnight. Use `birthDateISO` when serializing. */
  birthDate: Date;
  /** Birth date as "YYYY-MM-DD", independent of the timezone. */
  birthDateISO: string;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  age: number;
  gender: Gender;
  /** Gender in Arabic. */
  genderAr: "ذكر" | "أنثى";
  governorate: Governorate | null;
  region: EconomicRegion;
  insideEgypt: boolean;
  isAdult: boolean;
}
