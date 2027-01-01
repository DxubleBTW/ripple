type Solid = (x: number, z: number) => boolean;

/** How far ahead to look. Longer than the biggest step a frame can take. */
const AHEAD = 0.35;
const TURNS = [0, 0.4, 0.8, 1.2, 1.6, 2, 2.4];

export type Heading = {
  x: number;
  z: number;
  /** Which way around an obstacle: 1, -1, or 0 when the route is clear. */
  detour: number;
};

/**
 * Turns a heading sideways until it clears whatever is in the way.
 * The side is picked once, so a route never flips back and forth.
 */
export function steerAround(
  solid: Solid,
  at: { x: number; z: number },
  { x, z, detour }: Heading,
): Heading {
  const room = (side: number) => {
    const steps = [0.7, 1.4, 2.1, 3, 4.2, 5.4];
    const first = steps.findIndex(
      (far) =>
        !solid(
          at.x - z * side * far + x * 0.9,
          at.z + x * side * far + z * 0.9,
        ),
    );
    return first < 0 ? steps.length : first;
  };
  let side = detour;
  for (const angle of TURNS) {
    if (angle > 0 && side === 0) side = room(1) <= room(-1) ? 1 : -1;
    const cos = Math.cos(angle * side);
    const sin = Math.sin(angle * side);
    const dx = x * cos - z * sin;
    const dz = x * sin + z * cos;
    if (solid(at.x + dx * AHEAD, at.z + dz * AHEAD)) continue;
    return { x: dx, z: dz, detour: angle === 0 ? 0 : side };
  }
  return { x, z, detour: side };
}
