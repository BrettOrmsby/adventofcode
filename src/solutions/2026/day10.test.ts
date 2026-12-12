import { it, expect, describe } from "bun:test";
import { Day10Year2026 } from "./day10.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 10", () => {
    const solution = new Day10Year2026();

    it("should be defined", () => {
        expect(solution).toBeDefined()
    })

    it("should solve first part", async () => {
        const input = await loadInput(2026, 10);
        expect(solution.first(input)).toEqual(45408190464)
    })

    it("should solve second part", async () => {
        const input = await loadInput(2026, 10);
        expect(solution.second(input)).toEqual(1076446800)
    })
})
