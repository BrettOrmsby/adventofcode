import { join } from "node:path";
import { readFile } from "node:fs/promises";
import { type Solution } from "./solution.ts";
import { exit } from "node:process";

export async function loadInput(year: number, day: number): Promise<string> {
  const dayFileName = `day${day.toString().padStart(2, "0")}.txt`;
  const solutionPath = join(
    __dirname,
    "..",
    "..",
    "data",
    year.toString(),
    dayFileName,
  );
  try {
    return (await readFile(solutionPath)).toString();
  } catch {
    console.error("Problem does not exist");
    exit(-1);
  }
}

export async function loadSolution(year: number, day: number) {
  const dayFileName = `day${day.toString().padStart(2, "0")}.ts`;
  const solutionPath = join(
    __dirname,
    "..",
    "solutions",
    year.toString(),
    dayFileName,
  );
  const dynamicImport = await import(solutionPath);
  const className = `Day${day.toString().padStart(2, "0")}Year${year}`;
  return new dynamicImport[className]() as Solution;
}
