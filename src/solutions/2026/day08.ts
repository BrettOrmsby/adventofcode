import type { Solution } from "../../common/index.ts";

export class Day08Year2026 implements Solution {
  // Brute force the pattern.
  first(input: string): string {
    const lines = input.split("\n");
    let seed: string = lines[0]!.split(": ")[1]!;
    const start = parseInt(lines[1]!.split(": ")[1]!);
    const length = parseInt(lines[2]!.split(": ")[1]!);

    const minLength = length + start;
    let n = 0;
    while (seed.length < minLength) {
      for (let i = n; i >= 0; i--) {
        seed += seed[n + i];
      }
      n++;
    }
    return seed.slice(start - 1, start + length - 1);
  }

  // Store an array of the positions we are looking to solve.
  // Loop through, decreasing each position to where that same
  // character came from in the previous pattern term. Stop
  // when all the positions are within the range of the starting
  // seed.
  //
  // I started by planning the formula of how an index changes
  // from term n to term n + 1:
  //        L = size of n's seed (previous n or 0-index)
  //        i = the index of the character
  //   next i = the index of this character in the next term
  // next i = L + 2n - i
  //
  // If we reorder it, we can find the equation for the
  // previous index given the next index:
  // i = L + 2n - next i
  second(input: string): string {
    const lines = input.split("\n");
    let seed: string = lines[0]!.split(": ")[1]!;
    const start = parseInt(lines[1]!.split(": ")[1]!) + 100000000000000;
    const length = parseInt(lines[2]!.split(": ")[1]!);

    const positions = Array.from({ length }, (_, i) => i + start - 1);

    // Note: an alternative is using the quadratic equation, but this
    // was what I thought of first. n(n+1)/2 = Sum of 1 + 2 + 3 + ... + n
    const findTerm = (pos: number) => {
      let n = 1;
      while ((n * (n + 1)) / 2 + seed.length <= pos) n++;
      return n;
    };

    while (positions.some((pos) => pos > seed.length)) {
      for (let i = 0; i < positions.length; i++) {
        const currentPos = positions[i]!;
        if (currentPos < seed.length) continue;
        const term = findTerm(currentPos) - 1; // Need the previous term
        const seedL = seed.length + (term * (term + 1)) / 2;

        positions[i] = seedL + 2 * term - currentPos;
      }
    }

    return positions.map((pos) => seed[pos]).join("");
  }
}