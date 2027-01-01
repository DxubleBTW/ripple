import * as T from "three";

import {
  addPerson,
  Block,
  canvasTexture,
  makeCanvas,
  PAINT,
  typeface,
  type Vec,
} from "~/app/_components/scene/blocks";
import { Kit, turnTo } from "~/app/_components/scene/people";
import { clamp, ease } from "~/app/_components/scene/stage";
import { lerp, type MakeWorld, Stage } from "~/app/_components/scene/world";
import type { Keepsake, Shape } from "~/lib/keepsakes";
import type { Look } from "~/lib/looks";

export type RoomProps = {
  look: Look;
  balance: number | undefined;
  /** What favors left behind, newest first. */
  things: Keepsake[];
  dark: boolean;
  onPick: (key: string | null) => void;
};

const SPOTS: [number, number][] = [
  [-2.9, 1.3],
  [3.4, -0.3],
  [-1.6, 3],
  [2.7, 2.6],
  [-0.5, -2.7],
  [-3.6, 0.5],
  [1.2, 3],
  [-1.2, -0.9],
  [3.7, 1.2],
];
export const ROOM_SIZE = SPOTS.length;

const THINGS: Record<Shape, (b: Block) => void> = {
  books: (b) => {
    b.up([0, 0, 0], [0.9, 0.2, 1.1], PAINT.ink);
    b.up([0.04, 0.04, 0], [0.9, 0.12, 1.02], PAINT.white);
    b.up([0, 0.21, 0], [0.85, 0.2, 1.05], PAINT.amber);
    b.up([0.04, 0.25, 0], [0.85, 0.12, 0.97], PAINT.white);
    b.up([-0.05, 0.42, 0.04], [0.8, 0.18, 1], PAINT.crimson);
    b.up([0, 0.45, 0.04], [0.8, 0.11, 0.93], PAINT.white);
  },
  suitcase: (b) => {
    b.up([0, 0.1, 0], [1, 1.3, 0.5], PAINT.crimson, "soft");
    b.up([0, 0.1, 0], [1.03, 0.18, 0.53], PAINT.white);
    b.up([0, 1.4, 0], [0.4, 0.5, 0.06], PAINT.ink);
    for (const x of [-0.35, 0.35]) {
      b.up([x, 0, 0], [0.14, 0.14, 0.14], PAINT.ink);
    }
  },
  laptop: (b) => {
    b.up([0, 0, 0], [0.9, 0.55, 0.9], PAINT.ink, "soft");
    b.up([0, 0.55, 0], [1.1, 0.06, 0.8], PAINT.stone);
    b.add(
      "box",
      [0, 0.95, -0.36],
      [1.1, 0.75, 0.06],
      PAINT.stone,
      [-0.2, 0, 0],
    );
    b.glow([0, 0.96, -0.31], [0.98, 0.62, 0.02], [-0.2, 0, 0]);
  },
  plant: (b) => {
    b.up([0, 0, 0], [0.7, 0.6, 0.7], PAINT.rust, "tube");
    for (let n = 0; n < 9; n += 1) {
      const way = n * 2.4;
      b.add(
        "ball",
        [Math.sin(way) * 0.34, 0.95 + (n % 3) * 0.28, Math.cos(way) * 0.34],
        [0.5, 0.16, 0.3],
        n % 2 ? "#7d8a4a" : "#93a05c",
        [0, way, 0.6],
      );
    }
  },
  couch: (b) => {
    b.up([0, 0.12, 0], [2.4, 0.5, 1.1], PAINT.wine, "soft");
    b.up([0, 0.5, -0.42], [2.4, 0.75, 0.3], PAINT.wine, "soft");
    for (const s of [-1, 1]) {
      b.up([s * 1.1, 0.3, 0], [0.3, 0.6, 1.1], PAINT.wine, "soft");
      b.up([s * 0.52, 0.58, 0.08], [0.98, 0.18, 0.85], PAINT.crimson, "soft");
    }
  },
  fridge: (b) => {
    b.up([0, 0.05, 0], [1, 1.45, 0.95], PAINT.white, "soft");
    b.up([0.34, 0.9, 0.5], [0.07, 0.4, 0.06], PAINT.ink);
    b.up([0, 0.5, 0.47], [0.98, 0.03, 0.04], PAINT.stone);
    b.up([0, 1.5, 0], [0.4, 0.35, 0.4], PAINT.crimson, "tube");
  },
  parcel: (b) => {
    b.up([0, 0, 0], [0.95, 0.75, 0.95], PAINT.amber, "soft");
    b.up([0, 0.01, 0], [0.18, 0.77, 0.98], PAINT.crimson);
    b.up([0, 0.01, 0], [0.98, 0.77, 0.18], PAINT.crimson);
    for (const s of [-1, 1]) {
      b.add("ball", [s * 0.16, 0.86, 0], [0.34, 0.16, 0.2], PAINT.crimson, [
        0,
        0,
        s * 0.5,
      ]);
    }
  },
};

