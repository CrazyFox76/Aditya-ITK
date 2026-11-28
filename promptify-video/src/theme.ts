import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Brand palette (PRD Promptify) + off-white keynote base.
export const C = {
  paper: "#F5F2EC",
  ink: "#141414",
  blue: "#2B5CFF",
  white: "#FFFFFF",
  line: "#D9D3C7",
};

export const FPS = 60;
export const W = 1080;
export const H = 1920;
// 120 BPM -> one beat = 0.5 s = 30 frames at 60 fps.
export const BEAT = 30;
export const TOTAL_BEATS = 40;
export const DURATION = BEAT * TOTAL_BEATS; // 1200 frames = 20 s

// Beat n (1-based) starts at this frame.
export const b = (n: number) => (n - 1) * BEAT;

// Section boundaries (frames).
export const SECTION = {
  open: { from: b(1), to: b(9) },
  glass: { from: b(9), to: b(19) },
  stage: { from: b(19), to: b(29) },
  process: { from: b(29), to: b(35) },
  close: { from: b(35), to: b(41) },
};

export const FONT_DISPLAY = "Inter Tight";
export const FONT_UI = "Inter";

loadFont({
  family: FONT_DISPLAY,
  url: staticFile("fonts/InterTight.woff2"),
  weight: "100 900",
});
loadFont({
  family: FONT_UI,
  url: staticFile("fonts/Inter.woff2"),
  weight: "100 900",
});
