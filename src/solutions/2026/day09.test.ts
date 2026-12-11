import { it, expect, describe } from "bun:test";
import { Day09Year2026 } from "./day09.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 09", () => {
    const solution = new Day09Year2026();

    it("should be defined", () => {
        expect(solution).toBeDefined()
    })

    it("should solve first part", async () => {
        const input = await loadInput(2026, 9);
        expect(solution.first(input)).toEqual(8039704492)
    })

    it("should solve second part", async () => {
        const input = await loadInput(2026, 9);
        expect(solution.second(input)).toEqual(8713616219)
    })
})
