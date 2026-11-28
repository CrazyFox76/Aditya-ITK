import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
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

export const Film: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <Sequence name="Open" from={SECTION.open.from} durationInFrames={SECTION.open.to - SECTION.open.from}>
        <Open />
      </Sequence>
      <Sequence name="Pending" from={SECTION.glass.from}>
        <Pending />
      </Sequence>
    </AbsoluteFill>
  );
};
