import type { Solution } from "../../common/index.ts";

type Instruction = {
  isLessThan: null | boolean;
  isGreaterThan: null | boolean;
  compare: number;
  isAdding: boolean;
  number: number;
};

type Range = [number, number];

export class Day11Year2026 implements Solution {
  // Loop through and follow the instructions.
  first(input: string): number {
    const instructions = this.parseInput(input);
    let acc = 2026;
    instructions.forEach(
      ({ isLessThan, isGreaterThan, compare, isAdding, number }) => {
        if (isLessThan && acc >= compare) return;
        if (isGreaterThan && acc <= compare) return;
        if (isAdding) acc = number + acc;
        else acc = number - acc;
      },
    );
    return acc;
  }

  // Start from the last instruction and work the way back to the top
  // Keep ranges for possible values that end at 2026, starting with
  // 2026 to 2026. For each instruction, loop through and create the
  // new ranges so that they will become the current ranges when this
  // instruction runs. After each instruction is complete, merge the
  // ranges that overlap to keep it fast.
  second(input: string): number {
    const instructions = this.parseInput(input).reverse();

    let ranges: Range[] = [];
    ranges.push([2026, 2026]);

    // Merges ranges
    const normalizeRanges = (ranges: Range[]) => {
      ranges.sort((a, b) => a[0] - b[0]);

      const newRanges: Range[] = [];
      let i = 0;
      while (i < ranges.length) {
        const range = ranges[i]!;
        let j = i + 1;

        while (j < ranges.length && ranges[j]![0] <= range[1] + 1) {
          range[1] = Math.max(range[1], ranges[j]![1]);
          j++;
        }

        newRanges.push(range);
        i = j;
      }

      return newRanges;
    };

    instructions.forEach(
      ({ isLessThan, isGreaterThan, compare, isAdding, number }) => {
        const inverseCandidate = (
          candidate: [number, number],
        ): [number, number] => {
          const a = isAdding ? candidate[0] - number : number - candidate[0];
          const b = isAdding ? candidate[1] - number : number - candidate[1];
          return a < b ? [a, b] : [b, a];
        };

        let nextRanges: [number, number][] = [];
        ranges.forEach((candidate) => {
          if (isLessThan) {
            if (candidate[0] >= compare) {
              nextRanges.push(candidate);
            } else if (candidate[1] >= compare) {
              nextRanges.push([compare, candidate[1]]);
            }

            const newCandidate = inverseCandidate(candidate);
            if (newCandidate[1] < compare) {
              nextRanges.push(newCandidate);
            } else if (newCandidate[0] < compare) {
              nextRanges.push([newCandidate[0], compare - 1]);
            }
          } else if (isGreaterThan) {
            if (candidate[1] <= compare) {
              nextRanges.push(candidate);
            } else if (candidate[0] <= compare) {
              nextRanges.push([candidate[0], compare]);
            }

            const newCandidate = inverseCandidate(candidate);
            if (newCandidate[0] > compare) {
              nextRanges.push(newCandidate);
            } else if (newCandidate[1] > compare) {
              nextRanges.push([compare + 1, newCandidate[1]]);
            }
          } else {
            nextRanges.push(inverseCandidate(candidate));
          }
        });
        ranges = normalizeRanges(nextRanges);
      },
    );

    let sum = 0;
    ranges.forEach(([low, high]) => (sum += high - low + 1));
    return sum;
  }

  private parseInput(input: string): Instruction[] {
    return input.split("\n").map((line) => {
      const accPlus = line.match(/acc \+ (-?\d+)/)?.[1];
      const accMinus = line.match(/(-?\d+) - acc/)?.[1];
      const isAdding = accPlus !== undefined;
      const number = parseInt(isAdding ? accPlus! : accMinus!);

      const ifRegex = /if acc (<|>) (-?\d+)/;
      const ifMatch = line.match(ifRegex);
      const ifNum = parseInt(ifMatch?.[2] ?? "0");
      const isLessThan = ifMatch?.[1] === "<";

      return {
        isLessThan: ifMatch && isLessThan,
        isGreaterThan: ifMatch && !isLessThan,
        compare: ifNum,
        isAdding,
        number,
      };
    });
  }
}