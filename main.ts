import { parseArgs as utilParseArgs } from "util";
import { exit } from "node:process";
import { loadInput, loadSolution } from "./src/common/index.ts";
import { type Solution } from "./src/common/solution.ts";

const { year, day } = parseArgs();
run(year, day);

interface CLIArguments {
  year: number;
  day: number;
}

function parseArgs(): CLIArguments {
  try {
    const { values, positionals } = utilParseArgs({
      args: Bun.argv,
      options: {
        year: {
          type: "string",
        },
        y: {
          type: "string",
        },
        day: {
          type: "string",
        },
        d: {
          type: "string",
        },
      },
      allowPositionals: true,
    });
    const year = Number(values.year || values.y || positionals[2] || -1);
    const day = Number(values.day || values.d || positionals[3] || -1);
    return { year, day };
  } catch {
    console.error("Invalid arguments");
    exit(-1);
  }
}

async function run(year: number, day: number) {
  console.log(`Running solution for year ${year} day ${day}`);
  const input = await loadInput(year, day);
  let daySolution: Solution | null = null;
  try {
    daySolution = await loadSolution(year, day);
  } catch {
    console.log(`The challenge ${year} day ${day} does not exist.`);
    exit(0);
  }

  console.time("first");
  console.log(await daySolution.first(input));
  console.timeEnd("first");

  console.time("second");
  console.log(await daySolution.second(input));
  console.timeEnd("second");
}
