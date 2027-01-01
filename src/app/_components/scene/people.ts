import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { type Look, TONE } from "~/lib/looks";

const SHAPES = {
  ball: () => new T.SphereGeometry(0.5, 20, 14),
  pill: () => new T.CapsuleGeometry(0.5, 1, 5, 12),
  box: () => new RoundedBoxGeometry(1, 1, 1, 3, 0.16),
  slab: () => new T.BoxGeometry(1, 1, 1),
  tube: () => new T.CylinderGeometry(0.5, 0.5, 1, 20),
  flare: () => new T.CylinderGeometry(0.24, 0.5, 1, 20),
  dome: () =>
    new T.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
  ring: () => new T.TorusGeometry(0.5, 0.07, 8, 28),
};
type Shape = keyof typeof SHAPES;
type Three = readonly [number, number, number];

// Bones: 0 body, 1 head, 2 left arm, 3 right arm, 4 left leg, 5 right leg.
type Part = {
  bone: number;
  mesh: T.InstancedMesh;
  at: number;
  local: T.Matrix4;
};

export type Person = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  tilt: number;
  size: number;
  width: number;
  parts: Part[];
  bones: T.Matrix4[];
  clock: number;
  walk: number;
  cheer: number;
  nod: number;
  look: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  loose: boolean;
  held: boolean;
  /** Arms forward to hold something: 0, one arm, or both. */
  grip: 0 | 1 | 2;
  homeX: number;
  homeZ: number;
};

const spot = new T.Vector3();
const scale = new T.Vector3();
const euler = new T.Euler();
const quaternion = new T.Quaternion();
const matrix = new T.Matrix4();
const step = new T.Matrix4();
const color = new T.Color();

/** Draws every figure and building from eight instanced shapes. */
export class Kit {
  people: Person[] = [];
  private meshes: Record<Shape, T.InstancedMesh>;

  constructor(scene: T.Scene, capacity: number) {
    const material = new T.MeshStandardMaterial({ roughness: 0.72 });
    const make = (shape: Shape) => {
      const mesh = new T.InstancedMesh(SHAPES[shape](), material, capacity);
      mesh.count = 0;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    };
    this.meshes = {
      ball: make("ball"),
      pill: make("pill"),
      box: make("box"),
      slab: make("slab"),
      tube: make("tube"),
      flare: make("flare"),
      dome: make("dome"),
      ring: make("ring"),
    };
  }

  clear() {
    this.people = [];
    for (const mesh of Object.values(this.meshes)) mesh.count = 0;
  }

  put(
    shape: Shape,
    at: Three,
    size: Three,
    tint: string,
    turn: Three = [0, 0, 0],
  ) {
    const mesh = this.meshes[shape];
    const index = Math.min(mesh.count, mesh.instanceMatrix.count - 1);
    mesh.count = index + 1;
    quaternion.setFromEuler(euler.set(turn[0], turn[1], turn[2], "XYZ"));
    const local = new T.Matrix4().compose(
      spot.set(...at),
      quaternion,
      scale.set(...size),
    );
    mesh.setMatrixAt(index, local);
    mesh.setColorAt(index, color.set(tint));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return { mesh, at: index, local };
  }

