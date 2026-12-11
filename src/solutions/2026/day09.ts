import { type Solution } from "../../common/index.ts";

export class Day09Year2026 implements Solution {
  private characterMapping = {
    ".": 0,
    "#": 1,
    "|": 2,
    "-": 3,
    F: 5,
    "7": 7,
    L: 11,
    J: 13,
  } as const;

  // Convert the map into an array of u8 numbers. Repeat
  // over all the characters in the grid until we don't have
  // a change over one iteration. To check if we can place a
  // tile, we look at all the surrounding tiles and remove
  // the possibilities that cannot be connected to it. If there
  // is only one possibility left, it can be placed.
  first(input: string): number {
    const map = this.parseInput(input);

    let didChange = false;
    do {
      didChange = false;
      for (let i = 0; i < map.length; i++) {
        for (let j = 0; j < map[i]!.length; j++) {
          if (map[i]![j]!) continue;
          const positionOptions = this.getPositionOptions(map, i, j);
          if (positionOptions.length === 1) {
            map[i]![j] = [...positionOptions][0]!;
            didChange = true;
          }
        }
      }
    } while (didChange);

    return this.sumMicroseconds(map);
  }

  // Recursively try to place all known tiles as in part 1.
  // An additional check is to verify there are no cycles when
  // placing a tile. We walk through the path that tile takes
  // and if it ends where it started and there are still more
  // tiles we need to place, it is invalid. After we can't place
  // any more known tiles, pick a candidate tile and check all
  // possible characters and continue the recursion.
  second(input: string): number {
    const map = this.parseInput(input);

    const isCycle = (
      map: Uint8Array[],
      xStart: number,
      yStart: number,
    ): boolean => {
      let x = xStart;
      let y = yStart;
      let from = "";
      let didBreak = false;
      do {
        const path = map[y]![x];
        switch (path) {
          case 0:
            didBreak = true;
            break;
          case 2:
            if (from === "top") y++;
            else {
              y--;
              from = "bottom";
            }
            break;
          case 3:
            if (from === "left") x++;
            else {
              x--;
              from = "right";
            }
            break;
          case 5:
            if (from === "bottom") {
              from = "left";
              x++;
            } else {
              from = "top";
              y++;
            }
            break;
          case 7:
            if (from === "left") {
              from = "top";
              y++;
            } else {
              from = "right";
              x--;
            }
            break;
          case 11:
            if (from === "top") {
              from = "left";
              x++;
            } else {
              from = "bottom";
              y--;
            }
            break;
          case 13:
            if (from === "top") {
              from = "right";
              x--;
            } else {
              from = "bottom";
              y--;
            }
            break;
          default:
            throw "Something is wrong";
        }
        if (didBreak) break;
      } while (x !== xStart || y !== yStart);
      return !didBreak;
    };

    const solve = (map: Uint8Array[]): number => {
      // Solve all known positions
      let didChange = false;
      do {
        didChange = false;
        for (let i = 0; i < map.length; i++) {
          for (let j = 0; j < map[i]!.length; j++) {
            if (map[i]![j]!) continue;
            let positionOptions = this.getPositionOptions(map, i, j);
            if (positionOptions.length === 0) {
              return Infinity; // No solution for this map
            }
            if (positionOptions.length === 1) {
              map[i]![j] = positionOptions[0]!;
              if (isCycle(map, j, i)) {
                if (map.some((arr) => arr.includes(0))) return Infinity;
              }
              didChange = true;
            }
          }
        }
      } while (didChange);

      // Pick a candidate
      const position = { x: -1, y: -1 };
      for (let i = 0; i < map.length; i++) {
        const j = map[i]!.findIndex((char) => char === 0);
        if (j !== -1) {
          position.x = j;
          position.y = i;
          break;
        }
      }

      // If there are no '.' tiles remaining, we've hit the end
      if (position.x === -1 && position.y === -1) {
        return this.sumMicroseconds(map);
      }

      const availablePositions = this.getPositionOptions(
        map,
        position.y,
        position.x,
      );

      map[position.y]![position.x] = 9999; // pretend this tile is not '.'
      const isIncomplete = map.some((arr) => arr.includes(0));
      for (const pos of availablePositions) {
        const mapCopy = map.map((arr) => new Uint8Array(arr));
        mapCopy[position.y]![position.x] = pos;

        // Check for multiple cycles
        if (isCycle(mapCopy, position.x, position.y) && isIncomplete)
          return Infinity;

        const solved = solve(mapCopy);
        if (solved < Infinity) {
          return solved;
        }
      }

      return Infinity;
    };

    return solve(map);
  }

  private getPositionOptions(
    map: Uint8Array[],
    y: number,
    x: number,
  ): (typeof this.characterMapping)[keyof typeof this.characterMapping][] {
    const canConnectTop =
      y > 0 && [0, 2, 5, 7].includes(map[y - 1]?.[x] as number);
    const canConnectBottom =
      y < map.length - 1 && [0, 2, 11, 13].includes(map[y + 1]?.[x] as number);
    const canConnectLeft =
      x > 0 && [0, 3, 5, 11].includes(map[y]![x - 1] as number);
    const canConnectRight =
      x < map[y]!.length - 1 &&
      [0, 3, 7, 13].includes(map[y]![x + 1] as number);

    const isConnectedTop = [2, 5, 7].includes(map[y - 1]?.[x] as number);
    const isConnectedBottom = [2, 11, 13].includes(map[y + 1]?.[x] as number);
    const isConnectedLeft = [3, 5, 11].includes(map[y]![x - 1] as number);
    const isConnectedRight = [3, 7, 13].includes(map[y]![x + 1] as number);

    const positionOptions = new Set<
      (typeof this.characterMapping)[keyof typeof this.characterMapping]
    >([2, 3, 5, 7, 11, 13]);
    if (!canConnectBottom) {
      positionOptions.delete(2);
      positionOptions.delete(5);
      positionOptions.delete(7);
    }
    if (!canConnectTop) {
      positionOptions.delete(2);
      positionOptions.delete(11);
      positionOptions.delete(13);
    }
    if (!canConnectLeft) {
      positionOptions.delete(3);
      positionOptions.delete(13);
      positionOptions.delete(7);
    }
    if (!canConnectRight) {
      positionOptions.delete(3);
      positionOptions.delete(5);
      positionOptions.delete(11);
    }
    if (isConnectedTop) {
      positionOptions.delete(3);
      positionOptions.delete(5);
      positionOptions.delete(7);
    }
    if (isConnectedBottom) {
      positionOptions.delete(3);
      positionOptions.delete(11);
      positionOptions.delete(13);
    }
    if (isConnectedLeft) {
      positionOptions.delete(2);
      positionOptions.delete(5);
      positionOptions.delete(11);
    }
    if (isConnectedRight) {
      positionOptions.delete(2);
      positionOptions.delete(7);
      positionOptions.delete(13);
    }
    return [...positionOptions];
  }

  private sumMicroseconds(map: Uint8Array[]): number {
    let sum = 0;
    for (let i = 0; i < map.length; i++) {
      for (let j = 0; j < map[i]!.length; j++) {
        if (map[i]![j]! <= 1) continue;
        sum += map[i]![j]! * (1 + i + 1000 * j);
      }
    }
    return sum;
  }

  private parseInput(input: string): Uint8Array[] {
    const lines = input.split("\n");
    return lines.map(
      (line) =>
        new Uint8Array(
          line
            .split("")
            .map(
              (char) =>
                this.characterMapping[
                  char as keyof typeof this.characterMapping
                ],
            ),
        ),
    );
  }
}
