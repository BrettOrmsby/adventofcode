import type { Solution } from "../../common/index.ts";

export class Day01Year2026 implements Solution {
  // Count occurences of the input numbers, sort them, then multiply the most frequent 3
  first(input: string): number {
    return input
      .split("\n")
      .reduce((counts, val) => {
        counts.set(val, (counts.get(val) ?? 0) + 1);
        return counts;
      }, new Map<string, number>())
      .entries()
      .toArray()
      .sort(([, a], [, b]) => b - a) // DESC
      .slice(0, 3)
      .map(([val]) => Number(val))
      .reduce((prod, val) => prod * val, 1);
  }

  // Same as part 1, but take the 3 fewest numbers
  second(input: string): number {
    return input
      .split("\n")
      .reduce((counts, val) => {
        counts.set(val, (counts.get(val) ?? 0) + 1);
        return counts;
      }, new Map<string, number>())
      .entries()
      .toArray()
      .sort(([, a], [, b]) => b - a) // DESC
      .slice(-3)
      .map(([val]) => Number(val))
      .reduce((prod, val) => prod * val, 1);
  }
}
