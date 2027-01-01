import * as T from "three";

import { TONE } from "~/lib/looks";

export const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
export const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

export type Actor<P> = {
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  /** Place the camera for this size. Returns the view shift as a share of it. */
  frame: (width: number, height: number) => readonly [number, number];
  step: (dt: number, time: number) => void;
  set: (props: P) => void;
  /** Canvas coordinates, or null when the pointer leaves. */
  move?: (at: readonly [number, number] | null) => void;
  tap?: (x: number, y: number) => void;
  drag?: (dx: number, dy: number) => void;
  release?: () => void;
  zoom?: (factor: number) => void;
};

/** An open scene: shadows fall on the page itself, so there is no backdrop. */
export function makeScene(reach: number) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 160);
  const sky = new T.HemisphereLight(0xffffff, 0xd9786f, 1.75);
  const sun = new T.DirectionalLight(0xfffaf2, 1.95);
  sun.castShadow = true;
  const size = window.innerWidth < 700 ? 1024 : 2048;
  sun.shadow.mapSize.set(size, size);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -reach,
    right: reach,
    top: reach,
    bottom: -reach,
    near: 1,
    far: 90,
  });
  sun.position.set(-11, 24, 13);
  const floor = new T.Mesh(
    new T.PlaneGeometry(400, 400),
    new T.ShadowMaterial({ color: TONE.wine, opacity: 0.26 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(sky, sun, sun.target, floor);
  return { scene, camera, sun, floor };
}

/** A flat ring on the ground. */
export const flatRing = (
  inner: number,
  outer: number,
  tint: string,
  start = 0,
  length = Math.PI * 2,
) => {
  const ring = new T.Mesh(
    new T.RingGeometry(inner, outer, 96, 1, start, length),
    new T.MeshBasicMaterial({
      color: tint,
      transparent: true,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.renderOrder = -1;
  return ring;
};

/** Ripples that spread from wherever something happened. */
export class Ripples {
  private live: {
    ring: ReturnType<typeof flatRing>;
    age: number;
    size: number;
  }[] = [];
  constructor(private scene: T.Scene) {}

  add(x: number, z: number, size = 3) {
    const ring = flatRing(0.9, 1, TONE.crimson);
    ring.position.set(x, 0.05, z);
    ring.scale.setScalar(0.01);
    this.scene.add(ring);
    this.live.push({ ring, age: 0, size });
  }

  step(dt: number) {
    this.live = this.live.filter((item) => {
      item.age += dt * 0.9;
      item.ring.scale.setScalar(0.2 + item.age * item.size);
      item.ring.material.opacity = Math.max(0, 1 - item.age);
      if (item.age < 1) return true;
      this.scene.remove(item.ring);
      item.ring.geometry.dispose();
      item.ring.material.dispose();
      return false;
    });
  }
}

export const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Owns the renderer, the loop and the pointer. Throws without WebGL. */
export function mount<P>(canvas: HTMLCanvasElement, actor: Actor<P>) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    actor.camera.aspect = width / height;
    const [x, y] = actor.frame(width, height);
    actor.camera.setViewOffset(
      width,
      height,
      x * width,
      y * height,
      width,
      height,
    );
    actor.camera.updateProjectionMatrix();
  };

  const at = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top] as const;
  };

  const fingers = new Map<number, readonly [number, number]>();
  let travel = 0;
  const gap = () => {
    const [a, b] = [...fingers.values()];
    return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
  };
  const onDown = (event: PointerEvent) => {
    if (fingers.size === 0) travel = 0;
    else travel = 99;
    fingers.set(event.pointerId, at(event));
    if (event.pointerType === "mouse")
      canvas.setPointerCapture(event.pointerId);
  };
  const onMove = (event: PointerEvent) => {
    const now = at(event);
    const last = fingers.get(event.pointerId);
    if (!last) {
      actor.move?.(now);
      return;
    }
    const before = gap();
    fingers.set(event.pointerId, now);
    const dx = now[0] - last[0];
    const dy = now[1] - last[1];
    travel += Math.hypot(dx, dy);
    if (before && gap()) actor.zoom?.(before / gap());
    if (travel > 5) actor.drag?.(dx / fingers.size, dy / fingers.size);
  };
  const onUp = (event: PointerEvent) => {
    if (!fingers.delete(event.pointerId)) return;
    if (event.type === "pointerup" && travel < 10) actor.tap?.(...at(event));
    else if (fingers.size === 0) actor.release?.();
  };
  const onLeave = () => actor.move?.(null);
  // A trackpad pinch arrives as ctrl + wheel. A plain wheel scrolls the page.
  const onWheel = (event: WheelEvent) => {
    if (!event.ctrlKey || !actor.zoom) return;
    event.preventDefault();
    actor.zoom(Math.exp(event.deltaY * 0.01));
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  let before = 0;
  let time = 0;
  let slow = 0;
  const draw = (now: number) => {
    const raw = (now - before) / 1000;
    before = now;
    if (raw < 0.5) slow = slow * 0.95 + raw * 0.05;
    if (slow > 0.032 && dpr > 1 && time > 2) {
      dpr = Math.max(1, dpr * 0.75);
      slow = 0;
      fit();
    }
    const dt = Math.min(0.05, raw);
    time += dt;
    actor.step(dt, time);
    renderer.render(actor.scene, actor.camera);
  };

  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  fit();
  // Nothing renders while the scene is scrolled out of view.
  const seen = new IntersectionObserver(([entry]) => {
    before = performance.now();
    renderer.setAnimationLoop(entry?.isIntersecting ? draw : null);
  });
  seen.observe(canvas);

  return () => {
    seen.disconnect();
    resize.disconnect();
    renderer.setAnimationLoop(null);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("wheel", onWheel);
    actor.scene.traverse((node) => {
      if (!(node instanceof T.Mesh)) return;
      const mesh = node as T.Mesh<T.BufferGeometry, T.Material>;
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    renderer.dispose();
  };
}
