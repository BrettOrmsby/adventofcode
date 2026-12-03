import { it, expect, describe } from "bun:test";
import { Day02Year2026 } from "./day02.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 02", () => {
  const solution = new Day02Year2026();

  it("should be defined", () => {
    expect(solution).toBeDefined();
  });

  it("should solve first part", async () => {
    const input = await loadInput(2026, 2);
    expect(solution.first(input)).toEqual(3769);
  });

  it("should solve second part", async () => {
    const input = await loadInput(2026, 2);
    expect(solution.second(input)).toEqual(6175);
  });
});
