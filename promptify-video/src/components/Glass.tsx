import React from "react";
import { C } from "../theme";
import { roundedRectMaps } from "../lib/glassMaps";

/**
 * Chromatic refraction filter: three displacement passes at slightly
 * different scales, one per color channel, recombined with "screen".
 * `x,y,w,h` place the displacement map in user space.
 */
export const RefractFilter: React.FC<{
  id: string;
  map: string;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
}> = ({ id, map, x, y, w, h, scale }) => {
  const m = 60;
  const ch = (k: number, matrix: string, name: string) => (
    <>
      <feDisplacementMap in="SourceGraphic" in2="map" scale={scale * k} xChannelSelector="R" yChannelSelector="G" result={`d${name}`} />
      <feColorMatrix in={`d${name}`} type="matrix" values={matrix} result={name} />
    </>
  );
  return (
    <filter
      id={id}
      filterUnits="userSpaceOnUse"
      primitiveUnits="userSpaceOnUse"
      x={x - m}
      y={y - m}
      width={w + 2 * m}
      height={h + 2 * m}
      colorInterpolationFilters="sRGB"
    >
      <feImage href={map} x={x} y={y} width={w} height={h} preserveAspectRatio="none" result="map" />
      {ch(1, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", "r")}
      {ch(1.035, "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", "g")}
      {ch(1.07, "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", "b")}
      <feBlend in="r" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="b" mode="screen" />
    </filter>
  );
};

export const SoftShadowFilter: React.FC<{ id: string; blur?: number }> = ({ id, blur = 16 }) => (
  <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation={blur} />
  </filter>
);

/**
 * A rounded-rectangle (or circle, when r = min(w,h)/2) of liquid glass that
 * refracts its own copy of `backdrop`.
 */
export const GlassRect: React.FC<{
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  backdrop: React.ReactNode;
  strength?: number;
  bezel?: number;
  tint?: number; // white tint 0..1
  blueTint?: number; // 0..1
  shadow?: number;
  children?: React.ReactNode; // content drawn on top of the glass, clipped
}> = ({ id, x, y, w, h, r, backdrop, strength = 70, bezel, tint = 0.1, blueTint = 0.04, shadow = 0.14, children }) => {
  if (w < 2 || h < 2) return null;
  const rr = Math.min(r, w / 2, h / 2);
  const bz = bezel ?? Math.min(48, Math.min(w, h) * 0.28);
  const maps = roundedRectMaps(w, h, rr, bz);
  const fid = `gf-${id}`;
  const cid = `gc-${id}`;
  const sid = `gs-${id}`;
  return (
    <g>
      <defs>
        <RefractFilter id={fid} map={maps.disp} x={x} y={y} w={w} h={h} scale={strength} />
        <clipPath id={cid}>
          <rect x={x} y={y} width={w} height={h} rx={rr} />
        </clipPath>
        <SoftShadowFilter id={sid} blur={Math.min(18, Math.min(w, h) * 0.08)} />
      </defs>
      {shadow > 0 ? (
        <rect x={x} y={y + Math.min(14, h * 0.06)} width={w} height={h} rx={rr} fill={C.ink} opacity={shadow} filter={`url(#${sid})`} />
      ) : null}
      <g clipPath={`url(#${cid})`}>
        <g filter={`url(#${fid})`}>{backdrop}</g>
        <rect x={x} y={y} width={w} height={h} fill={C.white} opacity={tint} />
        <rect x={x} y={y} width={w} height={h} fill={C.blue} opacity={blueTint} />
        <image href={maps.shade} x={x} y={y} width={w} height={h} preserveAspectRatio="none" />
        {children}
      </g>
      <rect x={x + 0.75} y={y + 0.75} width={w - 1.5} height={h - 1.5} rx={Math.max(0, rr - 0.75)} fill="none" stroke={C.white} strokeOpacity={0.55} strokeWidth={1.5} />
    </g>
  );
};
