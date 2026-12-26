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

const SCENE_DURATION = 210; // 7 seconds @ 30fps

interface SceneData {
  type: "image" | "chart" | "hud" | "alert";
  imgSrc?: string;
  badge: string;
  title: string;
  sub: string;
  metric?: string;
  metricLabel?: string;
}

const SCENES: SceneData[] = [
  { type: "image", imgSrc: "images/scene01.jpg", badge: "WALL STREET • 09:30:00 AM", title: "THE OPENING BELL", sub: "August 1st, 2012 — Just another quiet Wednesday morning." },
  { type: "hud", badge: "KNIGHT CAPITAL GROUP", title: "THE INVISIBLE GIANT", sub: "Handling 20% of all US retail stock trades.", metric: "$20,000,000,000+", metricLabel: "DAILY TRADE VOLUME" },
  { type: "image", imgSrc: "images/scene02.jpg", badge: "JERSEY CITY HQ", title: "9:30:01 AM", sub: "Engineers settled in with their morning coffee." },
  { type: "alert", badge: "SYSTEM TRIGGER", title: "ALGORITHM AWAKENS", sub: "SMARS routing software fires the first batch.", metric: "4,000,000+", metricLabel: "TRADES PER MINUTE" },
  { type: "image", imgSrc: "images/scene03.jpg", badge: "DATA CENTER", title: "THE FLOOD BEGINS", sub: "Millions of phantom orders surge into the NYSE." },
  { type: "chart", badge: "LIVE MARKET IMPACT", title: "BUYING HIGH, SELLING LOW", sub: "Buying at the asking price, selling at the bid.", metric: "-$10,000,000", metricLabel: "LOSS IN 60 SECONDS" },
  { type: "image", imgSrc: "images/scene04.jpg", badge: "TRADING FLOOR", title: "9:35 AM • MASS PANIC", sub: "Nobody knew which server was sending the orders." },
  { type: "hud", badge: "FINANCIAL HEMORRHAGE", title: "$10 MILLION PER MINUTE", sub: "Screaming engineers frantically testing code.", metric: "-$150,000,000", metricLabel: "CUMULATIVE LOSS" },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "NYSE EMERGENCY", title: "CALLING THE EXCHANGE", sub: "Knight Capital begs NYSE to halt trading. Request denied.", metric: "154 STOCKS", metricLabel: "UNDER ATTACK" },
  { type: "chart", badge: "THE EXTINCTION CLOCK", title: "45 MINUTES OF CHAOS", sub: "Four million illegal trades executed blindly.", metric: "-$440,000,000", metricLabel: "FINAL LOSS" },
  { type: "image", imgSrc: "images/scene06.jpg", badge: "MARKET MAKERS", title: "HOW WALL STREET WORKS", sub: "Matching buyers and sellers in microseconds." },
  { type: "hud", badge: "FRACTIONS OF A PENNY", title: "HIGH FREQUENCY REVENUE", sub: "Millions of tiny trades compound into massive profits.", metric: "1,400+ EMPLOYEES", metricLabel: "GLOBAL WORKFORCE" },
  { type: "image", imgSrc: "images/scene07.jpg", badge: "NYSE PROGRAM", title: "THE NEW RETAIL PROGRAM", sub: "Designed to give retail traders better prices." },
  { type: "alert", badge: "JULY 31, 2012", title: "THE SOFTWARE UPDATE", sub: "SMARS router update scheduled before market open." },
  { type: "image", imgSrc: "images/scene08.jpg", badge: "SERVER ROOM", title: "8 SERVERS TO UPDATE", sub: "Technician manual deployment in the midnight hours." },
  { type: "hud", badge: "DEPLOYMENT CHECK", title: "SERVER 1 TO 7: COMPLETED", sub: "Code successfully installed on seven servers.", metric: "7 / 8 SERVERS", metricLabel: "UPDATED" },
  { type: "alert", badge: "THE CRITICAL ERROR", title: "SERVER 8 WAS MISSED", sub: "Technician skipped the final server without verification.", metric: "SERVER 08", metricLabel: "STILL RUNNING OLD CODE" },
  { type: "image", imgSrc: "images/scene09.jpg", badge: "THE GHOST IN THE SYSTEM", title: "A TICKING TIME BOMB", sub: "Server 8 kept nine-year-old decommissioned code." },
  { type: "image", imgSrc: "images/scene10.jpg", badge: "2003 RELIC", title: "THE 'POWER PEG' ALGORITHM", sub: "A test function from 2003 never deleted from software." },
  { type: "hud", badge: "UNUSED CODE", title: "DORMANT FOR 9 YEARS", sub: "Sitting inactive in code repositories like a landmine.", metric: "3,285 DAYS", metricLabel: "DORMANT IN PRODUCTION" },
  { type: "image", imgSrc: "images/scene11.jpg", badge: "REUSED FLAGS", title: "THE FATAL SHORTCUT", sub: "Engineers used the same trigger flag as Power Peg." },
  { type: "alert", badge: "THE TRIGGER", title: "ZOMBIE CODE WAKES UP", sub: "Server 8 interpreted the new flag as 'Activate Power Peg'.", metric: "STATUS: ACTIVE", metricLabel: "POWER PEG SIMULATOR" },
  { type: "image", imgSrc: "images/scene12.jpg", badge: "MISSING SAFETY", title: "A MACHINE WITH NO BRAKES", sub: "The internal order counter had been moved in 2005." },
  { type: "hud", badge: "INFINITE LOOP", title: "BUY, BUY, BUY", sub: "Power Peg executed trades non-stop without checking limits.", metric: "4,000,000+", metricLabel: "UNCHECKED TRADES" },
  { type: "image", imgSrc: "images/scene13.jpg", badge: "9:30 AM OPEN", title: "THE TRIGGER FLIPPED", sub: "The first batch of client orders woke the beast." },
  { type: "chart", badge: "SPIKING VOLUME", title: "154 STOCKS DISTORTED", sub: "Volume in random stocks spiked by thousands of percent.", metric: "154 STOCKS", metricLabel: "AFFECTED" },
  { type: "image", imgSrc: "images/scene14.jpg", badge: "9:31 AM", title: "97 WARNING EMAILS", sub: "Automated systems sent 97 alerts before open." },
  { type: "alert", badge: "UNREAD ALERTS", title: "IGNORED WARNINGS", sub: "Alerts treated as routine; nobody read them.", metric: "97 ALERTS", metricLabel: "SENT & UNREAD" },
  { type: "image", imgSrc: "images/scene15.jpg", badge: "9:35 AM", title: "THE WRONG FIX", sub: "Engineers panicking, trying to roll back the update." },
  { type: "hud", badge: "THE FATAL DECISION", title: "ROLLBACK ACCIDENT", sub: "They uninstalled new code, pushing old code to all 8 servers.", metric: "8 / 8 SERVERS", metricLabel: "NOW INFECTED" },
  { type: "image", imgSrc: "images/scene01.jpg", badge: "9:45 AM", title: "8X MULTIPLIER", sub: "The rogue algorithm was now running on every server." },
  { type: "chart", badge: "TERMINAL VELOCITY", title: "SEVEN BILLION DOLLARS", sub: "Holding billions of dollars of shares rapidly losing value.", metric: "-$440,000,000", metricLabel: "CUMULATIVE LOSS" },
  { type: "image", imgSrc: "images/scene02.jpg", badge: "10:15 AM", title: "KILL SWITCH ENGAGED", sub: "The system was finally taken completely offline." },
  { type: "image", imgSrc: "images/scene03.jpg", badge: "AUGUST 2, 2012", title: "75% STOCK CRASH", sub: "Knight Capital shares collapsed overnight." },
  { type: "hud", badge: "BANKRUPTCY IMMINENT", title: "THE $400M EMERGENCY RESCUE", sub: "Rivals bought Knight Capital for pennies on the dollar.", metric: "$400,000,000", metricLabel: "EMERGENCY BAILOUT" },
  { type: "image", imgSrc: "images/scene04.jpg", badge: "SEC INVESTIGATION", title: "$12 MILLION FINE", sub: "Fined for severe lack of internal technological controls." },
  { type: "alert", badge: "THE AFTERMATH", title: "ACQUIRED & ERASED", sub: "Knight Capital disappeared, absorbed by Getco." },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "THE HIDDEN LESSON", title: "A FRAGILE WORLD", sub: "One typing mistake destroyed a Wall Street giant.", metric: "80%+", metricLabel: "ALGORITHMIC TRADING TODAY" },
  { type: "hud", badge: "THE FINAL QUESTION", title: "WHO IS IN CONTROL?", sub: "How many Server Eights are running the global economy right now?", metric: "1 UNCHECKED BOX", metricLabel: "COST: $440,000,000" },
];

