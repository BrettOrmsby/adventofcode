import type { Solution } from "../../common/index.ts";

export class Day04Year2026 implements Solution {
  // Repeat through partition sizes for each barcode starting at 1.
  // In order for the barcode to match for this partition size, each index of a
  // partition must match the same index of all other partitions. To check this,
  // repeat for the size of one partition, adding the letter at that
  // index whithin every partition to a set. If the set discluding the
  // wildcard (?) has a size less than 2, that index in the partition is repeating.
  // If all indexes in the partition match, then this partition size is the smallest.
  // Sum the answers for each barcode.
  first(input: string): number {
    return input
      .split("\n")
      .reduce((sum, barcode) => sum + this.solveBarcode(barcode), 0);
  }

  // Do the same as part 1, but combine the input into one barcode.
  second(input: string): number {
    return this.solveBarcode(input.replace(/\n/g, ""));
  }

  private solveBarcode(barcode: string): number {
    for (
      let partitionSize = 1;
      partitionSize <= barcode.length;
      partitionSize++
    ) {
      const partitions = Math.ceil(barcode.length / partitionSize);

      let isMatching = true;
      for (let letterIndex = 0; letterIndex < partitionSize; letterIndex++) {
        const lettersAtIndex = new Set();
        for (
          let partitionIndex = 0;
          partitionIndex < partitions;
          partitionIndex++
        ) {
          const char = barcode[partitionIndex * partitionSize + letterIndex];
          if (char) lettersAtIndex.add(char);
        }
        lettersAtIndex.delete("?");
        isMatching = lettersAtIndex.size <= 1;
        if (!isMatching) break;
      }
      if (isMatching) return partitionSize;
    }
    return -1;
  }
}