  person(
    look: Look,
    x: number,
    z: number,
    random: () => number,
    size?: number,
  ) {
    const width = 0.2 + random() * 0.06;
    const person: Person = {
      x,
      z,
      y: 0,
      yaw: 0,
      tilt: 0,
      size: size ?? 0.92 + random() * 0.2,
      width,
      parts: [],
      bones: Array.from({ length: 6 }, () => new T.Matrix4()),
      clock: random() * 9,
      walk: 0,
      cheer: 0,
      nod: 0,
      look: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0,
      loose: false,
      held: false,
      grip: 0,
      homeX: x,
      homeZ: z,
    };
    const add = (
      bone: number,
      shape: Shape,
      at: Three,
      dims: Three,
      tint: string,
      turn?: Three,
    ) => person.parts.push({ bone, ...this.put(shape, at, dims, tint, turn) });

    const { skin, hair, hairColor, cloth, top, legs, body, prop } = look;
    const shoe = legs === TONE.ink ? TONE.white : TONE.ink;
    for (const s of [-1, 1]) {
      const leg = s < 0 ? 4 : 5;
      const arm = s < 0 ? 2 : 3;
      add(leg, "pill", [0, -0.2, 0], [0.19, 0.25, 0.2], legs);
      add(leg, "box", [0, -0.47, 0.05], [0.2, 0.12, 0.32], shoe);
      add(arm, "pill", [s * 0.03, -0.2, 0], [0.145, 0.25, 0.15], top);
      add(arm, "ball", [s * 0.04, -0.47, 0], [0.15, 0.15, 0.15], skin);
      add(1, "ball", [s * 0.1, 0.27, 0.262], [0.045, 0.065, 0.03], TONE.ink);
      add(1, "ball", [s * 0.285, 0.23, 0], [0.08, 0.11, 0.08], skin);
    }

    if (body === "dress") {
      add(0, "flare", [0, 0.79, 0], [width * 3.1, 0.78, 0.56], top);
    } else {
      add(0, "box", [0, 0.83, 0], [width * 2, 0.68, 0.34], top);
    }
    if (body === "hoodie") {
      const pocket = top === TONE.ink ? TONE.slate : cloth;
      add(0, "ring", [0, 1.15, -0.04], [0.42, 0.42, 1.5], top, [1.45, 0, 0]);
      add(0, "box", [0, 0.68, 0.16], [width * 1.2, 0.18, 0.07], pocket);
    }
    if (body === "stripe") {
      const band = top === TONE.crimson ? TONE.white : TONE.crimson;
      add(0, "box", [0, 0.86, 0], [width * 2.03, 0.15, 0.36], band);
    }

    add(1, "ball", [0, 0.25, 0], [0.56, 0.56, 0.54], skin);
    add(1, "ball", [0, 0.2, 0.272], [0.06, 0.05, 0.06], skin);
    const cover = (tint: string, y = 0.29, k = 0.61) =>
      add(1, "dome", [0, y, -0.025], [k, k, k], tint, [-0.28, 0, 0]);
    if (hair === "short" || hair === "bun" || hair === "long") cover(hairColor);
    if (hair === "bun") {
      add(1, "ball", [0, 0.6, -0.1], [0.24, 0.22, 0.24], hairColor);
    }
    if (hair === "long") {
      add(1, "box", [0, 0.14, -0.2], [0.54, 0.56, 0.22], hairColor);
    }
    if (hair === "afro") {
      add(1, "ball", [0, 0.36, -0.1], [0.78, 0.72, 0.68], hairColor);
    }
    if (hair === "curls") {
      for (let n = 0; n < 7; n += 1) {
        const at: Three = [
          Math.sin(n * 0.9) * 0.2,
          0.47 + (n % 2) * 0.05,
          Math.cos(n * 0.9) * 0.15 - 0.05,
        ];
        add(1, "ball", at, [0.25, 0.24, 0.25], hairColor);
      }
    }
    if (hair === "cap") {
      cover(cloth);
      add(1, "box", [0, 0.37, 0.33], [0.4, 0.05, 0.28], cloth);
    }
    if (hair === "beanie") {
      cover(cloth, 0.3, 0.63);
      add(1, "ring", [0, 0.36, 0], [0.57, 0.57, 1], cloth, [1.4, 0, 0]);
      add(1, "ball", [0, 0.64, -0.08], [0.15, 0.15, 0.15], TONE.white);
    }
    if (hair === "scarf") {
      add(1, "ball", [0, 0.27, -0.065], [0.66, 0.66, 0.58], cloth);
      add(0, "ball", [0, 1.16, 0], [0.5, 0.26, 0.42], cloth);
    }

    if (prop === "pack") {
      const pack = cloth === top ? TONE.ink : cloth;
      add(0, "box", [0, 0.88, -0.27], [0.42, 0.52, 0.26], pack);
      add(0, "box", [0, 0.76, -0.41], [0.3, 0.22, 0.1], top);
      for (const s of [-1, 1]) {
        add(0, "box", [s * 0.13, 0.95, 0.165], [0.055, 0.42, 0.04], pack);
      }
    }
    if (prop === "book") {
      person.grip = 1;
      add(3, "box", [0, -0.5, 0.08], [0.3, 0.07, 0.38], TONE.crimson);
      add(3, "box", [0, -0.56, 0.08], [0.28, 0.06, 0.35], TONE.white);
    }
    if (prop === "papers") {
      person.grip = 1;
      add(3, "box", [0, -0.5, 0.12], [0.32, 0.03, 0.42], TONE.white);
      add(3, "box", [0.03, -0.53, 0.14], [0.32, 0.02, 0.42], TONE.amber);
    }
    if (prop === "cup") {
      person.grip = 1;
      add(
        3,
        "tube",
        [0, -0.5, 0.1],
        [0.13, 0.13, 0.2],
        TONE.white,
        [1.5, 0, 0],
      );
      add(
        3,
        "tube",
        [0, -0.5, 0.2],
        [0.15, 0.04, 0.15],
        TONE.deep,
        [1.5, 0, 0],
      );
    }
    if (prop === "phones") {
      add(1, "ring", [0, 0.3, 0], [0.64, 0.64, 1], TONE.white);
      for (const s of [-1, 1]) {
        add(1, "ball", [s * 0.32, 0.24, 0], [0.12, 0.2, 0.2], TONE.crimson);
      }
    }
    if (prop === "board") {
      add(0, "box", [-width - 0.17, 0.62, 0], [0.07, 0.28, 0.95], TONE.amber);
      for (const z of [-0.3, 0.3]) {
        add(
          0,
          "tube",
          [-width - 0.23, 0.62, z],
          [0.1, 0.22, 0.1],
          TONE.crimson,
        );
      }
    }
    if (prop === "case") {
      const at = width + 0.38;
      add(0, "box", [at, 0.36, 0], [0.26, 0.6, 0.46], TONE.crimson);
      add(0, "box", [at, 0.36, 0], [0.275, 0.1, 0.47], TONE.white);
      add(0, "box", [at, 0.8, 0], [0.05, 0.34, 0.2], TONE.ink);
    }
    if (prop === "parcel") {
      person.grip = 2;
      add(0, "box", [0, 0.84, 0.47], [0.62, 0.5, 0.5], TONE.amber);
      add(0, "box", [0, 0.84, 0.47], [0.12, 0.51, 0.51], TONE.deep);
    }
    this.people.push(person);
    return person;
  }

