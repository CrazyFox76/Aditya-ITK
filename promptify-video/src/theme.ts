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
export const TOTAL_BEATS = 60;
export const DURATION = BEAT * TOTAL_BEATS; // 1800 frames = 30 s

// Beat n (1-based) starts at this frame.
export const b = (n: number) => (n - 1) * BEAT;

// Section boundaries (frames).
export const SECTION = {
  open: { from: b(1), to: b(13) }, // 12 beats, drop on beat 13
  glass: { from: b(13), to: b(28) }, // 15 beats
  stage: { from: b(28), to: b(43) }, // 15 beats
  process: { from: b(43), to: b(52) }, // 9 beats (breakdown)
  close: { from: b(52), to: b(61) }, // 9 beats
};

// Wordmark: Archivo Expanded (wdth 125, wght 800). UI: Geist.
export const FONT_DISPLAY = "Archivo";
export const FONT_UI = "Geist";

loadFont({
  family: FONT_DISPLAY,
  url: staticFile("fonts/Archivo.woff2"),
  weight: "100 900",
  stretch: "62.5% 125%",
});
loadFont({
  family: FONT_UI,
  url: staticFile("fonts/Geist.woff2"),
  weight: "100 900",
});