const WOOD = ["#c79c69", "#cfa777"];

function shell() {
  const b = new Block();
  const box = (at: Vec, size: Vec, tint: string) => b.up(at, size, tint);
  box([0, -0.4, 0], [9.4, 0.4, 8.4], PAINT.wine);
  for (let n = 0; n < 11; n += 1) {
    box([-4.25 + n * 0.85, 0, 0], [0.82, 0.03, 8], WOOD[n % 2]!);
  }
  box([0, 0, -4.15], [9.4, 4.8, 0.3], PAINT.brick);
  box([-4.65, 0, 0], [0.3, 4.8, 8.6], PAINT.deep);
  box([0, 0, -3.98], [9, 1.2, 0.06], PAINT.white);
  box([-4.48, 0, 0], [0.06, 1.2, 8], PAINT.white);
  for (let x = -4.2; x < 4.5; x += 0.6) {
    box([x, 0.1, -3.94], [0.04, 1, 0.03], PAINT.stone);
  }
  for (let z = -3.7; z < 4; z += 0.6) {
    box([-4.44, 0.1, z], [0.03, 1, 0.04], PAINT.stone);
  }
  // Window
  b.add("box", [-4.46, 2.9, 0.6], [0.12, 2.1, 2.5], PAINT.white)
    .glow([-4.4, 2.9, 0.6], [0.06, 1.85, 2.25])
    .add("box", [-4.36, 2.9, 0.6], [0.06, 1.9, 0.07], PAINT.white)
    .add("box", [-4.36, 2.9, 0.6], [0.06, 0.07, 2.3], PAINT.white);
  // Bed
  b.up([-3.1, 0.03, -2.3], [2.3, 0.45, 3.2], PAINT.ink)
    .up([-3.1, 0.48, -2.3], [2.2, 0.3, 3.1], PAINT.white, "soft")
    .up([-3.1, 0.66, -1.8], [2.26, 0.2, 2.2], PAINT.crimson, "soft")
    .up([-3.1, 0.74, -3.4], [1.5, 0.24, 0.6], PAINT.white, "soft")
    .up([-3.1, 0, -3.9], [2.4, 1.6, 0.12], PAINT.ink);
  // Desk, screen and chair
  b.up([2.6, 1.15, -3.3], [3, 0.12, 1.2], PAINT.rust);
  for (const x of [1.25, 3.95]) {
    b.up([x, 0, -3.3], [0.12, 1.15, 1.1], PAINT.ink);
  }
  b.up([2.2, 1.27, -3.5], [1.1, 0.06, 0.5], PAINT.ink)
    .add("box", [2.2, 1.75, -3.65], [1.3, 0.85, 0.07], PAINT.ink)
    .glow([2.2, 1.75, -3.6], [1.18, 0.72, 0.03])
    .up([2.3, 0, -2.1], [0.75, 0.09, 0.75], PAINT.ink, "tube")
    .up([2.3, 0, -2.1], [0.1, 0.6, 0.1], PAINT.ink, "tube")
    .up([2.3, 0.6, -2.1], [0.85, 0.14, 0.8], PAINT.crimson, "soft")
    .up([2.3, 0.7, -1.74], [0.8, 0.8, 0.1], PAINT.crimson, "soft");
  // A rug of ripples
  [4.6, 3.9, 3.2, 2.5].forEach((size, n) => {
    const tint = n % 2 ? PAINT.crimson : PAINT.white;
    b.add("tube", [0.4, 0.045 + n * 0.005, 1], [size, 0.03, size], tint);
  });
  // Lamp
  b.up([-0.95, 0, -3.6], [0.5, 0.06, 0.5], PAINT.ink, "tube")
    .up([-0.95, 0, -3.6], [0.06, 2.4, 0.06], PAINT.ink, "tube")
    .add("cone", [-0.95, 2.55, -3.6], [0.8, 0.5, 0.8], PAINT.white)
    .add(
      "ball",
      [-0.95, 2.36, -3.6],
      [0.3, 0.3, 0.3],
      "#ffffff",
      [0, 0, 0],
      true,
    );
  return b;
}

