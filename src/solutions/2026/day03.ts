import type { Solution } from "../../common/index.ts";

export class Day03Year2026 implements Solution {
  // Loop through the grid top down, left to right. At each
  // position, using it as the top left corner, try to make
  // a square of each possible size (1, 2, 3,...). Count
  // the squares that are successful
  first(input: string): number {
    const grid = input.split("\n").map((row) => row.split(""));
    const xSize = grid[0]!.length;
    const ySize = grid.length;

    let squares = 0;
    for (let y = 0; y < ySize - 1; y++) {
      for (let x = 0; x < xSize - 1; x++) {
        if (grid[y]![x] != "#") continue; // Top Left

        // We may not have the grid room to make a square this big
        const tooLarge = Math.min(ySize - y, xSize - x);
        for (let dist = 1; dist < tooLarge; dist++) {
          // Check for a square
          if (
            grid[y + dist]![x] === "#" && // Bottom Left
            grid[y + dist]![x + dist] === "#" && // Bottom Right
            grid[y]![x + dist] === "#" // Top Right
          )
            squares++;
        }
      }
    }

    return squares;
  }

  // Loop through the grid top down, left to right. At each
  // position, using it as the top corner, repeat through two
  // shifts. The first starting at 1 and the second at 0 to
  // avoid counting squares twice. The shift refers to the
  // distance to the right corner. Check all shifts and count
  // successful squares. Here is a diagram for the shifts:
  //
  //          Top Corner = (x, y)
  //   ++ Shift 2 ++ # ... Shift 1 ...
  //   .                             +
  //   .                             +
  //   .                          Shift 2
  // Shift 1                         +
  //   .                             +
  //   .                             #  Right Corner = (x + shift 1, y + shift2)
  //   .                             .
  //   #  Left Corner =              .
  //   +  (x - shift 2, y + shift1)  .
  //   +                          Shift 1
  // Shift 2                         .
  //   +                             .
  //   +                             .
  //   ... Shift 1 ... # ++ Shift 2 ++
  //           Bottom Corner (x + shift 1 - shift 2, y + shift 1 + shift 2)
  //
  second(input: string): number {
    const grid = input.split("\n").map((row) => row.split(""));

    const xSize = grid[0]!.length;
    const ySize = grid.length;

    let squares = 0;
    for (let y = 0; y < ySize - 1; y++) {
      for (let x = 0; x < xSize - 1; x++) {
        if (grid[y]![x] != "#") continue; // Top Corner

        for (
          let shift1 = 1;
          shift1 + x < xSize && shift1 + y < ySize;
          shift1++
        ) {
          for (
            let shift2 = 0;
            x - shift2 >= 0 && shift1 + y + shift2 < ySize;
            shift2++
          ) {
            // Check for a square
            if (
              grid[y + shift2]?.[x + shift1] === "#" && // Right Corner
              grid[y + shift1 + shift2]?.[x + shift1 - shift2] === "#" && // Bottom Corner
              grid[y + shift1]?.[x - shift2] === "#" // Left Corner
            )
              squares++;
          }
        }
      }
    }
    return squares;
  }
}
