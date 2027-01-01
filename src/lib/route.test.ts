import { describe, expect, it } from "vitest";

import { steerAround } from "~/lib/route";

const STEP = 0.3;

/** Walks toward a goal and says how close it got. */
function walk(
  solid: (x: number, z: number) => boolean,
  from: [number, number],
  to: [number, number],
) {
  const at = { x: from[0], z: from[1] };
  let detour = 0;
  for (let n = 0; n < 200; n += 1) {
    const x = to[0] - at.x;
    const z = to[1] - at.z;
    const away = Math.hypot(x, z);
    if (away < STEP) return away;
    const next = steerAround(solid, at, { x: x / away, z: z / away, detour });
    detour = next.detour;
    if (!solid(at.x + next.x * STEP, at.z)) at.x += next.x * STEP;
    if (!solid(at.x, at.z + next.z * STEP)) at.z += next.z * STEP;
  }
  return Math.hypot(to[0] - at.x, to[1] - at.z);
}

const box = (x: number, z: number) => Math.abs(x) < 1 && Math.abs(z) < 1;

describe("steerAround", () => {
  it("keeps a clear heading", () => {
    const heading = { x: 1, z: 0, detour: 0 };
    expect(steerAround(() => false, { x: 0, z: 0 }, heading)).toEqual(heading);
  });

  it("gets around a box that stands right in the way", () => {
    expect(walk(box, [0, 5], [0, -5])).toBeLessThan(STEP);
    expect(walk(box, [-5, 0.2], [5, 0])).toBeLessThan(STEP);
  });

  it("gets around a long wall", () => {
    const wall = (x: number, z: number) => x > -1 && x < 4 && Math.abs(z) < 0.5;
    expect(walk(wall, [1, 4], [1, -4])).toBeLessThan(STEP);
  });
});
