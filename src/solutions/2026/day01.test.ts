import { it, expect, describe } from "bun:test";
import { Day01Year2026 } from "./day01.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 01", () => {
  const solution = new Day01Year2026();

  it("should be defined", () => {
    expect(solution).toBeDefined();
  });

  it("should solve first part", async () => {
    const input = await loadInput(2026, 1);
    expect(solution.first(input)).toEqual(71020800);
  });

  it("should solve second part", async () => {
    const input = await loadInput(2026, 1);
    expect(solution.second(input)).toEqual(31507434);
  });
});
