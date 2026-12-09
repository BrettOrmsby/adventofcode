import { init } from "z3-solver";
import type { Solution } from "../../common/index.ts";

type RelativePosition =
  | {
      type: "half";
      between: string;
      and: string;
    }
  | { type: "relative"; x: number; y: number; from: string }
  | { type: "position"; x: number; y: number };
type RelativePositionEntry = [string, RelativePosition];

export class Day07Year2026 implements Solution {
  // Parse the input into a map of nodes and their relative positions.
  // Recursively find the position, starting from the shovel.
  // If the node is a point, it is already found. For relative
  // and half way between nodes, we call the find function on their
  // dependencies before returning its position.
  first(input: string): string {
    const positions = new Map(
      input.split("\n").map((line) => this.parseLine(line)),
    );

    const findPosition = (target: string): { x: number; y: number } => {
      const relativePosition = positions.get(target)!;
      switch (relativePosition.type) {
        case "position":
          return relativePosition;
        case "relative": {
          const { x, y } = findPosition(relativePosition.from);
          const newPosition = {
            type: "position",
            x: x + relativePosition.x,
            y: y + relativePosition.y,
          } as const;
          positions.set(target, newPosition);
          return newPosition;
        }
        case "half": {
          const { x, y } = findPosition(relativePosition.between);
          const { x: x2, y: y2 } = findPosition(relativePosition.and);
          const newPosition = {
            type: "position",
            x: (x + x2) / 2,
            y: (y + y2) / 2,
          } as const;
          positions.set(target, newPosition);
          return newPosition;
        }
      }
    };

    const { x, y } = findPosition("SHOVEL");
    return `${x},${y}`;
  }

  // Use z3 and set up a system of equations from the input
  // that will solve for x.
  async second(input: string): Promise<string> {
    const { Context } = await init();
    const { Real, Solver } = Context("main");
    const solver = new Solver();

    const positions = input.split("\n").map((line) => this.parseLine(line));
    positions.forEach(([target, pos]) => {
      switch (pos.type) {
        case "position":
          solver.add(Real.const(`${target}_x`).eq(Real.val(pos.x)));
          solver.add(Real.const(`${target}_y`).eq(Real.val(pos.y)));
          break;
        case "relative":
          solver.add(
            Real.const(`${target}_x`).eq(
              Real.const(`${pos.from}_x`).add(Real.val(pos.x)),
            ),
          );
          solver.add(
            Real.const(`${target}_y`).eq(
              Real.const(`${pos.from}_y`).add(Real.val(pos.y)),
            ),
          );
          break;
        case "half":
          solver.add(
            Real.const(`${target}_x`).eq(
              Real.const(`${pos.between}_x`)
                .add(Real.const(`${pos.and}_x`))
                .div(Real.val(2)),
            ),
          );
          solver.add(
            Real.const(`${target}_y`).eq(
              Real.const(`${pos.between}_y`)
                .add(Real.const(`${pos.and}_y`))
                .div(Real.val(2)),
            ),
          );
          break;
      }
    });

    const satisfied = await solver.check();
    if (satisfied !== "sat") throw "Not enough information";

    const model = solver.model();
    const x = parseInt(String(model.eval(Real.const("X_x"))));
    const y = parseInt(String(model.eval(Real.const("X_y"))));
    return `${x},${y}`;
  }

  private parseLine(line: string): RelativePositionEntry {
    const [to, ...parts] = line
      .matchAll(/[A-Z]+|-?\d+|\+\d+/g)
      .map((match) => match[0])
      .map((value) => {
        if (value.startsWith("+")) return parseInt(value.slice(1));
        if (value.startsWith("-")) return -parseInt(value.slice(1));
        if (!isNaN(parseInt(value))) return parseInt(value);
        return value;
      });

    if (parts.length === 3) {
      return [
        to as string,
        {
          type: "relative",
          x: parts[0] as number,
          y: parts[1] as number,
          from: parts[2] as string,
        },
      ];
    } else if (typeof parts[0] === "number") {
      return [
        to as string,
        {
          type: "position",
          x: parts[0] as number,
          y: parts[1] as number,
        },
      ];
    } else {
      return [
        to as string,
        {
          type: "half",
          between: parts[0] as string,
          and: parts[1] as string,
        },
      ];
    }
  }
}