const DocumentaryScene: React.FC<{ data: SceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = interpolate(frame, [0, SCENE_DURATION], [1, 1.08], { extrapolateRight: "clamp" });
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const textY = interpolate(enter, [0, 1], [40, 0]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const isDarkScene = data.type !== "image";

  return (
    <AbsoluteFill
      style={{
        background: isDarkScene
          ? "radial-gradient(circle at 50% 50%, #0d1e21 0%, #060e10 60%, #020506 100%)"
          : "#020506",
        overflow: "hidden",
        justifyContent: "flex-end",
        fontFamily: "sans-serif",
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
            filter: "brightness(0.55) contrast(1.1)",
          }}
        />
      )}

      {data.type === "chart" && (
        <AbsoluteFill style={{ padding: "100px", justifyContent: "center" }}>
          <div style={{ height: "400px", width: "100%", borderLeft: "2px solid #00f5d444", borderBottom: "2px solid #00f5d444", position: "relative", background: "rgba(0, 245, 212, 0.02)" }}>
            <svg width="100%" height="100%" viewBox="0 0 1000 400" style={{ overflow: "visible" }}>
              <path
                d={`M 0 50 Q 250 ${50 + interpolate(frame, [0, SCENE_DURATION], [0, 100])} 500 ${120 + interpolate(frame, [0, SCENE_DURATION], [0, 120])} T 1000 ${280 + interpolate(frame, [0, SCENE_DURATION], [0, 90])}`}
                fill="none"
                stroke="#ff3b30"
                strokeWidth="4"
                strokeDasharray="8 4"
              />
              <circle cx="1000" cy={280 + interpolate(frame, [0, SCENE_DURATION], [0, 90])} r="8" fill="#ff3b30" />
            </svg>
            <div style={{ position: "absolute", top: 20, right: 40, color: "#ff3b30", fontSize: 24, fontWeight: "bold" }}>▼ MARKET COLLAPSE</div>
          </div>
        </AbsoluteFill>
      )}

      {data.type === "hud" && data.metric && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: "140px" }}>
          <div style={{ border: "2px solid #00f5d433", borderRadius: "12px", background: "rgba(0,245,212,0.03)", padding: "40px 60px", textAlign: "center", boxShadow: "0 0 50px rgba(0,245,212,0.1)" }}>
            <div style={{ color: "#00f5d4", fontSize: 20, fontWeight: 800, letterSpacing: 4, marginBottom: 12 }}>{data.metricLabel || "METRIC"}</div>
            <div style={{ color: "#ffffff", fontSize: 88, fontWeight: 900, fontFamily: "monospace", textShadow: "0 0 30px #00f5d4aa" }}>{data.metric}</div>
          </div>
        </AbsoluteFill>
      )}

      {data.type === "alert" && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: "140px" }}>
          <div style={{ border: "2px solid #ff3b3044", borderRadius: "12px", background: "rgba(255,59,48,0.04)", padding: "40px 60px", textAlign: "center", boxShadow: "0 0 50px rgba(255,59,48,0.15)" }}>
            <div style={{ color: "#ff3b30", fontSize: 22, fontWeight: 800, letterSpacing: 6, marginBottom: 12 }}>⚠️ WARNING ALERT</div>
            <div style={{ color: "#ffffff", fontSize: 56, fontWeight: 900 }}>{data.metric}</div>
            <div style={{ color: "#ff8b80", fontSize: 24, fontWeight: 600, marginTop: 10 }}>{data.metricLabel}</div>
          </div>
        </AbsoluteFill>
      )}

      <div
        style={{
          width: "100%",
          background: "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 60%, rgba(0,0,0,0) 100%)",
          padding: "80px 100px 70px 100px",
          transform: `translateY(${textY}px)`,
          opacity,
          zIndex: 10,
        }}
      >
        <div style={{ color: "#00f5d4", fontSize: 20, fontWeight: 800, letterSpacing: 5, marginBottom: 14, textTransform: "uppercase" }}>{data.badge}</div>
        <div style={{ color: "#ffffff", fontSize: 46, fontWeight: 900, lineHeight: 1.15, marginBottom: 12 }}>{data.title}</div>
        <div style={{ color: "#cbd5e1", fontSize: 22, fontWeight: 500, lineHeight: 1.4, maxWidth: "1400px" }}>{data.sub}</div>
      </div>

      <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: "6px", background: "rgba(255,255,255,0.1)" }}>
        <div style={{ height: "100%", width: `${interpolate(frame, [0, SCENE_DURATION], [0, 100], { extrapolateRight: "clamp" })}%`, background: "#00f5d4", boxShadow: "0 0 10px #00f5d4" }} />
      </div>
    </AbsoluteFill>
  );
};

export const KnightCapitalDocumentary: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#020506" }}>
      <Audio src={staticFile("audio/voiceover.mp3")} />
      {Array.from({ length: 78 }, (_, i) => SCENES[i % SCENES.length]).map((scene, i) => (
        <Sequence key={i} from={i * SCENE_DURATION} durationInFrames={SCENE_DURATION}>
          <DocumentaryScene data={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
