import React from "react";
import { AbsoluteFill, Easing, interpolateColors, useCurrentFrame } from "remotion";
import { Artwork, ArtId } from "../components/Artwork";
import { Cursor, clickState } from "../components/Cursor";
import { Iris } from "../components/Iris";
import { BOUNCY, chain, lerp, lerpRect, map, Rect, SMOOTH, SNAPPY, sp } from "../lib/motion";
import { C, FONT_DISPLAY, FONT_UI, H, W } from "../theme";

// ---- Wordmark geometry (world coords, origin = screen center) ----
// Archivo 800 @126px, wdth 125, letter-spacing -2.5 => letters ~739px wide.
// Letters are right-anchored to the underscore so narrowing wdth and
// scaling both pull them toward it while the glyphs stay touching.
export const WM = {
  size: 126,
  tracking: -2.5,
  baseline: 34,
  lineTopOffset: 105.2, // baseline position inside a 126px line box
  gap: 8,
  usX: 342,
  usW: 63,
  usH: 15,
};
export const US_RECT: Rect = { x: WM.usX, y: WM.baseline + 6, w: WM.usW, h: WM.usH };
export const PILL_RECT: Rect = { x: -300, y: -68, w: 600, h: 136 };

// ---- Grid -> bento ----
const TW = 300;
const TH = 400;
const gridRect = (i: number): Rect => {
  const cx = ((i % 3) - 1) * 324;
  const cy = (Math.floor(i / 3) - 1) * 424;
  return { x: cx - TW / 2, y: cy - TH / 2, w: TW, h: TH };
};
export const BENTO: Record<string, Rect> = {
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
// grid index -> art, bento slot, paper-fold origin
const TILES: { art: ArtId; slot: string; origin: string; axis: "x" | "y"; ring: 0 | 1 | 2 }[] = [
  { art: "sketch", slot: "A", origin: "right center", axis: "x", ring: 2 },
  { art: "coffee", slot: "B2", origin: "center bottom", axis: "y", ring: 1 },
  { art: "swiss", slot: "D", origin: "left center", axis: "x", ring: 2 },
  { art: "prompt", slot: "E1", origin: "right center", axis: "x", ring: 1 },
  { art: "type", slot: "B1", origin: "center", axis: "x", ring: 0 },
  { art: "layoutEbook", slot: "C", origin: "left center", axis: "x", ring: 1 },
  { art: "kinetic", slot: "E2", origin: "right center", axis: "x", ring: 2 },
  { art: "fotoKardus", slot: "F", origin: "center top", axis: "y", ring: 1 },
  { art: "adminMemantau", slot: "G", origin: "left center", axis: "x", ring: 2 },
];

const IRIS_R = 360;
const LABEL = "Tulis prompt";

// ---- Key frames (60 fps, beat = 30f, 12 beats = 360f) ----
export const OPEN_T = {
  wdth: 26, // b1-b2: letters narrow (wdth 125 -> 62.5)
  squeeze: 62, // b3: remaining geometry scales into the underscore
  camIn: 86,
  pill: 92, // b4: underscore grows into the pill
  typeStart: 128, // b5-b6: label types, 3f per char
  cursorIn: 176, // b7: cursor arrives
  click1: 204,
  irisClose: 214, // b8: blades close
  irisOpen: 246, // b9: spring open onto artwork
  toRect: 272, // b10: circle -> tile
  unfoldPlus: 282,
  unfoldCorner: 292, // b11: corners unfold
  bento: 300, // reorganize into bento (settled by ~326)
  click2: 334, // b12: click the tile
  diveFrom: 332,
  diveTo: 360, // lands on the drop (beat 13)
};
const T = OPEN_T;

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
    { at: T.camIn, to: 1.14, cfg: SMOOTH },
    { at: T.click1 + 2, to: 1, cfg: SMOOTH },
    { at: T.toRect + 6, to: 0.97, cfg: SMOOTH },
  ]);
  const dive = map(f, [T.diveFrom, T.diveTo], [0, 1], Easing.bezier(0.6, 0, 0.2, 1));
  const A = BENTO.A;
  const diveScale = Math.max(W / A.w, H / A.h);
  const cam = {
    x: lerp(0, A.x + A.w / 2, dive),
    y: lerp(0, A.y + A.h / 2, dive),
    s: lerp(zoom, diveScale, dive),
  };

  // ---------- wordmark: narrow wdth first, then scale ----------
  const wd = lerp(125, 62.5, Math.min(1, sp(f, T.wdth, SMOOTH)));
  const sx = Math.max(0, 1 - sp(f, T.squeeze, SNAPPY));
  const lettersVisible = sx > 0.003;

  // ---------- underscore -> pill ----------
  const pp = sp(f, T.pill, BOUNCY);
  const pc = Math.min(1, Math.max(0, pp));
  const pillR = lerpRect(US_RECT, PILL_RECT, pp);
  const pillRadius = lerp(3, 68, pc);
  const pillColor = interpolateColors(pc, [0, 1], [C.blue, C.ink]);
  const typed = Math.max(0, Math.min(LABEL.length, Math.floor((f - T.typeStart) / 3)));
  const typingDone = T.typeStart + LABEL.length * 3;
  const caretOn = f >= T.typeStart - 10 && (f < typingDone + 6 || Math.floor((f - typingDone) / 18) % 2 === 0);
  const c1 = clickState(f, T.click1);
  const pillPress = 1 - 0.05 * c1.press;

  // ---------- iris ----------
  const irisOpen = chain(f, 1, [
    { at: T.irisClose, to: 0, cfg: { damping: 26, stiffness: 140, mass: 1 } },
    { at: T.irisOpen, to: 1, cfg: BOUNCY },
  ]);
  const irisActive = f >= T.irisClose && f < T.toRect;
  const contentIsArt = f >= T.irisOpen - 2; // swapped while fully closed

  // ---------- circle -> tile ----------
  const q = sp(f, T.toRect, SNAPPY);
  const circleRect = lerpRect({ x: -IRIS_R, y: -IRIS_R, w: 2 * IRIS_R, h: 2 * IRIS_R }, gridRect(4), q);
  const circleRadius = lerp(IRIS_R, 28, Math.min(1, q));

  // ---------- grid unfold + bento ----------
  const u1 = Math.max(0, sp(f, T.unfoldPlus, SNAPPY));
  const u2 = Math.max(0, sp(f, T.unfoldCorner, SNAPPY));
  const bento = sp(f, T.bento, { damping: 21, stiffness: 120, mass: 1 }); // ~critical, no overshoot

  // ---------- cursor path ----------
  const inP = sp(f, T.cursorIn, SMOOTH);
  const awayP = sp(f, T.click1 + 14, SMOOTH);
  const toTile = sp(f, T.bento + 2, SMOOTH);
  const tileTarget = { x: A.x + A.w * 0.55, y: A.y + A.h * 0.5 };
  let cx = lerp(470, 170, inP);
  let cy = lerp(820, 40, inP);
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
        {/* Wordmark letters: right edge pinned next to the underscore */}
        {lettersVisible ? (
          <div
            style={{
              position: "absolute",
              right: -(WM.usX - WM.gap),
              top: WM.baseline - WM.lineTopOffset,
              height: WM.size,
              lineHeight: `${WM.size}px`,
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontStretch: `${wd}%`,
              fontSize: WM.size,
              letterSpacing: WM.tracking,
              color: C.ink,
              whiteSpace: "nowrap",
              transformOrigin: "100% 50%",
              scale: `${sx} 1`,
            }}
          >
            Promptify
          </div>
        ) : null}

        {showUnderscore ? <div style={box(US_RECT, { backgroundColor: C.blue, borderRadius: 3 })} /> : null}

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
                    style={{ position: "absolute", left: 3, top: 0, width: 5, height: 56, backgroundColor: C.blue }}
                  />
                ) : null}
              </span>
              <span style={{ color: "transparent" }}>{LABEL.slice(typed)}</span>
            </div>
          </div>
        ) : null}

        {/* Grid tiles unfold like paper, then settle into a bento */}
        {showGrid
          ? TILES.map((t, i) => {
              if (i === 4) return null;
              const u = t.ring === 1 ? u1 : u2;
              const r = lerpRect(gridRect(i), BENTO[t.slot], bento);
              const isA = t.slot === "A";
              const unfold = Math.min(1.01, u);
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
