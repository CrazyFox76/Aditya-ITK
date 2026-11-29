import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { ArtInSvg } from "../components/Artwork";
import { Cursor, clickState } from "../components/Cursor";
import { GlassRect, RefractFilter, SoftShadowFilter } from "../components/Glass";
import { textMaps } from "../lib/glassMaps";
import { BOUNCY, chain, lerp, lerpRect, map, POP, Rect, SMOOTH, SNAPPY, sp } from "../lib/motion";
import { C, FONT_DISPLAY, FONT_UI, H, W } from "../theme";

// ---- Key frames (local; 15 beats = 450f) ----
export const GLASS_T = {
  letters: [8, 18, 28, 38, 48, 58], // b13-b14: glass word builds
  liquefy: 66, // b15: melts into a droplet
  toolbar: 96, // b16: droplet stretches into the toolbar
  icons: [128, 158, 188, 218], // b17-b20: one icon per beat
  camIn: 116,
  cursorIn: 196,
  clickFormat: 236,
  slider: 246, // b21: Format icon becomes a slider
  press: 280,
  dragFrom: 286,
  dragTo: 332, // b22-b23: sketch -> final
  lens: 338, // b24: knob becomes a lens and rises into an orb
  photo: 368, // b25: next artwork inside the orb
  screen: 396, // b26: orb expands into a phone screen
  paper: 404,
  head: [420, 432], // b27: headline rises
};
const T = GLASS_T;

const WORD = "prompt";
const WORD_FONT = { family: FONT_DISPLAY, weight: 800, size: 210, stretch: "expanded", tracking: -3 };
const WORD_CY = 1320; // bottom UI zone: word, droplet and toolbar share one spot
const DROP_R = 74;

const TOOLBAR: Rect = { x: 90, y: 1214, w: 900, h: 212 };
const TRACK: Rect = { x: 110, y: 1262, w: 860, h: 116 };
const KNOB_R = 56;
const KNOB_X0 = TRACK.x + 64;
const KNOB_X1 = TRACK.x + TRACK.w - 64;
const KNOB_Y = TRACK.y + TRACK.h / 2;
const ORB = { cx: 540, cy: 900, r: 300 }; // sits exactly on the poster circle
export const SCREEN: Rect = { x: 0, y: 0, w: W, h: H }; // orb grows into a full-frame screen
export const SCREEN_R = 0;
export const CARD: Rect = { x: 140, y: 680, w: 800, h: 760 };
const LABELS = ["Tujuan", "Konteks", "Batasan", "Format"];

const slotX = (i: number) => TOOLBAR.x + 112.5 + i * 225;

