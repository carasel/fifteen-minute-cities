export type Pixels = [x: number, y: number];

/**
 * How far to nudge each icon so that none closer than `gap` hides another.
 * `fixed` is somewhere icons must also keep clear of, such as the pin.
 */
export function spread(points: readonly Pixels[], gap: number, fixed: readonly Pixels[] = []): Pixels[] {
  const moved = points.map(([x, y]): Pixels => [x, y]);
  for (let round = 0; round < 60; round++) {
    let settled = true;
    moved.forEach((a, i) => {
      const push = (b: Pixels, share: number, other?: Pixels) => {
        let [dx, dy] = [a[0] - b[0], a[1] - b[1]];
        let apart = Math.hypot(dx, dy);
        if (apart >= gap - 0.5) return;
        settled = false;
        if (apart < 0.01) {
          // Exactly on top of each other, so pick a direction, different for each icon.
          [dx, dy, apart] = [Math.cos(i * 2.4), Math.sin(i * 2.4), 1];
        }
        const step = ((gap - Math.min(apart, gap)) * share) / apart;
        a[0] += dx * step;
        a[1] += dy * step;
        if (other) {
          other[0] -= dx * step;
          other[1] -= dy * step;
        }
      };
      for (const b of moved.slice(i + 1)) push(b, 0.5, b);
      for (const b of fixed) push(b, 1);
    });
    if (settled) break;
  }
  return moved.map(([x, y], i) => [x - (points[i] as Pixels)[0], y - (points[i] as Pixels)[1]]);
}
