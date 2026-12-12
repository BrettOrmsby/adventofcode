import { WeightedGraph, type Solution } from "../../common/index.ts";

interface RobotMap {
  graph: WeightedGraph<string>;
  robots: Set<string>;
  safes: Set<string>;
}

interface Point {
  x: number;
  y: number;
}
type PointNode = Point & {node: string};

export class Day10Year2026 implements Solution {
  // Start by building out a weighted graph of each region.
  // Use Dijkstra's to find the shortest path for each robot to each safe area.
  // Recurse though all the possibilities for a robot to travel to (there is
  // only ever 1 because they are walled off) and sum the lowest combination.
  // Multiply that sum with the product.
  first(input: string): number {
    let prod = 1;
    const maps = this.parseInput(input);

    for (const { robots, safes, graph } of maps) {
      // Measure the steps for each robot to travel to each graph
      const shortestPaths: Map<string, Map<string, number>> = new Map();
      robots.keys().forEach((robot) => {
        shortestPaths.set(robot, graph.dijkstra(robot));
      });

      // Minimize the robots to safe areas
      const selectPaths = (robots: string[], safes: Set<string>): number => {
        const [robot, ...rest] = robots;
        if (!robot) return 0;
        let min = Infinity;
        for (const safe of [...safes]) {
          if (shortestPaths.get(robot)!.get(safe) === Infinity) continue;
          safes.delete(safe);
          const res =
            shortestPaths.get(robot)!.get(safe)! + selectPaths(rest, safes);
          min = Math.min(min, res);
          safes.add(safe);
        }
        return min;
      };

      prod *= selectPaths([...robots], safes);
    }

    return prod;
  }

  // Parse the regions so the robot and safe areas are identified.
  // Since each robot or safe are on the same y-level, and there area
  // walls between them, a robot must travel to the safe at the same index
  // in their arrays.
  //
  // For each region, we create heuristics for the A* algorithm. We store all
  // flood-fill distances to each safe. The heuristic is the max distance One
  // robot is from its safe.
  //
  // We repeat though each region, using the A* algorithm to identify the fewest
  // steps it takes. The region is solved when the stringified robots array matches
  // the stringified safe areas array. We then multiply the product by those steps.
  second(input: string): number {
    let prod = 1;
    const maps = input.split("\n\n").map((input) => {
      const robots: Point[] = [];
      const safes: Point[] = [];
      const region = input.split("\n");
      for (let y = 0; y < region.length; y++) {
        for (let x = 0; x < region[y]!.length; x++) {
          if (region[y]![x] === "@") {
            robots.push({ x, y });
          } else if (region[y]![x] === "S") {
            safes.push({ x, y });
          }
        }
      }
      return {
        robots,
        safes,
        region,
      };
    });

    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;

    const createHeuristics = (region: string[], safes: Point[]) =>
      safes.map((safe) => {
        const toKey = (point: Point) => `${point.x},${point.y}`;
        const fromKey = (key: string): Point => {
          const numbers = key.split(",");
          return { x: parseInt(numbers[0]!), y: parseInt(numbers[1]!) };
        };
        let steps = 1;
        let que: string[] = [toKey(safe)];
        let heuristic = new Map<string, number>();
        heuristic.set(que[0]!, 0);
        let nextQue: string[] = [];
        while (que.length) {
          const bot = fromKey(que.pop()!);

          for (const [xOff, yOff] of directions) {
            const newPos = { x: bot.x + xOff, y: bot.y + yOff };
            if (region[newPos.y]![newPos.x] === "#") continue;
            const newKey = toKey(newPos);
            if (!heuristic.has(newKey)) {
              heuristic.set(newKey, steps);
              nextQue.push(newKey);
            }
          }
          if (que.length === 0) {
            que = nextQue;
            nextQue = [];
            steps++;
          }
        }
        return heuristic;
      });

    for (const { region, robots, safes } of maps) {
      const safesAnswer = JSON.stringify(safes);
      const heuristics = createHeuristics(region, safes);
      const heuristic = (bots: Point[]): number =>
        Math.max(
          0,
          ...bots.map((bot, i) => heuristics[i]!.get(`${bot.x},${bot.y}`)!),
        );

      const start = JSON.stringify(robots);
      let que = new Map<string, number>();
      const costSoFar = new Map<string, number>();
      costSoFar.set(start, 0);
      que.set(start, heuristic(robots));

      while (que.size) {
        const [current] = que
          .entries()
          .reduce(
            (min: [string, number], curr: [string, number]) =>
              min[1] < curr[1] ? min : curr,
            ["", Infinity],
          );
        que.delete(current);
        const robots = JSON.parse(current as string) as Point[];
        if (current === safesAnswer) {
          prod *= costSoFar.get(current)!;
          break;
        }

        for (const [xOff, yOff] of directions) {
          const newBots = robots.map((bot) => ({ ...bot }));
          for (const robot of newBots) {
            const newX = robot.x + xOff;
            const newY = robot.y + yOff;
            if (region[newY]![newX] !== "#") {
              robot.x = newX;
              robot.y = newY;
            }
          }
          const key = JSON.stringify(newBots);
          const newCost = (costSoFar.get(current!) ?? 0) + 1;
          if (!costSoFar.has(key) || newCost < costSoFar.get(key)!) {
            costSoFar.set(key, newCost);
            que.set(key, newCost + heuristic(newBots));
          }
        }
      }
    }

    return prod;
  }

