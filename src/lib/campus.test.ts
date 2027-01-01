import { describe, expect, it } from "vitest";

import {
  createCampus,
  distance,
  dotAt,
  dotCount,
  dotPosition,
  helpNear,
  isAtRest,
  resizeCampus,
  ringSlots,
  scatterCampus,
  settleAll,
  stepCampus,
} from "~/lib/campus";

const make = () => createCampus(360, 400, 120);

const run = (campus: ReturnType<typeof make>, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.05) stepCampus(campus, 0.05);
};

describe("createCampus", () => {
  it("is deterministic and keeps every student inside the field", () => {
    expect(make()).toEqual(make());
    for (const dot of make().dots) {
      for (const point of [dot.home, dot.slot]) {
        expect(point.x).toBeGreaterThanOrEqual(0);
        expect(point.x).toBeLessThanOrEqual(360);
        expect(point.y).toBeGreaterThanOrEqual(0);
        expect(point.y).toBeLessThanOrEqual(400);
      }
    }
  });

  it("has more helpers than needs", () => {
    const campus = make();
    expect(campus.total).toBe(36);
    expect(campus.dots.length - campus.total).toBeGreaterThan(campus.total);
  });

  it("caps the crowd on phones", () => {
    expect(dotCount(390)).toBe(120);
    expect(dotCount(5000)).toBe(300);
  });

  it("gives every student exactly one ring slot", () => {
    for (const count of [120, 171, 284, 300]) {
      expect(ringSlots(count, 900, 400).flat()).toHaveLength(count);
    }
  });
});

describe("helping", () => {
  it("sends help to the nearest need and counts credits on arrival", () => {
    const campus = make();
    const need = campus.dots[0]!;
    const point = dotPosition(need, campus.time);
    expect(helpNear(campus, point, 5)).toBe(1);
    expect(campus.moved).toBe(0);
    run(campus, 1.3);
    expect(need.met).toBe(true);
    expect(campus.met).toBe(1);
    expect(campus.moved).toBe(need.credits);
  });

  it("ignores taps with no need in reach", () => {
    expect(helpNear(make(), { x: -900, y: -900 }, 50)).toBe(0);
  });

  it("never pays the same need twice", () => {
    const campus = make();
    const point = dotPosition(campus.dots[0]!, 0);
    helpNear(campus, point, 1);
    expect(helpNear(campus, point, 1)).toBe(0);
  });

  it("settles every student into the web once all needs are met", () => {
    const campus = make();
    helpNear(campus, { x: 0, y: 0 }, undefined, campus.total);
    run(campus, 4);
    expect(campus.met).toBe(campus.total);
    expect(campus.links).toHaveLength(campus.total);
    expect(campus.dots.every((dot) => dot.settle === 1)).toBe(true);
    for (const dot of campus.dots) {
      expect(distance(dotPosition(dot, campus.time), dot.slot)).toBeLessThan(2);
    }
  });

  it("can jump straight to the settled state", () => {
    const campus = make();
    settleAll(campus);
    expect(campus.met).toBe(campus.total);
    expect(campus.packets).toHaveLength(0);
    expect(campus.dots.every((dot) => dot.settle === 1)).toBe(true);
  });
});

describe("resting and scattering", () => {
  it("rests only when everyone is helped and in place", () => {
    const campus = make();
    expect(isAtRest(campus)).toBe(false);
    settleAll(campus);
    expect(isAtRest(campus)).toBe(true);
  });

  it("lets a packet trail run out after the credits land", () => {
    const campus = make();
    helpNear(campus, dotPosition(campus.dots[0]!, 0), 5);
    run(campus, 1.15);
    expect(campus.met).toBe(1);
    expect(campus.packets).toHaveLength(1);
    run(campus, 0.5);
    expect(campus.met).toBe(1);
    expect(campus.packets).toHaveLength(0);
  });

  it("walks the same students back out instead of replacing them", () => {
    const campus = make();
    settleAll(campus);
    const homes = campus.dots.map((dot) => dot.home);
    scatterCampus(campus);
    run(campus, 0.2);
    expect(campus.met).toBe(campus.total);
    expect(campus.dots[0]!.settle).toBeGreaterThan(0);
    expect(campus.dots[0]!.settle).toBeLessThan(1);
    run(campus, 1);
    expect(campus.met).toBe(0);
    expect(campus.moved).toBe(0);
    expect(campus.links).toHaveLength(0);
    expect(campus.dots.map((dot) => dot.home)).toEqual(homes);
    expect(helpNear(campus, { x: 0, y: 0 })).toBe(1);
  });
});

describe("web", () => {
  it("joins every student into one connected shape", () => {
    for (const count of [120, 284]) {
      const campus = createCampus(900, 400, count);
      const reached = new Set([0]);
      const queue = [0];
      while (queue.length > 0) {
        const at = queue.pop()!;
        for (const [a, b] of campus.web) {
          const next = a === at ? b : b === at ? a : null;
          if (next === null || reached.has(next)) continue;
          reached.add(next);
          queue.push(next);
        }
      }
      expect(reached.size).toBe(count);
    }
  });
});

describe("resizeCampus", () => {
  it("keeps progress and keeps everyone inside the new field", () => {
    const campus = make();
    helpNear(campus, { x: 0, y: 0 }, undefined, 5);
    run(campus, 2);
    resizeCampus(campus, 320, 300);
    expect(campus.met).toBe(5);
    for (const dot of campus.dots) {
      for (const point of [dot.home, dot.slot]) {
        expect(point.x).toBeLessThanOrEqual(320);
        expect(point.y).toBeLessThanOrEqual(300);
      }
    }
  });
});

describe("dotAt", () => {
  it("finds a student under the finger and nothing in empty space", () => {
    const campus = make();
    const dot = campus.dots[4]!;
    expect(dotAt(campus, dotPosition(dot, 0))?.id).toBe(4);
    expect(dotAt(campus, { x: -500, y: 0 })).toBeNull();
  });
});
