import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { clamp, ease, prefersStill } from "~/app/_components/scene/stage";

/** A scene that owns its canvas. React only hands it new props. */
export type World<P> = { set: (props: P) => void; stop: () => void };
export type MakeWorld<P> = (host: HTMLElement, props: P) => World<P>;

export const lerp = (from: number, to: number, share: number) =>
  from + (to - from) * share;

/** Day, golden hour and night. `mood` slides between them: 0, 1, 2. */
const LIGHT = [
  {
    high: "#fffaf3",
    low: "#f8e3c8",
    sun: "#fff3e2",
    sunPower: 2.5,
    sky: "#fffaf2",
    ground: "#b57f63",
    skyPower: 1.05,
    bounce: 0.38,
    lamp: "#ffe2b0",
    lampPower: 0.75,
  },
  {
    high: "#fcefdc",
    low: "#f2b47c",
    sun: "#ffc48c",
    sunPower: 2.8,
    sky: "#fff1e0",
    ground: "#8a5a4c",
    skyPower: 0.8,
    bounce: 0.3,
    lamp: "#ffcf85",
    lampPower: 1.25,
  },
  {
    high: "#0c0d13",
    low: "#47151f",
    sun: "#ffd9c0",
    sunPower: 0.5,
    sky: "#6b5a78",
    ground: "#3a1420",
    skyPower: 0.75,
    bounce: 0.1,
    lamp: "#ffb54d",
    lampPower: 1.7,
  },
] as const;

const PALE = "#f9eedf";