  private parseInput(input: string): RobotMap[] {
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;

    const buildOutGraph = (
      map: RobotMap,
      region: string[],
      x: number,
      y: number,
      visited: Set<string>,
    ) => {
      const node = `${x},${y}`;
      const stack: PointNode[] = [{ x, y, node }];
      visited.add(node);
      map.graph.addNode(node);

      const isWall = (x: number, y: number) => region[y]![x] === "#";
      const isNode = (x: number, y: number) => {
        if (isWall(x, y)) return false;
        // @ and S are nodes
        if (region[y]![x] !== "#" && region[y]![x] !== ".") return true;

        // If there are 3 walls surrounding, it is a node
        const surroundingWallsCount = directions
          .map(([xOff, yOff]) => (isWall(x + xOff, y + yOff) ? 1 : 0))
          .reduce((sum, curr) => sum + curr, 0 as number);
        if (surroundingWallsCount >= 3) return true;

        // If there is a continuation in both x and y directions, it is a node
        const hasXContinuation = !isWall(x - 1, y) || !isWall(x + 1, y);
        const hasYContinuation = !isWall(x, y - 1) || !isWall(x, y + 1);
        if (hasXContinuation && hasYContinuation) return true;

        return false;
      };

      while (stack.length) {
        const { x, y, node } = stack.pop()!;
        if (region[y]![x] === "S") {
          map.safes.add(node);
        } else if (region[y]![x] === "@") {
          map.robots.add(node);
        }

        for (const [xOff, yOff] of directions) {
          let length = 1;
          if (isWall(x + xOff * length, y + yOff * length)) continue;
          if (visited.has(`${x + xOff * length},${y + yOff * length}`))
            continue;

          while (!isNode(x + xOff * length, y + yOff * length)) {
            visited.add(`${x + xOff * length},${y + yOff * length}`);
            length += 1;
          }

          const endX = x + xOff * length;
          const endY = y + yOff * length;

          const endNode = `${endX},${endY}`;
          map.graph.addNode(endNode);
          map.graph.addUndirectedEdge(endNode, node, length);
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

    return input.split("\n\n").map((input) => {
      const map: RobotMap = {
        graph: new WeightedGraph<string>(),
        robots: new Set(),
        safes: new Set(),
      };
      const rows = input.split("\n");

      const visited = new Set<string>();
      // Sections in the region are walled off from each other, so
      // we need to also expand the graph to each unvisited section
      for (let i = 1; i < rows.length - 1; i++) {
        for (let j = 1; j < rows[i]!.length; j++) {
          if (rows[i]![j] !== "#" && !visited.has(`${j},${i}`))
            buildOutGraph(map, rows, j, i, visited);
        }
      }
      return map;
    });
  }
}

/**import { WeightedGraph, type Solution } from "../../common/index.ts";

interface RobotMap {
  graph: WeightedGraph<string>;
  robots: Set<string>;
  safes: Set<string>;
}

interface PointNode {
  x: number;
  y: number;
  node: string;
}

interface Point {
  x: number;
  y: number;
}

export class Day10Year2026 implements Solution {
  first(input: string): number {
    let prod = 1;
    const maps = this.parseInput(input);

    const shortestPaths: Map<string, Map<string, number>> = new Map();
    for (const { robots, safes, graph } of maps) {
      // Measure the steps for each robot to travel to each graph
      robots.keys().forEach((robot) => {
        shortestPaths.set(robot, graph.dijkstra(robot));
      });

      // Minimize the robots to safe areas
      const selectPaths = (robots: string[], safes: Set<string>): number => {
        const [robot, ...rest] = robots;
        if (!robot) return 0;
        let min = Infinity;
        for (const safe of [...safes]) {
          if (shortestPaths.get(robot)!.get(safe) === Infinity) continue;
          safes.delete(safe);
          const res =
            shortestPaths.get(robot)!.get(safe)! + selectPaths(rest, safes);
          min = Math.min(min, res);
          safes.add(safe);
        }
        return min;
      };
      prod *= selectPaths([...robots], safes);
    }
    return prod;
  }

  second(input: string): number {
    // 1894546368
    // 43057872 * number 2 < 44
    //     input = `#########################################################################
    // #@....#@....#@....#@..#.#@#...#@....#@....#@..#.#@....#@..#.#@#.#.#@....#
    // #####.#####.###.#.#.###.#.#.#.#.#####.#.#.#.#.#.#####.#.###.#.#.#.#.#####
    // #.....#.....#...#.#...#.#.#.#.#.....#.#.#.#.#...#...#.#.#...#.#...#.....#
    // #.#####.###.#.###.###.#.#.###.#.###.###.#.#.###.#.#.#.#.#.#.#.###.#####.#
    // #....S#...#S#...#S#....S#....S#...#S#...#S#...#S#.#..S#...#S#....S#....S#
    // #########################################################################`
    //     input = `###################
    // #@#...#@....#@....#
    // #.#.#.#.###.#.#####
    // #...#.#.#.#.#.#...#
    // #.#####.#.#.#.#.#.#
    // #....S#...#S#...#S#
    // ###################`
    let prod = 1;
    const maps = input.split("\n\n").map((input) => {
      const robots: Point[] = [];
      const safes: Point[] = [];
      const region = input.split("\n");
      for (let y = 0; y < region.length; y++) {
        for (let x = 0; x < region[y]!.length; x++) {
          if (region[y]![x] === "@") {
            robots.push({ x, y });
          } else if (region[y]![x] === "S") {
            safes.push({ x, y });
          }
        }
      }
      return {
        robots,
        safes: JSON.stringify(safes),
        region,
      };
    });

    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const;

    for (const { region, robots, safes } of maps) {
      const safesJSON = JSON.parse(safes) as Point[];
      // TODO: can I cache the individual huristics/make a master mapping with one flooding?
      const heuristic = (bots: Point[]): number =>
        Math.max(
          0,
          ...bots.map((bot, i) => {
            // Flood fill
            const toKey = (point: Point) => `${point.x},${point.y}`;
            const fromKey = (key: string): Point => {
              const numbers = key.split(",");
              return { x: parseInt(numbers[0]!), y: parseInt(numbers[1]!) };
            };
            let steps = 0;
            let que: string[] = [toKey(bot)];
            let visited = new Set<string>(que[0]!);
            let nextQue: string[] = [];
            while (que.length) {
              const bot = fromKey(que.pop()!);
              if (bot.x === safesJSON[i]!.x && bot.y === safesJSON[i]!.y)
                return steps;

              for (const [xOff, yOff] of directions) {
                const newPos = { x: bot.x + xOff, y: bot.y + yOff }
                if (region[newPos.y]![newPos.x] === "#") continue;
                const newKey = toKey(newPos);
                if (!visited.has(newKey)) {
                  visited.add(newKey);
                  nextQue.push(newKey);
                }
              }
              if (que.length === 0) {
                que = nextQue;
                nextQue = [];
                steps++;
              }
            }
            return steps;
          }),
        );
      const start = JSON.stringify(robots);
      let que = new Map<string, number>();
      const costSoFar = new Map<string, number>();
      const cameFrom = new Map<string, string>();
      cameFrom.set(start, "");
      costSoFar.set(start, 0);
      que.set(start, heuristic(robots));

      while (que.size) {
        const [current] = que
          .entries()
          .reduce(
            (min: [string, number], curr: [string, number]) =>
              min[1] < curr[1] ? min : curr,
            ["", Infinity],
          );
        que.delete(current);
        const robots = JSON.parse(current as string) as Point[];
        if (current === safes) {
          console.log("One term: ", costSoFar.get(current));
          prod *= costSoFar.get(current)!;
          break;
        }

        for (const [xOff, yOff] of directions) {
          const newBots = robots.map((bot) => ({ ...bot }));
          for (const robot of newBots) {
            const newX = robot.x + xOff;
            const newY = robot.y + yOff;
            if (region[newY]![newX] !== "#") {
              robot.x = newX;
              robot.y = newY;
            }
          }
          const key = JSON.stringify(newBots);
          const newCost = (costSoFar.get(current!) ?? 0) + 1;
          if (!costSoFar.has(key) || newCost < costSoFar.get(key)!) {
            costSoFar.set(key, newCost);
            que.set(key, newCost + heuristic(newBots));
            cameFrom.set(key, current!);
          }
        }
      }
    }

    return prod;
  }

  private parseInput(input: string): RobotMap[] {
    return input.split("\n\n").map((input) => {
      const map: RobotMap = {
        graph: new WeightedGraph<string>(),
        robots: new Set(),
        safes: new Set(),
      };
      const rows = input.split("\n");
      const directions = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const;

      const visited = new Set<string>();
      for (let i = 1; i < rows.length - 1; i++) {
        for (let j = 1; j < rows[i]!.length; j++) {
          if (rows[i]![j] !== "#" && !visited.has(`${j},${i}`))
            buildOutGraph(map, j, i, visited);
        }
      }

      function buildOutGraph(
        map: RobotMap,
        x: number,
        y: number,
        visited: Set<string>,
      ) {
        const node = `${x},${y}`;
        const stack: PointNode[] = [{ x, y, node }];
        visited.add(node);
        map.graph.addNode(node);

        const isWall = (x: number, y: number) => rows[y]![x] === "#";
        const isNode = (x: number, y: number) => {
          if (isWall(x, y)) return false;

          // All numbers are nodes
          if (rows[y]![x] !== "#" && rows[y]![x] !== ".") return true;

          // If there are 3 walls surrounding, it is a node
          const surroundingWallsCount = directions
            .map(([xOff, yOff]) => (isWall(x + xOff, y + yOff) ? 1 : 0))
            .reduce((sum, curr) => sum + curr, 0 as number);
          if (surroundingWallsCount >= 3) return true;

          // If there is a continuation in both x and y directions, it is a node
          const hasXContinuation = !isWall(x - 1, y) || !isWall(x + 1, y);
          const hasYContinuation = !isWall(x, y - 1) || !isWall(x, y + 1);
          if (hasXContinuation && hasYContinuation) return true;

          return false;
        };

        while (stack.length) {
          const { x, y, node } = stack.pop()!;
          if (rows[y]![x] === "S") {
            map.safes.add(node);
          } else if (rows[y]![x] === "@") {
            map.robots.add(node);
          }

          for (const [xOff, yOff] of directions) {
            let length = 1;
            if (isWall(x + xOff * length, y + yOff * length)) continue;
            if (visited.has(`${x + xOff * length},${y + yOff * length}`))
              continue;

            while (!isNode(x + xOff * length, y + yOff * length)) {
              visited.add(`${x + xOff * length},${y + yOff * length}`);
              length += 1;
            }

            const endX = x + xOff * length;
            const endY = y + yOff * length;

            const endNode = `${endX},${endY}`;
            map.graph.addNode(endNode);
            map.graph.addUndirectedEdge(endNode, node, length);
            visited.add(endNode);
            stack.push({
              x: endX,
              y: endY,
              node: endNode,
            });
          }
        }
      }
      return map;
    });
  }
}
 */