import { permute, type Solution } from "../../common/index.ts";

type Letter = "r" | "o" | "y" | "g" | "b" | "v";
export class Day02Year2026 implements Solution {
  // Use a map representing the distance between each letter and
  // loop though the input summing the distances traveled.
  first(input: string): number {
    return this.distance(input.split("") as Letter[]);
  }

  // Get the counts of all letters. Find out the best way to reorder 1 of each
  // occurring letter starting with 'r'. The result is the distance traveled
  // between all the r's, plus the largest distance found between 1 of each other
  // occurring letter, plus the distance between 2 identical letters (6) times The
  // number of remaining letter.
  second(input: string): number {
    // Get the counts of the letters
    const counts = input.split("").reduce((counts, letter) => {
      counts.set(letter as Letter, (counts.get(letter as Letter) ?? 0) + 1);
      return counts;
    }, new Map<Letter, number>());

    // Need to find all ways to order the letters to get the greatest distance
    // 'r' will be first, so it is left out.
    // All letters that don't occure in the input are left out by default.
    let permuteLetters = counts.keys().filter((letter) => letter != "r");

    // Get the largest distance permutation
    const { permutation, dist: largestDist } = permute([...permuteLetters])
      .map((permutation) => ({ permutation, dist: this.distance(permutation) }))
      .reduce((max, curr) => (max.dist < curr.dist ? curr : max), {
        dist: -1,
        permutation: [],
      });

    // Sum the total distance of all the 'r's, the greatest distance between all the letters,
    // and the distance between each repeating letter
    let distance =
      counts.get("r")! * 6 +
      largestDist +
      permutation.reduce(
        (dist, letter) => dist + 6 * (counts.get(letter)! - 1),
        0,
      );

    return distance;
  }

  private distance(input: Letter[]) {
    const distanceBetween: Record<Letter, Record<Letter, number>> = {
      r: { r: 6, o: 1, y: 2, g: 3, b: 4, v: 5 },
      o: { r: 5, o: 6, y: 1, g: 2, b: 3, v: 4 },
      y: { r: 4, o: 5, y: 6, g: 1, b: 2, v: 3 },
      g: { r: 3, o: 4, y: 5, g: 6, b: 1, v: 2 },
      b: { r: 2, o: 3, y: 4, g: 5, b: 6, v: 1 },
      v: { r: 1, o: 2, y: 3, g: 4, b: 5, v: 6 },
    };

    let prev: Letter = "r";
    let dist = 0;
    for (const letter of input) {
      dist += distanceBetween[prev][letter];
      prev = letter;
    }
    return dist;
  }
}
