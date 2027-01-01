export type Role = "need" | "helper";

export type Point = { x: number; y: number };

export type Dot = {
  id: number;
  role: Role;
  home: Point;
  slot: Point;
  phase: number;
  settling: boolean;
  settle: number;
  asked: boolean;
  met: boolean;
  busy: boolean;
  label: string;
  credits: number;
};

export type Packet = { from: number; to: number; t: number };

export type Edge = [number, number];

export type Campus = {
  width: number;
  height: number;
  dots: Dot[];
  packets: Packet[];
  links: Packet[];
  web: Edge[];
  scattering: boolean;
  time: number;
  total: number;
  met: number;
  moved: number;
};

const NEED_SHARE = 0.3;
const PACKET_SECONDS = 1.1;
const SETTLE_SECONDS = 1.8;
const SCATTER_SECONDS = 0.7;
const SPOKES = 7;
export const TRAIL_END = 1.25;
const PADDING = 18;

const ASKS = [
  { label: "Calc II help", credits: 8 },
  { label: "Ride to the airport", credits: 5 },
  { label: "Essay proofread", credits: 6 },
  { label: "Orgo textbook for a week", credits: 4 },
  { label: "Intro Stats notes", credits: 3 },
  { label: "Moving a couch", credits: 7 },
  { label: "Mock interview", credits: 5 },
  { label: "Setting up R", credits: 4 },
  { label: "Spanish practice", credits: 2 },
  { label: "Lab report feedback", credits: 6 },
];

const SKILLS = [
  "Can tutor Calculus",
  "Has a car on Fridays",
  "Takes neat Bio notes",
  "Owns the Econ textbook",
  "Edits essays",
  "Knows Python",
  "Speaks Spanish",
  "Good with resumes",
];

export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const dotCount = (width: number) =>
  width < 640 ? 120 : Math.min(300, Math.round(width / 4.5));

export function ringSlots(count: number, width: number, height: number) {
  const rings = count <= 140 ? 4 : 5;
  const weight = (rings * (rings + 1)) / 2;
  const slots: Point[][] = [];
  let left = count;
  for (let ring = 1; ring <= rings; ring += 1) {
    const size =
      ring === rings
        ? left
        : Math.min(left, Math.round((count * ring) / weight));
    left -= size;
    const rx = (width / 2 - PADDING) * (ring / rings);
    const ry = (height / 2 - PADDING) * (ring / rings);
    slots.push(
      Array.from({ length: size }, (_, index) => {
        const angle = -Math.PI + ((index + 0.5) / size) * Math.PI * 2;
        return {
          x: width / 2 + Math.cos(angle) * rx,
          y: height / 2 + Math.sin(angle) * ry,
        };
      }),
    );
  }
  return slots;
}

function scatter(random: () => number, placed: Point[], w: number, h: number) {
  let best: Point = { x: w / 2, y: h / 2 };
  let bestGap = -1;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const point = {
      x: PADDING + random() * (w - PADDING * 2),
      y: PADDING + random() * (h - PADDING * 2),
    };
    const gap = placed.reduce(
      (least, other) => Math.min(least, distance(point, other)),
      Number.POSITIVE_INFINITY,
    );
    if (gap > bestGap) {
      best = point;
      bestGap = gap;
    }
  }
  return best;
}

function assignSlots(dots: Dot[], width: number, height: number) {
  const reach = (dot: Dot) =>
    Math.hypot(
      (dot.home.x - width / 2) / width,
      (dot.home.y - height / 2) / height,
    );
  const angle = (dot: Dot) =>
    Math.atan2(
      (dot.home.y - height / 2) / height,
      (dot.home.x - width / 2) / width,
    );
  const outward = [...dots].sort((a, b) => reach(a) - reach(b));
  const rings: Dot[][] = [];
  let start = 0;
  for (const ring of ringSlots(dots.length, width, height)) {
    const members = outward
      .slice(start, start + ring.length)
      .sort((a, b) => angle(a) - angle(b));
    members.forEach((dot, index) => {
      dot.slot = ring[index] ?? dot.home;
    });
    rings.push(members);
    start += ring.length;
  }
  return rings;
}

function weave(rings: Dot[][]): Edge[] {
  return rings.flatMap((ring, depth) => {
    const around = ring.map((dot, index): Edge => [
      dot.id,
      ring[(index + 1) % ring.length]!.id,
    ]);
    const outer = rings[depth + 1];
    if (!outer) return around;
    const spokes = Array.from({ length: SPOKES }, (_, spoke): Edge => {
      const turn = (spoke + (depth % 2) / 2) / SPOKES;
      return [
        ring[Math.floor(turn * ring.length)]!.id,
        outer[Math.floor(turn * outer.length)]!.id,
      ];
    });
    return [...around, ...spokes];
  });
}

