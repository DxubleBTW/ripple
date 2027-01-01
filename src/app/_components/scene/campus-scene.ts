import * as T from "three";

import {
  fall,
  hop,
  Kit,
  type Person,
  turnTo,
} from "~/app/_components/scene/people";
import {
  type Actor,
  clamp,
  ease,
  flatRing,
  makeScene,
  prefersStill,
  Ripples,
} from "~/app/_components/scene/stage";
import { Tags, type Tagged } from "~/app/_components/scene/tags";
import { type Category } from "~/lib/categories";
import { type Look, randomLook, seeded, TONE } from "~/lib/looks";

export type Mark = {
  key: string;
  name: string;
  /** What follows the name on the tag: "needs a ride". */
  rest: string;
  look: Look;
  category: string;
};

export type PlaceId = "all" | "library" | "dorms" | "lot" | "cafe";

export type CampusProps = {
  marks: Mark[];
  active: string | null;
  /** A new object flies the camera there, even to the same place again. */
  place: { id: PlaceId };
  /** A new object zooms by the factor. */
  zoom: { by: number } | null;
  onPick: (key: string | null) => void;
};

type Spot = readonly [number, number];

const PLACES: Record<Exclude<PlaceId, "all">, Spot> = {
  library: [-7.6, -4.4],
  dorms: [7.4, -4.6],
  lot: [8.2, 6.4],
  cafe: [-7.4, 7],
};

/** People stand where their kind of help happens. */
const SPOTS: Record<Category, Spot[]> = {
  ride: [
    [5.3, 6.7],
    [9.1, 6.9],
    [11.9, 6.6],
    [7.2, 6.3],
  ],
  tutoring: [
    [-10.8, -2.8],
    [-4.9, -2.9],
    [-7.8, -1.5],
  ],
  textbook: [
    [2, 3],
    [-3.1, 2],
    [-2.2, -4.2],
  ],
  notes: [
    [-5.2, 7.9],
    [-4.9, 5],
    [-8.9, 10],
  ],
  other: [
    [5, -4.1],
    [8.6, -3.4],
    [11, -3.5],
  ],
};

const INNER = 4.6;
const OUTER = 17.2;

