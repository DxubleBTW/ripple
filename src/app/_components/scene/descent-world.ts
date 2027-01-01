import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import {
  addPerson,
  canvasTexture,
  makeCanvas,
  PAINT,
} from "~/app/_components/scene/blocks";
import { Kit } from "~/app/_components/scene/people";
import { clamp, ease } from "~/app/_components/scene/stage";
import { makeTown } from "~/app/_components/scene/town";
import { lerp, type MakeWorld, Stage } from "~/app/_components/scene/world";
import type { Look } from "~/lib/looks";

export type Level = "top" | "riding" | "ground";

export type DescentProps = {
  /** Days of repaying that favors take off. */
  days: number;
  /** Days of repaying the whole loan. */
  total: number;
  look: Look;
  /** Called when the view reaches the top, leaves it, or lands. */
  onLevel: (level: Level) => void;
  /** Called with each new day on the way down. */
  onDay: (day: number) => void;
};

const GAP = 0.1;
const SHEETS = 420;
const LOOSE = 110;
const RATE = 2.6;

/**
 * One sheet for every day of paying back a loan, standing on campus, with you
 * on top. Scrolling the section around it rides down to the ground.
 */
export const createDescent: MakeWorld<DescentProps> = (host, first) => {
  const stage = new Stage(host, {
    reach: 22,
    near: 40,
    far: 220,
    fov: 40,
    pale: true,
  });
  stage.setMood(0.5);
  const town = makeTown(stage, { extras: 8 });
  const track = host.closest<HTMLElement>("[data-ride]") ?? host;
  const kit = new Kit(stage.scene, 40);
  const me = addPerson(kit, first.look, 0, 0, 1.15, 1);

  const shape = new RoundedBoxGeometry(3, 0.085, 3, 2, 0.035);
  const paper = () => new T.MeshStandardMaterial({ roughness: 0.65 });
  const sheets = new T.InstancedMesh(shape, paper(), SHEETS);
  sheets.castShadow = sheets.receiveShadow = true;
  sheets.frustumCulled = false;

  const { canvas, pen } = makeCanvas(4, 64);
  pen.fillStyle = PAINT.paper;
  pen.fillRect(0, 0, 4, 64);
  pen.fillStyle = "#b3303f";
  pen.fillRect(0, 0, 4, 32);
  const bands = canvasTexture(canvas);
  bands.wrapT = T.RepeatWrapping;
  /** Stands in for the sheets too far away to draw one by one. */
  const column = new T.Mesh(
    new T.CylinderGeometry(1.42, 1.42, 1, 24, 1, true),
    new T.MeshStandardMaterial({ map: bands, roughness: 0.8 }),
  );
  column.castShadow = true;
  stage.scene.add(sheets, column);

  const loose = Array.from({ length: LOOSE }, () => {
    const mesh = new T.Mesh(shape, paper());
    mesh.visible = false;
    mesh.castShadow = true;
    stage.scene.add(mesh);
    return { mesh, move: new T.Vector3(), turn: new T.Vector3(), life: 0 };
  });

  let props = first;
  let total = 0;
  let gone = 0;
  let goal = 0;
  let kick = 0;
  let wait = 0;
  let next = 0;
  let now = 0;
  let level: Level | null = null;
  const dummy = new T.Object3D();
  const color = new T.Color();

  const height = (day: number) => (total - day) * GAP;
  const tint = (day: number) =>
    day === gone
      ? PAINT.crimson
      : Math.floor(day / 30) % 2
        ? "#fff3e3"
        : "#d2485a";

  const set = (wanted: DescentProps) => {
    props = wanted;
    const size = Math.max(1, Math.round(wanted.total));
    const days = clamp(Math.round(wanted.days), 0, size);
    if (size !== total) {
      total = size;
      gone = goal = days;
      const tall = Math.max(0.5, total * GAP - 6);
      column.scale.y = tall;
      column.position.y = tall / 2;
      bands.repeat.set(1, total / 60);
      me.y = height(gone);
    }
    if (days === goal) return;
    goal = days;
    kick = 1;
    wait = 0;
    me.cheer = 2;
    if (stage.still) gone = days;
  };

  const throwSheet = () => {
    const sheet = loose[next % LOOSE]!;
    next += 1;
    sheet.life = 2.6;
    sheet.mesh.visible = true;
    sheet.mesh.material.color.set(tint(gone));
    sheet.mesh.position.set(0, height(gone), 0);
    sheet.mesh.rotation.set(0, gone * 0.021, 0);
    const way = Math.random() * 3.1 - 0.2;
    sheet.move.set(
      Math.cos(way) * 6,
      2 + Math.random() * 4,
      -Math.sin(way) * 6,
    );
    sheet.turn.set(
      Math.random() * 8 - 4,
      Math.random() * 4 - 2,
      Math.random() * 8 - 4,
    );
  };

  const settle = (dt: number) => {
    const left = Math.abs(goal - gone);
    wait -= dt;
    if (left && wait <= 0) {
      wait = Math.min(0.06, 1.1 / left);
      const count = Math.max(1, Math.ceil(left / 40));
      for (let n = 0; n < count && gone !== goal; n += 1) {
        if (gone < goal) {
          throwSheet();
          gone += 1;
        } else gone -= 1;
      }
    }
    for (const sheet of loose) {
      if (sheet.life <= 0) continue;
      sheet.life -= dt;
      sheet.move.y -= 10 * dt;
      sheet.mesh.position.addScaledVector(sheet.move, dt);
      sheet.mesh.rotation.x += sheet.turn.x * dt;
      sheet.mesh.rotation.y += sheet.turn.y * dt;
      sheet.mesh.rotation.z += sheet.turn.z * dt;
      sheet.mesh.scale.setScalar(clamp(sheet.life * 2.4, 0.01, 1));
      if (sheet.life <= 0) sheet.mesh.visible = false;
    }
  };

  const stack = (focus: number, time: number) => {
    const from = clamp(
      Math.floor(focus - SHEETS * 0.4),
      gone,
      Math.max(gone, total - SHEETS),
    );
    const count = Math.min(SHEETS, total - from);
    sheets.count = count;
    for (let n = 0; n < count; n += 1) {
      const day = from + n;
      const below = day - gone;
      const wobble =
        Math.sin(time * 13 - below * 0.09) *
        kick *
        0.14 *
        Math.exp(-below * 0.012);
      dummy.position.set(0, height(day) - 0.045, 0);
      dummy.rotation.y = day * 0.021 + wobble;
      dummy.updateMatrix();
      sheets.setMatrixAt(n, dummy.matrix);
      sheets.setColorAt(n, color.set(tint(day)));
    }
    sheets.instanceMatrix.needsUpdate = true;
    if (sheets.instanceColor) sheets.instanceColor.needsUpdate = true;
  };

  const stand = (dt: number, time: number) => {
    const { still } = stage;
    const drop = me.y - height(gone);
    me.y -= still ? drop : Math.min(drop, drop * ease(8, dt) + dt * 0.3);
    me.held = !still && drop > 0.6;
    me.yaw = still ? 0 : Math.sin(time * 0.4) * 0.35;
    kit.draw(me, dt, time, still);
    kit.flush();
  };

  const depth = () => {
    const box = track.getBoundingClientRect();
    const room = box.height - window.innerHeight;
    return room > 1 ? clamp(-box.top / room, 0, 1) : 0;
  };

  const report = (day: number) => {
    const at: Level = now < 0.02 ? "top" : now > 0.97 ? "ground" : "riding";
    if (at !== level) props.onLevel((level = at));
    if (at === "riding") props.onDay(day);
  };

  stage.step = (dt, time) => {
    const { still, tall } = stage;
    const gap = depth() - now;
    now += still ? gap : gap * ease(RATE * 2, dt);
    kick *= Math.exp(-RATE * dt);
    const y = lerp(height(gone), 0, now);
    const day = Math.round(lerp(gone, total, now));
    settle(dt);
    stack(day, time);
    stand(dt, time);
    town.step(dt, time);
    report(day);

    const near = clamp((now - 0.86) / 0.14, 0, 1);
    const land = near * near * (3 - 2 * near);
    const far = lerp(tall ? 17 : 12, tall ? 46 : 34, land);
    const way = 0.5 + now * 5;
    const aside = tall ? 0 : -far * 0.16;
    // On a phone the controls cover the bottom, so the tower sits higher.
    const lower = tall ? far * 0.035 : 0;
    stage.camera.position.set(
      Math.sin(way) * far,
      y + lerp(far * 0.36, 9, land),
      Math.cos(way) * far,
    );
    stage.camera.lookAt(
      Math.cos(way) * aside,
      y + lerp(0.1 - lower, 7 - lower, land),
      -Math.sin(way) * aside,
    );
    stage.camera.updateMatrixWorld();
    stage.center.set(0, now > 0.8 ? 0 : y, 0);
  };

  set(first);
  return { set, stop: () => stage.dispose() };
};
