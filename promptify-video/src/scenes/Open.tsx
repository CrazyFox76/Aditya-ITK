import React from "react";
import { AbsoluteFill, Easing, interpolateColors, useCurrentFrame } from "remotion";
import { Artwork, ArtId } from "../components/Artwork";
import { Cursor, clickState } from "../components/Cursor";
import { Iris } from "../components/Iris";
import { BOUNCY, chain, lerp, lerpRect, map, Rect, SMOOTH, SNAPPY, sp } from "../lib/motion";
import { C, FONT_DISPLAY, FONT_UI, H, W } from "../theme";

// ---- Wordmark geometry (world coords, origin = screen center) ----
// Measured: "Promptify" in Inter Tight 800 @150px, letter-spacing -6 => 644px.
export const WM = {
  size: 150,
  letterX: -365,
  letterW: 644,
  baseline: 43,
  usX: 289,
  usW: 76,
  usH: 18,
};
export const US_RECT: Rect = { x: WM.usX, y: WM.baseline + 8, w: WM.usW, h: WM.usH };
export const PILL_RECT: Rect = { x: -300, y: -68, w: 600, h: 136 };

// ---- Grid -> bento ----
const TW = 300;
const TH = 400;
const gridRect = (i: number): Rect => {
  const cx = ((i % 3) - 1) * 324;
  const cy = (Math.floor(i / 3) - 1) * 424;
  return { x: cx - TW / 2, y: cy - TH / 2, w: TW, h: TH };
};
const BENTO: Record<string, Rect> = {
  A: { x: -474, y: -650, w: 462, h: 820 },
  B1: { x: 12, y: -650, w: 225, h: 398 },
  B2: { x: 249, y: -650, w: 225, h: 398 },
  C: { x: 12, y: -228, w: 225, h: 398 },
  D: { x: 249, y: -228, w: 225, h: 398 },
  E1: { x: -474, y: 194, w: 300, h: 216 },
  E2: { x: -474, y: 434, w: 300, h: 216 },
  F: { x: -150, y: 194, w: 300, h: 456 },
  G: { x: 174, y: 194, w: 300, h: 456 },
};
// grid index -> [art, bento slot, unfold origin]
const TILES: { art: ArtId; slot: string; origin: string; axis: "x" | "y"; ring: 0 | 1 | 2 }[] = [
  { art: "sketch", slot: "A", origin: "right center", axis: "x", ring: 2 },
  { art: "coffee", slot: "B2", origin: "center bottom", axis: "y", ring: 1 },
  { art: "swiss", slot: "D", origin: "left center", axis: "x", ring: 2 },
  { art: "prompt", slot: "E1", origin: "right center", axis: "x", ring: 1 },
  { art: "type", slot: "B1", origin: "center", axis: "x", ring: 0 },
  { art: "spread", slot: "C", origin: "left center", axis: "x", ring: 1 },
  { art: "kinetic", slot: "E2", origin: "right center", axis: "x", ring: 2 },
  { art: "landscape", slot: "F", origin: "center top", axis: "y", ring: 1 },
  { art: "shapes", slot: "G", origin: "left center", axis: "x", ring: 2 },
];

const IRIS_R = 360;
const LABEL = "Tulis prompt";

// ---- Key frames (60 fps, beat = 30f) ----
const T = {
  squeeze1: 6,
  squeeze2: 32,
  pill: 60,
  typeStart: 92,
  cursorIn: 118,
  click1: 140,
  irisClose: 150,
  irisOpen: 168,
  toRect: 186,
  unfoldPlus: 194,
  unfoldCorner: 202,
  bento: 208,
  click2: 226,
  diveFrom: 224,
  diveTo: 240,
};

const box = (r: Rect, extra?: React.CSSProperties): React.CSSProperties => ({
  position: "absolute",
  left: r.x,
  top: r.y,
  width: r.w,
  height: r.h,
  ...extra,
});

