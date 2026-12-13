import { WeightedGraph, type Solution } from "../../common/index.ts";

type Direction = "top" | "bottom" | "left" | "right";
type Paths = Record<Direction, Record<Direction, number>>;

interface Point {
  x: number;
  y: number;
}
type PointNode = Point & { node: string };

// Parse the mundane rooms into the shortest paths between each center edge.
// This grid is similar to day 10. Using these shortest paths, we deploy
// the recursive mode of each room, and get the shortest paths between each
// center edge of that room. Then we use those as the shortest paths
// and do it all over again until we have recursed enough rooms
// the final answer is the shortest path from the left to the right of there
// "T" room.
export class Day12Year2026 implements Solution {
  first(input: string): number {
    let { recursiveGrids, paths } = this.parseInput(input);
    for (let i = 0; i < 9; i++) {
      paths = this.recursiveExpansion(recursiveGrids, paths);
    }

    return paths.get("T")!.left.right;
  }

  second(_: string): number {
    return -1;
  }

  // Parses the input into maps of the room letters to recursive grids (string[]) and
  // to the paths between each door of a the mundane room.
  private parseInput(input: string) {
    const recursiveGrids = new Map<string, string[]>();
    const paths = new Map<string, Paths>();
    input.split("\n\n\n").forEach((maps) => {
      const letter = maps[6];
      const [_, recursive, grid] = maps.split("\n\n");
      recursiveGrids.set(letter!, recursive!.trim().split("\n"));
      paths.set(letter!, this.parseMap(grid!.trim().split("\n")));
    });
    return { recursiveGrids, paths };
  }

  // This is similar to day 10. We parse the map into a weighted graph
  // Then use dijkstra's to find the shortest paths between each door.
  private parseMap(map: string[]): Paths {
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;
    const graph = new WeightedGraph<string>();
    const visited = new Set<string>();

    const buildOutGraph = (x: number, y: number) => {
      const node = `${x},${y}`;
      const stack: PointNode[] = [{ x, y, node }];
      visited.add(node);
      graph.addNode(node);

      const isWall = (x: number, y: number) =>
        map[y]?.[x] === "#" || map[y]?.[x] === undefined;
      const isNode = (x: number, y: number) => {
        if (isWall(x, y)) return false;

        // If there are 3 walls surrounding, it is a node
        const surroundingWallsCount = directions
          .map(([xOff, yOff]) => (isWall(x + xOff, y + yOff) ? 1 : 0))
          .reduce((sum: number, curr) => sum + curr, 0);
        if (surroundingWallsCount >= 3) return true;

        // If there is a continuation in both x and y directions, it is a node
        const hasXContinuation = !isWall(x - 1, y) || !isWall(x + 1, y);
        const hasYContinuation = !isWall(x, y - 1) || !isWall(x, y + 1);
        if (hasXContinuation && hasYContinuation) return true;

        return false;
      };

      while (stack.length) {
        const { x, y, node } = stack.pop()!;

        for (const [xOff, yOff] of directions) {
          let length = 1;
          let endX = x + xOff * length;
          let endY = y + yOff * length;
          if (isWall(endX, endY)) continue;
          if (visited.has(`${endX},${endY}`)) continue;

          while (!isNode(endX, endY)) {
            visited.add(`${endX},${endY}`);
            length += 1;
            endX = x + xOff * length;
            endY = y + yOff * length;
          }

          const endNode = `${endX},${endY}`;
          graph.addNode(endNode);
          graph.addUndirectedEdge(endNode, node, length);
          visited.add(endNode);
          stack.push({
            x: endX,
            y: endY,
            node: endNode,
          });
        }
      }
      return map;
    };

    // don't hardcode door positions so it works with the demo example too
    const end = map.length - 1;
    const half = (map.length - 1) / 2;
    const LEFT = `${0},${half}`;
    const TOP = `${half},${0}`;
    const RIGHT = `${end},${half}`;
    const BOTTOM = `${half},${end}`;

    buildOutGraph(0, half);
    buildOutGraph(half, 0);
    buildOutGraph(end, half);
    buildOutGraph(half, end);

    const topPaths = graph.dijkstra(TOP);
    const bottomPaths = graph.dijkstra(BOTTOM);
    const leftPaths = graph.dijkstra(LEFT);
    const rightPaths = graph.dijkstra(RIGHT);

    return {
      top: {
        top: Infinity,
        bottom: topPaths.get(BOTTOM) ?? Infinity,
        left: topPaths.get(LEFT) ?? Infinity,
        right: topPaths.get(RIGHT) ?? Infinity,
      },
      bottom: {
        top: bottomPaths.get(TOP) ?? Infinity,
        bottom: Infinity,
        left: bottomPaths.get(LEFT) ?? Infinity,
        right: bottomPaths.get(RIGHT) ?? Infinity,
      },
      left: {
        top: leftPaths.get(TOP) ?? Infinity,
        bottom: leftPaths.get(BOTTOM) ?? Infinity,
        left: Infinity,
        right: leftPaths.get(RIGHT) ?? Infinity,
      },
      right: {
        top: rightPaths.get(TOP) ?? Infinity,
        bottom: rightPaths.get(BOTTOM) ?? Infinity,
        left: rightPaths.get(LEFT) ?? Infinity,
        right: Infinity,
      },
    };
  }

