import * as T from "three";

import type { Person } from "~/app/_components/scene/people";
import type { Stage } from "~/app/_components/scene/world";
import { categoryIcon } from "~/lib/icon-paths";
import type { Mark } from "~/lib/marks";

export type Sign = { key: string; person: Person; tag: HTMLElement };
type Placed = Sign & { lift: number };

const point = new T.Vector3();

/** Signs on posts over people: what kind of help, and a name. */
export class Signs {
  private list: Placed[] = [];
  private box = document.createElement("div");

  constructor(
    private stage: Stage,
    host: HTMLElement,
  ) {
    this.box.className = "signs";
    host.append(this.box);
  }

  add(mark: Mark, person: Person, onPick: () => void) {
    const tag = document.createElement("button");
    const tile = document.createElement("i");
    const label = document.createElement("span");
    const name = document.createElement("b");
    const more = document.createElement("small");
    tag.type = "button";
    tag.className = `sign ${mark.kind}`;
    tile.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${categoryIcon(mark.category)}"/></svg>`;
    name.textContent = mark.name;
    more.textContent = mark.rest;
    label.append(name, " ", more);
    tag.append(tile, label);
    tag.setAttribute("aria-label", `${mark.name} ${mark.rest}`);
    tag.addEventListener("click", onPick);
    this.box.append(tag);
    this.list.push({ key: mark.key, person, tag, lift: 0 });
  }

  remove(key: string) {
    this.list = this.list.filter((sign) => {
      if (sign.key === key) sign.tag.remove();
      return sign.key !== key;
    });
  }

  light(key: string | null) {
    for (const sign of this.list) {
      sign.tag.classList.toggle("on", sign.key === key);
    }
  }

  place() {
    const { stage } = this;
    const taken: { x: number; y: number; w: number }[] = [];
    const head = stage.headline();
    const near = [...this.list].sort((a, b) => b.person.z - a.person.z);
    for (const sign of near) {
      const { person, tag } = sign;
      point.set(person.x, person.y + 2.05 * person.size, person.z);
      const [at, y, ahead] = stage.at(point);
      let x = at;
      const shown =
        ahead &&
        x > -60 &&
        x < stage.w + 60 &&
        y - sign.lift > 90 &&
        !(head && x - 60 < head.right && y - sign.lift - 40 < head.bottom) &&
        y < stage.h + 40;
      tag.style.visibility = shown ? "" : "hidden";
      if (!shown) continue;
      const w = tag.offsetWidth;
      const h = tag.offsetHeight;
      // An open sign stays on screen in full.
      if (tag.classList.contains("on")) {
        x = Math.min(Math.max(x, w / 2 + 12), stage.w - w / 2 - 12);
      }
      // The closest sign keeps its place. The ones behind get taller posts.
      let up = 14;
      for (let tries = 0; tries < 5; tries += 1) {
        const hit = taken.find(
          (other) =>
            Math.abs(other.x - x) < (other.w + w) / 2 + 4 &&
            Math.abs(other.y - (y - up)) < h + 4,
        );
        if (!hit) break;
        up = y - hit.y + h + 6;
      }
      taken.push({ x, y: y - up, w });
      sign.lift += (up - sign.lift) * 0.3;
      tag.style.setProperty("--post", `${sign.lift.toFixed(1)}px`);
      tag.style.transform = `translate(${x.toFixed(1)}px, ${(y - sign.lift).toFixed(1)}px) translate(-50%, -100%)`;
    }
  }
}
