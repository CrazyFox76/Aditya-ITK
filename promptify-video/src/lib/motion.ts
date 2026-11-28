import { interpolate, spring, Easing } from "remotion";
import { FPS } from "../theme";

export type SpringCfg = { damping?: number; stiffness?: number; mass?: number };

// Presets (tuned for a calmer, smoother feel; settle in ~0.5-0.8 s)
export const SNAPPY: SpringCfg = { damping: 22, stiffness: 120, mass: 1 }; // ~no overshoot
export const SMOOTH: SpringCfg = { damping: 30, stiffness: 90, mass: 1.1 }; // soft glide
export const BOUNCY: SpringCfg = { damping: 15, stiffness: 110, mass: 1 }; // one gentle overshoot
export const POP: SpringCfg = { damping: 16, stiffness: 150, mass: 0.9 }; // icon pops

/** Closed-form-per-frame spring step 0 -> 1 starting at `at`. */
export const sp = (frame: number, at: number, cfg: SpringCfg = SNAPPY) =>
  spring({ frame: frame - at, fps: FPS, config: cfg });

/**
 * A value that changes target several times. Each change gets its own
 * spring, so the result stays a pure function of the frame.
 */
export const chain = (
  frame: number,
  from: number,
  steps: { at: number; to: number; cfg?: SpringCfg }[],
) => {
  let v = from;
  let prev = from;
  for (const s of steps) {
    v += (s.to - prev) * sp(frame, s.at, s.cfg ?? SNAPPY);
    prev = s.to;
  }
  return v;
};

/** Clamped linear map with optional easing. */
export const map = (
  frame: number,
  inR: [number, number],
  outR: [number, number],
  ease: (t: number) => number = Easing.bezier(0.16, 1, 0.3, 1),
) =>
  interpolate(frame, inR, outR, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Rect = { x: number; y: number; w: number; h: number };
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});
