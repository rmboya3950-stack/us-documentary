import React, { useMemo } from 'react';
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
const SCENE_DURATION = 180; // 6 seconds @ 30fps
const OUTRO_LOCK_FRAMES = 360; // Lock scene25.jpg for final ~12 seconds
const TWIST_FRAME = 13950; // ~7:45 mark for twist camera shake & boom

function buildChunks(words: WordItem[]): WordItem[][] {
  const chunks: WordItem[][] = [];
  let current: WordItem[] = [];

  for (let i = 0; i < words.length; i++) {
    const item = words[i];
    const clean = item.word.trim();
    if (!clean) continue;

    current.push({ ...item, word: clean });

    const endsSentence = /[.!?…]$/.test(clean);
    const endsClause = /[,;:—-]$/.test(clean);
    const isNumericFragment = /^[,0-9]+$/.test(clean);

    const shouldBreak =
      current.length >= 6 ||
      (endsSentence && current.length >= 3) ||
      (endsClause && current.length >= 4 && !isNumericFragment);

    if (shouldBreak) {
      chunks.push(current);
      current = [];
    }
  }

  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
}

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const currentTime = frame / fps;

  const isOutroLocked = frame >= Math.max(0, durationInFrames - OUTRO_LOCK_FRAMES);
  const sceneIndex = Math.floor(frame / SCENE_DURATION);
  const frameInScene = frame % SCENE_DURATION;

  const imgNumber = isOutroLocked
    ? '25'
    : String((sceneIndex % TOTAL_IMAGES) + 1).padStart(2, '0');
  const imageSrc = staticFile(`images/scene${imgNumber}.jpg`);

  // Overscan >= 1.06 hides corner watermarks while keeping smooth alternating zoom/pan
  const isZoomIn = sceneIndex % 2 === 0;
  const scale = isOutroLocked
    ? interpolate(frame, [durationInFrames - OUTRO_LOCK_FRAMES, durationInFrames], [1.08, 1.16], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : interpolate(
        frameInScene,
        [0, SCENE_DURATION],
        isZoomIn ? [1.06, 1.17] : [1.17, 1.06],
        { extrapolateRight: 'clamp' }
      );

  const translateX = isOutroLocked
    ? 0
    : interpolate(
        frameInScene,
        [0, SCENE_DURATION],
        isZoomIn ? [-14, 14] : [14, -14],
        { extrapolateRight: 'clamp' }
      );

  const sceneOpacity = isOutroLocked
    ? 1
    : interpolate(frameInScene, [0, 12], [0.3, 1], {
        extrapolateRight: 'clamp',
      });

  // Light camera shake on Twist reveal (~7:45)
  const isTwistWindow = frame >= TWIST_FRAME && frame <= TWIST_FRAME + 45;
  const shakeX = isTwistWindow ? Math.sin(frame * 2.5) * 6 : 0;
  const shakeY = isTwistWindow ? Math.cos(frame * 3.1) * 4 : 0;

  const chunks = useMemo(
    () => buildChunks((captionsData as WordItem[]) || []),
    []
  );

  const currentChunk = useMemo(() => {
    for (const chunk of chunks) {
      const start = chunk[0].start;
      const end = chunk[chunk.length - 1].end + 0.2;
      if (currentTime >= start && currentTime <= end) {
        return chunk;
      }
    }
    return [];
  }, [chunks, currentTime]);

  const progressPct = (frame / durationInFrames) * 100;
  const totalScenes = Math.ceil(durationInFrames / SCENE_DURATION);

  return (
    <AbsoluteFill style={{ backgroundColor: '#05090d', overflow: 'hidden' }}>
      {/* Visual Layer with Overscan Crop, Motion & Twist Shake */}
      <AbsoluteFill
        style={{
          transform: `translate(${translateX + shakeX}px, ${shakeY}px) scale(${scale})`,
          opacity: sceneOpacity,
          transformOrigin: 'center center',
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
            maxWidth: '84%',
            justifyContent: 'center',
            flexWrap: 'wrap',
            boxShadow: '0 8px 30px rgba(0,0,0,0.65)',
          }}
        >
          {currentChunk.map((item, idx) => {
            const isSpeaking =
              currentTime >= item.start && currentTime <= item.end + 0.08;
            return (
              <span
                key={`${item.start}-${idx}`}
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
