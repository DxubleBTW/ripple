import * as T from "three";

import {
  addPerson,
  Block,
  canvasTexture,
  makeCanvas,
  PAINT,
  words,
} from "~/app/_components/scene/blocks";
import { Kit } from "~/app/_components/scene/people";
import type { Stage } from "~/app/_components/scene/world";
import type { Category } from "~/lib/categories";
import { randomLook, seeded } from "~/lib/looks";

type Spot = [number, number];
/** Radius of the loop road. */
export const ROAD = 18.6;
/** Where people stand for each kind of help. */
export const SPOTS: Record<Category, Spot[]> = {
  ride: [
    [6.2, 7.1],
    [10.2, 7.3],
    [12.6, 3],
  ],
  tutoring: [
    [-7.6, -1.7],
    [-4.2, -2.4],
    [3.2, -2.6],
  ],
  textbook: [
    [-2.6, 2.6],
    [2.8, 3.4],
    [-11.6, -1.4],
  ],
  notes: [
    [-4.6, 8.2],
    [-5.1, 4.4],
    [-1.6, 11],
  ],
  other: [
    [6.4, -3.2],
    [10.6, -3.4],
    [2.4, 10.6],
  ],
};
/** Solid areas: x, z, half width, half depth. */
export const WALLS = [
  [-8, -7.4, 4.4, 3.6],
  [5.5, -7.6, 2.1, 2.6],
  [10.4, -7.3, 2.1, 2.5],
  [-9.6, 6.8, 3.2, 2.7],
  [0, 0, 1.7, 1.7],
  // Benches
  [-4.9, -1.5, 0.5, 0.5],
  [4.9, -1.3, 0.5, 0.5],
  [-2.2, 12.4, 0.2, 0.7],
  [2.2, -4.9, 0.7, 0.2],
  // Parked cars
  [4.88, 4.65, 0.7, 1.2],
  [8.4, 4.65, 0.7, 1.2],
  [11.9, 4.65, 0.7, 1.2],
  [6.64, 9.3, 0.7, 1.2],
  [10.16, 9.3, 0.7, 1.2],
] as const;
/** Paths, road, parking and leaves, painted on one sheet. */
function ground() {
  const n = 2048,
    { canvas: c, pen: g } = makeCanvas(n, n),
    k = n / 64,
    X = (v: number) => n / 2 + v * k,
    r = seeded(12);
  g.fillStyle = "#d8c5a8";
  g.fillRect(0, 0, n, n);
  for (let i = 0; i < 64; i += 2) {
    g.fillStyle = "#d1bc9c";
    g.fillRect(0, i * k, n, k);
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = ["#c6ad88", "#e3d3b9", "#bfa47e"][i % 3]!;
    g.fillRect(r() * n, r() * n, 2, 5);
  }
  const ring = (R: number, w: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = w * k;
      g.beginPath();
      g.arc(n / 2, n / 2, R * k, 0, 7);
      g.stroke();
    },
    bar = (w: number, col: string) => {
      g.fillStyle = col;
      g.fillRect(X(-w / 2), X(-17), w * k, 34 * k);
      g.fillRect(X(-17), X(-w / 2), 34 * k, w * k);
    };
  ring(ROAD, 4, "#eadfce");
  bar(2.3, "#a8937a");
  ring(4.2, 2.9, "#a8937a");
  bar(2, "#f3e9db");
  ring(4.2, 2.6, "#f3e9db");
  g.fillStyle = "#f3e9db";
  g.fillRect(X(-13), X(-4), 9.6 * k, 2.4 * k);
  g.fillRect(X(-7), X(3.2), 5.2 * k, 7.4 * k);
  g.fillRect(X(3), X(-5), 10 * k, 2.2 * k);
  g.fillStyle = "#f3e9db";
  g.beginPath();
  g.arc(n / 2, n / 2, 5.4 * k, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(120,84,60,.2)";
  g.lineWidth = 1.5;
  for (let R = 1.9; R < 5.4; R += 0.55) {
    g.beginPath();
    g.arc(n / 2, n / 2, R * k, 0, 7);
    g.stroke();
    const m = Math.round(R * 9);
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.283 + R;
      g.beginPath();
      g.moveTo(n / 2 + Math.cos(a) * R * k, n / 2 + Math.sin(a) * R * k);
      g.lineTo(
        n / 2 + Math.cos(a) * (R + 0.55) * k,
        n / 2 + Math.sin(a) * (R + 0.55) * k,
      );
      g.stroke();
    }
  }
  for (let i = -17; i < 17; i += 0.8) {
    if (Math.abs(i) < 5.4) continue;
    g.beginPath();
    g.moveTo(X(-1), X(i));
    g.lineTo(X(1), X(i));
    g.moveTo(X(i), X(-1));
    g.lineTo(X(i), X(1));
    g.stroke();
  }
  ring(ROAD, 2.9, "#2b2630");
  g.setLineDash([k * 0.9, k * 0.9]);
  ring(ROAD, 0.1, "#f3e9db");
  g.setLineDash([]);
  g.fillStyle = "#2b2630";
  g.fillRect(X(3.6), X(3.1), 10.2 * k, 8 * k);
  g.fillRect(X(11), X(6.2), 6 * k, 2.4 * k);
  g.fillStyle = "#f3e9db";
  for (let i = 0; i < 6; i++)
    for (const z of [3.5, 8.3])
      g.fillRect(X(4 + i * 1.76), X(z), 0.09 * k, 2.3 * k);
  for (let i = 0; i < 2600; i++) {
    const a = r() * 6.283,
      R = Math.sqrt(r()) * 30;
    g.fillStyle = [PAINT.crimson, PAINT.deep, PAINT.rust, "#e08a3c"][i % 4]!;
    g.save();
    g.translate(X(Math.sin(a) * R), X(Math.cos(a) * R));
    g.rotate(r() * 6);
    g.globalAlpha = 0.55;
    g.fillRect(0, 0, 5, 3);
    g.restore();
  }
  const t = canvasTexture(c);
  const m = new T.Group(),
    a = new T.Mesh(
      new T.PlaneGeometry(64, 64),
      new T.MeshStandardMaterial({ map: t, roughness: 0.95 }),
    ),
    b = new T.Mesh(
      new T.CircleGeometry(190, 48),
      new T.MeshStandardMaterial({ color: "#d4c0a2", roughness: 1 }),
    );
  a.rotation.x = b.rotation.x = -Math.PI / 2;
  b.position.y = -0.03;
  a.receiveShadow = b.receiveShadow = true;
  m.add(b, a);
  return m;
}
const LEAVES = [PAINT.crimson, PAINT.deep, PAINT.rust, "#dd8236"];
function car(S: Stage, tint: string) {
  const b = new Block();
  b.up([0, 0.24, 0], [1.12, 0.42, 2.15], tint, "soft")
    .up([0, 0.58, -0.1], [0.96, 0.44, 1.2], PAINT.ink, "soft")
    .up([0, 0.96, -0.1], [0.9, 0.08, 1.02], tint, "soft");
  for (const x of [-0.52, 0.52])
    for (const z of [-0.66, 0.66])
      b.add("tube", [x, 0.24, z], [0.44, 0.17, 0.44], "#1b181f", [
        0,
        0,
        Math.PI / 2,
      ]).add("tube", [x * 1.13, 0.24, z], [0.2, 0.03, 0.2], PAINT.stone, [
        0,
        0,
        Math.PI / 2,
      ]);
  b.up([0, 0.3, 1.06], [1, 0.1, 0.06], PAINT.stone).up(
    [0, 0.3, -1.06],
    [1, 0.1, 0.06],
    PAINT.stone,
  );
  for (const x of [-0.36, 0.36]) {
    b.glow([x, 0.5, 1.075], [0.2, 0.12, 0.05]);
    b.up([x, 0.46, -1.09], [0.2, 0.1, 0.04], "#ff3b3b");
  }
  return b.build(S, 0.35);
}
/** The campus: library, dorms, café, parking lot and everyone walking by. */
export function makeTown(S: Stage, o: { extras?: number } = {}) {
  const { scene } = S,
    r = seeded(991),
    kit = new Kit(scene, 560);
  scene.add(ground());
  const house = (
    x: number,
    z: number,
    shell: Block,
    inside: Block,
    extra: T.Object3D[] = [],
  ) => {
    const s = shell.build(S),
      i = inside.build(S);
    if (extra.length) s.add(...extra);
    s.position.set(x, 0, z);
    i.position.set(x, 0, z);
    scene.add(s, i);
  };
  const brick = (
    b: Block,
    w: number,
    h: number,
    d: number,
    y: number,
    tint: string,
    line: string,
  ) => {
    b.up([0, y, 0], [w, h, d], tint);
    for (let v = 0.28; v < h; v += 0.28)
      b.up([0, y + v, 0], [w + 0.02, 0.02, d + 0.02], line);
  };
  const win = (
    b: Block,
    x: number,
    y: number,
    z: number,
    w = 0.56,
    h = 0.8,
    side = false,
  ) => {
    const s: [number, number, number] = side ? [0.08, h, w] : [w, h, 0.08],
      f: [number, number, number] = side
        ? [0.06, h + 0.16, w + 0.16]
        : [w + 0.16, h + 0.16, 0.06];
    b.add("box", [x, y, z], f, PAINT.white);
    const g: [number, number, number] = side
      ? [x + Math.sign(x) * 0.02, y, z]
      : [x, y, z + 0.02];
    if (r() < 0.8) b.glow(g, s);
    else b.add("box", g, s, "#2a2430");
    b.add(
      "box",
      side ? [x + Math.sign(x) * 0.05, y, z] : [x, y, z + 0.05],
      side ? [0.05, h, 0.04] : [0.04, h, 0.05],
      PAINT.white,
    ).add(
      "box",
      side ? [x + Math.sign(x) * 0.05, y, z] : [x, y, z + 0.05],
      side ? [0.05, 0.04, w] : [w, 0.04, 0.05],
      PAINT.white,
    );
  };
  // Library
  {
    const b = new Block(),
      i = new Block();
    brick(b, 7.4, 3.3, 3.6, 0.48, PAINT.brick, PAINT.deep);
    for (let n = 0; n < 6; n++) {
      b.add("tube", [-3.1 + n * 1.24, 2.05, 2.3], [0.42, 3, 0.42], PAINT.white)
        .up([-3.1 + n * 1.24, 0.48, 2.3], [0.58, 0.16, 0.58], PAINT.paper)
        .up([-3.1 + n * 1.24, 3.5, 2.3], [0.6, 0.18, 0.6], PAINT.paper);
    }
    b.up([0, 3.68, 0.8], [8, 0.36, 5.2], PAINT.white).up(
      [0, 4.04, 0.8],
      [7.7, 0.1, 5],
      PAINT.paper,
    );
    const gs = new T.Shape();
    gs.moveTo(-4, 0);
    gs.lineTo(4, 0);
    gs.lineTo(0, 1.75);
    const roof = new T.Mesh(
      new T.ExtrudeGeometry(gs, { depth: 5.1, bevelEnabled: false }),
      new T.MeshStandardMaterial({ color: PAINT.wine, roughness: 0.7 }),
    );
    roof.position.set(0, 4.14, -1.75);
    roof.castShadow = roof.receiveShadow = true;
    b.add("tube", [0, 4.78, 3.38], [0.9, 0.1, 0.9], PAINT.white, [
      Math.PI / 2,
      0,
      0,
    ])
      .add("box", [0, 4.9, 3.45], [0.05, 0.28, 0.04], PAINT.ink)
      .add("box", [0.1, 4.78, 3.45], [0.22, 0.05, 0.04], PAINT.ink);
    for (const x of [-2.5, -1.25, 1.25, 2.5]) {
      win(b, x, 1.5, 1.82, 0.66, 1.2);
      win(b, x, 2.95, 1.82, 0.66, 0.66);
    }
    b.glow([0, 1.45, 1.83], [1.2, 1.9, 0.06]).up(
      [0, 0.48, 1.86],
      [0.06, 1.95, 0.06],
      PAINT.wine,
    );
    for (const z of [-1, 0, 1])
      for (const s of [-1, 1]) win(b, s * 3.72, 2, z, 0.6, 1.5, true);
    const sg = words("LIBRARY", 4.4, 0.34, "#fff8ee", PAINT.wine, 62);
    sg.position.set(0, 3.86, 3.42);
    for (let n = 0; n < 3; n++)
      i.up(
        [0, n * 0.16, 0.95 - n * 0.18],
        [8.4 - n * 0.3, 0.16, 5.6 - n * 0.3],
        n % 2 ? PAINT.paper : PAINT.white,
      );
    for (let n = 0; n < 4; n++) {
      i.up([-2.7 + n * 1.8, 0.48, -1], [1.5, 1.7, 0.4], PAINT.wine);
      for (let j = 0; j < 3; j++)
        for (let q = 0; q < 8; q++)
          i.up(
            [-3.3 + n * 1.8 + q * 0.165, 0.56 + j * 0.54, -0.84],
            [0.12, 0.34 + r() * 0.1, 0.2],
            [PAINT.crimson, PAINT.white, PAINT.amber, PAINT.rust, PAINT.ink][
              Math.floor(r() * 5)
            ]!,
          );
    }
    for (const x of [-2, 1.4]) {
      i.up([x, 1, 0.5], [1.8, 0.1, 0.8], PAINT.rust);
      i.up([x, 0.48, 0.5], [0.2, 0.55, 0.2], PAINT.ink);
      i.add("cone", [x, 1.5, 0.5], [0.4, 0.24, 0.4], PAINT.crimson).glow(
        [x, 1.36, 0.5],
        [0.2, 0.06, 0.2],
      );
    }
    house(-8, -7, b, i, [roof, sg]);
  }
  // Dorms
  for (const [x, h, c, l] of [
    [5.5, 6.2, PAINT.deep, PAINT.wine],
    [10.4, 4.6, PAINT.crimson, PAINT.deep],
  ] as const) {
    const b = new Block(),
      i = new Block();
    brick(b, 3.7, h, 3.3, 0.1, c, l);
    b.up([0, h + 0.1, 0], [4, 0.26, 3.6], PAINT.white)
      .up([0, h + 0.36, 0], [3.5, 0.1, 3.1], PAINT.stone)
      .up([0.8, h + 0.46, -0.5], [0.9, 0.7, 0.9], PAINT.ink)
      .add("tube", [-0.9, h + 0.95, -0.4], [0.8, 1, 0.8], PAINT.rust)
      .add("cone", [-0.9, h + 1.6, -0.4], [0.95, 0.4, 0.95], PAINT.wine);
    b.up([0, 0.1, 1.7], [1.3, 1.6, 0.2], PAINT.white)
      .glow([0, 0.8, 1.81], [0.9, 1.3, 0.05])
      .up([0, 1.75, 1.95], [1.7, 0.12, 0.8], PAINT.ink);
    for (let f = 0; f < Math.floor((h - 1) / 1.25); f++)
      for (let n = 0; n < 4; n++) {
        if (f || n === 0 || n === 3)
          win(b, -1.32 + n * 0.88, 1.25 + f * 1.25, 1.66, 0.46, 0.7);
        win(b, -1.86, 1.25 + f * 1.25, -1.15 + n * 0.76, 0.42, 0.7, true);
      }
    i.up([0, 0, 0], [4, 0.1, 3.6], PAINT.paper);
    for (const s of [-1, 1]) {
      i.up([s * 1.1, 0.1, -0.6], [1.1, 0.3, 1.9], PAINT.white)
        .up(
          [s * 1.1, 0.4, -0.4],
          [1, 0.12, 1.4],
          s > 0 ? PAINT.crimson : PAINT.wine,
        )
        .up([s * 1.1, 0.4, -1.3], [0.8, 0.16, 0.35], PAINT.white)
        .up([s * 1.2, 0.1, 1], [0.9, 0.7, 0.5], PAINT.rust)
        .glow([s * 1.2, 0.95, 1], [0.18, 0.24, 0.18]);
    }
    house(x, -7.2, b, i);
  }
  // Café
  {
    const b = new Block(),
      i = new Block();
    brick(b, 5.6, 2.4, 4.5, 0.08, PAINT.wine, "#3a0b15");
    b.up([0, 2.48, 0], [6, 0.26, 4.9], PAINT.white)
      .up([-1.4, 2.74, -0.8], [1.3, 0.6, 1.1], PAINT.ink)
      .add("tube", [1.7, 3.1, -1], [0.3, 0.8, 0.3], PAINT.stone);
    b.glow([-0.2, 1.25, 2.27], [4, 1.35, 0.06]).glow(
      [2.83, 1.25, 0.3],
      [0.06, 1.35, 3],
    );
    for (let n = 0; n < 5; n++)
      b.add("box", [-2.2 + n, 1.25, 2.32], [0.07, 1.4, 0.06], PAINT.white);
    for (let n = 0; n < 4; n++)
      b.add("box", [2.88, 1.25, -1.2 + n], [0.06, 1.4, 0.07], PAINT.white);
    for (let n = 0; n < 8; n++) {
      b.add(
        "box",
        [-2.45 + n * 0.7, 2.18, 2.72],
        [0.7, 0.07, 1],
        n % 2 ? PAINT.white : PAINT.crimson,
        [0.38, 0, 0],
      );
    }
    for (let n = 0; n < 7; n++)
      b.add(
        "box",
        [3.25, 2.18, -1.85 + n * 0.66],
        [1, 0.07, 0.66],
        n % 2 ? PAINT.white : PAINT.crimson,
        [0, 0, -0.38],
      );
    const sg = words("CAFÉ", 2.4, 0.6, PAINT.ink, "#ffc46b", 230);
    sg.position.set(0, 3.06, 2.3);
    b.up([0, 2.74, 2.22], [2.6, 0.66, 0.12], PAINT.ink);
    i.up([0, 0, 0], [6, 0.08, 4.9], PAINT.paper)
      .up([-1, 0.08, -1], [3, 0.9, 0.6], PAINT.crimson)
      .up([-1, 0.98, -1], [3.1, 0.08, 0.75], PAINT.white)
      .up([-1.8, 1.06, -1], [0.6, 0.45, 0.4], PAINT.ink);
    for (const [x, z] of [
      [1.4, -0.6],
      [1, 1.2],
      [-1.6, 1],
    ] as Spot[])
      i.up([x, 0.08, z], [0.1, 0.7, 0.1], PAINT.ink)
        .add("tube", [x, 0.8, z], [0.9, 0.06, 0.9], PAINT.white)
        .up([x, 0.83, z], [0.14, 0.18, 0.14], PAINT.crimson, "tube");
    house(-9.6, 6.8, b, i, [sg]);
  }
  // Square: fountain, lamps, benches, tables
  const d = new Block();
  d.add("tube", [0, 0.22, 0], [3.4, 0.44, 3.4], PAINT.white)
    .add("tube", [0, 0.4, 0], [3, 0.12, 3], "#3b2a33")
    .add("tube", [0, 0.8, 0], [0.5, 1, 0.5], PAINT.paper)
    .add("tube", [0, 1.3, 0], [1.5, 0.14, 1.5], PAINT.white)
    .add("tube", [0, 1.7, 0], [0.24, 0.8, 0.24], PAINT.paper)
    .add("ball", [0, 2.15, 0], [0.36, 0.36, 0.36], PAINT.crimson);
  const lamps: Spot[] = [
    [-3.4, -3.4],
    [3.4, -3.4],
    [-3.4, 3.4],
    [3.2, 2.6],
    [-1.5, 8],
    [1.5, 13],
    [-13, 0],
    [13.4, -1.4],
    [-13.6, 10],
  ];
  for (const [x, z] of lamps)
    d.up([x, 0, z], [0.34, 0.16, 0.34], PAINT.ink, "tube")
      .up([x, 0, z], [0.1, 2.9, 0.1], PAINT.ink, "tube")
      .add("cone", [x, 3.28, z], [0.56, 0.24, 0.56], PAINT.ink)
      .add("ball", [x, 3.04, z], [0.34, 0.38, 0.34], "#fff", [0, 0, 0], true);
  for (const [x, z, t] of [
    [-4.9, -1.5, 0.9],
    [4.9, -1.3, -0.9],
    [-2.2, 12.4, 1.57],
    [2.2, -4.9, 0],
  ] as const) {
    const c = Math.cos(t),
      s = Math.sin(t);
    for (let n = 0; n < 3; n++)
      d.add(
        "box",
        [x + s * (n * 0.17 - 0.17), 0.46, z + c * (n * 0.17 - 0.17)],
        [1.6, 0.06, 0.13],
        PAINT.rust,
        [0, t, 0],
      );
    d.add(
      "box",
      [x - s * 0.28, 0.78, z - c * 0.28],
      [1.6, 0.3, 0.06],
      PAINT.rust,
      [0, t, 0],
    );
    for (const q of [-0.6, 0.6])
      d.add(
        "box",
        [x + c * q, 0.23, z - s * q],
        [0.08, 0.46, 0.45],
        PAINT.ink,
        [0, t, 0],
      );
  }
  for (const [x, z] of [
    [-4.2, 9.9],
    [-3.4, 6.5],
  ] as Spot[]) {
    d.add("tube", [x, 0.72, z], [1.15, 0.07, 1.15], PAINT.white)
      .up([x, 0, z], [0.08, 2.3, 0.08], PAINT.ink, "tube")
      .add("cone", [x, 2.35, z], [2.5, 0.6, 2.5], PAINT.crimson);
    for (const a of [0, 2.1, 4.2])
      d.add(
        "tube",
        [x + Math.sin(a) * 0.95, 0.42, z + Math.cos(a) * 0.95],
        [0.42, 0.07, 0.42],
        PAINT.wine,
      ).up(
        [x + Math.sin(a) * 0.95, 0, z + Math.cos(a) * 0.95],
        [0.07, 0.42, 0.07],
        PAINT.ink,
        "tube",
      );
  }
  const wire = (a: Spot, b2: Spot, h: number) => {
    for (let n = 1; n < 12; n++) {
      const t = n / 12,
        y = h - Math.sin(t * Math.PI) * 0.55;
      d.add(
        "ball",
        [a[0] + (b2[0] - a[0]) * t, y, a[1] + (b2[1] - a[1]) * t],
        [0.13, 0.13, 0.13],
        "#fff",
        [0, 0, 0],
        true,
      );
    }
  };
  wire([-6.7, 9.2], [-1.5, 8], 2.9);
  wire([-6.7, 4.5], [-3.4, 3.4], 2.9);
  wire([-3.4, 3.4], [-1.5, 8], 2.9);
  for (let n = 0; n < 5; n++)
    d.add(
      "ring",
      [3.2 + n * 0.42, 0.42, -6.2],
      [0.7, 0.8, 1],
      PAINT.ink,
      [0, 0.3, 0],
    );
  // Trees and the far town
  const tree = (x: number, z: number, s: number) => {
    const c =
      r() < 0.45
        ? [PAINT.crimson, PAINT.brick]
        : r() < 0.6
          ? [PAINT.deep, PAINT.brick]
          : [PAINT.rust, "#dd8236"];
    d.up([x, 0, z], [0.24 * s, 1.5 * s, 0.24 * s], "#3a1f1c", "tube");
    const far = Math.hypot(x, z) > 20,
      N = far ? 6 : 15;
    for (let n = 0; n < N; n++) {
      const a = n * 2.4,
        y = n / (N - 1),
        R = Math.sin(Math.PI * (0.18 + y * 0.7)) * 0.86 * s,
        q = (far ? 1.35 : 0.95) * s;
      d.add(
        "rock",
        [x + Math.sin(a) * R, (1.5 + y * 1.45) * s, z + Math.cos(a) * R],
        [q, q * 0.86, q],
        c[n % 3 ? 0 : 1]!,
        [a, a, 0],
      );
    }
  };
  for (const [x, z, s] of [
    [-3, -6, 1.25],
    [2.5, -6.9, 1.35],
    [-6.4, 14.2, 1.05],
    [5.2, 14.3, 1.05],
    [-13.2, -3, 1.2],
    [14.4, -3.6, 1.2],
    [-14, 3, 1],
    [14.7, 1, 1],
    [-12.3, 11.6, 1.15],
    [7.9, 1.4, 0.95],
  ] as const)
    tree(x, z, s);
  for (let n = 0; n < 62; n++) {
    const a = n * 2.4,
      R = 22.6 + (n % 4) * 7 + r() * 4,
      x = Math.sin(a) * R,
      z = Math.cos(a) * R;
    tree(x, z, 1 + r() * 0.9);
  }
  for (let n = 0; n < 40; n++) {
    const a = Math.PI + (n - 20) * 0.11,
      R = 52 + r() * 14,
      h = 3 + r() * 9;
    d.up(
      [Math.sin(a) * R, 0, Math.cos(a) * R],
      [4 + r() * 4, h, 4],
      n % 3 ? PAINT.deep : PAINT.wine,
    );
    if (n % 2)
      d.glow(
        [Math.sin(a) * (R - 2.4), h * 0.6, Math.cos(a) * (R - 2.4)],
        [1.6, 1, 0.6],
      );
  }
  scene.add(d.build(S));
  for (const [x, z, tint, turn] of [
    [4.88, 4.65, PAINT.crimson, 0],
    [8.4, 4.65, PAINT.white, 0],
    [11.9, 4.65, PAINT.ink, 0],
    [6.64, 9.3, PAINT.white, Math.PI],
    [10.16, 9.3, PAINT.crimson, Math.PI],
  ] as const) {
    const parked = car(S, tint);
    parked.position.set(x, 0, z);
    parked.rotation.y = turn;
    scene.add(parked);
  }
  const pts = [
    lamps[0]!,
    lamps[3]!,
    [-5.4, 7.6] as Spot,
    [6, -4.4] as Spot,
  ].map(([x, z]) => {
    const l = new T.PointLight("#ffb054", 0, 11, 1.6);
    l.position.set(x, 2.9, z);
    scene.add(l);
    return l;
  });
  // Walkers and loose leaves
  const walkers = Array.from({ length: o.extras ?? 12 }, (_, n) => ({
    p: addPerson(kit, randomLook(r), 0, 0, 1, n + 3),
    R: n % 3 ? 15.6 : 4.3,
    a: n * 1.9,
    v: (0.8 + r() * 0.5) * (n % 2 ? 1 : -1),
  }));
  const inside = [
    [-9.6, -6.2],
    [-6.8, -6.1],
    [-10.6, 5.2],
    [-8.4, 7.5],
    [6.4, -6.4],
  ].map(([x, z], n) => {
    const p = addPerson(kit, randomLook(r), x!, z!, 0.9, n + 40);
    p.y = 0.3;
    p.yaw = n;
    return p;
  });
  const LN = S.w < 700 ? 260 : 420,
    leaf = new T.InstancedMesh(
      new T.PlaneGeometry(0.2, 0.14),
      new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9 }),
      LN,
    ),
    L = Array.from({ length: LN }, (_, n) => {
      const a = r() * 6.3,
        R = 2 + Math.sqrt(r()) * 14;
      leaf.setColorAt(n, new T.Color(LEAVES[n % 4]));
      return {
        x: Math.sin(a) * R,
        y: r() < 0.25 ? r() * 6 : 0.03,
        z: Math.cos(a) * R,
        vx: 0,
        vy: 0,
        vz: 0,
        s: r() * 6,
      };
    });
  leaf.castShadow = true;
  leaf.frustumCulled = false;
  scene.add(leaf);
  const o3 = new T.Object3D();
  return {
    kit,
    /** Kicks up leaves near a point. */
    gust(x: number, z: number, vx: number, vz: number, R = 1.1) {
      for (const l of L) {
        const q = Math.hypot(l.x - x, l.z - z);
        if (q < R && l.y < 1) {
          l.vx += vx * 0.14 + (l.x - x) * 0.5;
          l.vz += vz * 0.14 + (l.z - z) * 0.5;
          l.vy += 0.35;
        }
      }
    },
    step(dt: number, time: number) {
      for (const w of walkers) {
        if (!S.still) w.a += (w.v / w.R) * dt;
        w.p.walk = S.still ? 0 : 0.75;
        w.p.x = Math.sin(w.a) * w.R;
        w.p.z = Math.cos(w.a) * w.R;
        w.p.yaw = w.a + (w.v > 0 ? Math.PI / 2 : -Math.PI / 2);
        kit.draw(w.p, dt, time, S.still);
      }
      for (const p of inside) kit.draw(p, dt, time, S.still);
      kit.flush();
      const night = Math.max(0, S.mood - 0.9);
      pts.forEach((p) => (p.intensity = night * 19));
      L.forEach((l, n) => {
        if (!S.still && (l.y > 0.03 || l.vy > 0)) {
          l.vy -= (l.vy < -0.7 ? 0 : 2.6) * dt;
          l.vx *= 1 - 1.4 * dt;
          l.vz *= 1 - 1.4 * dt;
          l.x += (l.vx + Math.sin(time * 1.6 + l.s) * 0.35) * dt;
          l.z += l.vz * dt;
          l.y += l.vy * dt;
          if (l.y < 0.03) {
            l.y = 0.03;
            l.vx = l.vy = l.vz = 0;
            if (n % 9 === 0) {
              l.y = 6;
              l.vy = -0.5;
            }
          }
        }
        o3.position.set(l.x, l.y, l.z);
        const f = l.y > 0.05 ? time * 2 + l.s : 0;
        o3.rotation.set(
          -Math.PI / 2 + Math.sin(f) * 0.9,
          Math.cos(f) * 0.6,
          l.s,
        );
        o3.updateMatrix();
        leaf.setMatrixAt(n, o3.matrix);
      });
      leaf.instanceMatrix.needsUpdate = true;
    },
  };
}
