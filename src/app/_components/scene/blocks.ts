import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import type { Kit } from "~/app/_components/scene/people";
import type { Stage } from "~/app/_components/scene/world";
import { type Look, seeded } from "~/lib/looks";

export const PAINT = {
  crimson: "#c92a42",
  brick: "#a4283a",
  deep: "#7d1a2b",
  wine: "#4d101c",
  ink: "#14131a",
  white: "#fff8ee",
  paper: "#f4e8d8",
  stone: "#dccbb6",
  rust: "#c4512d",
  amber: "#ffc46b",
} as const;

export type Vec = [number, number, number];

const SHAPES = {
  box: () => new T.BoxGeometry(1, 1, 1),
  soft: () => new RoundedBoxGeometry(1, 1, 1, 3, 0.12),
  tube: () => new T.CylinderGeometry(0.5, 0.5, 1, 32),
  cone: () => new T.ConeGeometry(0.5, 1, 24),
  ball: () => new T.SphereGeometry(0.5, 16, 12),
  rock: () => new T.IcosahedronGeometry(0.5, 2),
  ring: () => new T.TorusGeometry(0.5, 0.05, 8, 64),
};
type Shape = keyof typeof SHAPES;

/** Collects painted parts and merges them into one mesh, so detail is cheap. */
export class Block {
  private solid: T.BufferGeometry[] = [];
  private lit: T.BufferGeometry[] = [];

  add(
    shape: Shape,
    at: Vec,
    size: Vec,
    tint: string,
    turn: Vec = [0, 0, 0],
    glows = false,
  ) {
    let part: T.BufferGeometry = SHAPES[shape]();
    if (part.index) part = part.toNonIndexed();
    part.applyMatrix4(
      new T.Matrix4().compose(
        new T.Vector3(...at),
        new T.Quaternion().setFromEuler(new T.Euler(...turn)),
        new T.Vector3(...size),
      ),
    );
    if (shape === "rock") part.computeVertexNormals();
    const color = new T.Color(tint);
    const count = part.getAttribute("position").count;
    const paint = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) color.toArray(paint, i * 3);
    part.setAttribute("color", new T.BufferAttribute(paint, 3));
    (glows ? this.lit : this.solid).push(part);
    return this;
  }

  /** Stands on its point instead of being centred on it. */
  up(at: Vec, size: Vec, tint: string, shape: Shape = "box") {
    return this.add(shape, [at[0], at[1] + size[1] / 2, at[2]], size, tint);
  }

  /** A lit window or screen. It brightens at night. */
  glow(at: Vec, size: Vec, turn?: Vec) {
    return this.add("box", at, size, "#ffffff", turn, true);
  }

  build(stage: Stage, roughness = 0.78) {
    const group = new T.Group();
    if (this.solid.length) {
      const mesh = new T.Mesh(
        mergeGeometries(this.solid),
        new T.MeshStandardMaterial({ vertexColors: true, roughness }),
      );
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    if (this.lit.length) {
      group.add(new T.Mesh(mergeGeometries(this.lit), stage.lamp));
    }
    for (const part of [...this.solid, ...this.lit]) part.dispose();
    return group;
  }
}

/** The headline typeface, for words painted inside a scene. */
export const typeface = () => {
  const family = getComputedStyle(document.body)
    .getPropertyValue("--font-display")
    .trim();
  return (size: number, weight = 750) => `${weight} ${size}px ${family}`;
};

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("No 2D canvas");
  return { canvas, pen };
}

export function canvasTexture(canvas: HTMLCanvasElement) {
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A flat sign with words on it. */
export function words(
  text: string,
  width: number,
  height: number,
  back: string,
  front: string,
  size: number,
) {
  const { canvas, pen } = makeCanvas(1024, Math.round((1024 * height) / width));
  pen.fillStyle = back;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = front;
  pen.font = typeface()(size);
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText(text, 512, canvas.height * 0.54, 960);
  return new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshStandardMaterial({ map: canvasTexture(canvas), roughness: 0.8 }),
  );
}

/** A person with brows and a smile on top of the shared figure. */
export function addPerson(
  kit: Kit,
  look: Look,
  x: number,
  z: number,
  size = 1.06,
  seed = 5,
) {
  const person = kit.person(look, x, z, seeded(seed), size);
  const add = (
    shape: "box" | "ball",
    at: Vec,
    dims: Vec,
    tint: string,
    r = 0,
  ) =>
    person.parts.push({
      bone: 1,
      ...kit.put(shape, at, dims, tint, [0, 0, r]),
    });
  const covered = ["scarf", "cap", "beanie"].includes(look.hair);
  const brow = covered ? "#22161a" : look.hairColor;
  for (const s of [-1, 1]) {
    add("box", [s * 0.1, 0.345, 0.262], [0.085, 0.022, 0.03], brow, s * 0.12);
  }
  for (let i = -4; i <= 4; i += 1) {
    const mx = i * 0.015;
    add(
      "ball",
      [mx, 0.116 + mx * mx * 6.5, 0.248 - Math.abs(mx) * 0.13],
      [0.026, 0.022, 0.022],
      "#4a0f1a",
    );
  }
  return person;
}
