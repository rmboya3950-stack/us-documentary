import React from "react";
import { Composition } from "remotion";
import { KnightCapitalDocumentary } from "./KnightCapitalDocumentary";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KnightCapitalDocumentary"
      component={KnightCapitalDocumentary}
      durationInFrames={16200}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
