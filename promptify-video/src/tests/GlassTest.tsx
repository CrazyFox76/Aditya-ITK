import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ArtInSvg } from "../components/Artwork";
import { GlassRect } from "../components/Glass";

export const GlassTest: React.FC = () => {
  const f = useCurrentFrame();
  const bd = (
    <>
      <ArtInSvg id="final" x={0} y={0} w={1080} h={1920} />
    </>
  );
  const w = 300 + f * 12;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {bd}
        <GlassRect id="t1" x={540 - w / 2} y={1250} w={w} h={160} r={80} backdrop={bd} />
        <GlassRect id="t2" x={290} y={300} w={500} h={500} r={250} backdrop={bd} strength={90} />
      </svg>
    </AbsoluteFill>
  );
};
