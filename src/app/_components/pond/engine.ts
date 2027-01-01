// A pond covered in duckweed. Every leaf is a particle with a home. Anything
// marked data-clear is kept as open water, pointers part the leaves, and
// drop() sends a ring through them.

const MAX_RINGS = 10;
const RING_LIFE = 2.6;
const RING_SPEED = 250;

type Ring = { x: number; y: number; born: number; power: number };

export type PondEngine = {
  drop: (x: number, y: number, power?: number) => void;
  refresh: () => void;
  destroy: () => void;
};

const WATER_VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const WATER_FRAG = `
precision highp float;
uniform vec2 size;
uniform float dpr;
uniform float time;
uniform vec3 rings[${MAX_RINGS}];
uniform float power[${MAX_RINGS}];
float wave(vec2 p) {
  return sin(p.x * 0.011 + time * 0.35 + sin(p.y * 0.013 + time * 0.2) * 1.6)
    * sin(p.y * 0.017 - time * 0.28 + sin(p.x * 0.008) * 2.0);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec3 deep = vec3(0.043, 0.145, 0.133);
  vec3 lit = vec3(0.098, 0.275, 0.247);
  float w = wave(p);
  vec3 color = mix(deep, lit, smoothstep(-0.3, 1.0, w) * 0.75);
  color += vec3(0.5, 0.66, 0.66) * smoothstep(0.965, 1.0, wave(p * 2.3 + 40.0)) * 0.22;
  for (int i = 0; i < ${MAX_RINGS}; i++) {
    float t = rings[i].z;
    if (t < 0.0) continue;
    float d = distance(p, rings[i].xy);
    float fade = (1.0 - t / ${RING_LIFE.toFixed(1)}) * power[i];
    for (int k = 0; k < 3; k++) {
      float r = ${RING_SPEED.toFixed(1)} * t - float(k) * 24.0;
      if (r < 0.0) continue;
      color += vec3(0.72, 0.86, 0.86) * smoothstep(3.0, 0.0, abs(d - r)) * fade * (0.6 - float(k) * 0.17);
    }
  }
  gl_FragColor = vec4(color, 1.0);
}`;

const LEAF_VERT = `
attribute vec2 pos;
attribute vec4 look;
uniform vec2 size;
uniform float dpr;
uniform float time;
uniform vec2 shift;
varying float spin;
varying vec2 tint;
void main() {
  vec2 sway = vec2(sin(time * 0.5 + pos.y * 0.012), cos(time * 0.42 + pos.x * 0.01)) * 1.3;
  vec2 p = (pos + sway + shift) / size * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
  gl_PointSize = look.x * 2.9 * dpr;
  spin = look.y + sin(time * 0.3 + look.y * 7.0) * 0.14;
  tint = look.zw;
}`;

const LEAF_FRAG = `
precision mediump float;
varying float spin;
varying vec2 tint;
uniform float shadow;
float lobe(vec2 p, vec2 c, vec2 r) { return length((p - c) / r) - 1.0; }
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float s = sin(spin), c = cos(spin);
  vec2 p = mat2(c, -s, s, c) * q;
  float a = lobe(p, vec2(0.0, 0.30), vec2(0.44, 0.56));
  float b = lobe(p, vec2(-0.34, -0.24), vec2(0.42, 0.46));
  float e = tint.y > 0.42 ? lobe(p, vec2(0.36, -0.26), vec2(0.36, 0.42)) : 1.0;
  float d = min(a, min(b, e));
  float alpha = 1.0 - smoothstep(-0.10, 0.06, d);
  if (alpha < 0.02) discard;
  if (shadow > 0.5) { gl_FragColor = vec4(0.02, 0.09, 0.07, 1.0) * alpha * 0.5; return; }
  vec3 dark = vec3(0.447, 0.620, 0.122);
  vec3 mid = vec3(0.643, 0.784, 0.204);
  vec3 pale = vec3(0.835, 0.898, 0.478);
  vec3 color = tint.x < 0.5 ? mix(dark, mid, tint.x * 2.0) : mix(mid, pale, (tint.x - 0.5) * 1.5);
  color *= 1.0 - smoothstep(-0.34, 0.0, d) * 0.20;
  color += 0.10 * smoothstep(0.5, -0.7, q.x + q.y);
  gl_FragColor = vec4(color, 1.0) * alpha;
}`;

