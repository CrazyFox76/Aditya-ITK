/**
 * Liquid-glass helper maps, generated on a canvas and cached.
 *
 * - `disp`: displacement map for feDisplacementMap (R = x shift, G = y shift,
 *   128 = no shift). Built from a distance field: pixels near the shape edge
 *   are pushed along the edge normal, like light bending through a bevel.
 * - `shade`: rim-light layer (white on the lit edge, soft dark on the far edge).
 * - `mask` (text only): the glyph alpha.
 *
 * Maps are generated at half resolution and stretched by the SVG filter.
 */

export type GlassMaps = { disp: string; shade: string; mask?: string; w: number; h: number };

const cache = new Map<string, GlassMaps>();
const RES = 0.5;
const LIGHT = { x: -0.62, y: -0.78 }; // light from the upper left

const makeCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  return c;
};

/** Build disp + shade from an inside-distance field (pixels, >0 inside). */
const fromField = (
  cw: number,
  ch: number,
  inside: Float32Array,
  bezel: number,
  dark = 0.3,
): { disp: string; shade: string } => {
  const disp = makeCanvas(cw, ch);
  const shade = makeCanvas(cw, ch);
  const dctx = disp.getContext("2d")!;
  const sctx = shade.getContext("2d")!;
  const dImg = dctx.createImageData(cw, ch);
  const sImg = sctx.createImageData(cw, ch);
  const at = (x: number, y: number) =>
    inside[Math.min(ch - 1, Math.max(0, y)) * cw + Math.min(cw - 1, Math.max(0, x))];
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const i = y * cw + x;
      const d = inside[i];
      const o = i * 4;
      if (d <= 0) {
        dImg.data[o] = 128;
        dImg.data[o + 1] = 128;
        dImg.data[o + 2] = 128;
        dImg.data[o + 3] = 255;
        continue;
      }
      // gradient of the inside distance points inward; outward normal = -grad
      let gx = at(x + 1, y) - at(x - 1, y);
      let gy = at(x, y + 1) - at(x, y - 1);
      const gl = Math.hypot(gx, gy) || 1;
      gx /= gl;
      gy /= gl;
      const t = Math.max(0, 1 - d / bezel); // 1 at edge, 0 past the bezel
      // circular bevel profile: steep at the edge, flat inside
      const slope = t <= 0 ? 0 : 1 - Math.sqrt(1 - t * t);
      // sample from further inside near the edge (convex lens look)
      const dx = gx * slope;
      const dy = gy * slope;
      dImg.data[o] = 128 + Math.round(127 * dx);
      dImg.data[o + 1] = 128 + Math.round(127 * dy);
      dImg.data[o + 2] = 128;
      dImg.data[o + 3] = 255;

      const nx = -gx;
      const ny = -gy;
      const lit = nx * LIGHT.x + ny * LIGHT.y; // -1..1
      const rim = Math.pow(t, 2.2);
      if (lit > 0) {
        sImg.data[o] = 255;
        sImg.data[o + 1] = 255;
        sImg.data[o + 2] = 255;
        sImg.data[o + 3] = Math.round(255 * Math.min(1, rim * (0.35 + 0.65 * lit)) * 0.95);
      } else {
        sImg.data[o] = 20;
        sImg.data[o + 1] = 20;
        sImg.data[o + 2] = 30;
        sImg.data[o + 3] = Math.round(255 * Math.min(1, rim * (0.25 - lit)) * dark);
      }
    }
  }
  dctx.putImageData(dImg, 0, 0);
  sctx.putImageData(sImg, 0, 0);
  return { disp: disp.toDataURL("image/png"), shade: shade.toDataURL("image/png") };
};

