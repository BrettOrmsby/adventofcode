import { it, expect, describe } from "bun:test";
import { Day12Year2026 } from "./day12.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 12", () => {
    const solution = new Day12Year2026();

    it("should be defined", () => {
        expect(solution).toBeDefined()
    })

    it("should solve first part", async () => {
        const input = await loadInput(2026, 12);
        expect(solution.first(input)).toEqual(902990780103374)
    })

    it("should solve second part", async () => {
        const input = await loadInput(2026, 12);
        expect(solution.second(input)).toEqual(-1)
    })
})
