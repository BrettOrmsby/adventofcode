export class Queue<T> {
  private arr: T[] = [];
  private capacity: number;
  private front = 0;
  private length = 0;

  constructor(capacity?: number) {
    this.arr = Array.from({ length: capacity ?? 256 });
    this.capacity = capacity ?? 256;
  }

  public add(value: T) {
    if (this.length === this.capacity) {
      this.resize(this.capacity * 2);
    }
    const end = (this.front + this.length) % this.capacity;
    this.arr[end] = value;
    this.length++;
  }

  public remove() {
    if (this.length === 0) {
      return null;
    }
    const value = this.arr[this.front];
    this.front = (this.front + 1) % this.capacity;
    this.length--;
    return value;
  }

  public peek() {
    return this.length ? this.arr[this.front] : null;
  }

  public size() {
    return this.length;
  }

  private resize(newCapacity: number) {
    const nextArr: T[] = Array.from({ length: newCapacity });
    for (let i = 0; i < this.length; i++) {
      nextArr[i] = this.arr[(this.front + i) % this.capacity]!;
    }
    this.arr = nextArr;
    this.capacity = newCapacity;
    this.front = 0;
  }
}