export const Open: React.FC = () => {
  const f = useCurrentFrame();

  // ---------- camera ----------
  const zoom = chain(f, 1, [
    { at: 52, to: 1.16, cfg: SMOOTH },
    { at: 146, to: 1, cfg: SMOOTH },
    { at: 196, to: 0.98, cfg: SMOOTH },
  ]);
  const camY = chain(f, 0, [
    { at: 52, to: 0, cfg: SMOOTH },
    { at: 196, to: 0, cfg: SMOOTH },
  ]);
  const dive = map(f, [T.diveFrom, T.diveTo], [0, 1], Easing.bezier(0.65, 0, 0.25, 1));
  const A = BENTO.A;
  const diveScale = Math.max(W / A.w, H / A.h);
  const cam = {
    x: lerp(0, A.x + A.w / 2, dive),
    y: lerp(camY, A.y + A.h / 2, dive),
    s: lerp(zoom, diveScale, dive),
  };

  // ---------- wordmark squeeze ----------
  const c = Math.max(0, chain(f, 1, [
    { at: T.squeeze1, to: 0.55, cfg: SNAPPY },
    { at: T.squeeze2, to: 0, cfg: SNAPPY },
  ]));
  const lettersVisible = c > 0.002;

  // ---------- underscore -> pill ----------
  const pp = sp(f, T.pill, { damping: 14, stiffness: 200, mass: 0.8 });
  const pc = Math.min(1, Math.max(0, pp));
  const pillR = lerpRect(US_RECT, PILL_RECT, pp);
  const pillRadius = lerp(3, 68, pc);
  const pillColor = interpolateColors(pc, [0, 1], [C.blue, C.ink]);
  const typed = Math.max(0, Math.min(LABEL.length, Math.floor((f - T.typeStart) / 2)));
  const caretOn = f >= T.typeStart - 6 && (f < T.typeStart + LABEL.length * 2 + 4 || Math.floor(f / 15) % 2 === 0);
  const c1 = clickState(f, T.click1);
  const pillPress = 1 - 0.05 * c1.press;

  // ---------- iris ----------
  const irisOpen = chain(f, 1, [
    { at: T.irisClose, to: 0, cfg: { damping: 22, stiffness: 260, mass: 0.7 } },
    { at: T.irisOpen, to: 1, cfg: BOUNCY },
  ]);
  const irisActive = f >= T.irisClose && f < T.toRect;
  const contentIsArt = f >= T.irisOpen - 2; // swapped while fully closed

  // ---------- circle -> tile ----------
  const q = sp(f, T.toRect, SNAPPY);
  const circleRect = lerpRect(
    { x: -IRIS_R, y: -IRIS_R, w: 2 * IRIS_R, h: 2 * IRIS_R },
    gridRect(4),
    q,
  );
  const circleRadius = lerp(IRIS_R, 28, Math.min(1, q));

  // ---------- grid unfold + bento ----------
  const u1 = Math.max(0, sp(f, T.unfoldPlus, SNAPPY));
  const u2 = Math.max(0, sp(f, T.unfoldCorner, SNAPPY));
  const bento = sp(f, T.bento, { damping: 24, stiffness: 170, mass: 0.9 });

  // ---------- cursor path ----------
  const inP = sp(f, T.cursorIn, SMOOTH);
  const awayP = sp(f, T.click1 + 10, SMOOTH);
  const toTile = sp(f, T.bento + 4, SMOOTH);
  const tileTarget = { x: A.x + A.w * 0.55, y: A.y + A.h * 0.5 };
  let cx = lerp(460, 170, inP);
  let cy = lerp(760, 40, inP);
  cx = lerp(cx, 430, awayP);
  cy = lerp(cy, 560, awayP);
  cx = lerp(cx, tileTarget.x, toTile);
  cy = lerp(cy, tileTarget.y, toTile);
  const c2 = clickState(f, T.click2);
  const press = Math.max(c1.press, c2.press);
  const ring = c1.ring > 0 ? c1.ring : c2.ring;

  const showPill = f >= T.pill - 1 && !contentIsArt;
  const showUnderscore = f < T.pill - 1;
  const showGrid = f >= T.toRect;

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transform: `translate(${W / 2}px, ${H / 2}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`,
        }}
      >
        {/* Wordmark letters, squeezed toward the underscore */}
        {lettersVisible ? (
          <div
            style={{
              position: "absolute",
              left: WM.letterX,
              top: WM.baseline - 129.5,
              width: WM.letterW,
              height: 150,
              lineHeight: "150px",
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: WM.size,
              letterSpacing: -6,
              color: C.ink,
              whiteSpace: "nowrap",
              transformOrigin: `${WM.letterW + 10}px 50%`,
              scale: `${c} 1`,
            }}
          >
            Promptify
          </div>
        ) : null}

        {showUnderscore ? (
          <div style={box(US_RECT, { backgroundColor: C.blue, borderRadius: 3 })} />
        ) : null}

        {/* Pill with typed label */}
        {showPill ? (
          <div
            style={box(pillR, {
              backgroundColor: pillColor,
              borderRadius: pillRadius,
              scale: String(pillPress),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            })}
          >
            <div
              style={{
                fontFamily: FONT_UI,
                fontWeight: 500,
                fontSize: 52,
                color: C.white,
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                opacity: pc > 0.85 ? 1 : 0,
              }}
            >
              <span>{LABEL.slice(0, typed)}</span>
              <span style={{ position: "relative", width: 0, height: 56 }}>
                {caretOn ? (
                  <span
                    style={{
                      position: "absolute",
                      left: 3,
                      top: 0,
                      width: 5,
                      height: 56,
                      backgroundColor: C.blue,
                    }}
                  />
                ) : null}
              </span>
              <span style={{ color: "transparent" }}>{LABEL.slice(typed)}</span>
            </div>
          </div>
        ) : null}

        {/* Grid tiles (behind the center tile) */}
        {showGrid
          ? TILES.map((t, i) => {
              if (i === 4) return null;
              const u = t.ring === 1 ? u1 : u2;
              const r = lerpRect(gridRect(i), BENTO[t.slot], bento);
              const isA = t.slot === "A";
              const unfold = Math.min(1.02, u);
              return (
                <div
                  key={i}
                  style={box(r, {
                    borderRadius: isA ? lerp(28, 0, dive) : 28,
                    overflow: "hidden",
                    transformOrigin: t.origin,
                    scale: t.axis === "x" ? `${unfold} 1` : `1 ${unfold}`,
                    zIndex: isA ? 3 : 1,
                  })}
                >
                  <Artwork id={t.art} />
                </div>
              );
            })
          : null}

        {/* Iris circle -> center tile */}
        {contentIsArt ? (
          <div
            style={box(showGrid ? lerpRect(circleRect, BENTO.B1, bento) : circleRect, {
              borderRadius: showGrid ? lerp(circleRadius, 28, Math.min(1, bento)) : IRIS_R,
              overflow: "hidden",
              zIndex: 2,
            })}
          >
            <Artwork id="type" />
          </div>
        ) : null}
        {irisActive ? (
          <div style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}>
            <Iris R={IRIS_R} open={irisOpen} />
          </div>
        ) : null}

        <div style={{ position: "absolute", left: 0, top: 0, zIndex: 10 }}>
          <Cursor x={cx} y={cy} press={press} ring={ring} visible={f >= T.cursorIn - 2} size={64} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