function program(gl: WebGLRenderingContext, vert: string, frag: string) {
  const result = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(result, shader);
  }
  gl.linkProgram(result);
  return gl.getProgramParameter(result, gl.LINK_STATUS) ? result : null;
}

/** Draws every data-clear element into a mask: dark where water stays open. */
function paintMask(host: HTMLElement, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const origin = host.getBoundingClientRect();

  host.querySelectorAll<HTMLElement>("[data-clear]").forEach((el) => {
    const rect = el.getBoundingClientRect();
    const x = rect.left - origin.left;
    const y = rect.top - origin.top;
    if (el.dataset.clear === "text") {
      const style = getComputedStyle(el);
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      if ("letterSpacing" in ctx) ctx.letterSpacing = style.letterSpacing;
      ctx.textBaseline = "alphabetic";
      const text = el.textContent ?? "";
      const m = ctx.measureText(text);
      const ascent = m.fontBoundingBoxAscent;
      const box = ascent + m.fontBoundingBoxDescent;
      const baseline = y + (rect.height - box) / 2 + ascent;
      ctx.fillText(text, x, baseline);
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.strokeText(text, x, baseline);
      return;
    }
    const pad = Number(el.dataset.clearPad ?? 16);
    const w = rect.width + pad * 2;
    const h = rect.height + pad * 2;
    ctx.beginPath();
    if (el.dataset.clear === "round") {
      ctx.ellipse(
        x + rect.width / 2,
        y + rect.height / 2,
        w / 2,
        h / 2,
        0,
        0,
        Math.PI * 2,
      );
    } else {
      ctx.roundRect(x - pad, y - pad, w, h, Math.min(48, h / 2));
    }
    ctx.fill();
  });

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return (x: number, y: number) => {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) {
      return false;
    }
    return (data[(py * canvas.width + px) * 4 + 3] ?? 0) > 110;
  };
}

