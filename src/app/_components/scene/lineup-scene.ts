import { fall, hop, Kit, turnTo } from "~/app/_components/scene/people";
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
import { type Look, seeded, TONE } from "~/lib/looks";

export type Standing = { key: string; name: string; rest?: string; look: Look };

export type LineupProps = {
  people: Standing[];
  /** "row" slides along a queue. "group" puts the first person in front. */
  pose: "row" | "group";
  focus: string | null;
  /** Raise it to make the focused person celebrate. */
  cheer: number;
  /** How far away the camera stands. Smaller is closer. */
  far: number;
  onFocus?: (key: string) => void;
};

/** People standing on the page, waiting for you. */
export function createLineup(host: HTMLElement): Actor<LineupProps> {
  const { scene, camera } = makeScene(13);
  const still = prefersStill();
  const kit = new Kit(scene, 420);
  const ripples = new Ripples(scene);
  for (const [radius, opacity] of [
    [1.5, 0.7],
    [2.9, 0.4],
    [4.7, 0.22],
    [7, 0.1],
  ] as const) {
    const ring = flatRing(radius - 0.16, radius + 0.16, TONE.crimson);
    ring.material.opacity = opacity;
    ring.position.y = 0.01;
    scene.add(ring);
  }

  let props: LineupProps = {
    people: [],
    pose: "row",
    focus: null,
    cheer: 0,
    far: 12,
  };
  let items: Tagged[] = [];
  let along = 0;
  let held = false;
  let wide = true;
  const look = { x: 0, y: 0 };
  const tags = new Tags(host, camera, (key) => props.onFocus?.(key));
  const indexOf = (key: string | null) =>
    Math.max(
      0,
      items.findIndex((item) => item.key === key),
    );

  /** The row is a loop, so there is always someone on both sides. */
  const wrap = (gap: number) => {
    const count = items.length;
    if (count < 5) return gap;
    return ((((gap + count / 2) % count) + count) % count) - count / 2;
  };

  const home = (index: number): readonly [number, number] => {
    if (props.pose === "row") {
      const gap = wrap(index - along);
      const near = Math.max(0, 1 - Math.abs(gap));
      return [gap * 1.75, near * 1.3 - Math.abs(gap) * 0.22];
    }
    if (index === 0) return [0, 0.6];
    const side = index % 2 ? 1 : -1;
    const step = Math.ceil(index / 2);
    return [side * (0.35 + step * 1.25), -0.9 - step * 0.35];
  };

  const populate = (before: string[]) => {
    kit.clear();
    tags.clear();
    const dice = seeded(311);
    items = props.people.slice(0, 15).map((person, index) => {
      const made = kit.person(person.look, 0, 0, dice, 1);
      const tag = tags.make(person.key, person.name, person.rest);
      if (!still && !before.includes(person.key)) {
        made.y = 3 + Math.min(index, 6) * 0.9;
        made.loose = true;
        made.vx = 0;
      }
      return { key: person.key, person: made, tag };
    });
    along = indexOf(props.focus);
    items.forEach(({ person }, index) => {
      [person.x, person.z] = home(index);
    });
  };

  return {
    scene,
    camera,
    set(next) {
      const last = props;
      props = next;
      if (next.people !== last.people) populate(last.people.map((p) => p.key));
      const focused = items[indexOf(next.focus)];
      for (const item of items) {
        if (item === focused && next.focus) item.tag.dataset.active = "true";
        else delete item.tag.dataset.active;
      }
      if (!focused) return;
      if (next.cheer !== last.cheer) {
        for (const item of items) item.person.cheer = 1;
        hop(focused.person, 7);
        ripples.add(0, 1, 9);
      } else if (next.focus !== last.focus && last.focus) {
        hop(focused.person, 4);
      }
    },
    frame(width, height) {
      wide = width > height * 1.1;
      host.dataset.brief = "true";
      tags.width = width;
      tags.height = height;
      return [0, 0];
    },
    move(at) {
      look.x = at ? (at[0] / tags.width) * 2 - 1 : 0;
      look.y = at ? (at[1] / tags.height) * 2 - 1 : 0;
      host.dataset.hot = at && tags.pick(items, ...at) ? "true" : "";
    },
    drag(dx) {
      if (props.pose !== "row") return;
      held = true;
      const count = items.length;
      along -= dx / 120;
      if (count < 5) along = clamp(along, -0.3, count - 0.7);
      const nearest = items[((Math.round(along) % count) + count) % count];
      if (nearest && nearest.key !== props.focus) props.onFocus?.(nearest.key);
    },
    release() {
      held = false;
    },
    tap(x, y) {
      held = false;
      const hit = tags.pick(items, x, y, 12);
      if (!hit) return;
      hop(hit.person);
      ripples.add(hit.person.x, hit.person.z, 3);
      if (hit.key !== props.focus) props.onFocus?.(hit.key);
    },
    step(dt, time) {
      const near = still ? 1 : ease(7, dt);
      if (!held) along += wrap(indexOf(props.focus) - along) * near;
      const sides = Math.ceil((items.length - 1) / 2);
      const reach = props.pose === "group" && sides ? 1.5 + sides * 1.25 : 0;
      const fit = reach / (Math.tan(0.28) * camera.aspect);
      const far = Math.max(wide ? props.far : props.far * 1.12, fit);
      camera.position.set(look.x * 0.5, 2.5 - look.y * 0.3, far);
      camera.lookAt(0, 1.05, 0);
      camera.updateMatrixWorld();
      items.forEach((item, index) => {
        const { person } = item;
        const [x, z] = home(index);
        const moved = x - person.x;
        person.x += Math.abs(moved) > 5 ? moved : moved * near;
        person.z += (z - person.z) * near;
        person.walk +=
          (Math.min(1, Math.abs(moved) * 1.4) - person.walk) * near;
        if (person.loose) {
          fall(person, dt, [], () => ripples.add(person.x, person.z, 2));
        }
        const waves = index === indexOf(props.focus) || props.pose === "group";
        if (waves && !still && Math.sin(time * 1.1 + index * 2) > 0.78) {
          person.cheer = Math.max(
            person.cheer,
            0.5 + Math.sin(time * 11) * 0.08,
          );
        }
        const aim = Math.atan2(look.x * 5 - person.x * 0.6, 7);
        person.yaw = turnTo(
          person.yaw,
          Math.abs(moved) > 0.25 ? Math.sign(moved) * 1.1 : aim,
          near,
        );
        person.nod = look.y * 0.16;
        kit.draw(person, dt, time, still);
        item.tag.dataset.dim =
          props.pose === "row" &&
          Math.abs(wrap(index - along)) > (wide ? 3.4 : 1.6)
            ? "true"
            : "";
      });
      kit.flush();
      ripples.step(dt);
      tags.place(items, 2);
    },
  };
}
