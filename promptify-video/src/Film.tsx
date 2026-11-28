import React from "react";
import { AbsoluteFill, Freeze, Sequence, useVideoConfig } from "remotion";
import { HtmlInCanvasMotionBlur } from "@remotion/motion-blur";
import { Glass } from "./scenes/Glass";
import { Open } from "./scenes/Open";
import { C, SECTION } from "./theme";

// Temporary stand-in until the Stage section is built:
// holds the last frame of the Glass section.
const Pending: React.FC = () => (
  <Freeze frame={SECTION.glass.to - SECTION.glass.from - 1}>
    <Glass />
  </Freeze>
);

const Sections: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.paper }}>
    <Sequence name="Open" from={SECTION.open.from} durationInFrames={SECTION.open.to - SECTION.open.from}>
      <Open />
    </Sequence>
    <Sequence name="Glass" from={SECTION.glass.from} durationInFrames={SECTION.glass.to - SECTION.glass.from}>
      <Glass />
    </Sequence>
    <Sequence name="Pending" from={SECTION.stage.from}>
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
