import { it, expect, describe } from "bun:test";
import { Day03Year2026 } from "./day03.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 03", () => {
  const solution = new Day03Year2026();

  it("should be defined", () => {
    expect(solution).toBeDefined();
  });

  it("should solve first part", async () => {
    const input = await loadInput(2026, 3);
    expect(solution.first(input)).toEqual(322);
  });

  it("should solve second part", async () => {
    const input = await loadInput(2026, 3);
    expect(solution.second(input)).toEqual(1281);
  });
});