  /** Moves one person's joints for this frame and writes them to the meshes. */
  draw(p: Person, dt: number, time: number, still: boolean) {
    p.clock += dt;
    const stride = Math.sin(p.clock * 9.5) * 0.75 * p.walk;
    const idle = still ? 0 : Math.sin(p.clock * 1.7) * 0.05;
    const flail = p.held ? Math.sin(time * 17 + p.homeX) * 0.8 : 0;
    const lift = Math.min(1, p.cheer) * 2.5 + (p.held ? 1.2 : 0);
    const left = p.grip === 2 ? -1.15 : 0;
    const right = p.grip ? -1.15 : 0;
    const bob = Math.abs(stride) * 0.08;
    p.cheer = Math.max(0, p.cheer - dt * 0.9);

    const [root, head, armL, armR, legL, legR] = p.bones;
    if (!root || !head || !armL || !armR || !legL || !legR) return;
    root
      .makeTranslation(p.x, p.y + bob + 0.8 * p.size, p.z)
      .multiply(step.makeRotationFromEuler(euler.set(0, p.yaw, p.tilt, "YXZ")))
      .multiply(step.makeScale(p.size, p.size, p.size))
      .multiply(step.makeTranslation(0, -0.8, 0));
    const joint = (
      bone: T.Matrix4,
      x: number,
      y: number,
      rx: number,
      ry: number,
      rz: number,
    ) =>
      bone
        .copy(root)
        .multiply(step.makeTranslation(x, y, 0))
        .multiply(step.makeRotationFromEuler(euler.set(rx, ry, rz, "YXZ")));
    const arm = p.width + 0.06;
    joint(head, 0, 1.2, p.nod, p.look, 0);
    joint(armL, -arm, 1.1, left - stride + flail, 0, -0.12 - idle - lift);
    joint(armR, arm, 1.1, right + stride - flail, 0, 0.12 + idle + lift);
    joint(legL, -0.13, 0.52, stride + flail, 0, 0);
    joint(legR, 0.13, 0.52, -stride - flail, 0, 0);
    for (const part of p.parts) {
      const bone = p.bones[part.bone];
      if (bone) {
        part.mesh.setMatrixAt(
          part.at,
          matrix.multiplyMatrices(bone, part.local),
        );
      }
    }
  }

  flush() {
    for (const mesh of Object.values(this.meshes)) {
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

/** Turns an angle toward another the short way round. */
export const turnTo = (from: number, to: number, share: number) => {
  const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + gap * share;
};

/** Straight up and back down. */
export const hop = (p: Person, power = 5.5) => {
  if (p.y < 0.05) p.vy = power;
  p.loose = true;
  p.cheer = 1.4;
};

/** Gravity, one bounce, and a small jump for anyone standing close. */
export function fall(
  p: Person,
  dt: number,
  others: Person[],
  onLand: () => void,
) {
  p.vy -= 17 * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.z += p.vz * dt;
  p.tilt -= p.spin * dt;
  if (p.y > 0) return;
  const speed = -p.vy;
  p.y = 0;
  if (speed > 6) {
    onLand();
    for (const other of others) {
      const gap = Math.hypot(other.x - p.x, other.z - p.z);
      if (other === p || other.held || gap > 2) continue;
      other.vx = (other.x - p.x) * 1.1;
      other.vz = (other.z - p.z) * 1.1;
      other.vy = 4.6 - gap;
      other.loose = true;
    }
  }
  if (speed > 3.4 && Math.abs(p.vx) > 1) {
    p.vy = speed * 0.4;
    p.vx *= 0.6;
    p.vz *= 0.6;
    p.spin *= 0.6;
  } else {
    p.loose = false;
    p.vx = p.vy = p.vz = p.spin = 0;
  }
}
