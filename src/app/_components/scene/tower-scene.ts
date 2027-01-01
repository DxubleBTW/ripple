import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import {
  type Actor,
  CRIMSON,
  ease,
  INK,
  makeScene,
  material,
  PAPER,
  prefersStill,
  rand,
  STEEL,
} from "~/app/_components/scene/stage";

export type TowerProps = { days: number; total: number };

const SHOWN = 420;
const GAP = 0.1;
const BAND = 30;

type Hit = { at: number; from: number; power: number };

/** One sheet per day of a loan, last day on top. Fewer days, shorter tower. */
export function createTower(): Actor<TowerProps> {
  const { scene, camera, sun, rim } = makeScene(0.45);
  const still = prefersStill();
  const fog = new T.Fog(INK, 9, 24);
  scene.fog = fog;
  sun.position.set(-5, 9, 7);
  Object.assign(sun.shadow.camera, {
    left: -6,
    right: 6,
    top: 7,
    bottom: -14,
    far: 40,
  });
  rim.position.set(7, 2, -6);

  const shape = new RoundedBoxGeometry(3, 0.085, 3, 2, 0.035);
  const sheets = new T.InstancedMesh(
    shape,
    material(0xffffff, { roughness: 0.55 }),
    SHOWN,
  );
  sheets.castShadow = sheets.receiveShadow = true;
  sheets.frustumCulled = false;
  scene.add(sheets);

  const corners = [
    [-1.5, -1.5],
    [1.5, -1.5],
    [1.5, 1.5],
    [-1.5, 1.5],
  ] as const;
  const outline = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(
      corners.map(([x, z]) => new T.Vector3(x, 0.06, z)),
    ),
    new T.LineBasicMaterial({ color: STEEL, transparent: true, opacity: 0 }),
  );
  scene.add(outline);

  const loose = Array.from({ length: 70 }, () => {
    const mesh = new T.Mesh(shape, material(PAPER, { roughness: 0.55 }));
    mesh.castShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, vel: new T.Vector3(), spin: new T.Vector3(), life: 0 };
  });

  const last = new T.Color(CRIMSON);
  const dark = new T.Color(0x747d8f);
  const pale = new T.Color(0xb9b5ac);
  const colorOf = (day: number, top: boolean) =>
    top ? last : Math.floor(day / BAND) % 2 ? pale : dark;

  const up = new T.Vector3(0, 1, 0);
  const one = new T.Vector3(1, 1, 1);
  const spot = new T.Vector3();
  const spin = new T.Quaternion();
  const matrix = new T.Matrix4();

  let hits: Hit[] = [];
  let gone = 0;
  let goal = 0;
  let total = SHOWN;
  let wait = 0;
  let next = 0;
  let turn = 0.5;
  let turning = 0;
  let top = 0;
  let clock = 0;
  let distance = 11.5;
  const yOf = (day: number) => -day * GAP;

  const angle = (day: number) => {
    let value = day * 0.021 + turn;
    for (const hit of hits) {
      const since = clock - hit.at - (day - hit.from) * 0.055;
      if (since <= 0 || day < hit.from) continue;
      value +=
        Math.sin(since * 15) *
        Math.exp(-since * 3.4 - (day - hit.from) * 0.008) *
        0.16 *
        hit.power;
    }
    return value;
  };

  const peel = () => {
    const piece = loose[next++ % loose.length];
    if (piece) {
      piece.mesh.visible = true;
      piece.life = 2.6;
      piece.mesh.scale.setScalar(1);
      piece.mesh.material.color.copy(colorOf(gone, gone === 0));
      piece.mesh.position.set(0, yOf(gone), 0);
      piece.mesh.rotation.set(0, angle(gone), 0);
      piece.vel.set(rand(2.5, 6), rand(1.5, 4.5), rand(-5, 0));
      piece.spin.set(rand(-5, 5), rand(-3, 3), rand(-7, -2));
    }
    gone += 1;
  };

  return {
    scene,
    camera,
    set(props) {
      total = Math.max(1, Math.round(props.total));
      const wanted = Math.min(total - 1, Math.round(props.days));
      if (wanted === goal) return;
      const change = Math.abs(wanted - goal);
      goal = wanted;
      wait = 0;
      if (still) gone = goal;
      hits.push({
        at: clock,
        from: gone,
        power: Math.min(1.5, 0.6 + change / 30),
      });
    },
    frame(width, height) {
      const wide = width > height * 0.95;
      distance = wide ? 12 : 13.5;
      fog.near = distance - 1.5;
      fog.far = distance + 12;
      return [0, wide ? 0 : -0.06];
    },
    drag(dx) {
      turning = dx * 0.25;
    },
    step(dt, time) {
      clock = time;
      const left = goal - gone;
      wait -= dt;
      if (left !== 0 && wait <= 0) {
        wait = Math.min(0.05, 1.2 / Math.abs(left));
        const batch = Math.max(1, Math.ceil(Math.abs(left) / 30));
        for (let n = 0; n < batch && gone !== goal; n += 1) {
          if (gone < goal) peel();
          else gone -= 1;
        }
      }
      for (const piece of loose) {
        if (piece.life <= 0) continue;
        piece.life -= dt;
        piece.vel.y -= 11 * dt;
        piece.mesh.position.addScaledVector(piece.vel, dt);
        piece.mesh.rotation.x += piece.spin.x * dt;
        piece.mesh.rotation.y += piece.spin.y * dt;
        piece.mesh.rotation.z += piece.spin.z * dt;
        piece.mesh.scale.setScalar(
          Math.max(0.01, Math.min(1, piece.life * 2.4)),
        );
        if (piece.life <= 0) piece.mesh.visible = false;
      }
      turn += (turning + (still ? 0 : 0.09)) * dt;
      turning *= Math.exp(-2.4 * dt);
      hits = hits.filter((hit) => time - hit.at < 6);
      top += (yOf(gone) - top) * ease(3.2, dt);
      outline.rotation.y = turn;
      outline.material.opacity = gone ? 0.85 : 0;
      camera.position.set(0, top + distance * 0.46, distance * 0.89);
      camera.lookAt(0, top - 1.9, 0);
      sun.position.y = top + 9;
      sun.target.position.set(0, top - 2, 0);
      rim.position.y = top + 3;

      sheets.count = Math.min(SHOWN, total - gone);
      for (let k = 0; k < sheets.count; k += 1) {
        const day = gone + k;
        spin.setFromAxisAngle(up, angle(day));
        matrix.compose(spot.set(0, yOf(day), 0), spin, one);
        sheets.setMatrixAt(k, matrix);
        sheets.setColorAt(k, colorOf(day, k === 0));
      }
      sheets.instanceMatrix.needsUpdate = true;
      if (sheets.instanceColor) sheets.instanceColor.needsUpdate = true;
    },
  };
}
