import React from "react";
import { Composition } from "remotion";
import { KnightCapitalDocumentary } from "./KnightCapitalDocumentary";
import { KnightCapitalShort } from "./KnightCapitalShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KnightCapitalDocumentary"
        component={KnightCapitalDocumentary}
        durationInFrames={16770}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="KnightCapitalShort"
        component={KnightCapitalShort}
        durationInFrames={1260}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
