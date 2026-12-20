import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import captionsData from './captions.json';
import config from './videoConfig.json';

interface WordItem {
  word: string;
  start: number;
  end: number;
}

const TOTAL_IMAGES = 25;
const SCENE_DURATION = 180; // 6 seconds @ 30fps (5-7s sweet spot)
const TWIST_FRAME = 13950; // ~7:45 mark for twist camera shake & boom

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Current scene index (loops cleanly across 25 images every 6s)
  const sceneIndex = Math.floor(frame / SCENE_DURATION);
  const frameInScene = frame % SCENE_DURATION;
  const imgNumber = String((sceneIndex % TOTAL_IMAGES) + 1).padStart(2, '0');
  const imageSrc = staticFile(`images/scene${imgNumber}.jpg`);

  // Alternating Zoom-In / Zoom-Out + Subtle Pan
  const isZoomIn = sceneIndex % 2 === 0;
  const scale = interpolate(
    frameInScene,
    [0, SCENE_DURATION],
    isZoomIn ? [1.0, 1.12] : [1.12, 1.0],
    { extrapolateRight: 'clamp' }
  );
  const translateX = interpolate(
    frameInScene,
    [0, SCENE_DURATION],
    isZoomIn ? [-12, 12] : [12, -12],
    { extrapolateRight: 'clamp' }
  );

  // Subtle fade-in per scene
  const sceneOpacity = interpolate(frameInScene, [0, 12], [0.25, 1], {
    extrapolateRight: 'clamp',
  });

  // Light camera shake on Twist reveal (~7:45)
  const isTwistWindow = frame >= TWIST_FRAME && frame <= TWIST_FRAME + 45;
  const shakeX = isTwistWindow ? Math.sin(frame * 2.5) * 6 : 0;
  const shakeY = isTwistWindow ? Math.cos(frame * 3.1) * 4 : 0;

  // Group Whisper words into clean 5-word chunks for top-centered captions
  const words = (captionsData as WordItem[]) || [];
  const activeIndex = words.findIndex(
    (w) => currentTime >= w.start && currentTime <= w.end
  );
  const chunkStart = activeIndex >= 0 ? Math.floor(activeIndex / 5) * 5 : -1;
  const currentChunk =
    chunkStart >= 0 ? words.slice(chunkStart, chunkStart + 5) : [];

  // Progress bar width
  const progressPct = (frame / durationInFrames) * 100;

  // Scene cut frames for Whoosh SFX
  const totalScenes = Math.ceil(durationInFrames / SCENE_DURATION);

  return (
    <AbsoluteFill style={{ backgroundColor: '#05090d', overflow: 'hidden' }}>
      {/* Visual Layer with Dynamic Motion & Twist Shake */}
      <AbsoluteFill
        style={{
          transform: `translate(${translateX + shakeX}px, ${shakeY}px) scale(${scale})`,
          opacity: sceneOpacity,
        }}
      >
        <Img
          src={imageSrc}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>

      {/* Cinematic Dark-Teal Vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(2,10,14,0.82) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top-Centered Clean Word-by-Word Captions */}
      {currentChunk.length > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 55,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(5, 12, 16, 0.72)',
            border: '1px solid rgba(20, 184, 166, 0.35)',
            borderRadius: 12,
            padding: '12px 26px',
            display: 'flex',
            gap: 10,
            maxWidth: '82%',
            justifyContent: 'center',
            flexWrap: 'wrap',
            boxShadow: '0 8px 30px rgba(0,0,0,0.65)',
          }}
        >
          {currentChunk.map((item, idx) => {
            const isSpeaking =
              currentTime >= item.start && currentTime <= item.end;
            return (
              <span
                key={`${chunkStart}-${idx}`}
                style={{
                  fontFamily: 'Inter, Arial, sans-serif',
                  fontSize: 42,
                  fontWeight: 800,
                  letterSpacing: 0.5,
                  color: isSpeaking ? '#2dd4bf' : '#f1f5f9',
                  textShadow: isSpeaking
                    ? '0 0 18px rgba(45, 212, 191, 0.8)'
                    : '0 2px 8px rgba(0,0,0,0.9)',
                  transform: isSpeaking ? 'scale(1.06)' : 'scale(1)',
                }}
              >
                {item.word}
              </span>
            );
          })}
        </div>
      )}

      {/* Dark-Teal Glowing HUD Progress Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: 6,
          backgroundColor: 'rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: '#14b8a6',
            boxShadow: '0 0 14px #14b8a6, 0 0 28px #0d9488',
          }}
        />
      </div>

      {/* Audio Layer: Voiceover (100%) */}
      <Audio src={staticFile('audio/voiceover.mp3')} volume={1.0} />

      {/* Audio Layer: Optional Tension BGM (12%) */}
      {config.hasBgm && (
        <Audio src={staticFile('audio/bgm_tension.mp3')} volume={0.12} loop />
      )}

      {/* Audio Layer: Optional Scene Cut Whoosh SFX */}
      {config.hasWhoosh &&
        Array.from({ length: totalScenes }).map((_, i) =>
          i === 0 ? null : (
            <Sequence key={`whoosh-${i}`} from={i * SCENE_DURATION} durationInFrames={30}>
              <Audio src={staticFile('audio/sfx_whoosh.mp3')} volume={0.22} />
            </Sequence>
          )
        )}

      {/* Audio Layer: Optional Twist Boom SFX */}
      {config.hasBoom && TWIST_FRAME < durationInFrames && (
        <Sequence from={TWIST_FRAME} durationInFrames={90}>
          <Audio src={staticFile('audio/sfx_boom.mp3')} volume={0.55} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
