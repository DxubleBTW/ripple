import * as T from "three";

import { addPerson, PAINT } from "~/app/_components/scene/blocks";
import {
  fall,
  hop,
  Kit,
  type Person,
  turnTo,
} from "~/app/_components/scene/people";
import { Signs } from "~/app/_components/scene/signs";
import { ease } from "~/app/_components/scene/stage";
import { makeTown, ROAD, SPOTS, WALLS } from "~/app/_components/scene/town";
import { type MakeWorld, Stage } from "~/app/_components/scene/world";
import type { Category } from "~/lib/categories";
import type { Look } from "~/lib/looks";
import type { Mark } from "~/lib/marks";
import { steerAround } from "~/lib/route";

export type Stick = { x: number; y: number };

export type WalkProps = {
  me: Look;
  /** Posts that still need an answer. Each one stands on campus. */
  marks: Mark[];
  /** Posts you answered. Their owners walk along behind you. */
  helped: string[];
  /** The post whose ticket is showing. */
  open: string | null;
  /** The thumb stick writes here, and the scene reads it every frame. */
  stick: Stick;
  onNear: (key: string | null) => void;
};

type Friend = { key: string; person: Person; helped: boolean };

const KEYS: Record<string, "up" | "down" | "left" | "right"> = {
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
};

const CROWD = 12;
const SPEED = 6.2;
const TALK = 2.3;

const solid = (x: number, z: number) =>
  Math.hypot(x, z) > ROAD - 2 ||
  z < -5.2 ||
  WALLS.some(
    ([wx, wz, w, d]) =>
      Math.abs(x - wx) < w + 0.35 && Math.abs(z - wz) < d + 0.35,
  );

