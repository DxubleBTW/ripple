import * as T from "three";

import {
  canvasTexture,
  makeCanvas,
  typeface,
} from "~/app/_components/scene/blocks";
import { clamp, ease } from "~/app/_components/scene/stage";
import { lerp, type MakeWorld, Stage } from "~/app/_components/scene/world";
import { seeded } from "~/lib/looks";

export type Note = {
  key: string;
  kind: "need" | "offer";
  /** Who and what, such as "Priya needs a ride". */
  who: string;
  title: string;
  credits: number;
};

export type WallProps = {
  notes: Note[];
  /** The note whose ticket is showing. */
  open: string | null;
  onOpen: (key: string | null) => void;
};

const FELT = { base: "#ead9c4", threads: ["#e6d4bd", "#eddecb", "#e8d6c0"] };
// The same paper for everyone. Crimson needs help, ink offers it.
const PAPER = {
  need: { back: "#fff8ee", band: "#c92a42", pin: "#c92a42" },
  offer: { back: "#fff8ee", band: "#14131a", pin: "#14131a" },
} as const;

function paint(note: Note) {
  const { canvas, pen } = makeCanvas(512, 560);
  const font = typeface();
  const { back, band } = PAPER[note.kind];
  pen.fillStyle = back;
  pen.fillRect(0, 0, 512, 560);
  pen.fillStyle = band;
  pen.fillRect(0, 0, 512, 124);
  pen.textBaseline = "middle";
  pen.font = font(44, 650);
  pen.fillStyle = back;
  pen.fillText(note.who, 32, 80, 448);
  pen.fillStyle = "#14131a";
  pen.font = font(60, 700);
  let y = 186;
  let line = "";
  const lines: string[] = [];
  for (const word of note.title.split(" ")) {
    if (line && pen.measureText(line + word).width > 448) {
      lines.push(line);
      line = "";
    }
    line += `${word} `;
  }
  lines.push(line);
  for (const [index, text] of lines.slice(0, 4).entries()) {
    const cut = index === 3 && lines.length > 4;
    pen.fillText(cut ? `${text.trim()}…` : text, 32, y, 448);
    y += 62;
  }
  pen.strokeStyle = "#14131a";
  pen.lineWidth = 5;
  pen.setLineDash([16, 12]);
  pen.beginPath();
  pen.moveTo(0, 454);
  pen.lineTo(512, 454);
  pen.stroke();
  pen.font = font(50);
  pen.fillText(
    `${note.credits} ${note.credits === 1 ? "credit" : "credits"}`,
    32,
    510,
  );
  return canvasTexture(canvas);
}

function felt() {
  const { canvas, pen } = makeCanvas(1024, 1024);
  const roll = seeded(77);
  pen.fillStyle = FELT.base;
  pen.fillRect(0, 0, 1024, 1024);
  pen.lineWidth = 2;
  for (let n = 0; n < 15000; n += 1) {
    const x = roll() * 1024;
    const y = roll() * 1024;
    const turn = roll() * 6.3;
    pen.strokeStyle = FELT.threads[n % 3]!;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x + Math.cos(turn) * 9, y + Math.sin(turn) * 9);
    pen.stroke();
  }
  const texture = canvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

const SWAY = 38;

/** Where each pin goes, row by row, given the columns in use. */
const grid = (used: number[][], wide: number, high: number, columns: number) =>
  used.flatMap((row, index) =>
    row.map(
      (column) =>
        [(column - (columns - 1) / 2) * wide, 3.45 - index * high] as const,
    ),
  );

