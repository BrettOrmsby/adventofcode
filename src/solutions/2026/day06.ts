import { Graph, Queue, type Solution } from "../../common/index.ts";

export class Day06Year2026 implements Solution {
  // Repeat through each layer of the graph from the outside
  // (nodes that have fewer than 4 connections), removing the layer.
  // The final node remaining is the center.
  first(input: string): string {
    const graph = this.parseInput(input);
    while (graph.getNodes().length > 1) {
      const layer: string[] = [];
      for (const node of graph.getNodes()) {
        if (graph.outEdges(node).length < 4) {
          layer.push(node);
        }
      }
      layer.forEach((n) => graph.removeNode(n));
    }
    return graph.getNodes()[0] ?? "Failed";
  }

  // Try to trilaterate the position of node 2026.
  // While that fails to produce one point, go through
  // the graph nodes that are not know and try to trilaterate
  // their positions one by one. If any trilateration produced one position,
  // add it to the known positions and retry the 2026 trilateration.
  //
  // To Trilaterate a node, we first get the distance from that node
  // to every other node. Then we pick one known position and repeat with
  // every position that has a distance from it equal to the distance
  // between that known node and the trilateration node. For each
  // we check if the distance between it and all other known node positions
  // match. If it does, then this position is one possible position for the
  // trilateration node. We return all possible positions.
  //
  // In the program, we also store the possible positions so we don't have to
  // find them all again if we are looking at the same node we tried to trilaterate
  // in the past. Instead, we just filter its old possible positions with the
  // new known locations.
  second(input: string): string {
    const graph = this.parseInput(input);
    const knownPositions = new Map<string, [number, number]>();
    knownPositions.set("1", [47, 30]);
    knownPositions.set("2", [29, 59]);
    knownPositions.set("3", [56, 35]);

    const possiblePositions = new Map<string, Set<string>>();
    const distances = new Map<string, Map<string, number>>();

    // Use BFS to populate the distances map with all distances from
    // the node to every other node in the graph
    const findDistancesFrom = (node: string) => {
      if (distances.has(node)) return;
      const distanceFromNode = new Map<string, number>()

      const que = new Queue<string>();
      que.add(node)
      let layers = 0;
      while (que.size()) {
        layers++;
        let layerSize = que.size();
        for (let i = 0; i < layerSize; i++) {
          const n = que.remove()!;
          for (const nextLayerNode of graph.outEdges(n)) {
            if (distanceFromNode.has(nextLayerNode)) continue;
            que.add(nextLayerNode);
            distanceFromNode.set(nextLayerNode, layers);
          }
        }
      }
      distances.set(node, distanceFromNode);
    };

    // Trilaterate
    const lightMatchesDistance = (
      [lightX, lightY]: readonly [number, number],
      distance: number,
      [baseX, baseY]: readonly [number, number],
    ): boolean =>
       Math.abs(baseX - lightX) + Math.abs(baseY - lightY) === distance;

    const knownPositionsMatch = (node: string, [x, y]: [number, number]) =>
      knownPositions
        .entries()
        .every(([knownNode, pos]) =>
          lightMatchesDistance(
            [x, y],
            distances.get(node)!.get(knownNode)!,
            pos,
          ),
        );

    const trilaterate = (node: string): Set<string> => {
      findDistancesFrom(node);

      // If we already have a list of possible positions, just run through it
      // with all the known positions (including the new ones)
      if (possiblePositions.get(node)) {
        for (const possiblePosition of possiblePositions.get(node)!.keys()) {
          const [x, y] = possiblePosition
            .split(",")
            .map((val) => parseInt(val)) as [number, number];
          if (!knownPositionsMatch(node, [x, y]))
            possiblePositions.get(node)!.delete(possiblePosition);
        }
        return possiblePositions.get(node)!;
      }

      // Need to find all possible positions by picking the first known
      // point and looking around it equal to the distance to the target node.
      // For each of these points, check that the point also matches its node
      // distance to each of the other known positions.
      const possibleNodePositions = new Set<string>();
      const basePoint = knownPositions.get("1")!;
      const baseDistance = distances.get(node)!.get("1")!;
      for (let xOffset = 0; xOffset < baseDistance; xOffset++) {
        const yOffset = baseDistance - xOffset;
        const positions: [number, number][] = [
          [basePoint[0] + xOffset, basePoint[1] + yOffset],
          [basePoint[0] - xOffset, basePoint[1] + yOffset],
          [basePoint[0] + xOffset, basePoint[1] - yOffset],
          [basePoint[0] - xOffset, basePoint[1] - yOffset],
        ];
        for (const [x, y] of positions) {
          if (knownPositionsMatch(node, [x, y]))
            possibleNodePositions.add(`${x},${y}`);
        }
      }
      possiblePositions.set(node, possibleNodePositions);
      return possibleNodePositions;
    };

    // Try to trilaterate the position of 2026. While that fails,
    // go through the graph nodes that are not know and try to trilaterate
    // their positions one by one. If any trilateration produced one position,
    // add it to the known positions and retry the 2026 trilateration.
    while (trilaterate("2026").size > 1) {
      for (const node of graph.getNodes()) {
        if (!knownPositions.has(node)) {
          const result = trilaterate(node);
          if (result.size === 1) {
            const pos = result
              .keys()
              .next()
              .value!.split(",")
              .map((val) => parseInt(val)) as [number, number];
            knownPositions.set(node, pos);
            if (trilaterate("2026").size === 1)
              return possiblePositions.get("2026")!.keys().next().value!;
          }
        }
      }
    }

    // Lucky us, we found the point without needing any further trilateration
    return possiblePositions.get("2026")!.keys().next().value!;
  }

  private parseInput(input: string) {
    const graph = new Graph<string>();
    input.split("\n").forEach((line) => {
      const [common, ...others] = line.split(/-|,/g);
      for (const node of others) {
        graph.addUndirectedEdge(common!, node);
      }
    });
    return graph;
  }
}