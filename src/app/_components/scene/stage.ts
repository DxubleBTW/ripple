import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const INK = 0x0d0f14;
// Slightly deeper than the CSS crimson, so it matches once lit.
export const CRIMSON = 0xd3435a;
export const STEEL = 0x9db7d6;
export const PAPER = 0xede9e0;

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export const material = (
  color: number,
  more?: T.MeshStandardMaterialParameters,
) =>
  new T.MeshStandardMaterial({
    color,
    roughness: 0.42,
    metalness: 0.05,
    ...more,
  });

export type Actor<P> = {
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  /** Place the camera for this size. Returns the view shift as a share of it. */
  frame: (width: number, height: number) => readonly [number, number];
  step: (dt: number, time: number) => void;
  set: (props: P) => void;
  move?: (ray: T.Raycaster | null, x: number, y: number) => void;
  tap?: (x: number, y: number) => void;
  drag?: (dx: number) => void;
};

export function makeScene(level: number) {
  const scene = new T.Scene();
  scene.environmentIntensity = level;
  const camera = new T.PerspectiveCamera(35, 1, 0.1, 120);
  const sun = new T.DirectionalLight(0xfff1e2, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  const rim = new T.DirectionalLight(CRIMSON, 1.5);
  scene.add(sun, sun.target, rim);
  return { scene, camera, sun, rim };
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
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const maker = new T.PMREMGenerator(renderer);
  const environment = maker.fromScene(new RoomEnvironment(), 0.04);
  actor.scene.environment = environment.texture;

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

  const ray = new T.Raycaster();
  const point = new T.Vector2();
  const aim = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    point.set((x / box.width) * 2 - 1, 1 - (y / box.height) * 2);
    ray.setFromCamera(point, actor.camera);
    return [x, y] as const;
  };

  let press: { x: number; y: number; far: number } | null = null;
  const onDown = (event: PointerEvent) => {
    press = { x: event.clientX, y: event.clientY, far: 0 };
    actor.move?.(ray, ...aim(event));
  };
  const onMove = (event: PointerEvent) => {
    actor.move?.(ray, ...aim(event));
    if (!press) return;
    const dx = event.clientX - press.x;
    press.far += Math.hypot(dx, event.clientY - press.y);
    press.x = event.clientX;
    press.y = event.clientY;
    actor.drag?.(dx);
  };
  const onUp = (event: PointerEvent) => {
    if (press && press.far < 10 && event.type === "pointerup") {
      actor.tap?.(...aim(event));
    }
    press = null;
    if (event.pointerType === "touch") actor.move?.(null, 0, 0);
  };
  const onLeave = () => {
    press = null;
    actor.move?.(null, 0, 0);
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);

  let before = 0;
  let time = 0;
  let slow = 0;
  const draw = (now: number) => {
    const raw = (now - before) / 1000;
    before = now;
    if (raw < 0.5) slow = slow * 0.95 + raw * 0.05;
    if (slow > 0.032 && dpr > 1 && time > 2) {
      dpr = 1;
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
    actor.scene.traverse((node) => {
      if (!(node instanceof T.Mesh)) return;
      const mesh = node as T.Mesh<T.BufferGeometry, T.Material>;
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    environment.dispose();
    maker.dispose();
    renderer.dispose();
  };
}