const SKY_VERTEX = `
  varying vec3 ray;
  void main() {
    ray = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const SKY_FRAGMENT = `
  varying vec3 ray;
  uniform vec3 high, low, toSun, sun;
  void main() {
    vec3 n = normalize(ray);
    vec3 color = mix(low, high, smoothstep(0.0, 0.42, n.y));
    float s = max(0.0, dot(n, normalize(toSun)));
    color += sun * (pow(s, 90.0) * 0.35 + pow(s, 7.0) * 0.1);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

type Options = {
  /** How far from the centre shadows are drawn. */
  reach: number;
  fov?: number;
  near?: number;
  far?: number;
  /** A plain off-white backdrop instead of a sunset. */
  pale?: boolean;
  /** Share of a phone screen the picture needs. */
  fill?: number;
};

/**
 * Renderer, light, pointer and loop for the big scenes. Throws without WebGL.
 * The page marks its words with data-head and its controls with data-foot,
 * and on a phone the picture centres itself between them.
 */
export class Stage {
  canvas = document.createElement("canvas");
  scene = new T.Scene();
  camera: T.PerspectiveCamera;
  lamp = new T.MeshBasicMaterial({ color: "#ffc46b" });
  section: HTMLElement;
  w = 1;
  h = 1;
  tall = false;
  time = 0;
  mood = -1;
  still = prefersStill();
  center = new T.Vector3();

  step: (dt: number, time: number) => void = () => undefined;
  size: () => void = () => undefined;
  down: (x: number, y: number) => void = () => undefined;
  drag: (x: number, y: number, dx: number, dy: number) => void = () =>
    undefined;
  up: (vx: number, vy: number) => void = () => undefined;
  tap: (x: number, y: number) => void = () => undefined;
  move: (x: number, y: number) => void = () => undefined;
  /** True where a touch should grab something instead of scrolling the page. */
  grabs: (x: number, y: number) => boolean = () => false;

  private renderer: T.WebGLRenderer;
  private sun = new T.DirectionalLight();
  private hemi = new T.HemisphereLight();
  private fog: T.Fog;
  private sky: T.Mesh;
  private offset = new T.Vector3();
  private uniforms = {
    high: { value: new T.Color() },
    low: { value: new T.Color() },
    toSun: { value: new T.Vector3() },
    sun: { value: new T.Color() },
  };
  private ray = new T.Raycaster();
  private ndc = new T.Vector2();
  private plane = new T.Plane(new T.Vector3(0, 1, 0));
  private dpr = Math.min(window.devicePixelRatio || 1, 2);
  private resize: ResizeObserver;
  private seen: IntersectionObserver;
  private gone = new AbortController();
  private last = 0;
  private slow = 0;
  private look = { tick: 0, from: 0, to: 0, zoom: 1, shift: 0 };

  constructor(
    host: HTMLElement,
    private options: Options,
  ) {
    this.section = host.closest<HTMLElement>("[data-stage]") ?? host;
    this.renderer = new T.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.canvas.setAttribute("aria-hidden", "true");
    host.prepend(this.canvas);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.toneMapping = T.NeutralToneMapping;
    this.camera = new T.PerspectiveCamera(options.fov ?? 34, 1, 0.1, 260);

    const light = new T.PMREMGenerator(this.renderer);
    this.scene.environment = light.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    light.dispose();

    const { sun } = this;
    const reach = options.reach;
    const detail = window.innerWidth < 700 ? 1024 : 2048;
    sun.castShadow = true;
    sun.shadow.mapSize.set(detail, detail);
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
    Object.assign(sun.shadow.camera, {
      left: -reach,
      right: reach,
      top: reach,
      bottom: -reach,
      near: 1,
      far: 120,
    });
    this.fog = new T.Fog(0, options.near ?? 34, options.far ?? 95);
    this.scene.fog = this.fog;
    this.sky = new T.Mesh(
      new T.SphereGeometry(200, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.uniforms,
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
      }),
    );
    this.sky.frustumCulled = false;
    this.scene.add(this.hemi, sun, sun.target, this.sky);
    this.setMood(0.5);

    this.listen();
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this.canvas);
    this.fit();
    // Nothing renders while the scene is scrolled out of view.
    this.seen = new IntersectionObserver(([entry]) => {
      this.last = performance.now();
      this.renderer.setAnimationLoop(
        entry?.isIntersecting ? (now: number) => this.frame(now) : null,
      );
    });
    this.seen.observe(this.canvas);
  }

  setMood(mood: number) {
    if (Math.abs(mood - this.mood) < 0.002) return;
    this.mood = mood;
    const index = Math.min(1, Math.floor(mood));
    const k = mood - index;
    const a = LIGHT[index]!;
    const b = LIGHT[index + 1]!;
    const other = new T.Color();
    const mix = (into: T.Color, from: string, to: string) =>
      into.set(from).lerp(other.set(to), k);
    const { high, low, toSun, sun } = this.uniforms;
    const pale = this.options.pale;
    mix(high.value, a.high, b.high);
    mix(
      low.value,
      pale && index < 2 ? PALE : a.low,
      pale && index < 1 ? PALE : b.low,
    );
    this.fog.color.copy(low.value);
    mix(this.sun.color, a.sun, b.sun);
    this.sun.intensity = lerp(a.sunPower, b.sunPower, k);
    mix(this.hemi.color, a.sky, b.sky);
    mix(this.hemi.groundColor, a.ground, b.ground);
    this.hemi.intensity = lerp(a.skyPower, b.skyPower, k);
    this.scene.environmentIntensity = lerp(a.bounce, b.bounce, k);
    mix(this.lamp.color, a.lamp, b.lamp);
    this.lamp.color.multiplyScalar(lerp(a.lampPower, b.lampPower, k));
    const low01 = Math.min(1, mood);
    this.offset.set(
      -26,
      lerp(30, 16, low01),
      mood > 1 ? lerp(12, 20, mood - 1) : 12,
    );
    toSun.value.set(-26, lerp(18, 5, low01), -40);
    sun.value.copy(this.sun.color).multiplyScalar(mood > 1 ? 2 - mood : 1);
  }

  private aim(x: number, y: number) {
    this.ndc.set((x / this.w) * 2 - 1, 1 - (y / this.h) * 2);
    this.ray.setFromCamera(this.ndc, this.camera);
    return this.ray;
  }

  /** Where a canvas point lands on the floor, or on a level above it. */
  ground(x: number, y: number, height = 0) {
    this.plane.normal.set(0, 1, 0);
    this.plane.constant = -height;
    return this.aim(x, y).ray.intersectPlane(this.plane, new T.Vector3());
  }

  /** Where a canvas point lands on an upright sheet at some depth. */
  upright(x: number, y: number, z: number) {
    this.plane.normal.set(0, 0, 1);
    this.plane.constant = -z;
    return this.aim(x, y).ray.intersectPlane(this.plane, new T.Vector3());
  }

  /** The index of the first listed object under a canvas point, or -1. */
  hit(x: number, y: number, list: T.Object3D[]) {
    let node: T.Object3D | null =
      this.aim(x, y).intersectObjects(list, true)[0]?.object ?? null;
    while (node && !list.includes(node)) node = node.parent;
    return node ? list.indexOf(node) : -1;
  }

  /** The part of the canvas the headline covers, if it is showing. */
  headline() {
    const box = this.section
      .querySelector("[data-head]")
      ?.getBoundingClientRect();
    if (!box?.height) return null;
    const start = this.canvas.getBoundingClientRect();
    return { right: box.right - start.left, bottom: box.bottom - start.top };
  }

  /** Canvas position of a point, and whether it is in front of the camera. */
  at(point: T.Vector3) {
    const p = point.clone().project(this.camera);
    return [
      ((p.x + 1) / 2) * this.w,
      ((1 - p.y) / 2) * this.h,
      p.z < 1,
    ] as const;
  }

  private fit() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.w = w;
    this.h = h;
    this.tall = h > w;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.size();
  }

  private compose(dt: number) {
    const { look, camera } = this;
    const fill = this.options.fill;
    if (!this.tall || !fill) {
      if (look.zoom === 1 && look.shift === 0) return;
      look.zoom = 1;
      look.shift = 0;
      camera.zoom = 1;
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      return;
    }
    look.tick -= dt;
    if (look.tick <= 0) {
      look.tick = 0.25;
      const start = this.canvas.getBoundingClientRect().top;
      const box = (name: string) => {
        const rect = this.section
          .querySelector(`[data-${name}]`)
          ?.getBoundingClientRect();
        return rect && rect.height > 4 ? rect : null;
      };
      look.from = Math.max(66, (box("head")?.bottom ?? 0) - start);
      look.to = Math.min(this.h - 76, (box("foot")?.top ?? 1e4) - start);
    }
    const free = Math.max(120, look.to - look.from);
    const zoom = clamp(free / (this.h * fill), 0.5, 1.3);
    const shift = this.h / 2 - (look.from + look.to) / 2;
    const near = this.time < 0.6 || this.still ? 1 : ease(5, dt);
    if (Math.abs(zoom - look.zoom) + Math.abs(shift - look.shift) < 0.002) {
      return;
    }
    look.zoom += (zoom - look.zoom) * near;
    look.shift += (shift - look.shift) * near;
    camera.zoom = look.zoom;
    camera.setViewOffset(this.w, this.h, 0, look.shift, this.w, this.h);
    camera.updateProjectionMatrix();
  }

  private frame(now: number) {
    const raw = (now - this.last) / 1000;
    this.last = now;
    if (raw < 0.5) this.slow = this.slow * 0.95 + raw * 0.05;
    // A slow device gets fewer pixels before it gets fewer frames.
    if (this.slow > 0.034 && this.dpr > 1 && this.time > 2) {
      this.dpr = Math.max(1, this.dpr * 0.75);
      this.slow = 0;
      this.fit();
    }
    const dt = Math.min(0.05, Math.max(0, raw));
    this.time += dt;
    this.compose(dt);
    this.step(dt, this.time);
    this.sun.target.position.copy(this.center);
    this.sun.position.copy(this.center).add(this.offset);
    this.sky.position.copy(this.camera.position);
    this.renderer.render(this.scene, this.camera);
  }

  private listen() {
    const { canvas } = this;
    const { signal } = this.gone;
    const spot = (event: { clientX: number; clientY: number }) => {
      const box = canvas.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top] as const;
    };
    let held = -1;
    let x = 0;
    let y = 0;
    let travel = 0;
    let vx = 0;
    let vy = 0;
    canvas.addEventListener(
      "touchstart",
      (event) => {
        const touch = event.touches[0];
        if (touch && event.cancelable && this.grabs(...spot(touch))) {
          event.preventDefault();
        }
      },
      { passive: false, signal },
    );
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        if (held >= 0) return;
        held = event.pointerId;
        if (event.pointerType === "mouse") canvas.setPointerCapture(held);
        [x, y] = spot(event);
        travel = vx = vy = 0;
        this.down(x, y);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointermove",
      (event) => {
        const [nx, ny] = spot(event);
        if (event.pointerType === "mouse") this.move(nx, ny);
        if (event.pointerId !== held) return;
        const dx = nx - x;
        const dy = ny - y;
        travel += Math.hypot(dx, dy);
        vx = vx * 0.6 + dx * 0.4;
        vy = vy * 0.6 + dy * 0.4;
        x = nx;
        y = ny;
        if (travel > 5) this.drag(x, y, dx, dy);
      },
      { signal },
    );
    const release = (event: PointerEvent) => {
      if (event.pointerId !== held) return;
      held = -1;
      if (travel < 9 && event.type === "pointerup") this.tap(x, y);
      this.up(vx, vy);
    };
    canvas.addEventListener("pointerup", release, { signal });
    canvas.addEventListener("pointercancel", release, { signal });
  }

  dispose() {
    this.gone.abort();
    this.seen.disconnect();
    this.resize.disconnect();
    this.renderer.setAnimationLoop(null);
    this.scene.traverse((node) => {
      if (!(node instanceof T.Mesh)) return;
      const mesh = node as T.Mesh<T.BufferGeometry, T.Material | T.Material[]>;
      mesh.geometry.dispose();
      for (const material of [mesh.material].flat()) {
        if (material instanceof T.MeshStandardMaterial) material.map?.dispose();
        material.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.canvas.remove();
  }
}