const Icon: React.FC<{ i: number; cx: number; cy: number; s: number }> = ({ i, cx, cy, s }) => {
  if (s <= 0.001) return null;
  const st = { fill: "none", stroke: C.ink, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const body =
    i === 0 ? (
      <>
        <circle r={24} {...st} />
        <circle r={11} {...st} />
        <circle r={3.5} fill={C.blue} />
      </>
    ) : i === 1 ? (
      <>
        <path d="M0 -24 L28 -10 L0 4 L-28 -10 Z" {...st} />
        <path d="M-28 4 L0 18 L28 4" {...st} />
        <path d="M-28 16 L0 30 L28 16" {...st} stroke={C.blue} />
      </>
    ) : i === 2 ? (
      <>
        <path d="M-26 -12 V-26 H-12 M12 -26 H26 V-12 M26 12 V26 H12 M-12 26 H-26 V12" {...st} />
        <rect x={-9} y={-9} width={18} height={18} rx={3} fill={C.blue} />
      </>
    ) : (
      <>
        <rect x={-26} y={-26} width={22} height={22} rx={5} {...st} />
        <rect x={4} y={-26} width={22} height={22} rx={5} {...st} />
        <rect x={-26} y={4} width={22} height={22} rx={5} {...st} />
        <rect x={4} y={4} width={22} height={22} rx={5} fill={C.blue} stroke={C.blue} strokeWidth={5} />
      </>
    );
  return <g transform={`translate(${cx} ${cy}) scale(${s})`}>{body}</g>;
};

export const Glass: React.FC = () => {
  const g = useCurrentFrame();

  // ---------- slider / reveal ----------
  const drag = map(g, [T.dragFrom, T.dragTo], [0, 1], Easing.bezier(0.45, 0, 0.2, 1));
  const knobX = lerp(KNOB_X0, KNOB_X1, drag);
  const revealX = drag * W;

  const backdrop = (
    <>
      <ArtInSvg id="sketch" x={0} y={0} w={W} h={H} />
      {revealX > 0 ? (
        <g clipPath="url(#reveal)">
          <ArtInSvg id="final" x={0} y={0} w={W} h={H} />
        </g>
      ) : null}
    </>
  );

  // ---------- camera ----------
  const zoom = chain(g, 1, [
    { at: T.camIn, to: 1.06, cfg: SMOOTH },
    { at: T.slider, to: 1, cfg: SMOOTH },
  ]);
  const pivot = { x: 540, y: 1060 }; // keeps the top chip inside the frame while zoomed
  const ICON_Y = 1282;

  // ---------- glass word ----------
  const tm = textMaps(WORD, WORD_FONT, 26);
  const wx0 = W / 2 - tm.w / 2;
  const wy0 = WORD_CY - tm.h / 2;
  const base = wy0 + tm.baseline;
  const k = Math.max(0, Math.min(1, 1 - sp(g, T.liquefy, { damping: 20, stiffness: 110, mass: 1 }))); // 1 -> 0
  const gooBlur = g >= T.liquefy ? 13 * Math.min(1, (g - T.liquefy) / 10) : 0;
  const dropR = DROP_R * Math.min(1, sp(g, T.liquefy + 6, SNAPPY));
  const wordVisible = g < T.toolbar + 2;
  const chars = WORD.split("").map((ch, i) => {
    const left = wx0 + tm.charX[i];
    const n = WORD.length;
    const right = wx0 + (i + 1 < n ? tm.charX[i + 1] : tm.charX[i] + (tm.charX[i] - tm.charX[i - 1]));
    const ccx = (left + right) / 2;
    const pop = sp(g, T.letters[i], BOUNCY);
    const s = Math.max(0, lerp(0.35, 1, pop)) * (pop > 0.001 ? 1 : 0) * lerp(0.35, 1, k);
    const x = W / 2 + (left - W / 2) * k;
    const cxk = W / 2 + (ccx - W / 2) * k;
    const rise = (1 - Math.min(1, pop)) * 50;
    return { ch, x, cxk, s, rise, on: pop > 0.001 };
  });
  const wordMask = (fill: string) => (
    <g filter={gooBlur > 0.5 ? "url(#goo)" : undefined}>
      {chars.map((c, i) =>
        c.on && c.s > 0.01 ? (
          <text
            key={i}
            x={c.x}
            y={base}
            fill={fill}
            transform={`translate(${c.cxk} ${base}) scale(${c.s}) translate(${-c.cxk} ${-base + c.rise})`}
            style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: WORD_FONT.size, fontStretch: "125%", letterSpacing: WORD_FONT.tracking }}
          >
            {c.ch}
          </text>
        ) : null,
      )}
      {dropR > 0.5 ? <circle cx={W / 2} cy={WORD_CY} r={dropR} fill={fill} /> : null}
    </g>
  );
  // during the melt the map shrinks uniformly toward the word center
  const mapS = lerp(0.3, 1, k);
  const mapW = tm.w * mapS;
  const mapH = tm.h * mapS;
  const mapX = W / 2 - mapW / 2;
  const mapY = WORD_CY - mapH / 2;

  // ---------- droplet -> toolbar -> track ----------
  const tb = sp(g, T.toolbar, { damping: 17, stiffness: 120, mass: 1 });
  const dropRect: Rect = { x: W / 2 - DROP_R, y: WORD_CY - DROP_R, w: 2 * DROP_R, h: 2 * DROP_R };
  let bar = lerpRect(dropRect, TOOLBAR, tb);
  const toTrack = sp(g, T.slider + 4, SNAPPY);
  bar = lerpRect(bar, TRACK, toTrack);
  // after release the track collapses into the knob
  const collapse = Math.min(1, sp(g, T.lens, SNAPPY));
  const trackGone = { x: KNOB_X1 - KNOB_R, y: TRACK.y + (TRACK.h - 2 * KNOB_R) / 2, w: 2 * KNOB_R, h: 2 * KNOB_R };
  bar = lerpRect(bar, trackGone, collapse);
  const barVisible = g >= T.toolbar && collapse < 0.97;

  // icons + labels inside the toolbar
  const iconOut = Math.min(1, Math.max(0, sp(g, T.slider, SNAPPY)));
  const icons = LABELS.map((label, i) => {
    const pin = sp(g, T.icons[i], POP);
    const lab = sp(g, T.icons[i] + 6, SNAPPY);
    return { label, s: Math.max(0, pin) * (1 - iconOut), lab: Math.min(1, lab) * (1 - iconOut) };
  });

  // ---------- knob -> lens -> orb -> screen ----------
  const knobIn = sp(g, T.slider + 2, POP);
  const toLeft = sp(g, T.slider + 14, SNAPPY);
  let kx = lerp(slotX(3), KNOB_X0, toLeft);
  if (g >= T.dragFrom) kx = knobX;
  const lensP = sp(g, T.lens, { damping: 20, stiffness: 80, mass: 1 });
  const kr0 = KNOB_R * Math.max(0, Math.min(1.15, knobIn));
  const orbCx = lerp(kx, ORB.cx, lensP);
  const orbCy = lerp(KNOB_Y, ORB.cy, lensP);
  const orbR = lerp(kr0, ORB.r, lensP);
  let lensRect: Rect = { x: orbCx - orbR, y: orbCy - orbR, w: 2 * orbR, h: 2 * orbR };
  const scr = sp(g, T.screen, { damping: 19, stiffness: 95, mass: 1 });
  lensRect = lerpRect(lensRect, SCREEN, scr);
  const lensRadius = lerp(orbR, SCREEN_R, Math.min(1, scr));
  const knobVisible = g >= T.slider + 2;

  // photo inside the orb -> card
  const ph = Math.max(0, sp(g, T.photo, POP));
  const phR = (ORB.r - 26) * ph;
  const photoCircle: Rect = { x: ORB.cx - phR, y: ORB.cy - phR, w: 2 * phR, h: 2 * phR };
  const photoRect = lerpRect(photoCircle, CARD, scr);
  const photoRadius = lerp(phR, 48, Math.min(1, scr));

  // paper screen fill grows from the card out to the screen edge
  const pp = Math.min(1, Math.max(0, sp(g, T.paper, SNAPPY)));
  const paperRect = lerpRect(CARD, SCREEN, pp);
  const paperRadius = lerp(48, SCREEN_R, pp);
  const HEAD_X = CARD.x;

  const headRise = T.head.map((at) => (1 - Math.min(1, sp(g, at, SNAPPY))) * 110);

  // ---------- cursor ----------
  const cIn = sp(g, T.cursorIn, SMOOTH);
  let cx = lerp(1000, slotX(3) + 18, cIn);
  let cy = lerp(1720, 1318, cIn);
  const toKnob = sp(g, T.slider + 16, SMOOTH);
  cx = lerp(cx, KNOB_X0 + 8, toKnob);
  cy = lerp(cy, KNOB_Y + 6, toKnob);
  if (g >= T.dragFrom) {
    cx = knobX + 8;
    cy = KNOB_Y + 6;
  }
  const away = sp(g, T.lens + 4, SMOOTH);
  cx = lerp(cx, 1180, away);
  cy = lerp(cy, 1760, away);
  const cf = clickState(g, T.clickFormat);
  const longPress = g >= T.press - 6 && g <= T.lens ? Math.min(1, (g - (T.press - 6)) / 6) : 0;
  const press = Math.max(cf.press, longPress);
  const ring = cf.ring > 0 ? cf.ring : g >= T.press && g < T.press + 18 ? (g - T.press) / 18 : 0;
  const cursorVisible = g >= T.cursorIn - 2 && away < 0.99;

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${pivot.x}px ${pivot.y}px`,
          scale: String(zoom),
        }}
      >
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <clipPath id="reveal">
              <rect x={0} y={0} width={revealX} height={H} />
            </clipPath>
            <filter id="goo" x="-20%" y="-50%" width="140%" height="200%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation={gooBlur} result="blur" />
              <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" result="sharp" />
              <feMerge>
                <feMergeNode in="goo" />
                <feMergeNode in="sharp" />
              </feMerge>
            </filter>
            <RefractFilter id="wordRefract" map={tm.disp} x={mapX} y={mapY} w={mapW} h={mapH} scale={58 * lerp(0.4, 1, k)} />
            <mask id="wordMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              {wordMask("#fff")}
            </mask>
            <SoftShadowFilter id="wordShadow" blur={12} />
          </defs>

          {backdrop}

          {/* Glass word -> droplet */}
          {wordVisible && g >= T.letters[0] ? (
            <>
              <g opacity={0.34} transform="translate(0 16)" filter="url(#wordShadow)">
                {wordMask(C.ink)}
              </g>
              <g mask="url(#wordMask)">
                <g filter="url(#wordRefract)">{backdrop}</g>
                <rect x={0} y={0} width={W} height={H} fill={C.white} opacity={0.3} />
                <rect x={0} y={0} width={W} height={H} fill={C.blue} opacity={0.07} />
                <image href={tm.shade} x={mapX} y={mapY} width={mapW} height={mapH} preserveAspectRatio="none" opacity={lerp(0.5, 1, k)} />
              </g>
            </>
          ) : null}

          {/* Toolbar -> track */}
          {barVisible ? (
            <GlassRect id="bar" x={bar.x} y={bar.y} w={bar.w} h={bar.h} r={bar.h / 2} backdrop={backdrop} strength={48} tint={0.3}>
              {icons.map((ic, i) => (
                <g key={i}>
                  <Icon i={i} cx={slotX(i)} cy={ICON_Y} s={ic.s * 1.25} />
                  {ic.lab > 0.001 ? (
                    <text
                      x={slotX(i)}
                      y={1386 + (1 - ic.lab) * 70}
                      textAnchor="middle"
                      fill={C.ink}
                      style={{ fontFamily: FONT_UI, fontWeight: 600, fontSize: 40, letterSpacing: -0.5 }}
                    >
                      {ic.label}
                    </text>
                  ) : null}
                </g>
              ))}
              {/* the Format icon morphs: shrinks while the knob grows in its place */}
              {g >= T.slider && toTrack < 1 ? (
                <Icon i={3} cx={slotX(3)} cy={ICON_Y} s={Math.max(0, 1 - knobIn) * 1.25} />
              ) : null}
              {toTrack > 0.5 ? (
                <>
                  <text x={340} y={1334} textAnchor="middle" fill={C.ink} opacity={0.8} style={{ fontFamily: FONT_UI, fontWeight: 600, fontSize: 40 }}>
                    Sketsa
                  </text>
                  <text x={760} y={1334} textAnchor="middle" fill={C.ink} opacity={0.8} style={{ fontFamily: FONT_UI, fontWeight: 600, fontSize: 40 }}>
                    Final
                  </text>
                </>
              ) : null}
            </GlassRect>
          ) : null}

          {/* Knob -> lens -> orb -> screen */}
          {knobVisible && lensRect.w > 2 ? (
            <GlassRect
              id="lens"
              x={lensRect.x}
              y={lensRect.y}
              w={lensRect.w}
              h={lensRect.h}
              r={lensRadius}
              backdrop={backdrop}
              strength={lerp(46, 120, Math.min(1, lensP))}
              bezel={lerp(26, 90, Math.min(1, lensP))}
              tint={lerp(0.28, 0.06, Math.min(1, lensP))}
              shadow={0.22}
            />
          ) : null}

          {/* Paper screen fill */}
          {g >= T.paper && pp > 0.001 ? (
            <rect x={paperRect.x} y={paperRect.y} width={paperRect.w} height={paperRect.h} rx={paperRadius} fill={C.paper} />
          ) : null}

          {/* Photo inside the orb -> card */}
          {g >= T.photo && phR > 1 ? (
            <g>
              <defs>
                <clipPath id="photoClip">
                  <rect x={photoRect.x} y={photoRect.y} width={photoRect.w} height={photoRect.h} rx={photoRadius} />
                </clipPath>
              </defs>
              <g clipPath="url(#photoClip)">
                <ArtInSvg id="fotoKardus" x={photoRect.x} y={photoRect.y} w={photoRect.w} h={photoRect.h} align="top" />
              </g>
            </g>
          ) : null}

          {/* Headline rising through a mask edge */}
          {g >= T.head[0] ? (
            <g>
              <defs>
                <clipPath id="headClip">
                  <rect x={0} y={340} width={W} height={280} />
                </clipPath>
              </defs>
              <g clipPath="url(#headClip)">
                {["Dari prompt", "jadi karya."].map((line, i) => (
                  <text
                    key={line}
                    x={HEAD_X + 2}
                    y={470 + i * 104 + headRise[i]}
                    fill={i === 1 ? C.blue : C.ink}
                    style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 86, fontStretch: "125%", letterSpacing: -2 }}
                  >
                    {line}
                  </text>
                ))}
              </g>
            </g>
          ) : null}
        </svg>

        <Cursor x={cx} y={cy} press={press} ring={ring} visible={cursorVisible} size={64} />
      </div>
    </AbsoluteFill>
  );
};
