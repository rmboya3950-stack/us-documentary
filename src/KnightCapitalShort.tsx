import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FPS = 30;
const TOTAL_FRAMES = 1260; // 42 seconds

interface ShortScene {
  type: "image" | "hud" | "alert" | "cta";
  imgSrc?: string;
  topText: string;
  subText: string;
  metric?: string;
}

const SHORT_SCENES: ShortScene[] = [
  { type: "image", imgSrc: "images/scene01.jpg", topText: "AUGUST 1, 2012", subText: "9:30 AM — WALL STREET OPENS" },
  { type: "image", imgSrc: "images/scene03.jpg", topText: "1 SECOND LATER...", subText: "AN ALGORITHM WENT ROGUE" },
  { type: "alert", topText: "MILLIONS OF ORDERS", subText: "FIRED BLINDLY INTO THE NYSE", metric: "1,000+ / SEC" },
  { type: "image", imgSrc: "images/scene05.jpg", topText: "BUY HIGH. SELL LOW.", subText: "A NON-STOP MONEY SHREDDER" },
  { type: "hud", topText: "FIRST 60 SECONDS", subText: "VANISHED IN ONE MINUTE", metric: "-$10,000,000" },
  { type: "image", imgSrc: "images/scene08.jpg", topText: "PURE PANIC", subText: "ENGINEERS COULDN'T STOP IT" },
  { type: "hud", topText: "15 MINUTES LATER", subText: "BLEEDING $160,000 / SECOND", metric: "-$100M+ GONE" },
  { type: "image", imgSrc: "images/scene10.jpg", topText: "45 MINUTES OF CHAOS", subText: "A 17-YEAR GIANT DESTROYED" },
  { type: "hud", topText: "TOTAL LOSS", subText: "WIPED OUT BEFORE LUNCHTIME", metric: "-$440 MILLION" },
  { type: "alert", topText: "NO HACKERS. NO FRAUD.", subText: "JUST ONE TINY MISTAKE...", metric: "1 MISSED CHECKBOX" },
  { type: "cta", topText: "HOW DID 1 CHECKBOX", subText: "ERASE $440 MILLION?", metric: "WATCH FULL VIDEO 👇" },
];

const ShortCard: React.FC<{ data: ShortScene; duration: number }> = ({ data, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [0, duration], [1.1, 1.2], { extrapolateRight: "clamp" });
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const y = interpolate(pop, [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #0f2226 0%, #050b0d 65%, #020506 100%)",
        fontFamily: "sans-serif",
        overflow: "hidden",
      }}
    >
      {data.type === "image" && data.imgSrc && (
        <Img
          src={staticFile(data.imgSrc)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "brightness(0.55) contrast(1.15)",
          }}
        />
      )}

      {/* Top Viral Caption */}
      <div
        style={{
          position: "absolute",
          top: 160,
          width: "100%",
          padding: "0 60px",
          textAlign: "center",
          transform: `translateY(${y}px)`,
          zIndex: 10,
        }}
      >
        <div
          style={{
            color: data.type === "alert" ? "#ff3b30" : "#00f5d4",
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.1,
            textShadow: "0 6px 25px rgba(0,0,0,0.95)",
            textTransform: "uppercase",
          }}
        >
          {data.topText}
        </div>
        <div
          style={{
            color: "#ffffff",
            fontSize: 38,
            fontWeight: 700,
            marginTop: 18,
            textShadow: "0 4px 18px rgba(0,0,0,0.95)",
          }}
        >
          {data.subText}
        </div>
      </div>

      {/* Center Metric / Alert / CTA Box */}
      {data.metric && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingTop: 120 }}>
          <div
            style={{
              border: `4px solid ${data.type === "alert" ? "#ff3b30" : data.type === "cta" ? "#facc15" : "#00f5d4"}`,
              borderRadius: 20,
              background: "rgba(0,0,0,0.75)",
              padding: "45px 55px",
              textAlign: "center",
              boxShadow: `0 0 60px ${data.type === "alert" ? "rgba(255,59,48,0.35)" : data.type === "cta" ? "rgba(250,204,21,0.35)" : "rgba(0,245,212,0.3)"}`,
              transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
            }}
          >
            <div
              style={{
                color: data.type === "cta" ? "#facc15" : "#ffffff",
                fontSize: data.type === "cta" ? 56 : 78,
                fontWeight: 900,
                fontFamily: data.type === "cta" ? "sans-serif" : "monospace",
              }}
            >
              {data.metric}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Bottom Progress Bar */}
      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 10, background: "rgba(255,255,255,0.15)" }}>
        <div style={{ height: "100%", width: `${interpolate(frame, [0, duration], [0, 100], { extrapolateRight: "clamp" })}%`, background: "#00f5d4" }} />
      </div>
    </AbsoluteFill>
  );
};

export const KnightCapitalShort: React.FC = () => {
  const count = SHORT_SCENES.length;
  const dur = Math.floor(TOTAL_FRAMES / count);
  return (
    <AbsoluteFill style={{ backgroundColor: "#020506" }}>
      <Audio src={staticFile("audio/voiceover.mp3")} endAt={TOTAL_FRAMES} />
      {SHORT_SCENES.map((scene, i) => (
        <Sequence key={i} from={i * dur} durationInFrames={dur + 1}>
          <ShortCard data={scene} duration={dur} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
