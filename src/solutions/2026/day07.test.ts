import { it, expect, describe } from "bun:test";
import { Day07Year2026 } from "./day07.ts";
import { loadInput } from "../../common/index.ts";

describe("2026 day 07", () => {
    const solution = new Day07Year2026();

    it("should be defined", () => {
        expect(solution).toBeDefined()
    })

    it("should solve first part", async () => {
        const input = await loadInput(2026, 7);
        expect(solution.first(input)).toEqual("17845,13930")
    })

    it("should solve second part", async () => {
        const input = await loadInput(2026, 7);
        expect(await solution.second(input)).toEqual("11957,19491")
    })
})