  // Using the smaller maps' paths as the weights for traveling,
  // between nodes, we complete dijkstra's to find the shortest
  // paths between each of the middle edge nodes of all the
  // recursive maps. We return these new paths.
  private recursiveExpansion(
    maps: Map<string, string[]>,
    smallerMaps: Map<string, Paths>,
  ) {
    const recursiveDistances = new Map<string, Paths>();

    // All maps are the same size
    const end = maps.values().next().value!.length - 1;
    const half = end / 2;

    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;
    const directionWords: Direction[] = [
      "right",
      "left",
      "bottom",
      "top",
    ] as const;
    // Door positions
    const outerNodes = [
      `${end},${half}`,
      `${0},${half}`,
      `${half},${end}`,
      `${half},${0}`,
    ] as const;
    // One place behind the door. We need this so we also add the distance
    // of traveling within the final node.
    const mapExtensions = [
      `${end + 1},${half}`,
      `${-1},${half}`,
      `${half},${end + 1}`,
      `${half},${-1}`,
    ] as const;

    for (const [letter, recursive] of maps.entries()) {
      // Dijkstra's shortest path
      const dijkstra = (direction: Direction): Record<Direction, number> => {
        const distances = new Map<string, number>();
        const previous = new Map<string, string>();
        const que = new Map<string, number>();
        for (let i = 0; i <= end; i++) {
          for (let j = 0; j <= end; j++) {
            const node = `${i},${j}`;
            que.set(node, Infinity);
            distances.set(node, Infinity);
            previous.set(node, "");
          }
        }
        for (const mapExtension of mapExtensions) {
          que.set(mapExtension, Infinity);
          distances.set(mapExtension, Infinity);
          previous.set(mapExtension, "");
        }

        const startDirectionIndex = directionWords.indexOf(direction);
        const start = outerNodes[startDirectionIndex]!;
        previous.set(start, mapExtensions[startDirectionIndex]!);
        que.set(start, 0);
        distances.set(start, 0);

        while (que.size) {
          const [current] = que
            .entries()
            .reduce(
              (min: [string, number], curr: [string, number]) =>
                min[1] < curr[1] ? min : curr,
              ["", Infinity],
            );
          que.delete(current);

          const [x, y] = current.split(",").map((n) => parseInt(n)) as [
            number,
            number,
          ];
          const fromLetter = recursive[y]?.[x];
          const fromPrevious = previous
            .get(current)!
            .split(",")
            .map((n) => parseInt(n)) as [number, number];
          // Inverse the direction. For example, if prev -> curr was right, we are now on the left side of current
          const fromDirection =
            directionWords[
              directions.findIndex(
                ([xOff, yOff]) =>
                  fromPrevious[0] - xOff === x && fromPrevious[1] - yOff === y,
              )
            ];

          for (let i = 0; i < directions.length; i++) {
            const [xOff, yOff] = directions[i]!;
            const newX = x + xOff;
            const newY = y + yOff;
            const newNode = `${newX},${newY}`;

            const isMapExtension = mapExtensions.includes(
              newNode as (typeof mapExtensions)[number],
            );
            if (!isMapExtension) {
              if (newX < 0 || newX > end) continue;
              if (newY < 0 || newY > end) continue;
            }

            // Create the alternative cost. The current cost and the cost for traveling
            // within the current room to another side of that room. There is an additional
            // cost of 1 for traveling between rooms, (but our extensions do not count).
            const alternative =
              distances.get(current)! +
              (smallerMaps.get(fromLetter!)?.[fromDirection!]?.[
                directionWords[i]!
              ] ?? 0) +
              (isMapExtension ? 0 : 1);
            if (alternative < distances.get(newNode)!) {
              distances.set(newNode, alternative);
              que.set(newNode, alternative);
              previous.set(newNode, current);
            }
          }
        }

        // From the resulting distances, we can calculate the path between each middle edge
        const path: Record<Direction, number> = {
          top: Infinity,
          left: Infinity,
          right: Infinity,
          bottom: Infinity,
        };
        for (let i = 0; i < directions.length; i++) {
          if (i === startDirectionIndex) continue;
          const finalNode = mapExtensions[i]!;
          path[directionWords[i]!] = distances.get(finalNode)!;
        }
        return path;
      };

      // Get the shortest paths between each middle edge point
      const top = dijkstra("top");
      const bottom = dijkstra("bottom");
      const left = dijkstra("left");
      recursiveDistances.set(letter, {
        top,
        bottom,
        left,
        right: {
          top: top.right,
          bottom: bottom.right,
          left: left.right,
          right: Infinity,
        },
      });
    }
    return recursiveDistances;
  }
}