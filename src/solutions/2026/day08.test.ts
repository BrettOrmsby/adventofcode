import { it, expect, describe } from "bun:test";
import { Day08Year2026 } from "./day08.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 08", () => {
  const solution = new Day08Year2026();

  it("should be defined", () => {
    expect(solution).toBeDefined();
  });

  it("should solve first part", async () => {
    const input = await loadInput(2026, 8);
    expect(solution.first(input)).toEqual("sjgdckfjgdpsdcsj");
  });

  it("should solve second part", async () => {
    const input = await loadInput(2026, 8);
    expect(solution.second(input)).toEqual("psgcdpskfjjscdps");
  });
});
