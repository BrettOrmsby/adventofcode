import { it, expect, describe } from "bun:test";
import { Day11Year2026 } from "./day11.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 11", () => {
    const solution = new Day11Year2026();

    it("should be defined", () => {
        expect(solution).toBeDefined()
    })

    it("should solve first part", async () => {
        const input = await loadInput(2026, 11);
        expect(solution.first(input)).toEqual(11223038)
    })

    it("should solve second part", async () => {
        const input = await loadInput(2026, 11);
        expect(solution.second(input)).toEqual(157523398050348)
    })
})