function build(kit: Kit, scene: T.Scene) {
  const random = seeded(991);
  const box = (
    at: readonly [number, number, number],
    size: readonly [number, number, number],
    tint: string,
    shape: "slab" | "box" = "slab",
  ) => kit.put(shape, [at[0], at[1] + size[1] / 2, at[2]], size, tint);

  // The paths are ripples around the fountain.
  const ripples = [
    [INNER - 0.75, INNER + 0.75, 1],
    [OUTER - 0.85, OUTER + 0.85, 0.85],
    [27, 28.4, 0.5],
    [38, 39.2, 0.28],
    [51, 52, 0.14],
  ] as const;
  for (const [inner, outer, opacity] of ripples) {
    // The far side would run through the headline, so it is left open.
    const arc = inner > OUTER ? ([Math.PI * 0.9, Math.PI * 1.22] as const) : [];
    const ring = flatRing(inner, outer, TONE.pink, ...arc);
    ring.material.opacity = opacity;
    ring.position.y = 0.012;
    ring.receiveShadow = false;
    scene.add(ring);
  }
  for (const turn of [0, 1, 2, 3]) {
    const path = new T.Mesh(
      new T.PlaneGeometry(1.4, OUTER - INNER - 1.5),
      new T.MeshBasicMaterial({
        color: TONE.pink,
        depthWrite: false,
      }),
    );
    const middle = (OUTER + INNER) / 2;
    path.rotation.set(-Math.PI / 2, 0, (turn * Math.PI) / 2);
    path.position.set(
      Math.sin((turn * Math.PI) / 2) * middle,
      0.01,
      Math.cos((turn * Math.PI) / 2) * middle,
    );
    path.renderOrder = -1;
    scene.add(path);
  }

  // Fountain
  kit.put("tube", [0, 0.2, 0], [3, 0.4, 3], TONE.white);
  kit.put("tube", [0, 0.35, 0], [2.55, 0.2, 2.55], TONE.crimson);
  kit.put("flare", [0, 0.8, 0], [0.8, 1.1, 0.8], TONE.white);
  kit.put("ball", [0, 1.5, 0], [0.55, 0.55, 0.55], TONE.crimson);

  // Library
  const [lx, lz] = [-8, -7];
  for (let n = 0; n < 3; n += 1) {
    box(
      [lx, n * 0.16, lz + 1.05 - n * 0.18],
      [8.2 - n * 0.3, 0.16, 5.4 - n * 0.3],
      TONE.white,
    );
  }
  box([lx, 0.48, lz], [7.2, 3.2, 3.4], TONE.crimson);
  for (let n = 0; n < 6; n += 1) {
    kit.put(
      "tube",
      [lx - 3.1 + n * 1.24, 2.05, lz + 2.25],
      [0.42, 3.1, 0.42],
      TONE.white,
    );
  }
  box([lx, 3.6, lz + 0.8], [7.8, 0.34, 5], TONE.white);
  const gable = new T.Shape();
  gable.moveTo(-3.9, 0);
  gable.lineTo(3.9, 0);
  gable.lineTo(0, 1.6);
  const roof = new T.Mesh(
    new T.ExtrudeGeometry(gable, { depth: 5, bevelEnabled: false }),
    new T.MeshStandardMaterial({ color: TONE.deep, roughness: 0.75 }),
  );
  roof.position.set(lx, 3.94, lz - 1.7);
  roof.castShadow = roof.receiveShadow = true;
  scene.add(roof);
  box([lx, 0.48, lz + 1.72], [1.2, 2, 0.1], TONE.ink);
  for (const x of [-2.5, -1.4, 1.4, 2.5]) {
    box([lx + x, 1.3, lz + 1.72], [0.62, 1.3, 0.1], TONE.ink);
  }

  // Dorms
  const dorms = [
    [5.5, -7.3, 5.6, TONE.ink],
    [10, -6.9, 4.2, TONE.deep],
  ] as const;
  for (const [x, z, high, wall] of dorms) {
    box([x, 0, z], [3.5, high, 3.2], wall);
    box([x, high, z], [3.8, 0.24, 3.5], TONE.white);
    box([x, 0, z + 1.6], [0.8, 1.15, 0.12], TONE.crimson);
    for (let floor = 0; floor < Math.floor(high / 1.1) - 1; floor += 1) {
      for (let n = 0; n < 4; n += 1) {
        const lit = random() < 0.6 ? TONE.white : TONE.pink;
        const y = 1.5 + floor * 1.1;
        box([x - 1.2 + n * 0.8, y, z + 1.6], [0.42, 0.58, 0.07], lit);
        box([x - 1.75, y, z - 1.1 + n * 0.72], [0.07, 0.58, 0.4], lit);
      }
    }
  }

  // Parking lot
  box([8.4, 0, 6.6], [9.4, 0.05, 6.2], TONE.ink);
  for (let n = 0; n < 6; n += 1) {
    for (const z of [4.7, 8.5]) {
      box([4 + n * 1.76, 0.05, z], [0.08, 0.02, 2], TONE.white);
    }
  }
  const car = (x: number, z: number, tint: string, way: 1 | -1) => {
    box([x, 0.22, z], [1.05, 0.42, 1.95], tint, "box");
    box([x, 0.56, z - 0.1 * way], [0.9, 0.42, 1.05], TONE.slate, "box");
    box([x, 0.9, z - 0.1 * way], [0.8, 0.07, 0.9], tint, "box");
    for (const a of [-0.5, 0.5]) {
      for (const b of [-0.6, 0.6]) {
        kit.put("tube", [x + a, 0.24, z + b], [0.38, 0.14, 0.38], TONE.slate, [
          0,
          0,
          Math.PI / 2,
        ]);
      }
    }
    for (const a of [-0.3, 0.3]) {
      box([x + a, 0.4, z + 0.97 * way], [0.2, 0.1, 0.05], TONE.white);
    }
  };
  car(4.88, 4.65, TONE.crimson, 1);
  car(8.4, 4.65, TONE.white, 1);
  car(11.9, 4.65, TONE.pink, 1);
  car(6.64, 8.5, TONE.white, -1);
  car(10.16, 8.5, TONE.crimson, -1);

  // Café
  const [cx, cz] = [-9.4, 6.8];
  box([cx, 0, cz], [5.4, 2.1, 4.4], TONE.deep);
  box([cx, 2.1, cz], [5.8, 0.24, 4.8], TONE.crimson);
  box([cx - 0.6, 2.34, cz - 0.6], [1.5, 0.6, 1.3], TONE.white);
  box([cx, 0.7, cz + 2.2], [3.6, 1, 0.1], TONE.pink);
  box([cx + 2.74, 0.7, cz + 0.2], [0.1, 1, 2.7], TONE.ink);
  for (let n = 0; n < 6; n += 1) {
    kit.put(
      "slab",
      [cx + 3.05, 1.86, cz - 1.65 + n * 0.66],
      [0.95, 0.08, 0.66],
      n % 2 ? TONE.white : TONE.crimson,
      [0, 0, -0.35],
    );
  }
  for (const [x, z] of [
    [-4, 9.6],
    [-3.2, 6.4],
  ] as const) {
    kit.put("tube", [x, 0.6, z], [1, 0.07, 1], TONE.white);
    kit.put("tube", [x, 0.95, z], [0.07, 1.9, 0.07], TONE.ink);
    kit.put("flare", [x, 2, z], [2, 0.42, 2], TONE.crimson);
  }

  // Trees, thinner the further they are from the middle.
  const tree = (x: number, z: number, size: number) => {
    const roll = random();
    const leaf = roll < 0.4 ? TONE.deep : roll < 0.8 ? TONE.crimson : TONE.pink;
    kit.put("tube", [x, 0.55 * size, z], [0.22, 1.1 * size, 0.22], TONE.wine);
    kit.put(
      "ball",
      [x, 1.75 * size, z],
      [1.7 * size, 1.6 * size, 1.7 * size],
      leaf,
    );
    kit.put(
      "ball",
      [x + 0.45 * size, 1.35 * size, z + 0.3],
      [1.05 * size, size, 1.05 * size],
      leaf,
    );
  };
  for (const [x, z, size] of [
    [-3, -5.6, 1.1],
    [2.6, -5.4, 1.2],
    [-1.7, 11, 1],
    [1.8, 12, 1.1],
    [-13.4, -2, 1.1],
    [13.6, -2.2, 1.1],
    [-13.4, 2.4, 0.9],
    [13.4, 1.9, 1],
    [1.7, -12, 1.3],
    [-1.9, -13, 1.1],
  ] as const) {
    tree(x, z, size);
  }
  for (let n = 0; n < 46; n += 1) {
    const angle = n * 2.4;
    const far = 20.3 + (n % 3) * 9.6 + random() * 4;
    const [x, z] = [Math.sin(angle) * far, Math.cos(angle) * far];
    if (z < -16 && Math.abs(x + z * 0.3) < 24) continue;
    tree(x, z, 0.9 + random() * 0.8);
  }
}

