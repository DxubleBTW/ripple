import { curvePoint, dotPosition, type Campus, type Point } from "~/lib/campus";

export type CampusPalette = { coin: string; helper: string; web: string };

type Ctx = CanvasRenderingContext2D;

const TRAIL = 7;
const TRAIL_STEP = 0.035;

function disc(ctx: Ctx, at: Point, radius: number) {
  ctx.beginPath();
  ctx.arc(at.x, at.y, radius, 0, Math.PI * 2);
}

function drawWeb(ctx: Ctx, campus: Campus, color: string) {
  ctx.lineWidth = 1;
  ctx.strokeStyle = color;
  for (const [from, to] of campus.web) {
    const a = campus.dots[from];
    const b = campus.dots[to];
    if (!a || !b) continue;
    const settle = Math.min(a.settle, b.settle);
    if (settle === 0) continue;
    const start = dotPosition(a, campus.time);
    const end = dotPosition(b, campus.time);
    ctx.globalAlpha = settle * settle * 0.55;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawLinks(ctx: Ctx, campus: Campus, color: string) {
  if (campus.scattering) return;
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = color;
  for (const link of campus.links) {
    const from = campus.dots[link.from];
    const to = campus.dots[link.to];
    if (!from || !to || to.settle === 1) continue;
    const a = dotPosition(from, campus.time);
    const b = dotPosition(to, campus.time);
    ctx.globalAlpha = 0.6 * Math.min(1, to.settle * 6) * (1 - to.settle);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    for (let step = 1; step <= 10; step += 1) {
      const point = curvePoint(a, b, step / 10);
      ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawPackets(ctx: Ctx, campus: Campus, color: string) {
  ctx.fillStyle = color;
  for (const packet of campus.packets) {
    const from = campus.dots[packet.from];
    const to = campus.dots[packet.to];
    if (!from || !to) continue;
    const a = dotPosition(from, campus.time);
    const b = dotPosition(to, campus.time);
    for (let back = TRAIL; back >= 0; back -= 1) {
      const t = packet.t - back * TRAIL_STEP;
      if (t < 0 || t > 1) continue;
      ctx.globalAlpha = back === 0 ? 1 : 0.4 * (1 - back / (TRAIL + 1));
      disc(ctx, curvePoint(a, b, t), back === 0 ? 5 : 4.5 - back * 0.4);
      ctx.fill();
    }
    if (packet.t <= 1) {
      ctx.globalAlpha = 0.22;
      disc(ctx, curvePoint(a, b, packet.t), 13);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawDots(ctx: Ctx, campus: Campus, palette: CampusPalette) {
  for (const dot of campus.dots) {
    const at = dotPosition(dot, campus.time);
    if (dot.role === "helper") {
      ctx.fillStyle = palette.helper;
      disc(ctx, at, 3.6);
      ctx.fill();
      continue;
    }
    if (dot.met) {
      const burst = dot.settling ? 1 - dot.settle : 0;
      ctx.globalAlpha = campus.scattering ? dot.settle : 1;
      ctx.fillStyle = palette.coin;
      disc(ctx, at, 5 + burst * 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (campus.scattering) {
        ctx.globalAlpha = 1 - dot.settle;
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        disc(ctx, at, 5);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (burst > 0) {
        ctx.globalAlpha = burst;
        ctx.strokeStyle = palette.coin;
        ctx.lineWidth = 1.5;
        disc(ctx, at, 6 + dot.settle * 34);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      continue;
    }
    const pulse = 0.5 + 0.5 * Math.sin(campus.time * 2.4 + dot.phase);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    disc(ctx, at, 5);
    ctx.stroke();
    ctx.globalAlpha = 0.45 * (1 - pulse);
    disc(ctx, at, 6 + pulse * 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export function drawCampus(ctx: Ctx, campus: Campus, palette: CampusPalette) {
  ctx.clearRect(0, 0, campus.width, campus.height);
  drawWeb(ctx, campus, palette.web);
  drawLinks(ctx, campus, palette.coin);
  drawDots(ctx, campus, palette);
  drawPackets(ctx, campus, palette.coin);
}
