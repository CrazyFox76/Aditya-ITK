import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { HtmlInCanvasMotionBlur } from "@remotion/motion-blur";
import { Artwork } from "./components/Artwork";
import { Open } from "./scenes/Open";
import { C, SECTION } from "./theme";

// Temporary stand-in until the Glass section is built:
// the exact frame the Open section dives into.
const Pending: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>
    <Artwork id="sketch" />
  </AbsoluteFill>
);

const Sections: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>
    <Sequence name="Open" from={SECTION.open.from} durationInFrames={SECTION.open.to - SECTION.open.from}>
      <Open />
    </Sequence>
    <Sequence name="Pending" from={SECTION.glass.from}>
      <Pending />
    </Sequence>
  </AbsoluteFill>
);

export type FilmProps = { motionBlur: boolean };

export const Film: React.FC<FilmProps> = ({ motionBlur }) => {
  const { width, height } = useVideoConfig();
  if (!motionBlur) return <Sections />;
  return (
    <HtmlInCanvasMotionBlur width={width} height={height} samples={8} shutterAngle={180}>
      <Sections />
    </HtmlInCanvasMotionBlur>
  );
};
