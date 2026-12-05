import { type Solution } from "../../common/index.ts";

type Button = (current: number) => number;

export class Day05Year2026 implements Solution {
  // Parse the input into an array of buttons, functions that take
  // the display number as input and output the new display number.
  // Loop through each way to press up to 3 buttons and add the result
  // to a set. Sum the values in the set.
  first(input: string): number {
    const buttons = this.parseInput(input);
    const results = new Set<number>();

    results.add(0); // Press no buttons
    for (const button1 of buttons) {
      results.add(button1(0)); // Press 1 button
      for (const button2 of buttons) {
        results.add(button1(button2(0))); // Press 2 buttons
        for (const button3 of buttons) {
          results.add(button1(button2(button3(0)))); // Press 3 buttons
        }
      }
    }
    return results.values().reduce((sum, num) => sum + num, 0);
  }

  // Using the same parsed input as part 1, complete a DFS to
  // add all the display states that are 4 digets or less to a set.
  // Sum the results at the end.
  second(input: string): number {
    const buttons = this.parseInput(input);
    let results = new Set<number>(buttons.map((button) => button(0)));
    results.add(0); // No buttons pressed
    const displays = [...results];
    while (displays.length) {
      const display = displays.pop()!;
      for (const button of buttons) {
        const result = button(display);
        if (result <= 9999 && !results.has(result)) {
          results.add(result);
          displays.push(result);
        }
      }
    }
    return results.values().reduce((sum, num) => sum + num, 0);
  }

  // Parse the input into an array of buttons, functions that
  // take a display as input and output the new display.
  private parseInput(input: string): Button[] {
    const numberRegex = /\[(\d+)\]/;
    const replaceRegex = /(\d+)->(\d+)/;
    const multiplyRegex = /\[\*(\d+)\]/;
    const divideRegex = /\[\/(\d+)\]/;

    return input.split(" ").map((raw: string): Button => {
      if (raw.includes("bksp"))
        return (value: number) => Math.floor(value / 10);

      if (raw.includes("oct"))
        return (value: number) => parseInt(value.toString(8));

      let number = numberRegex.exec(raw);
      if (number) {
        const toAdd = parseInt(number[1]!);
        return (value: number) => value * 10 + toAdd;
      }

      let replace = replaceRegex.exec(raw);
      if (replace) {
        const [_, search, replaceWith] = replace;
        return (value: number) =>
          parseInt(value.toString().replaceAll(search!, replaceWith!));
      }

      let multiply = multiplyRegex.exec(raw);
      if (multiply) {
        const toMultiply = parseInt(multiply[1]!);
        return (value: number) => value * toMultiply;
      }

      let divide = divideRegex.exec(raw);
      if (divide) {
        const toDivide = parseInt(divide[1]!);
        return (value: number) => Math.floor(value / toDivide);
      }

      throw "Not a valid instruction.";
    });
  }
}
