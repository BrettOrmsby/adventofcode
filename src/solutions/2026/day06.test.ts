import { it, expect, describe } from "bun:test";
import { Day06Year2026 } from "./day06.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 06", () => {
    const solution = new Day06Year2026();

    it("should be defined", () => {
        expect(solution).toBeDefined()
    })

    it("should solve first part", async () => {
        const input = await loadInput(2026, 6);
        expect(solution.first(input)).toEqual("1461")
    })

    it("should solve second part", async () => {
        const input = await loadInput(2026, 6);
        expect(solution.second(input)).toEqual("34,39")
    })
})