export function createCampus(
  width: number,
  height: number,
  count: number,
  seed = 7,
): Campus {
  const random = seededRandom(seed);
  const total = Math.round(count * NEED_SHARE);
  const homes: Point[] = [];
  const dots = Array.from({ length: count }, (_, id): Dot => {
    const home = scatter(random, homes, width, height);
    homes.push(home);
    const role: Role = id < total ? "need" : "helper";
    const ask = ASKS[id % ASKS.length]!;
    return {
      id,
      role,
      home,
      slot: home,
      phase: random() * Math.PI * 2,
      settling: false,
      settle: 0,
      asked: false,
      met: false,
      busy: false,
      label:
        role === "need"
          ? `${ask.label}, ${ask.credits} credits`
          : SKILLS[id % SKILLS.length]!,
      credits: role === "need" ? ask.credits : 0,
    };
  });
  return {
    width,
    height,
    dots,
    packets: [],
    links: [],
    web: weave(assignSlots(dots, width, height)),
    scattering: false,
    time: 0,
    total,
    met: 0,
    moved: 0,
  };
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export function dotPosition(dot: Dot, time: number): Point {
  const mix = smooth(dot.settle);
  const sway = 5 * (1 - mix) + 1;
  return {
    x:
      dot.home.x +
      (dot.slot.x - dot.home.x) * mix +
      Math.cos(time * 0.5 + dot.phase) * sway,
    y:
      dot.home.y +
      (dot.slot.y - dot.home.y) * mix +
      Math.sin(time * 0.6 + dot.phase) * sway,
  };
}

export function curvePoint(a: Point, b: Point, t: number): Point {
  const bend = 0.28;
  const cx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
  const cy = (a.y + b.y) / 2 + (b.x - a.x) * bend;
  const s = 1 - t;
  return {
    x: s * s * a.x + 2 * s * t * cx + t * t * b.x,
    y: s * s * a.y + 2 * s * t * cy + t * t * b.y,
  };
}

const byNearness = (campus: Campus, target: Point) => (a: Dot, b: Dot) =>
  distance(dotPosition(a, campus.time), target) -
  distance(dotPosition(b, campus.time), target);

export function launch(campus: Campus, need: Dot) {
  if (campus.scattering || need.role !== "need" || need.asked) return false;
  const target = dotPosition(need, campus.time);
  const helper = campus.dots
    .filter((dot) => dot.role === "helper" && !dot.busy)
    .sort(byNearness(campus, target))[0];
  if (!helper) return false;
  need.asked = true;
  helper.busy = true;
  campus.packets.push({ from: helper.id, to: need.id, t: 0 });
  return true;
}

export function helpNear(
  campus: Campus,
  point: Point,
  radius = Number.POSITIVE_INFINITY,
  limit = 1,
) {
  return campus.dots
    .filter((dot) => dot.role === "need" && !dot.asked)
    .filter((dot) => distance(dotPosition(dot, campus.time), point) <= radius)
    .sort(byNearness(campus, point))
    .slice(0, limit)
    .filter((dot) => launch(campus, dot)).length;
}

export function dotAt(campus: Campus, point: Point, radius = 22) {
  const nearest = [...campus.dots].sort(byNearness(campus, point))[0];
  if (!nearest) return null;
  return distance(dotPosition(nearest, campus.time), point) <= radius
    ? nearest
    : null;
}

function deliver(campus: Campus, packet: Packet) {
  const need = campus.dots[packet.to];
  const helper = campus.dots[packet.from];
  if (!need || !helper) return;
  need.met = true;
  need.settling = true;
  helper.settling = true;
  campus.met += 1;
  campus.moved += need.credits;
  campus.links.push({ ...packet, t: 1 });

  const waiting = campus.dots.filter(
    (dot) => dot.role === "helper" && !dot.settling,
  );
  const share = campus.met === campus.total ? waiting.length : 1;
  waiting
    .sort(byNearness(campus, dotPosition(need, campus.time)))
    .slice(0, share)
    .forEach((dot) => {
      dot.settling = true;
    });
}

function stepScatter(campus: Campus, seconds: number) {
  for (const dot of campus.dots) {
    dot.settle = Math.max(0, dot.settle - seconds / SCATTER_SECONDS);
  }
  if (campus.dots.some((dot) => dot.settle > 0)) return;
  for (const dot of campus.dots) {
    dot.asked = false;
    dot.met = false;
    dot.busy = false;
  }
  campus.links = [];
  campus.met = 0;
  campus.moved = 0;
  campus.scattering = false;
}

export function scatterCampus(campus: Campus) {
  campus.scattering = true;
  campus.packets = [];
  for (const dot of campus.dots) dot.settling = false;
}

export const isAtRest = (campus: Campus) =>
  !campus.scattering &&
  campus.met === campus.total &&
  campus.packets.length === 0 &&
  campus.dots.every((dot) => dot.settle === 1);

export function resizeCampus(campus: Campus, width: number, height: number) {
  const fit = (point: Point): Point => ({
    x: (point.x / campus.width) * width,
    y: (point.y / campus.height) * height,
  });
  for (const dot of campus.dots) {
    dot.home = fit(dot.home);
    dot.slot = fit(dot.slot);
  }
  campus.width = width;
  campus.height = height;
}

export function stepCampus(campus: Campus, seconds: number) {
  campus.time += seconds;
  if (campus.scattering) {
    stepScatter(campus, seconds);
    return;
  }
  for (const dot of campus.dots) {
    if (dot.settling && dot.settle < 1) {
      dot.settle = Math.min(1, dot.settle + seconds / SETTLE_SECONDS);
    }
  }
  const flying: Packet[] = [];
  for (const packet of campus.packets) {
    const landed = packet.t >= 1;
    packet.t += seconds / PACKET_SECONDS;
    if (!landed && packet.t >= 1) deliver(campus, packet);
    if (packet.t < TRAIL_END) flying.push(packet);
  }
  campus.packets = flying;
}

export function settleAll(campus: Campus) {
  for (const dot of campus.dots) launch(campus, dot);
  stepCampus(campus, PACKET_SECONDS);
  stepCampus(campus, SETTLE_SECONDS);
}
