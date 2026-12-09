export interface Solution {
  first(input: string): number | string | Promise<number | string>;
  second(input: string): number | string | Promise<number | string>;
}