export function startPond(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  options: { still: boolean; density?: number },
): PondEngine | null {
  const context = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
  });
  if (!context) return null;
  const gl: WebGLRenderingContext = context;
  const waterProgram = program(gl, WATER_VERT, WATER_FRAG);
  const leafProgram = program(gl, LEAF_VERT, LEAF_FRAG);
  if (!waterProgram || !leafProgram) return null;
  const water: WebGLProgram = waterProgram;
  const leaf: WebGLProgram = leafProgram;

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const posBuffer = gl.createBuffer();
  const lookBuffer = gl.createBuffer();

  const at = {
    p: gl.getAttribLocation(water, "p"),
    pos: gl.getAttribLocation(leaf, "pos"),
    look: gl.getAttribLocation(leaf, "look"),
  };
  const u = (prog: WebGLProgram, name: string) =>
    gl.getUniformLocation(prog, name);
  const waterU = {
    size: u(water, "size"),
    dpr: u(water, "dpr"),
    time: u(water, "time"),
    rings: u(water, "rings"),
    power: u(water, "power"),
  };
  const leafU = {
    size: u(leaf, "size"),
    dpr: u(leaf, "dpr"),
    time: u(leaf, "time"),
    shift: u(leaf, "shift"),
    shadow: u(leaf, "shadow"),
  };

  let width = 0;
  let height = 0;
  let dpr = 1;
  let count = 0;
  let home = new Float32Array(0);
  let pos = new Float32Array(0);
  let vel = new Float32Array(0);
  let rings: Ring[] = [];
  const ringData = new Float32Array(MAX_RINGS * 3);
  const powerData = new Float32Array(MAX_RINGS);
  const pointer = { x: -999, y: -999, vx: 0, vy: 0, active: 0 };
  let clock = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  let settled = false;

  function build(first: boolean) {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    dpr = Math.min(
      window.devicePixelRatio || 1,
      width * height > 1_300_000 ? 1.5 : 2,
    );
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const open = paintMask(host, width, height);
    const step = Math.max(
      options.density ?? (width < 640 ? 6.6 : 8.4),
      Math.sqrt((width * height) / 21000),
    );
    const radius = step * 0.92;
    const homes: number[] = [];
    const looks: number[] = [];
    const rowHeight = step * 0.86;
    for (let row = -1; row * rowHeight < height + step; row += 1) {
      for (let col = -1; col * step < width + step; col += 1) {
        const x =
          (col + (row % 2 ? 0.5 : 0) + (Math.random() - 0.5) * 0.7) * step;
        const y = row * rowHeight + (Math.random() - 0.5) * step * 0.7;
        if (open?.(x, y)) continue;
        homes.push(x, y);
        // Patches of older and younger leaves, so the cover reads as a plant.
        const patch =
          Math.sin(x * 0.006 + 1.3) * Math.sin(y * 0.008 + x * 0.003);
        const age = Math.min(
          1,
          Math.max(0, 0.5 + patch * 0.28 + (Math.random() - 0.5) * 0.62),
        );
        looks.push(
          radius * (0.78 + Math.random() * 0.42),
          Math.random() * Math.PI * 2,
          age,
          Math.random(),
        );
      }
    }

    const before = pos;
    const beforeCount = count;
    count = homes.length / 2;
    home = new Float32Array(homes);
    pos = new Float32Array(homes);
    vel = new Float32Array(homes.length);
    if (!options.still) {
      for (let i = 0; i < count; i += 1) {
        if (first) {
          // Leaves start drifted together, then open around the words.
          const angle = Math.random() * Math.PI * 2;
          const far = 30 + Math.random() * 90;
          pos[i * 2] = home[i * 2]! + Math.cos(angle) * far;
          pos[i * 2 + 1] = home[i * 2 + 1]! + Math.sin(angle) * far;
        } else if (i < beforeCount) {
          const dx = before[i * 2]! - home[i * 2]!;
          const dy = before[i * 2 + 1]! - home[i * 2 + 1]!;
          const near = Math.min(1, 60 / (Math.hypot(dx, dy) || 1));
          pos[i * 2] = home[i * 2]! + dx * near;
          pos[i * 2 + 1] = home[i * 2 + 1]! + dy * near;
        }
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, lookBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(looks), gl.STATIC_DRAW);
    settled = false;
  }

  function step(dt: number) {
    const damping = Math.exp(-2.9 * dt);
    const push = pointer.active > 0;
    const reach = width < 640 ? 46 : 62;
    let energy = 0;
    for (let i = 0; i < count; i += 1) {
      const ix = i * 2;
      const iy = ix + 1;
      const x = pos[ix]!;
      const y = pos[iy]!;
      let ax = (home[ix]! - x) * 5.2;
      let ay = (home[iy]! - y) * 5.2;

      if (push) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) || 1;
          const force = (1 - d / reach) * 2300 * pointer.active;
          ax += (dx / d) * force + pointer.vx * 2.2;
          ay += (dy / d) * force + pointer.vy * 2.2;
        }
      }

      for (const ring of rings) {
        const t = clock - ring.born;
        const dx = x - ring.x;
        const dy = y - ring.y;
        const r = t * RING_SPEED;
        const d2 = dx * dx + dy * dy;
        if (d2 > (r + 30) * (r + 30)) continue;
        const d = Math.sqrt(d2) || 1;
        const fade = (1 - t / RING_LIFE) * ring.power;
        if (Math.abs(d - r) < 30) {
          const force = 1500 * fade;
          ax += (dx / d) * force;
          ay += (dy / d) * force;
        }
        // The hole where the stone went in stays open for a moment.
        const hole = 74 * ring.power;
        if (d < hole && t < 1.5) {
          const force = (1 - d / hole) * 1500 * (1 - t / 1.5);
          ax += (dx / d) * force;
          ay += (dy / d) * force;
        }
      }

      const vx = (vel[ix]! + ax * dt) * damping;
      const vy = (vel[iy]! + ay * dt) * damping;
      vel[ix] = vx;
      vel[iy] = vy;
      pos[ix] = x + vx * dt;
      pos[iy] = y + vy * dt;
      energy += vx * vx + vy * vy;
    }
    settled = !push && rings.length === 0 && energy / Math.max(1, count) < 0.4;
  }

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(water);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(at.p);
    gl.vertexAttribPointer(at.p, 2, gl.FLOAT, false, 0, 0);
    for (let i = 0; i < MAX_RINGS; i += 1) {
      const ring = rings[i];
      ringData[i * 3] = ring?.x ?? 0;
      ringData[i * 3 + 1] = ring?.y ?? 0;
      ringData[i * 3 + 2] = ring ? clock - ring.born : -1;
      powerData[i] = ring?.power ?? 0;
    }
    gl.uniform2f(waterU.size, width, height);
    gl.uniform1f(waterU.dpr, dpr);
    gl.uniform1f(waterU.time, clock);
    gl.uniform3fv(waterU.rings, ringData);
    gl.uniform1fv(waterU.power, powerData);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!count) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(leaf);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(at.pos);
    gl.vertexAttribPointer(at.pos, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, lookBuffer);
    gl.enableVertexAttribArray(at.look);
    gl.vertexAttribPointer(at.look, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(leafU.size, width, height);
    gl.uniform1f(leafU.dpr, dpr);
    gl.uniform1f(leafU.time, clock);
    gl.uniform2f(leafU.shift, 1.5, 3);
    gl.uniform1f(leafU.shadow, 1);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.uniform2f(leafU.shift, 0, 0);
    gl.uniform1f(leafU.shadow, 0);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
    last = now;
    clock += dt;
    rings = rings.filter((ring) => clock - ring.born < RING_LIFE);
    if (!settled) step(dt);
    pointer.active = Math.max(0, pointer.active - dt * 2.4);
    pointer.vx *= 0.85;
    pointer.vy *= 0.85;
    draw();
    schedule();
  }

  function schedule() {
    if (!frame && visible && !options.still)
      frame = requestAnimationFrame(tick);
  }

  const onMove = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (pointer.active > 0) {
      pointer.vx = Math.max(-900, Math.min(900, (x - pointer.x) * 30));
      pointer.vy = Math.max(-900, Math.min(900, (y - pointer.y) * 30));
    }
    pointer.x = x;
    pointer.y = y;
    pointer.active = 1;
    settled = false;
  };

  const drop = (x: number, y: number, power = 1) => {
    if (options.still) return;
    if (rings.length >= MAX_RINGS) rings.shift();
    rings.push({ x, y, born: clock, power });
    settled = false;
  };

  const onDown = (event: PointerEvent) => {
    if ((event.target as HTMLElement).closest("a,button,input,select,label"))
      return;
    const rect = host.getBoundingClientRect();
    drop(event.clientX - rect.left, event.clientY - rect.top, 0.7);
  };

  build(true);
  draw();
  schedule();

  const redo = () => {
    build(false);
    draw();
  };

  let timer = 0;
  const later = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(redo, 120);
  };
  const resize = new ResizeObserver(() => {
    // Phone browsers resize when the address bar hides. Ignore that.
    const small = Math.abs(host.clientHeight - height) < 110;
    if (host.clientWidth === width && small) return;
    later();
  });
  resize.observe(host);

  const seen = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    last = 0;
    schedule();
  });
  seen.observe(host);

  if (!options.still) {
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown, { passive: true });
  }

  return {
    drop,
    refresh: later,
    destroy: () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      visible = false;
      resize.disconnect();
      seen.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
    },
  };
}