/** Steer yourself around campus and walk up to people. */
export const createWalk: MakeWorld<WalkProps> = (host, first) => {
  const stage = new Stage(host, { reach: 17, near: 26, far: 78 });
  stage.setMood(0.55);
  const town = makeTown(stage);
  const kit = new Kit(stage.scene, 420);
  const signs = new Signs(stage, host);
  const me = addPerson(kit, first.me, 0, 4.6, 1.16, 1);
  me.yaw = Math.PI;

  const flat = new T.MeshBasicMaterial({ color: PAINT.crimson });
  const ring = new T.Mesh(new T.RingGeometry(0.62, 0.74, 40), flat);
  ring.rotation.x = -Math.PI / 2;
  const arrow = new T.Mesh(new T.ConeGeometry(0.24, 0.5, 3), flat);
  arrow.rotation.order = "YXZ";
  stage.scene.add(ring, arrow);

  let props = first;
  let friends: Friend[] = [];
  const used: Partial<Record<string, number>> = {};
  let goal: { x: number; z: number } | null = null;
  let asked: string | null = null;
  let shut: string | null = null;
  /** The person whose sign was tapped. Nobody else stops you on the way. */
  let want: string | null = null;
  let moved = 0;
  /** Which way around an obstacle: 1, -1, or 0 when the route is clear. */
  let detour = 0;
  const line: Person[] = [];
  const trail: { x: number; z: number }[] = [];
  const held = new Set<string>();
  const cam = { x: 0, z: 4.6, far: 30 };

  const find = (key: string | null) =>
    friends.find((friend) => friend.key === key);

  const join = (mark: Mark, index: number) => {
    const spots = SPOTS[mark.category as Category] ?? SPOTS.other;
    const turn = used[mark.category] ?? 0;
    used[mark.category] = turn + 1;
    const [x, z] = spots[turn] ?? [
      Math.sin(index * 1.3) * 7.4,
      Math.cos(index * 1.3) * 7.4 + 1,
    ];
    const person = addPerson(kit, mark.look, x, z, 1.12, index + 2);
    const friend = { key: mark.key, person, helped: false };
    friends.push(friend);
    signs.add(mark, person, () => {
      shut = null;
      asked = null;
      want = mark.key;
      const side = me.x < person.x ? -1.3 : 1.3;
      const spot = { x: person.x + side, z: person.z + 0.7 };
      if (stage.still) Object.assign(me, spot);
      else goal = spot;
    });
  };

  const set = (next: WalkProps) => {
    const last = props;
    props = next;
    for (const mark of next.marks) {
      if (friends.length < CROWD && !find(mark.key)) join(mark, friends.length);
    }
    friends = friends.filter((friend) => {
      if (next.helped.includes(friend.key)) {
        if (!friend.helped) {
          friend.helped = true;
          signs.remove(friend.key);
          line.push(friend.person);
          hop(friend.person, 6);
          hop(me, 5);
        }
        return true;
      }
      if (next.marks.some((mark) => mark.key === friend.key)) return true;
      // Someone else answered this post, so its owner leaves.
      signs.remove(friend.key);
      friend.person.y = -60;
      kit.draw(friend.person, 0, 0, true);
      return false;
    });
    if (last.open && !next.open) {
      shut = last.open;
      asked = null;
    }
    asked = next.open;
    signs.light(next.open);
  };

  const gone = new AbortController();
  const { signal } = gone;
  const onKey = (event: KeyboardEvent) => {
    const way = KEYS[event.key.toLowerCase()];
    const target = event.target as HTMLElement;
    if (!way || event.metaKey || event.ctrlKey || event.altKey) return;
    if (target.closest("input, textarea, select")) return;
    // Once the campus is mostly scrolled away, arrows scroll the page again.
    if (window.scrollY > stage.h * 0.4) return;
    held.add(way);
    goal = null;
    event.preventDefault();
  };
  window.addEventListener("keydown", onKey, { signal });
  window.addEventListener(
    "keyup",
    (event) => held.delete(KEYS[event.key.toLowerCase()] ?? ""),
    { signal },
  );
  window.addEventListener("blur", () => held.clear(), { signal });
  stage.tap = (x, y) => {
    const spot = stage.ground(x, y);
    if (!spot) return;
    goal = { x: spot.x, z: spot.z };
    want = null;
  };

  const steer = (dt: number) => {
    let x = props.stick.x;
    let z = props.stick.y;
    if (x || z) goal = null;
    if (held.has("left")) x -= 1;
    if (held.has("right")) x += 1;
    if (held.has("up")) z -= 1;
    if (held.has("down")) z += 1;
    if (goal) {
      x = goal.x - me.x;
      z = goal.z - me.z;
      if (Math.hypot(x, z) < 0.15) {
        goal = null;
        x = z = 0;
      }
    }
    const push = Math.hypot(x, z);
    const speed = push > 0.08 ? Math.min(1, goal ? 1 : push) * SPEED : 0;
    me.walk += ((speed ? 1 : 0) - me.walk) * ease(10, dt);
    if (!speed) return;
    x /= push;
    z /= push;
    if (goal) ({ x, z, detour } = steerAround(solid, me, { x, z, detour }));
    const nx = me.x + x * speed * dt;
    const nz = me.z + z * speed * dt;
    const freeX = !solid(nx, me.z);
    if (freeX) me.x = nx;
    const freeZ = !solid(me.x, nz);
    if (freeZ) me.z = nz;
    if (!freeX && !freeZ) goal = null;
    me.yaw = turnTo(me.yaw, Math.atan2(x, z), ease(12, dt));
    town.gust(me.x, me.z, x * speed, z * speed);
    moved += speed * dt;
    if (moved > 0.28) {
      moved = 0;
      trail.unshift({ x: me.x, z: me.z });
      trail.length = Math.min(trail.length, 90);
    }
  };

  const follow = (person: Person, dt: number) => {
    const spot = trail[(line.indexOf(person) + 1) * 5];
    person.walk = 0;
    if (!spot) return;
    const dx = spot.x - person.x;
    const dz = spot.z - person.z;
    const away = Math.hypot(dx, dz);
    if (away < 0.12) return;
    const step = Math.min(away, 7.5 * dt) / away;
    person.x += dx * step;
    person.z += dz * step;
    person.yaw = turnTo(person.yaw, Math.atan2(dx, dz), ease(10, dt));
    person.walk = 1;
  };

  stage.step = (dt, time) => {
    const { still } = stage;
    steer(dt);
    if (me.loose) fall(me, dt, [], () => undefined);
    kit.draw(me, dt, time, still);

    let best: Friend | null = null;
    let gap = 99;
    for (const friend of friends) {
      const { person } = friend;
      if (person.loose) fall(person, dt, [], () => undefined);
      if (friend.helped) {
        if (!person.loose) follow(person, dt);
      } else {
        const away = Math.hypot(person.x - me.x, person.z - me.z);
        if (away < gap) {
          gap = away;
          best = friend;
        }
        const face =
          away < 5 ? Math.atan2(me.x - person.x, me.z - person.z) : 0;
        person.yaw = turnTo(person.yaw, face, ease(5, dt));
        if (!still && away < 6 && Math.sin(time * 2 + person.x) > 0.2) {
          const wave = 0.55 + Math.sin(time * 12) * 0.1;
          person.cheer = Math.max(person.cheer, wave);
        }
      }
      kit.draw(person, dt, time, still);
    }
    kit.flush();
    town.step(dt, time);

    const from = (key: string | null) => {
      const person = find(key)?.person;
      return person ? Math.hypot(person.x - me.x, person.z - me.z) : 99;
    };
    if (!goal && !still) want = null;
    const talking = find(props.open);
    if (talking && !talking.helped && from(props.open) > 3 && asked) {
      asked = null;
      props.onNear(null);
    }
    if (shut && from(shut) > 3) shut = null;
    if (
      best &&
      gap < TALK &&
      (!want || want === best.key) &&
      !talking &&
      best.key !== asked &&
      best.key !== shut
    ) {
      asked = best.key;
      goal = want = null;
      props.onNear(best.key);
    }

    ring.position.set(me.x, 0.06, me.z);
    arrow.visible = !!best && gap > TALK;
    if (best) {
      const way = Math.atan2(best.person.x - me.x, best.person.z - me.z);
      arrow.position.set(
        me.x + Math.sin(way) * 1.15,
        0.1,
        me.z + Math.cos(way) * 1.15,
      );
      arrow.rotation.set(Math.PI / 2, way, 0);
    }

    const near = talking?.person;
    const far = near ? (stage.tall ? 13 : 10.5) : stage.tall ? 17 : 14.5;
    const follows = still ? 1 : ease(4, dt);
    cam.x += ((near ? (near.x + me.x) / 2 : me.x) - cam.x) * follows;
    cam.z += ((near ? (near.z + me.z) / 2 : me.z) - cam.z) * follows;
    cam.far += (far - cam.far) * (still ? 1 : ease(2.2, dt));
    const beside = !stage.tall && near ? -1.6 : 0;
    stage.camera.position.set(
      cam.x + beside,
      cam.far * 0.5,
      cam.z + cam.far * 0.87,
    );
    stage.camera.lookAt(
      cam.x + beside,
      stage.tall ? (near ? -0.6 : 1) : near ? 1 : 1.9,
      cam.z,
    );
    stage.camera.updateMatrixWorld();
    stage.center.set(cam.x, 0, cam.z - 2);
    signs.place();
  };

  set(first);
  return {
    set,
    stop() {
      gone.abort();
      stage.dispose();
    },
  };
};
