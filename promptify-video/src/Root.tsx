import { Composition } from "remotion";
import { Film } from "./Film";
import "./theme";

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
    </>
  );
};
