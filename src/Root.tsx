import React from 'react';
import { Composition } from 'remotion';
import { MainVideo } from './MainVideo';
import config from './videoConfig.json';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="VexalLedgerDoc"
      component={MainVideo}
      durationInFrames={config.durationInFrames}
      fps={config.fps}
      width={1920}
      height={1080}
    />
  );
};
