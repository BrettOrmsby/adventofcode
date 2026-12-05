import { it, expect, describe } from "bun:test";
import { Day04Year2026 } from "./day04.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 04", () => {
  const solution = new Day04Year2026();

  it("should be defined", () => {
    expect(solution).toBeDefined();
  });

  it("should solve first part", async () => {
    const input = await loadInput(2026, 4);
    expect(solution.first(input)).toEqual(8119);
  });

  it("should solve second part", async () => {
    const input = await loadInput(2026, 4);
    expect(solution.second(input)).toEqual(1610);
  });
});
