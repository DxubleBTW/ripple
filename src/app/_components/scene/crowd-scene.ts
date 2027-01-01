import * as T from "three";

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
} from "~/app/_components/scene/stage";

export type CrowdMode = "home" | "board" | "ask" | "door";

export type CrowdMark = {
  key: string;
  name: string;
  kind: "need" | "offer";
  dim: boolean;
};

export type CrowdProps = {
  mode: CrowdMode;
  /** Home only. 0 lets favors roam, 1 to 3 act out how credits move. */
  step?: number;
  /** Home only. Each change sends a new favor through the crowd. */
  pass?: number;
  /** Board only. One person per post. */
  marks?: CrowdMark[];
  active?: string | null;
  paid?: { key: string; toYou: boolean; credits: number } | null;
  /** Ask only. What you are saying, and a wave for each change. */
  bubble?: string;
  pulse?: number;
  onPick?: (key: string) => void;
  onCount?: (people: number) => void;
};

const COLS = 34;
const ROWS = 24;
const SPACE = 1.02;
const COUNT = COLS * ROWS;

const FAVORS = [
  "lends a stats textbook",
  "drives to the airport",
  "proofreads an essay",
  "shares bio notes",
  "helps with a move",
  "fixes the R install",
];

type Shot = {
  at: readonly [number, number, number];
  look: readonly [number, number, number];
};

const WIDE: Record<string, Shot> = {
  home: { at: [0, 9, 15], look: [0, 0, -0.6] },
  held: { at: [1.1, 3.7, 10], look: [1.1, 0.9, 2.4] },
  yours: { at: [0.3, 3.1, 9], look: [0.5, 0.9, 2.4] },
  spend: { at: [-1.1, 5.4, 11.5], look: [-1.1, 0.6, 1.2] },
  board: { at: [0, 6.6, 14], look: [0, 0.4, 0.4] },
  ask: { at: [0, 5, 11], look: [0, 0.8, 2] },
  door: { at: [0, 8, 14], look: [0, 0, -0.6] },
};
const TALL: Record<string, Shot> = {
  home: { at: [0, 13, 19], look: [0, 0, -0.6] },
  held: { at: [1.1, 5, 14], look: [1.1, 0.9, 2.4] },
  yours: { at: [0.7, 4.4, 13], look: [0.7, 0.9, 2.4] },
  spend: { at: [-1, 7.4, 15.5], look: [-1, 0.6, 1.2] },
  board: { at: [0, 7.2, 12], look: [0, 0.4, 0.7] },
  ask: { at: [0, 5.4, 12], look: [0, 0.9, 2] },
  door: { at: [0, 13, 19], look: [0, 0, -0.6] },
};
const STORY = ["home", "held", "yours", "spend"];

type Person = {
  x: number;
  z: number;
  height: number;
  tone: number;
  heat: number;
  lift: number;
};
type Tag = { el: HTMLElement; who: number; life: number };
type Hop = {
  from: number;
  to: number;
  t: number;
  far: number;
  end: () => void;
};

