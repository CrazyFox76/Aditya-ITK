import { Composition } from "remotion";
import { Film } from "./Film";
import "./theme";
import { GlassTest } from "./tests/GlassTest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PromptifyIntro"
        component={Film}
        durationInFrames={1800}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ motionBlur: true }}
      />
      <Composition id="GlassTest" component={GlassTest} durationInFrames={40} fps={60} width={1080} height={1920} />
    </>
  );
};