/** Your room. Every favor leaves something in it. */
export const createRoom: MakeWorld<RoomProps> = (host, first) => {
  const stage = new Stage(host, {
    reach: 9,
    near: 40,
    far: 120,
    fov: 26,
    pale: true,
  });
  stage.setMood(first.dark ? 2 : 0.5);
  stage.scene.add(shell().build(stage, 0.7));
  const kit = new Kit(stage.scene, 60);
  const me = addPerson(kit, first.look, 0.5, 1.2, 1.1, 1);

  const { canvas, pen } = makeCanvas(1024, 512);
  const neon = canvasTexture(canvas);
  const write = (balance: number | undefined) => {
    const font = typeface();
    pen.clearRect(0, 0, 1024, 512);
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#fff3dc";
    pen.shadowColor = "#ffb54d";
    pen.shadowBlur = 50;
    pen.font = font(380);
    pen.fillText(balance === undefined ? "" : String(balance), 512, 230, 960);
    pen.shadowBlur = 16;
    pen.font = font(74, 750);
    pen.fillText(balance === 1 ? "credit" : "credits", 512, 455);
    neon.needsUpdate = true;
  };
  write(first.balance);
  const sign = new T.Mesh(
    new T.PlaneGeometry(3.3, 1.65),
    new T.MeshBasicMaterial({
      map: neon,
      transparent: true,
      toneMapped: false,
    }),
  );
  sign.position.set(1.1, 3.4, -3.95);
  const lamp = new T.PointLight("#ffb054", 0, 12, 1.4);
  lamp.position.set(-0.6, 2.3, -2.4);
  stage.scene.add(sign, lamp);

  const place = (thing: Keepsake, index: number) => {
    const block = new Block();
    THINGS[thing.shape](block);
    const group = block.build(stage, 0.6);
    stage.scene.add(group);
    const [x, z] = SPOTS[index % SPOTS.length]!;
    return {
      key: thing.key,
      group,
      x,
      z,
      atX: x,
      atZ: z,
      y: stage.still ? 0 : 5 + index * 1.4,
      vy: 0,
    };
  };

  let props = first;
  let things: ReturnType<typeof place>[] = [];
  let held: (typeof things)[number] | null = null;
  let spin = 0.72;
  let toSpin = 0.72;
  let go = { x: 0.5, z: 1.2 };

  const set = (next: RoomProps) => {
    if (next.balance !== props.balance) write(next.balance);
    props = next;
    for (const thing of next.things.slice(0, ROOM_SIZE)) {
      if (things.some((other) => other.key === thing.key)) continue;
      things.push(place(thing, things.length));
      me.cheer = 2;
    }
    things = things.filter((thing) => {
      const kept = next.things.some((other) => other.key === thing.key);
      if (!kept) stage.scene.remove(thing.group);
      return kept;
    });
  };

  const find = (x: number, y: number) =>
    things[
      stage.hit(
        x,
        y,
        things.map((thing) => thing.group),
      )
    ];

  stage.grabs = (x, y) => !!find(x, y);
  stage.down = (x, y) => {
    held = find(x, y) ?? null;
  };
  stage.drag = (x, y, dx) => {
    if (!held) {
      toSpin = clamp(toSpin - dx * 0.004, 0.15, 1.3);
      return;
    }
    const spot = stage.ground(x, y, 0.5);
    if (!spot) return;
    held.x = clamp(spot.x, -3.9, 4.1);
    held.z = clamp(spot.z, -3.3, 3.5);
    held.y = Math.max(held.y, 0.45);
    held.vy = 0;
  };
  stage.up = () => {
    held = null;
  };
  stage.tap = (x, y) => {
    const thing = find(x, y);
    props.onPick(thing?.key ?? null);
    if (thing) {
      if (!stage.still) thing.vy = 4;
      return;
    }
    const spot = stage.ground(x, y);
    if (spot && Math.abs(spot.x) < 4 && spot.z < 3.6 && spot.z > -2) {
      go = { x: spot.x, z: spot.z };
    }
  };
  stage.move = (x, y) => {
    stage.canvas.style.cursor = held ? "grabbing" : find(x, y) ? "grab" : "";
  };

  stage.step = (dt, time) => {
    const { still, tall } = stage;
    const mood = props.dark ? 2 : 0.5;
    stage.setMood(still ? mood : lerp(stage.mood, mood, ease(3, dt)));
    lamp.intensity = Math.max(0, stage.mood - 0.9) * 26;
    for (const thing of things) {
      if (thing !== held) {
        thing.vy -= 18 * dt;
        thing.y += thing.vy * dt;
        if (thing.y < 0) {
          thing.y = 0;
          thing.vy = thing.vy < -3 ? -thing.vy * 0.35 : 0;
        }
      }
      const near = ease(14, dt);
      thing.atX += (thing.x - thing.atX) * near;
      thing.atZ += (thing.z - thing.atZ) * near;
      thing.group.position.set(thing.atX, thing.y + 0.03, thing.atZ);
    }

    const dx = go.x - me.x;
    const dz = go.z - me.z;
    const away = Math.hypot(dx, dz);
    me.walk = away > 0.1 ? 1 : 0;
    if (me.walk) {
      const step = Math.min(away, 3.4 * dt) / away;
      me.x += dx * step;
      me.z += dz * step;
    }
    const face = me.walk ? Math.atan2(dx, dz) : spin;
    me.yaw = turnTo(me.yaw, face, ease(me.walk ? 9 : 5, dt));
    me.y = 0.06;
    if (!still && Math.sin(time * 0.7) > 0.93) {
      me.cheer = Math.max(me.cheer, 0.6);
    }
    kit.draw(me, dt, time, still);
    kit.flush();

    spin += (toSpin - spin) * (still ? 1 : ease(7, dt));
    const far = tall ? 31 : 23;
    const rise = 0.5;
    const aside = tall ? 0 : -1.9;
    const cx = Math.cos(spin) * aside;
    const cz = -Math.sin(spin) * aside;
    stage.camera.position.set(
      cx + Math.sin(spin) * Math.cos(rise) * far,
      Math.sin(rise) * far + 1.4,
      cz + Math.cos(spin) * Math.cos(rise) * far,
    );
    stage.camera.lookAt(cx, tall ? 0.9 : 1.5, cz);
    stage.camera.updateMatrixWorld();
  };

  set(first);
  return { set, stop: () => stage.dispose() };
};