type Walker = { person: Person; radius: number; angle: number; pace: number };

export function createCampus(host: HTMLElement): Actor<CampusProps> {
  const { scene, camera } = makeScene(24);
  const still = prefersStill();
  const fog = new T.Fog(0xfaf1eb, 40, 90);
  scene.fog = fog;
  const town = new Kit(scene, 420);
  const extras = new Kit(scene, 460);
  const posters = new Kit(scene, 420);
  const ripples = new Ripples(scene);
  build(town, scene);

  const random = seeded(4217);
  for (const [x, z] of [
    [-9.6, -2.2],
    [2.6, 0.9],
    [-4.7, 10.3],
    [-2.5, 7.2],
    [3.4, 10.6],
    [9.4, 2],
    [10.3, 2.2],
    [-10.4, 2.3],
    [-9.5, 2.1],
    [7.2, 1.9],
    [-1.6, 2.2],
  ] as const) {
    extras.person(randomLook(random), x, z, random).yaw = random() * 6;
  }
  const walkers: Walker[] = Array.from({ length: 17 }, (_, n) => {
    const inner = n % 3 === 0;
    const radius = (inner ? INNER : OUTER) + random() - 0.5;
    const pace = (0.8 + random() * 0.6) * (n % 2 ? 1 : -1);
    const person = extras.person(randomLook(random), 0, 0, random);
    return { person, radius, angle: n * 1.9, pace };
  });

  let props: CampusProps = {
    marks: [],
    active: null,
    place: { id: "all" },
    zoom: null,
    onPick: () => undefined,
  };
  let people: Tagged[] = [];
  const tags = new Tags(host, camera, (key) => props.onPick(key));
  let tall = false;
  let full = 42;
  const goal = { x: 0, z: 0, far: 42, low: 0.72 };
  const now = { x: 0, z: 0, far: 60, low: 0.9 };

  const fly = (x: number, z: number, far: number, low = 0.72) =>
    Object.assign(goal, { x, z, far, low });
  const goTo = (id: PlaceId) => {
    if (id === "all") fly(0, tall ? 1 : 0, full);
    else
      fly(PLACES[id][0], PLACES[id][1] + (tall ? 3.5 : 1), tall ? 30 : 22, 0.6);
  };

  const populate = () => {
    posters.clear();
    tags.clear();
    const used: Partial<Record<string, number>> = {};
    const dice = seeded(77);
    people = props.marks.slice(0, 15).map((mark, index) => {
      const kind = (
        mark.category in SPOTS ? mark.category : "other"
      ) as Category;
      const turn = used[kind] ?? 0;
      used[kind] = turn + 1;
      const angle = index * 2.1;
      const [x, z] = SPOTS[kind][turn] ?? [
        Math.sin(angle) * 6.2,
        Math.cos(angle) * 6.2,
      ];
      const person = posters.person(mark.look, x, z, dice, 1.06);
      person.yaw = -0.2;
      return {
        key: mark.key,
        person,
        tag: tags.make(mark.key, mark.name, mark.rest),
      };
    });
  };

  return {
    scene,
    camera,
    set(next) {
      const last = props;
      props = next;
      if (next.marks !== last.marks) populate();
      if (next.active !== last.active) {
        const picked = people.find((item) => item.key === next.active);
        for (const item of people) {
          if (item === picked) item.tag.dataset.active = "true";
          else delete item.tag.dataset.active;
        }
        if (picked) {
          hop(picked.person);
          ripples.add(picked.person.x, picked.person.z, 5);
          fly(
            picked.person.x + (tall ? 0 : 2.2),
            picked.person.z + (tall ? 3.4 : 0),
            tall ? 19 : 14,
            0.42,
          );
        } else {
          goTo("all");
        }
      }
      if (next.place !== last.place) goTo(next.place.id);
      if (next.zoom && next.zoom !== last.zoom) {
        goal.far = clamp(goal.far * next.zoom.by, 9, full);
      }
    },
    frame(width, height) {
      tall = width < height;
      const atRest = goal.far === full;
      full = tall ? 64 : 43;
      if (atRest) goal.far = full;
      tags.width = width;
      tags.height = height;
      fog.near = full * 1.02;
      fog.far = full * 2;
      return [0, tall ? -0.05 : -0.1];
    },
    move(at) {
      host.dataset.hot = at && tags.pick(people, ...at) ? "true" : "";
    },
    drag(dx, dy) {
      const scale = (now.far / tags.height) * 0.62;
      goal.x = clamp(goal.x - dx * scale, -15, 15);
      goal.z = clamp(goal.z - dy * scale * 1.3, -12, 12);
    },
    zoom(factor) {
      goal.far = clamp(goal.far * factor, 9, full);
    },
    tap(x, y) {
      const hit = tags.pick(people, x, y, 12);
      if (hit?.key === props.active && hit) hop(hit.person);
      else props.onPick(hit?.key ?? null);
    },
    step(dt, time) {
      const near = still ? 1 : ease(3.4, dt);
      now.x += (goal.x - now.x) * near;
      now.z += (goal.z - now.z) * near;
      now.far += (goal.far - now.far) * near;
      now.low += (goal.low - now.low) * near;
      const swing = -0.3;
      camera.position.set(
        now.x + Math.sin(swing) * Math.cos(now.low) * now.far,
        Math.sin(now.low) * now.far,
        now.z + Math.cos(swing) * Math.cos(now.low) * now.far,
      );
      camera.lookAt(now.x, 0.6, now.z);
      camera.updateMatrixWorld();

      for (const walker of walkers) {
        const { person, radius, pace } = walker;
        if (!still) walker.angle += (pace / radius) * dt;
        person.walk = still ? 0 : 0.75;
        person.x = Math.sin(walker.angle) * radius;
        person.z = Math.cos(walker.angle) * radius;
        person.yaw = walker.angle + (pace > 0 ? Math.PI / 2 : -Math.PI / 2);
      }
      for (const person of extras.people) extras.draw(person, dt, time, still);

      for (const { key, person } of people) {
        if (person.loose) {
          fall(person, dt, [], () => ripples.add(person.x, person.z, 2));
        } else if (!still && Math.sin(time * 0.9 + person.x * 3) > 0.8) {
          person.cheer = 0.5 + Math.sin(time * 11) * 0.08;
        }
        person.yaw = turnTo(
          person.yaw,
          key === props.active ? swing + 0.1 : swing,
          ease(6, dt),
        );
        posters.draw(person, dt, time, still);
      }
      extras.flush();
      posters.flush();
      ripples.step(dt);
      host.dataset.far = now.far > full * 0.8 ? "true" : "";
      tags.place(people);
    },
  };
}
