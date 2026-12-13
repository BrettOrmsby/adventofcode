// Based on this priority que: https://github.com/amejiarosario/dsa.js-data-structures-algorithms-javascript/blob/master/src/data-structures/heaps/heap.js
type Entry<T> = {
  value: T;
  priority: number;
};
export class PriorityQueue<T> {
  private heap: Entry<T>[] = [];

  public add(value: T, priority: number) {
    this.heap.push({ value, priority });
    this.bubbleUp();
  }

  public remove(index = 0) {
    if (!this.heap.length) {
      return null;
    }
    this.swap(index, this.heap.length - 1);

    const value = this.heap.pop()!;
    this.bubbleDown(index);
    return value.value;
  }

  public updateOrAdd(value: T, priority: number) {
    const i = this.heap.findIndex((entry) => entry.value === value);
    if (i === -1) this.add(value, priority);
    else {
      const old = this.heap[i]!.priority;
      this.heap[i]!.priority = priority;
      if (priority > old) this.bubbleDown(i);
      else this.bubbleUp(i);
    }
  }

  public size() {
    return this.heap.length;
  }

  peek() {
    return this.heap[0] ?? null;
  }

  private bubbleUp(index?: number) {
    index ??= this.heap.length - 1;
    const parent = (i: number) => Math.ceil(i / 2) - 1;
    while (
      parent(index) >= 0 &&
      this.heap[parent(index)]!.priority > this.heap[index]!.priority
    ) {
      this.swap(parent(index), index);
      index = parent(index);
    }
  }

  private bubbleDown(index = 0) {
    let curr = index;
    const left = (i: number) => 2 * i + 1;
    const right = (i: number) => 2 * i + 2;
    const getTopChild = (i: number) =>
      right(i) < this.heap.length &&
      this.heap[left(i)]!.priority > this.heap[right(i)]!.priority
        ? right(i)
        : left(i);

    while (
      left(curr) < this.heap.length &&
      this.heap[curr]!.priority > this.heap[getTopChild(curr)]!.priority
    ) {
      const next = getTopChild(curr);
      this.swap(curr, next);
      curr = next;
    }
  }
  private swap(i1: number, i2: number) {
    [this.heap[i1], this.heap[i2]] = [this.heap[i2]!, this.heap[i1]!];
  }
}