/** Every post as paper pinned to a wall. Slide it, flick it, open it. */
export const createWall: MakeWorld<WallProps> = (host, first) => {
  const stage = new Stage(host, {
    reach: 9,
    near: 60,
    far: 120,
    fov: 30,
    fill: 0.52,
  });
  stage.setMood(0.3);
  const cloth = felt();
  const wall = new T.Mesh(
    new T.PlaneGeometry(70, 70),
    new T.MeshStandardMaterial({
      map: cloth,
      emissiveMap: cloth,
      emissive: "#dfe6ff",
      emissiveIntensity: 0.2,
      roughness: 1,
    }),
  );
  wall.receiveShadow = true;
  stage.scene.add(wall);
  const pin = new T.SphereGeometry(0.1, 16, 12);

  const make = (note: Note, index: number) => {
    const face = paint(note);
    const group = new T.Group();
    const sheet = new T.PlaneGeometry(2.1, 2.3, 10, 12);
    sheet.translate(0, -1.02, 0);
    const paper = new T.Mesh(
      sheet,
      new T.MeshStandardMaterial({
        map: face,
        emissiveMap: face,
        emissive: "#ffffff",
        emissiveIntensity: 0.22,
        side: T.DoubleSide,
        roughness: 0.9,
      }),
    );
    const tack = new T.Mesh(
      pin,
      new T.MeshStandardMaterial({
        color: PAPER[note.kind].pin,
        roughness: 0.25,
      }),
    );
    paper.castShadow = paper.receiveShadow = tack.castShadow = true;
    tack.position.set(0, 0.1, 0.14);
    group.add(paper, tack);
    group.position.z = 5;
    stage.scene.add(group);
    return {
      key: note.key,
      group,
      paper,
      rest: Float32Array.from(sheet.getAttribute("position").array),
      x: 0,
      y: 9,
      layer: 0.06,
      toX: 0,
      toY: 0,
      angle: ((index % 5) - 2) * 0.045,
      spin: 0,
      lifted: false,
      up: false,
    };
  };
  type Pinned = ReturnType<typeof make>;

  const all = new Map<string, Pinned>();
  let props = first;
  let held: Pinned | null = null;
  let top = 0;
  let rows = 3;
  let grabX = 0;
  let grabY = 0;
  const view = { x: 0, y: 0, z: 17 };

  const pinned = () => {
    const list: Pinned[] = [];
    for (const note of props.notes) {
      const sheet = all.get(note.key);
      if (sheet?.up) list.push(sheet);
    }
    return list;
  };

  /** Open places on the wall, clear of the headline and the buttons. */
  const places = (count: number) => {
    if (stage.tall) {
      return {
        scale: 1,
        slots: grid(
          [
            [0, 1, 2],
            [0, 1, 2],
            [0, 1, 2],
          ],
          2.15,
          2.45,
          3,
        ),
      };
    }
    return count > 10
      ? {
          scale: 1,
          slots: grid(
            [
              [3, 4, 5],
              [0, 1, 2, 3, 4, 5],
              [3, 4, 5],
            ],
            2.45,
            2.9,
            6,
          ),
        }
      : {
          scale: 1.16,
          slots: grid(
            [
              [2, 3, 4],
              [0, 1, 2, 3, 4],
              [3, 4],
            ],
            2.9,
            2.95,
            5,
          ),
        };
  };

  const lay = () => {
    const sheets = pinned();
    const { scale, slots } = places(sheets.length);
    rows = Math.max(1, Math.ceil(sheets.length / 3));
    sheets.forEach((sheet, index) => {
      const [x, y] = slots[index % slots.length]!;
      sheet.toX = x + (((index * 7) % 3) - 1) * 0.12;
      sheet.toY = y + (((index * 5) % 3) - 1) * 0.08;
      sheet.group.scale.setScalar(scale);
    });
  };

  const set = (next: WallProps) => {
    const changed = next.notes !== props.notes || all.size === 0;
    props = next;
    if (!changed) return;
    const wanted = new Set(next.notes.map((note) => note.key));
    next.notes.forEach((note, index) => {
      let sheet = all.get(note.key);
      if (!sheet) all.set(note.key, (sheet = make(note, index)));
      if (sheet.up) return;
      sheet.up = true;
      sheet.y = 9;
      sheet.spin = 0;
      sheet.angle = ((index % 5) - 2) * 0.045;
      sheet.group.visible = true;
    });
    for (const sheet of all.values()) {
      if (sheet.up && !wanted.has(sheet.key)) {
        sheet.up = false;
        sheet.spin = 4;
      }
    }
    lay();
    for (const sheet of pinned()) if (sheet.y === 9) sheet.x = sheet.toX;
  };

  const find = (x: number, y: number) => {
    const list = pinned();
    return list[
      stage.hit(
        x,
        y,
        list.map((sheet) => sheet.group),
      )
    ];
  };

  stage.size = lay;
  stage.grabs = (x, y) => !!find(x, y);
  stage.down = (x, y) => {
    held = find(x, y) ?? null;
    const spot = held && stage.upright(x, y, 0.6);
    if (!held || !spot) return;
    grabX = held.x - spot.x;
    grabY = held.y - spot.y;
    held.layer = 0.06 + (top += 1) * 0.002;
  };
  stage.drag = (x, y, dx) => {
    const spot = held && stage.upright(x, y, 0.6);
    if (!held || !spot) return;
    held.toX = spot.x + grabX;
    held.toY = spot.y + grabY;
    held.lifted = true;
    held.spin -= dx * 0.02;
  };
  stage.up = (_, vy) => {
    if (held) {
      held.lifted = false;
      if (vy > 16) props.onOpen(held.key);
      const edge = stage.tall ? 3 : 7.4;
      held.toX = clamp(held.toX, -edge, edge);
      held.toY = clamp(held.toY, -3.2, 5);
    }
    held = null;
  };
  stage.tap = (x, y) => {
    const sheet = find(x, y);
    props.onOpen(sheet && sheet.key !== props.open ? sheet.key : null);
  };
  stage.move = (x, y) => {
    const sheet = find(x, y);
    stage.canvas.style.cursor = held ? "grabbing" : sheet ? "grab" : "";
    if (sheet && !held && !stage.still) {
      sheet.spin += (Math.random() - 0.5) * 0.05;
    }
  };

  const bend = (sheet: Pinned, curl: number, time: number) => {
    const points = sheet.paper.geometry.getAttribute("position");
    for (let n = 0; n < points.count; n += 1) {
      const low = clamp(-sheet.rest[n * 3 + 1]! / 2.1, 0, 1);
      const breeze = stage.still
        ? 0
        : Math.sin(time * 2 + low * 3 + sheet.toX) * 0.012 * low;
      points.setZ(n, low * low * curl * 1.6 + breeze);
    }
    points.needsUpdate = true;
    sheet.paper.geometry.computeVertexNormals();
  };

  stage.step = (dt, time) => {
    const { still, tall } = stage;
    for (const sheet of all.values()) {
      const { group } = sheet;
      if (!group.visible) continue;
      const open = sheet.up && sheet.key === props.open;
      if (sheet.up) {
        const near = still ? 1 : ease(sheet.lifted ? 14 : 7, dt);
        sheet.x += (sheet.toX - sheet.x) * near;
        sheet.y += (sheet.toY - sheet.y) * near;
        sheet.spin -= sheet.angle * SWAY * dt;
        sheet.spin *= Math.exp(-3.2 * dt);
        if (!still) sheet.angle += sheet.spin * dt;
      } else {
        sheet.spin += 14 * dt;
        sheet.y -= (6 + sheet.spin) * dt * 0.5;
        sheet.layer += 4 * dt;
        sheet.angle += dt * 2;
        if (sheet.y < -14 || still) {
          group.visible = false;
          sheet.layer = 0.06;
        }
      }
      const up = sheet.lifted || open || !sheet.up ? 1 : 0;
      const depth = sheet.layer + up * 0.5;
      group.position.set(
        sheet.x,
        sheet.y,
        lerp(group.position.z, depth, still ? 1 : ease(10, dt)),
      );
      group.rotation.z = sheet.angle + Math.sin(sheet.toX * 3) * 0.05;
      bend(sheet, 0.05 + up * 0.2 + Math.abs(sheet.spin) * 0.05, time);
    }

    const shown = props.open ? all.get(props.open) : undefined;
    const focus = shown?.up ? shown : null;
    // Far enough back that every column fits.
    const far = tall ? 29 : Math.max(18.5, 28.6 / stage.camera.aspect);
    const near = tall ? 15 : far - 4;
    const middle = 3.5 - (Math.min(3, rows) * 2.45) / 2;
    const px = focus?.toX ?? 0;
    const py = focus ? focus.toY - 1 : 0;
    const glide = still ? 1 : ease(4, dt);
    view.z += ((focus ? near : far) - view.z) * (still ? 1 : ease(3, dt));
    view.x += (px * (tall ? 0.9 : 0.3) - view.x) * glide;
    view.y += ((tall ? (focus ? py : middle) : 0) - view.y) * glide;
    stage.camera.position.set(view.x, view.y + (tall ? 0 : -0.3), view.z);
    stage.camera.lookAt(
      view.x - (focus && !tall ? 1.2 : 0),
      tall ? (focus ? view.y : middle) : -0.35 + py * 0.55,
      0,
    );
    stage.camera.updateMatrixWorld();
    stage.center.set(0, -6, 0);
  };

  set(first);
  return { set, stop: () => stage.dispose() };
};