/** Rounded rectangle (radius r) of size w x h, bezel in px. */
export const roundedRectMaps = (w: number, h: number, r: number, bezel: number): GlassMaps => {
  const W = Math.max(8, Math.round(w / 4) * 4);
  const H = Math.max(8, Math.round(h / 4) * 4);
  const R = Math.min(Math.round(r), W / 2, H / 2);
  const key = `rr:${W}x${H}:${R}:${Math.round(bezel)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cw = Math.max(4, Math.round(W * RES));
  const ch = Math.max(4, Math.round(H * RES));
  const field = new Float32Array(cw * ch);
  const hx = W / 2 - R;
  const hy = H / 2 - R;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const px = Math.abs((x + 0.5) / RES - W / 2);
      const py = Math.abs((y + 0.5) / RES - H / 2);
      const qx = px - hx;
      const qy = py - hy;
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const sdf = outside + Math.min(Math.max(qx, qy), 0) - R; // <0 inside
      field[y * cw + x] = -sdf * RES;
    }
  }
  const { disp, shade } = fromField(cw, ch, field, bezel * RES);
  const out = { disp, shade, w: W, h: H };
  cache.set(key, out);
  return out;
};

export type TextMaps = GlassMaps & { charX: number[]; baseline: number };

/**
 * Glass typography: draw the word, compute a per-glyph distance field with a
 * two-pass chamfer transform, then derive displacement, mask and rim light.
 */
export const textMaps = (
  text: string,
  font: { family: string; weight: number; size: number; stretch: string; tracking: number },
  bezel: number,
): TextMaps => {
  const key = `tx:${text}:${font.family}:${font.size}:${font.stretch}:${bezel}`;
  const hit = cache.get(key) as TextMaps | undefined;
  if (hit) return hit;
  const probe = makeCanvas(10, 10).getContext("2d")!;
  const setFont = (ctx: CanvasRenderingContext2D, scale: number) => {
    ctx.font = `${font.weight} ${font.size * scale}px "${font.family}"`;
    (ctx as unknown as { fontStretch: string }).fontStretch = font.stretch;
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${font.tracking * scale}px`;
  };
  setFont(probe, 1);
  const pad = Math.ceil(bezel + 8);
  const m = probe.measureText(text);
  const asc = Math.ceil(m.actualBoundingBoxAscent);
  const desc = Math.ceil(m.actualBoundingBoxDescent);
  const W = Math.ceil(m.width) + pad * 2;
  const H = asc + desc + pad * 2;
  // char positions (left edge of each glyph in px from the box left)
  const charX: number[] = [];
  for (let i = 0; i < text.length; i++) charX.push(pad + probe.measureText(text.slice(0, i)).width);

  const cw = Math.round(W * RES);
  const ch = Math.round(H * RES);
  const c = makeCanvas(cw, ch);
  const ctx = c.getContext("2d")!;
  setFont(ctx, RES);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, pad * RES, (pad + asc) * RES);
  const alpha = ctx.getImageData(0, 0, cw, ch).data;

  // two-pass chamfer distance (inside pixels -> distance to nearest outside)
  const INF = 1e6;
  const d = new Float32Array(cw * ch);
  for (let i = 0; i < cw * ch; i++) d[i] = alpha[i * 4 + 3] > 127 ? INF : 0;
  const a = 1;
  const b = Math.SQRT2;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      const i = y * cw + x;
      if (d[i] === 0) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + a);
      if (y > 0) v = Math.min(v, d[i - cw] + a);
      if (x > 0 && y > 0) v = Math.min(v, d[i - cw - 1] + b);
      if (x < cw - 1 && y > 0) v = Math.min(v, d[i - cw + 1] + b);
      d[i] = v;
    }
  for (let y = ch - 1; y >= 0; y--)
    for (let x = cw - 1; x >= 0; x--) {
      const i = y * cw + x;
      if (d[i] === 0) continue;
      let v = d[i];
      if (x < cw - 1) v = Math.min(v, d[i + 1] + a);
      if (y < ch - 1) v = Math.min(v, d[i + cw] + a);
      if (x < cw - 1 && y < ch - 1) v = Math.min(v, d[i + cw + 1] + b);
      if (x > 0 && y < ch - 1) v = Math.min(v, d[i + cw - 1] + b);
      d[i] = v;
    }
  const { disp, shade } = fromField(cw, ch, d, bezel * RES, 0.75);
  const out: TextMaps = { disp, shade, mask: c.toDataURL("image/png"), w: W, h: H, charX, baseline: pad + asc };
  cache.set(key, out);
  return out;
};
