import { describe, it, expect } from "vitest";
import { mapWithAnalysis, parse, filter, stats } from "../index";

const ID = "20001010100006";

describe("mapWithAnalysis()", () => {
  it("returns { nationalId, analysis } for string items", () => {
    const result = mapWithAnalysis([ID]);
    expect(result).toEqual([{ nationalId: ID, analysis: parse(ID) }]);
    // Also checks the static type of the primitive overload.
    const nationalId: string = result[0].nationalId;
    expect(nationalId).toBe(ID);
  });

  it("returns { nationalId, analysis } for number items", () => {
    expect(mapWithAnalysis([Number(ID)])).toEqual([{ nationalId: ID, analysis: parse(ID) }]);
  });

  it("skips invalid primitive items", () => {
    expect(mapWithAnalysis(["invalid", ID])).toHaveLength(1);
  });

  it("produces primitive results that filter() and stats() accept", () => {
    const mapped = mapWithAnalysis([ID]);
    expect(filter(mapped, { governorateCode: 1 })).toEqual(mapped);
    expect(stats(mapped).total).toBe(1);
  });

  it("keeps object items unchanged apart from the added analysis", () => {
    const rows = [{ id: 1, nid: ID }, { id: 2, nid: "invalid" }];
    expect(mapWithAnalysis(rows, "nid")).toEqual([{ id: 1, nid: ID, analysis: parse(ID) }]);
  });
});
