import { parse } from "../core";
import { NationalIdAnalysis } from "../domain";

export function mapWithAnalysis<T extends Record<string, any>>(data: T[], key?: keyof T): Array<T & { analysis: NationalIdAnalysis }>;
export function mapWithAnalysis(data: Array<string | number>): Array<{ nationalId: string; analysis: NationalIdAnalysis }>;
export function mapWithAnalysis(data: any[], key?: PropertyKey): any[] {
  return data
    .map((item) => {
      const nationalId = key ? item[key] : item;
      try {
        const analysis = parse(String(nationalId));
        // Spreading a string would produce { 0: "3", 1: "0", ... }.
        if (typeof item !== "object") {
          return { nationalId: analysis.nationalId, analysis };
        }
        return {
          ...item,
          analysis,
        };
      } catch (error) {
        return null;
      }
    })
    .filter((item) => item !== null);
}
