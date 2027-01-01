import * as T from "three";

import type { Person } from "~/app/_components/scene/people";

export type Tagged = { key: string; person: Person; tag: HTMLElement };

const point = new T.Vector3();

/** Name tags that follow people around the canvas. */
export class Tags {
  width = 1;
  height = 1;
  constructor(
    private host: HTMLElement,
    private camera: T.PerspectiveCamera,
    private onPick: (key: string) => void,
  ) {}

  make(key: string, name: string, rest = "") {
    const tag = document.createElement("b");
    const more = document.createElement("span");
    tag.append(name, more);
    more.textContent = rest && ` ${rest}`;
    tag.addEventListener("click", () => this.onPick(key));
    this.host.append(tag);
    return tag;
  }

  clear() {
    this.host.replaceChildren();
  }

  /** Canvas position of a point at some height above a person's feet. */
  spot(person: Person, up: number) {
    point.set(person.x, person.y + up * person.size, person.z);
    point.project(this.camera);
    return [
      ((point.x + 1) * this.width) / 2,
      ((1 - point.y) * this.height) / 2,
      point.z,
    ] as const;
  }

  place(items: Tagged[], up = 2.05) {
    const spots = items
      .map(({ person, tag }) => ({ tag, at: this.spot(person, up) }))
      .sort((a, b) => b.at[1] - a.at[1]);
    const taken: { x: number; y: number; half: number }[] = [];
    for (const { tag, at } of spots) {
      const [x, top, depth] = at;
      const half = tag.offsetWidth / 2 + 3;
      const tall = tag.offsetHeight + 3;
      const gone =
        depth > 1 ||
        x < -30 ||
        x > this.width + 30 ||
        top < 30 ||
        top > this.height;
      tag.style.visibility = gone ? "hidden" : "visible";
      if (gone || tag.dataset.dim) continue;
      const kept = Math.max(half + 5, Math.min(this.width - half - 5, x));
      // The nearest tag keeps its place. The ones behind move up.
      let y = top;
      for (const other of taken) {
        const clear =
          Math.abs(other.x - kept) >= half + other.half ||
          Math.abs(other.y - y) >= tall;
        if (!clear) y = other.y - tall;
      }
      taken.push({ x: kept, y, half });
      tag.style.transform = `translate(${kept.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }

  /** The closest person under a canvas point. */
  pick(items: Tagged[], x: number, y: number, slack = 8) {
    let best: Tagged | null = null;
    let nearest = 1;
    for (const item of items) {
      const [cx, cy, depth] = this.spot(item.person, 0.85);
      const tall = Math.abs(cy - this.spot(item.person, 1.75)[1]);
      if (
        depth < nearest &&
        Math.abs(x - cx) < tall * 0.55 + slack &&
        Math.abs(y - cy) < tall * 1.1 + slack
      ) {
        best = item;
        nearest = depth;
      }
    }
    return best;
  }
}
