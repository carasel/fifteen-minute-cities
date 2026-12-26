import type { Network } from './network.ts';

/** Somewhere a search may begin: a network point, the place it belongs to, and time already spent. */
export interface Arrival {
  point: number;
  place: number;
  seconds: number;
}

export interface NearestResult {
  /** Seconds from each network point to its nearest place. Infinity if out of range. */
  seconds: Float64Array;
  /** Which place that is, or -1. */
  place: Int32Array;
}

/**
 * Finds the nearest place to every point in one pass, by spreading outwards
 * from all places together (Dijkstra's algorithm with many starting points).
 */
export function findNearest(network: Network, arrivals: readonly Arrival[], maxSeconds: number): NearestResult {
  const { linkStart, linkFrom, linkSeconds, points } = network;
  const seconds = new Float64Array(points.length).fill(Infinity);
  const place = new Int32Array(points.length).fill(-1);
  const queue = new Queue();

  const offer = (point: number, time: number, from: number) => {
    if (time > maxSeconds || time >= (seconds[point] as number)) return;
    seconds[point] = time;
    place[point] = from;
    queue.push(time, point);
  };
  for (const arrival of arrivals) offer(arrival.point, arrival.seconds, arrival.place);

  for (let next = queue.pop(); next; next = queue.pop()) {
    const [time, point] = next;
    if (time > (seconds[point] as number)) continue; // A quicker way was found since.
    for (let i = linkStart[point] as number; i < (linkStart[point + 1] as number); i++)
      offer(linkFrom[i] as number, time + (linkSeconds[i] as number), place[point] as number);
  }
  return { seconds, place };
}

/** A queue that always gives back the smallest key first (a binary heap). */
class Queue {
  private readonly keys: number[] = [];
  private readonly values: number[] = [];

  push(key: number, value: number) {
    const { keys, values } = this;
    let i = keys.length;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if ((keys[parent] as number) <= key) break;
      keys[i] = keys[parent] as number;
      values[i] = values[parent] as number;
      i = parent;
    }
    keys[i] = key;
    values[i] = value;
  }

  pop(): [number, number] | undefined {
    const { keys, values } = this;
    if (keys.length === 0) return undefined;
    const top: [number, number] = [keys[0] as number, values[0] as number];
    const key = keys.pop() as number;
    const value = values.pop() as number;
    const size = keys.length;
    if (size > 0) {
      let i = 0;
      for (;;) {
        let child = 2 * i + 1;
        if (child >= size) break;
        if (child + 1 < size && (keys[child + 1] as number) < (keys[child] as number)) child++;
        if ((keys[child] as number) >= key) break;
        keys[i] = keys[child] as number;
        values[i] = values[child] as number;
        i = child;
      }
      keys[i] = key;
      values[i] = value;
    }
    return top;
  }
}