export function createCrowd(tags: HTMLElement): Actor<CrowdProps> {
  const { scene, camera, sun, rim } = makeScene(0.4);
  const still = prefersStill();
  const fog = new T.Fog(INK, 15, 34);
  scene.fog = fog;
  sun.position.set(-9, 11, 4);
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 14,
    bottom: -14,
    far: 50,
  });
  rim.position.set(10, 5, -10);

  const bodies = new T.InstancedMesh(
    new T.CapsuleGeometry(0.235, 0.42, 6, 18),
    material(0xffffff),
    COUNT,
  );
  const heads = new T.InstancedMesh(
    new T.SphereGeometry(0.19, 20, 14),
    material(0xffffff),
    COUNT,
  );
  for (const mesh of [bodies, heads]) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(120, 120),
    material(0x07080c, { roughness: 1, envMapIntensity: 0 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const coin = new T.Mesh(
    new T.CylinderGeometry(0.34, 0.34, 0.1, 36),
    material(CRIMSON, { emissive: CRIMSON, emissiveIntensity: 0.5 }),
  );
  coin.castShadow = true;
  const glow = new T.PointLight(CRIMSON, 14, 7);
  scene.add(coin, glow);

  const people: Person[] = Array.from({ length: COUNT }, (_, index) => {
    const row = Math.floor(index / COLS);
    const col = index % COLS;
    return {
      x: (col - COLS / 2 + (row % 2) / 2) * SPACE + rand(-0.13, 0.13),
      z: (row - ROWS * 0.62) * SPACE + rand(-0.13, 0.13),
      height: rand(0.88, 1.14),
      tone: Math.random(),
      heat: 0,
      lift: 0,
    };
  });
  const person = (index: number) => people[index]!;
  const nearest = (x: number, z: number, skip: number[] = []) => {
    let best = 0;
    let gap = Infinity;
    people.forEach((p, index) => {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < gap && !skip.includes(index)) {
        gap = d;
        best = index;
      }
    });
    return best;
  };

  const you = nearest(0, 3);
  const priya = nearest(2.1, 3, [you]);
  const sam = nearest(-2.9, 1.1, [you, priya]);

  let props: CrowdProps = { mode: "home" };
  let started = false;
  let tall = false;
  let width = 1;
  let height = 1;
  let clock = 0;
  let near: T.Vector3 | null = null;
  let hop: Hop | null = null;
  let resting: { x: number; z: number } = person(you);
  let count = 0;
  let waiting: { at: number; run: () => void } | null = null;
  let rings: { x: number; z: number; at: number; power: number }[] = [];
  let live: Tag[] = [];
  const held = new Map<string, number>();
  const names = new Map<string, Tag>();
  const posts = new Map<number, CrowdMark>();

  const later = (seconds: number, run: () => void) => {
    waiting = { at: clock + seconds, run };
  };
  const say = (who: number, text: string, life = 2.6) => {
    const el = document.createElement("b");
    el.textContent = text;
    tags.append(el);
    const tag = { el, who, life };
    live.push(tag);
    return tag;
  };
  const hush = () => live.forEach((t) => (t.life = Math.min(t.life, 0.35)));
  const ring = (who: number, power = 1) =>
    rings.push({ x: person(who).x, z: person(who).z, at: clock, power });
  const send = (from: number, to: number, end: () => void) => {
    const a = person(from);
    const b = person(to);
    hop = { from, to, t: 0, far: Math.hypot(a.x - b.x, a.z - b.z), end };
  };

  /* Favors roaming on their own. */
  const wander = (from: number) => {
    const p = person(from);
    const way = rand(0, Math.PI * 2);
    const far = rand(3, 5.5);
    return nearest(
      Math.min(5, Math.max(-5, p.x + Math.cos(way) * far)),
      Math.min(2, Math.max(-5, p.z + Math.sin(way) * far * 0.8)),
      [from, you],
    );
  };
  const roam = (first?: number) => {
    const quiet = props.mode === "door";
    hush();
    count = 0;
    let left = 5;
    person(you).heat = 1;
    props.onCount?.(0);
    if (!quiet) say(you, "You help out");
    const go = (from: number, to: number) =>
      send(from, to, () => {
        person(to).heat = 1;
        ring(to);
        count += 1;
        left -= 1;
        props.onCount?.(count);
        const done = to === you;
        if (!quiet) {
          hush();
          say(
            to,
            done
              ? "And back to you"
              : `Then ${FAVORS[(count - 1) % FAVORS.length]}`,
          );
        }
        if (!done) later(0.42, () => go(to, left > 1 ? wander(to) : you));
        else if (quiet) later(2.4, () => roam());
      });
    go(you, first ?? wander(you));
  };

  /* Scrolling acts out one favor, from held credits to spent credits. */
  const act = (step: number, before: number) => {
    hop = null;
    waiting = null;
    hush();
    for (const p of people) p.heat = Math.min(p.heat, 0.3);
    if (step === 0) {
      resting = person(you);
      later(0.6, () => roam());
      return;
    }
    const a = person(you);
    const b = person(priya);
    if (step === 1) {
      resting = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
      b.heat = 1;
      say(you, "You", Infinity);
      say(priya, "Priya", Infinity);
    }
    if (step === 2) {
      say(you, "You", Infinity);
      say(priya, "Priya", Infinity);
      send(before === 1 ? priya : sam, you, () => {
        resting = a;
        ring(you);
        hush();
        say(you, "You have 5 more credits", Infinity);
      });
    }
    if (step === 3) {
      say(you, "You", Infinity);
      say(sam, "Sam", Infinity);
      send(you, sam, () => {
        resting = person(sam);
        person(sam).heat = 1;
        ring(sam);
        hush();
        say(sam, "Sam drives you to the airport", Infinity);
      });
    }
  };

  /* Board: each post gets one person and keeps them. */
  const seat = (marks: CrowdMark[]) => {
    const across = tall ? 4 : 5;
    const wide = tall ? 1.6 : 2.7;
    const used = () => [...held.values(), you];
    for (const mark of marks) {
      if (held.has(mark.key)) continue;
      for (let n = 0; n < 24; n += 1) {
        const row = Math.floor(n / across);
        const x =
          ((n % across) - (across - 1) / 2) * wide +
          (row % 2) * (tall ? 0.5 : 1.1);
        const z = 3.1 - row * 2.5;
        const taken = [...held.values()].some(
          (i) => Math.hypot(person(i).x - x, person(i).z - z) < 1.05,
        );
        if (taken) continue;
        held.set(mark.key, nearest(x, z, used()));
        break;
      }
    }
    const keys = new Set(marks.map((mark) => mark.key));
    for (const key of [...held.keys()]) {
      if (keys.has(key)) continue;
      held.delete(key);
      const tag = names.get(key);
      if (tag) tag.life = 0.3;
      names.delete(key);
    }
    posts.clear();
    for (const mark of marks) {
      const who = held.get(mark.key);
      if (who === undefined) continue;
      posts.set(who, mark);
      let tag = names.get(mark.key);
      if (!tag) {
        tag = say(who, mark.name, Infinity);
        names.set(mark.key, tag);
      }
      tag.el.dataset.kind = mark.kind;
      tag.el.dataset.dim = String(mark.dim);
      tag.el.dataset.active = String(mark.key === props.active);
    }
  };

  const spot = new T.Vector3();
  const tint = new T.Color();
  const turn = new T.Quaternion();
  const tilt = new T.Euler();
  const size = new T.Vector3(1, 1, 1);
  const one = new T.Vector3(1, 1, 1);
  const matrix = new T.Matrix4();
  const cool = new T.Color(0x566176);
  const warm = new T.Color(0x8d95a4);
  const hot = new T.Color(CRIMSON);
  const paper = new T.Color(PAPER);

  const project = (who: number, y: number) => {
    const p = person(who);
    spot.set(p.x, y, p.z).project(camera);
    return [((spot.x + 1) / 2) * width, ((1 - spot.y) / 2) * height] as const;
  };
  const markAt = (x: number, y: number) => {
    let best: CrowdMark | null = null;
    let gap = 58;
    for (const [who, mark] of posts) {
      if (mark.dim) continue;
      const [px, py] = project(who, 1.1);
      const d = Math.hypot(px - x, (py - y) * 0.8);
      if (d < gap) {
        gap = d;
        best = mark;
      }
    }
    return best;
  };

  const eye = new T.Vector3();
  const look = new T.Vector3();
  let settled = false;
  const shot = () => {
    const name =
      props.mode === "home" ? (STORY[props.step ?? 0] ?? "home") : props.mode;
    return (tall ? TALL : WIDE)[name]!;
  };

  return {
    scene,
    camera,
    set(next) {
      const before = props;
      props = next;
      if (next.mode === "home") {
        const step = next.step ?? 0;
        if (!started || step !== (before.step ?? 0))
          act(step, before.step ?? 0);
        else if (next.pass !== before.pass && step === 0) {
          waiting = null;
          roam();
        }
      }
      if (next.mode === "door" && !started) later(0.8, () => roam());
      if (next.mode === "board") {
        seat(next.marks ?? []);
        const paid = next.paid;
        const who = paid ? held.get(paid.key) : undefined;
        if (paid && paid !== before.paid && who !== undefined) {
          const [from, to] = paid.toYou ? [who, you] : [you, who];
          say(you, "You", 3);
          send(from, to, () => {
            person(to).heat = 1;
            ring(to, 1.3);
            const text = `${paid.credits} ${paid.credits === 1 ? "credit" : "credits"}`;
            say(to, paid.toYou ? `${text} for you` : `${text} sent`, 3.2);
          });
        }
      }
      if (next.mode === "ask") {
        const text = next.bubble ?? "";
        const tag = live[0] ?? say(you, text, Infinity);
        tag.el.textContent = text;
        if (started && next.pulse !== before.pulse) ring(you, 0.8);
      }
      started = true;
    },
    frame(w, h) {
      const changed = tall !== w < 800;
      tall = w < 800;
      width = w;
      height = h;
      settled = false;
      if (changed && props.mode === "board") {
        held.clear();
        names.forEach((tag) => (tag.life = 0));
        names.clear();
        seat(props.marks ?? []);
      }
      fog.near = tall ? 19 : 15;
      fog.far = tall ? 38 : 34;
      if (props.mode === "home" || props.mode === "door") {
        return tall ? [0, -0.2] : [-0.2, 0.02];
      }
      return props.mode === "board"
        ? [tall ? 0 : -0.16, tall ? -0.25 : -0.06]
        : [0, 0];
    },
    move(ray, x, y) {
      near = ray?.intersectObject(floor)[0]?.point ?? null;
      const canvas = ray ? markAt(x, y) : null;
      tags.parentElement?.style.setProperty(
        "--crowd-cursor",
        props.mode === "board" && !canvas ? "default" : "pointer",
      );
    },
    tap(x, y) {
      if (props.mode === "board") {
        const mark = markAt(x, y);
        if (mark) props.onPick?.(mark.key);
      } else if (props.mode === "home" && !props.step && near) {
        waiting = null;
        roam(nearest(near.x, near.z, [you]));
      } else if (near) {
        ring(nearest(near.x, near.z), 0.8);
      }
    },
    step(dt, time) {
      clock = time;
      if (waiting && time >= waiting.at) {
        const { run } = waiting;
        waiting = null;
        run();
      }

      const { at, look: target } = shot();
      const glide = settled && !still ? ease(2.6, dt) : 1;
      settled = true;
      eye.lerp(spot.set(...at), glide);
      look.lerp(spot.set(...target), glide);
      camera.position.copy(eye);
      camera.lookAt(look);
      camera.updateMatrixWorld();

      const quiet = props.mode === "board" || props.mode === "ask";
      coin.visible = glow.visible = !quiet || hop !== null;
      if (hop) {
        const pace = Math.min(1, Math.max(0.55, hop.far * 0.16));
        hop.t += dt / (still ? 0.01 : pace);
        const k = Math.min(1, hop.t);
        const a = person(hop.from);
        const b = person(hop.to);
        coin.position.set(
          T.MathUtils.lerp(a.x, b.x, k),
          2 + Math.sin(k * Math.PI) * 1.9,
          T.MathUtils.lerp(a.z, b.z, k),
        );
        coin.rotation.set(Math.PI / 2 + k * Math.PI * 2, 0, 0);
        if (k >= 1) {
          const { end } = hop;
          resting = b;
          hop = null;
          end();
        }
      } else {
        const drift = still ? 1 : ease(7, dt);
        coin.position.x += (resting.x - coin.position.x) * drift;
        coin.position.z += (resting.z - coin.position.z) * drift;
        coin.position.y = 2 + (still ? 0 : Math.sin(time * 2.4) * 0.06);
        coin.rotation.set(Math.PI / 2, 0, still ? 0 : time);
      }
      glow.position.copy(coin.position);

      rings = rings.filter((r) => time - r.at < 2.6);
      const youGlow = props.mode !== "board";
      people.forEach((p, index) => {
        const mark = posts.get(index);
        let y = 0;
        if (!still) {
          for (const r of rings) {
            const d = Math.hypot(p.x - r.x, p.z - r.z);
            const since = time - r.at - d / 6.5;
            if (since <= 0 || since >= 0.5) continue;
            const a =
              Math.sin(since * 2 * Math.PI) * Math.max(0, 1 - d / 10) * r.power;
            y += a * 0.75;
            p.heat = Math.max(p.heat, a * 0.42);
          }
        }
        let want = near
          ? Math.max(0, 1 - Math.hypot(p.x - near.x, p.z - near.z) / 2.3)
          : 0;
        if (mark && !mark.dim) want = mark.key === props.active ? 1.5 : 0.55;
        p.lift += (want - p.lift) * ease(9, dt);
        y += p.lift * 0.5;
        if (index === you && youGlow) p.heat = 1;
        else p.heat *= Math.exp(-(p.heat > 0.5 ? 0.22 : 1.5) * dt);

        const lean =
          near && !mark && p.lift > 0.02
            ? p.lift * 0.3 * Math.sign(near.x - p.x)
            : 0;
        turn.setFromEuler(tilt.set(0, 0, -lean));
        const tallness = p.height * (1 + y * 0.06);
        size.y = tallness;
        bodies.setMatrixAt(
          index,
          matrix.compose(spot.set(p.x, 0.44 * tallness + y, p.z), turn, size),
        );
        heads.setMatrixAt(
          index,
          matrix.compose(
            spot.set(p.x + lean * 0.6, 1.07 * tallness + y, p.z),
            turn,
            one,
          ),
        );
        tint
          .copy(cool)
          .lerp(warm, Math.min(1, p.tone * 0.8 + p.lift * 0.5))
          .lerp(hot, Math.min(1, p.heat * 1.15));
        if (mark && !mark.dim) tint.copy(mark.kind === "need" ? hot : paper);
        bodies.setColorAt(index, tint);
        heads.setColorAt(index, tint);
      });
      for (const mesh of [bodies, heads]) {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }

      live = live.filter((tag) => {
        tag.life -= dt;
        if (tag.life <= 0) {
          tag.el.remove();
          return false;
        }
        const [x, y] = project(
          tag.who,
          (props.mode === "home" ? 2.5 : 1.95) + person(tag.who).lift * 0.5,
        );
        const own = tag.el.offsetWidth;
        const left = Math.min(width - own - 8, Math.max(8, x - own / 2));
        tag.el.style.transform = `translate(${left}px, ${y - tag.el.offsetHeight}px)`;
        tag.el.style.opacity = tag.life < 0.35 ? "0" : "";
        return true;
      });
    },
  };
}
