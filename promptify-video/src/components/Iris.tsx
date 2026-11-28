import React from "react";
import { C } from "../theme";

type P = { x: number; y: number };

/** Distance s>0 along unit dir d from point a to the circle |p| = R. */
const hitCircle = (a: P, d: P, R: number) => {
  const ad = a.x * d.x + a.y * d.y;
  const aa = a.x * a.x + a.y * a.y;
  return -ad + Math.sqrt(Math.max(0, ad * ad - aa + R * R));
};

/**
 * Six-blade iris inside a circle of radius R.
 * `open` 0 = fully closed, 1 = fully open (hexagon clears the circle).
 * Each blade = its two hexagon vertices + the edge extensions to the circle
 * + the SHORT arc connecting them.
 */
export const Iris: React.FC<{
  R: number;
  open: number;
  color?: string;
  seam?: string;
}> = ({ R, open, color = C.ink, seam = C.paper }) => {
  const rMax = R / Math.cos(Math.PI / 6) + 2; // hexagon inradius >= R -> clear
  const r = Math.max(0.0001, rMax * Math.max(0, open));
  const rot = (1 - Math.min(1, Math.max(0, open))) * (Math.PI / 3); // blades swirl as they close

  if (open >= 1) return null;

  const V: P[] = Array.from({ length: 6 }, (_, i) => {
    const a = rot + (i * Math.PI) / 3 - Math.PI / 2;
    return { x: r * Math.cos(a), y: r * Math.sin(a) };
  });

  const paths = V.map((vi, i) => {
    const vn = V[(i + 1) % 6];
    const vp = V[(i + 5) % 6];
    // Edge vi->vn extended past vn to the circle.
    const e = { x: vn.x - vi.x, y: vn.y - vi.y };
    const el = Math.hypot(e.x, e.y) || 1;
    const ed = { x: e.x / el, y: e.y / el };
    const sP = hitCircle(vn, ed, R);
    const Pp = { x: vn.x + ed.x * sP, y: vn.y + ed.y * sP };
    // Previous edge vp->vi extended past vi to the circle.
    const f = { x: vi.x - vp.x, y: vi.y - vp.y };
    const fl = Math.hypot(f.x, f.y) || 1;
    const fd = { x: f.x / fl, y: f.y / fl };
    const sQ = hitCircle(vi, fd, R);
    const Q = { x: vi.x + fd.x * sQ, y: vi.y + fd.y * sQ };
    // Short arc from P back to Q.
    const aP = Math.atan2(Pp.y, Pp.x);
    const aQ = Math.atan2(Q.y, Q.x);
    let dA = aQ - aP;
    while (dA <= -Math.PI) dA += 2 * Math.PI;
    while (dA > Math.PI) dA -= 2 * Math.PI;
    const sweep = dA > 0 ? 1 : 0;
    return `M${vi.x},${vi.y} L${vn.x},${vn.y} L${Pp.x},${Pp.y} A${R},${R} 0 0 ${sweep} ${Q.x},${Q.y} Z`;
  });

  return (
    <svg
      width={2 * R}
      height={2 * R}
      viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}
      style={{ position: "absolute", left: -R, top: -R, overflow: "visible" }}
    >
      <defs>
        <clipPath id={`iris-clip-${R}`}>
          <circle r={R} />
        </clipPath>
      </defs>
      <g clipPath={`url(#iris-clip-${R})`}>
        {paths.map((d, i) => (
          <path key={i} d={d} fill={color} stroke={seam} strokeWidth={3} strokeLinejoin="round" />
        ))}
      </g>
    </svg>
  );
};
