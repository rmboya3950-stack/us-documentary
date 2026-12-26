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

const SCENE_DURATION = 215; // ~7.16 seconds @ 30fps (78 scenes = 9m 19s)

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
  // CHAPTER 1: THE 45-MINUTE EXTINCTION (0:00 - 1:55)
  { type: "image", imgSrc: "images/scene01.jpg", badge: "WALL STREET • 09:30:00 AM", title: "THE OPENING BELL", sub: "August 1st, 2012 — A quiet Wednesday morning in New York." },
  { type: "image", imgSrc: "images/scene02.jpg", badge: "JERSEY CITY HQ", title: "INSIDE KNIGHT CAPITAL", sub: "Engineers watching monitors across the Hudson River." },
  { type: "hud", badge: "WALL STREET PLUMBING", title: "THE INVISIBLE GIANT", sub: "Handling nearly 20% of all US retail stock trades.", metric: "20% MARKET", metricLabel: "OF ALL US RETAIL TRADES" },
  { type: "image", imgSrc: "images/scene03.jpg", badge: "09:30:01 AM", title: "SOMETHING WOKE UP", sub: "One second after open, an automated system went rogue." },
  { type: "alert", badge: "SYSTEM OVERLOAD", title: "MILLIONS OF ORDERS", sub: "Firing blind trades into the New York Stock Exchange.", metric: "1,000+ / SEC", metricLabel: "UNSTOPPABLE ORDER FLOOD" },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "BUY HIGH, SELL LOW", title: "THE MONEY SHREDDER", sub: "Buying at the highest price and selling at the lowest." },
  { type: "chart", badge: "09:31:00 AM", title: "FIRST 60 SECONDS", sub: "Ten million dollars vanished in a single minute.", metric: "-$10,000,000", metricLabel: "LOST IN 60 SECONDS" },
  { type: "image", imgSrc: "images/scene08.jpg", badge: "09:45:00 AM", title: "PURE PANIC ON THE FLOOR", sub: "Engineers screaming across desks, hunting the rogue server." },
  { type: "hud", badge: "BLEEDING CASH", title: "OVER $100M GONE", sub: "Executives frantically calling the NYSE to pull the plug.", metric: "-$100,000,000+", metricLabel: "LOST IN 15 MINUTES" },
  { type: "image", imgSrc: "images/scene10.jpg", badge: "45 MINUTES OF CHAOS", title: "$10 MILLION EVERY MINUTE", sub: "Nobody knew which server was firing. Nobody could stop it." },
  { type: "chart", badge: "10:15:00 AM • SHUTDOWN", title: "FINANCIALLY EXECUTED", sub: "A 17-year-old Wall Street giant destroyed before lunchtime.", metric: "-$440,000,000", metricLabel: "TOTAL LOSS IN 45 MINUTES" },
  { type: "alert", badge: "NO HACKERS • NO INSIDERS", title: "NOT A CYBERATTACK", sub: "Not a Russian hack. Not a rogue trader stealing money.", metric: "1 LINE OF CODE", metricLabel: "AND ONE MISSED CHECKBOX" },

  // CHAPTER 2: THE INVISIBLE ENGINE (1:55 - 3:55)
  { type: "image", imgSrc: "images/scene01.jpg", badge: "CHAPTER 02", title: "THE INVISIBLE ENGINE", sub: "How one tiny mistake erased nearly half a billion dollars." },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "BEHIND THE BUY BUTTON", title: "WHAT MARKET MAKERS DO", sub: "Matching buyers and sellers in milliseconds automatically." },
  { type: "hud", badge: "HIGH-FREQUENCY SCALE", title: "FRACTIONS OF A PENNY", sub: "Billions of shares a day turned into a money-printing machine.", metric: "$20B+ DAILY", metricLabel: "TRADING VOLUME" },
  { type: "image", imgSrc: "images/scene02.jpg", badge: "2012 POWERHOUSE", title: "ROCK-SOLID REPUTATION", sub: "Over 1,400 employees and lightning-fast execution." },
  { type: "hud", badge: "COMPANY SCALE", title: "WALL STREET TITAN", sub: "Trusted by the biggest retail brokerages in America.", metric: "1,400+ STAFF", metricLabel: "GLOBAL WORKFORCE" },
  { type: "image", imgSrc: "images/scene04.jpg", badge: "NEW NYSE PROGRAM", title: "RETAIL LIQUIDITY PROGRAM", sub: "A brand-new NYSE rule designed for everyday investors." },
  { type: "alert", badge: "CORE ROUTER UPDATE", title: "UPDATING 'SMARS'", sub: "Knight Capital had to update its core trading brain fast.", metric: "SMARS ROUTER", metricLabel: "TIGHT DEADLINE: AUG 1" },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "HOW SMARS WORKED", title: "SLICING MASSIVE ORDERS", sub: "Breaking giant client orders into tiny child orders at light speed." },
  { type: "image", imgSrc: "images/scene04.jpg", badge: "NIGHT OF JULY 31", title: "MANUAL DEPLOYMENT", sub: "A technician began copying the new code late at night." },
  { type: "hud", badge: "SERVER ARCHITECTURE", title: "EIGHT CORE SERVERS", sub: "The SMARS software ran across eight separate machines.", metric: "8 SERVERS", metricLabel: "REQUIRED MANUAL UPDATE" },
  { type: "image", imgSrc: "images/scene03.jpg", badge: "DEPLOYMENT IN PROGRESS", title: "SERVERS 1 THROUGH 7", sub: "One by one, seven servers received the brand-new code." },
  { type: "hud", badge: "NO CHECKLIST • NO REVIEW", title: "7 OUT OF 8 UPDATED", sub: "No automated deployment tool. No second pair of eyes.", metric: "7 / 8 DONE", metricLabel: "1 SERVER LEFT BEHIND" },
  { type: "image", imgSrc: "images/scene06.jpg", badge: "THE FATAL OMISSION", title: "SERVER EIGHT WAS MISSED", sub: "The new code was never copied onto the eighth server." },
  { type: "alert", badge: "THE HIDDEN CONSEQUENCE", title: "IT WOKE UP A GHOST", sub: "Missing one server shouldn't have killed the company.", metric: "SERVER 08", metricLabel: "RUNNING OLD CODE" },

  // CHAPTER 3: THE GHOST IN SERVER EIGHT (3:55 - 6:05)
  { type: "image", imgSrc: "images/scene07.jpg", badge: "CHAPTER 03", title: "A RELIC FROM 2003", sub: "Buried deep inside Server Eight was nine-year-old dead code." },
  { type: "hud", badge: "THE ZOMBIE FUNCTION", title: "MEET 'POWER PEG'", sub: "A 2003 test simulator built to move stock prices in a lab.", metric: "YEAR: 2003", metricLabel: "POWER PEG CREATED" },
  { type: "image", imgSrc: "images/scene07.jpg", badge: "NEVER DELETED", title: "THE BURIED LANDMINE", sub: "They turned Power Peg off in 2003—but left it in the code." },
  { type: "hud", badge: "DORMANT FOR A DECADE", title: "9 YEARS UNTOUCHED", sub: "Waiting silently inside SMARS like an unexploded bomb.", metric: "3,285 DAYS", metricLabel: "DORMANT IN PRODUCTION" },
  { type: "image", imgSrc: "images/scene04.jpg", badge: "JULY 31, 2012", title: "REUSING AN OLD SWITCH", sub: "Engineers needed a digital flag to activate the new NYSE feature." },
  { type: "alert", badge: "THE FATAL SHORTCUT", title: "SAME FLAG, DIFFERENT CODE", sub: "Instead of a new switch, they reused Power Peg's old flag.", metric: "FLAG REUSED", metricLabel: "CRITICAL CODE COLLISION" },
  { type: "image", imgSrc: "images/scene06.jpg", badge: "SERVERS 1 TO 7", title: "WORKING AS PLANNED", sub: "On the seven updated servers, the flag ran the new NYSE code." },
  { type: "image", imgSrc: "images/scene11.jpg", badge: "ON SERVER EIGHT", title: "ZOMBIE CODE ACTIVATED", sub: "Flipping that exact same switch woke up Power Peg." },
  { type: "alert", badge: "09:30 AM • LIVE MARKET", title: "POWER PEG IS LIVE", sub: "The first real client orders hit the nine-year-old simulator.", metric: "STATUS: LIVE", metricLabel: "REAL MONEY AT RISK" },
  { type: "image", imgSrc: "images/scene03.jpg", badge: "THE 2005 CHANGE", title: "A MACHINE WITH NO BRAKES", sub: "Back in 2005, engineers had moved Power Peg's safety counter." },
  { type: "hud", badge: "BROKEN STOP LOGIC", title: "INFINITE BUY LOOP", sub: "It bought shares, checked a broken counter, and bought again.", metric: "0 BRAKES", metricLabel: "SAFETY COUNTER MISSING" },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "UNSTOPPABLE LOOP", title: "BUY. BUY. BUY.", sub: "Over and over, thousands of times every single second." },
  { type: "chart", badge: "EXCHANGE FLOODED", title: "154 STOCKS HIT", sub: "Server Eight flooded the NYSE with millions of rogue orders.", metric: "154 STOCKS", metricLabel: "DISTORTED IN MINUTES" },

  // CHAPTER 4: 45 MINUTES OF PURE CHAOS (6:05 - 8:00)
  { type: "image", imgSrc: "images/scene08.jpg", badge: "CHAPTER 04 • 09:31 AM", title: "THE MARKET LOSES ITS MIND", sub: "Boring, stable stocks suddenly spiked 20%, 50%, even 150%." },
  { type: "chart", badge: "EXTREME VOLATILITY", title: "VERTICAL SPIKES & CRASHES", sub: "Traders across Wall Street stared at their screens in disbelief.", metric: "+150% SPIKE", metricLabel: "FOLLOWED BY INSTANT CRASH" },
  { type: "image", imgSrc: "images/scene09.jpg", badge: "BEFORE MARKET OPEN", title: "97 WARNING EMAILS", sub: "Server Eight had already sent 97 automated error alerts." },
  { type: "alert", badge: "IGNORED ALERTS", title: "NOBODY READ THEM", sub: "The emails weren't flagged high-priority. They went unread.", metric: "97 EMAILS", metricLabel: "UNREAD WARNINGS" },
  { type: "image", imgSrc: "images/scene02.jpg", badge: "REAL-TIME BLEED", title: "$160,000 PER SECOND", sub: "Live money pouring out of Knight Capital every heartbeat." },
  { type: "hud", badge: "BURN RATE", title: "CATASTROPHIC SPEED", sub: "Faster than any human could calculate or stop.", metric: "-$160K / SEC", metricLabel: "REAL-TIME LOSS RATE" },
  { type: "image", imgSrc: "images/scene10.jpg", badge: "PANIC RESPONSE", title: "THE ROLLBACK ATTEMPT", sub: "In sheer panic, engineers tried to undo the update." },
  { type: "alert", badge: "THE FATAL TWIST", title: "UNINSTALLING THE NEW CODE", sub: "They removed the working code from Servers 1 through 7.", metric: "WRONG FIX", metricLabel: "OLD CODE PUSHED TO ALL 8" },
  { type: "image", imgSrc: "images/scene11.jpg", badge: "8X MULTIPLIER", title: "ALL EIGHT SERVERS INFECTED", sub: "Instead of stopping the bleeding, they multiplied it by eight." },
  { type: "hud", badge: "TOTAL SYSTEM FAILURE", title: "8 / 8 RUNNING POWER PEG", sub: "Every single server was now firing blind, unstoppable orders.", metric: "8 / 8 SERVERS", metricLabel: "FIRING ROGUE ORDERS" },
  { type: "image", imgSrc: "images/scene12.jpg", badge: "45 MINUTES LATER", title: "4 MILLION TRADES", sub: "Over $7 billion in unwanted, overpriced stocks accumulated." },
  { type: "hud", badge: "UNWANTED INVENTORY", title: "$7 BILLION BOUGHT", sub: "Holding billions in shares crashing back to normal value.", metric: "$7,000,000,000", metricLabel: "UNWANTED STOCKS" },
  { type: "image", imgSrc: "images/scene03.jpg", badge: "10:15 AM • KILL SWITCH", title: "SYSTEM FINALLY KILLED", sub: "They found the root cause—but the damage was irreversible." },
  { type: "chart", badge: "THE FINAL BILL", title: "$440 MILLION LOST", sub: "More than Knight Capital had earned in an entire year.", metric: "-$440,000,000", metricLabel: "WIPED OUT BEFORE LUNCH" },

  // CHAPTER 5: THE AFTERMATH & LESSON (8:00 - 9:19)
  { type: "image", imgSrc: "images/scene13.jpg", badge: "CHAPTER 05 • NEXT MORNING", title: "75% STOCK COLLAPSE", sub: "Knight Capital's own stock price crashed overnight." },
  { type: "chart", badge: "AUGUST 2, 2012", title: "CLIENTS & BANKS FLEE", sub: "Credit lines frozen. Total bankruptcy just 48 hours away.", metric: "-75% STOCK", metricLabel: "OVERNIGHT COLLAPSE" },
  { type: "image", imgSrc: "images/scene14.jpg", badge: "48 HOURS LATER", title: "EMERGENCY BAILOUT", sub: "Rival Wall Street firms stepped in with $400 million." },
  { type: "hud", badge: "HOSTILE RESCUE", title: "PENNIES ON THE DOLLAR", sub: "Not out of kindness—they took over the entire company.", metric: "$400,000,000", metricLabel: "EMERGENCY BAILOUT" },
  { type: "alert", badge: "THE END OF AN ERA", title: "ACQUIRED & ERASED", sub: "Knight Capital was absorbed by Getco and vanished forever.", metric: "KNIGHT CAPITAL", metricLabel: "ERASED FROM WALL STREET" },
  { type: "image", imgSrc: "images/scene14.jpg", badge: "REGULATORY PENALTY", title: "SEC INVESTIGATION", sub: "Fined $12 million for lacking basic software safety checks." },
  { type: "hud", badge: "SEC PENALTY", title: "$12 MILLION FINE", sub: "For dead code, manual updates, and ignored warnings.", metric: "$12,000,000", metricLabel: "SEC ENFORCEMENT FINE" },
  { type: "image", imgSrc: "images/scene13.jpg", badge: "THREE TINY FAILURES", title: "NO HACKER NEEDED", sub: "Dead code. One missed server. 97 unread warning emails." },
  { type: "image", imgSrc: "images/scene05.jpg", badge: "MODERN WALL STREET", title: "ALGORITHMS RULE TODAY", sub: "Over 80% of all stock trades are now controlled by code." },
  { type: "hud", badge: "TODAY'S REALITY", title: "FASTER THAN EVER", sub: "Smarter, more complex, and moving at the speed of light.", metric: "80%+ TRADES", metricLabel: "CONTROLLED BY ALGORITHMS" },
  { type: "image", imgSrc: "images/scene15.jpg", badge: "THE UNCOMFORTABLE QUESTION", title: "WAITING IN THE DARK", sub: "Deep inside the servers running the global economy right now..." },
  { type: "hud", badge: "VEXAL LEDGER", title: "HOW MANY SERVER EIGHTS?", sub: "How many dormant glitches are still waiting to wake up?", metric: "SERVER 08", metricLabel: "STILL WAITING?" },
];

const DocumentaryScene: React.FC<{ data: SceneData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Start at 1.08x zoom to crop out corner watermarks cleanly
  const scale = interpolate(frame, [0, SCENE_DURATION], [1.08, 1.16], { extrapolateRight: "clamp" });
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
            transformOrigin: "center center",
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
            <div style={{ position: "absolute", top: 20, right: 40, color: "#ff3b30", fontSize: 24, fontWeight: "bold" }}>▼ {data.metric || "MARKET COLLAPSE"}</div>
          </div>
        </AbsoluteFill>
      )}

      {data.type === "hud" && data.metric && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: "140px" }}>
          <div style={{ border: "2px solid #00f5d433", borderRadius: "12px", background: "rgba(0,245,212,0.03)", padding: "40px 60px", textAlign: "center", boxShadow: "0 0 50px rgba(0,245,212,0.1)" }}>
            <div style={{ color: "#00f5d4", fontSize: 20, fontWeight: 800, letterSpacing: 4, marginBottom: 12 }}>{data.metricLabel || "METRIC"}</div>
            <div style={{ color: "#ffffff", fontSize: 84, fontWeight: 900, fontFamily: "monospace", textShadow: "0 0 30px #00f5d4aa" }}>{data.metric}</div>
          </div>
        </AbsoluteFill>
      )}

      {data.type === "alert" && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: "140px" }}>
          <div style={{ border: "2px solid #ff3b3044", borderRadius: "12px", background: "rgba(255,59,48,0.04)", padding: "40px 60px", textAlign: "center", boxShadow: "0 0 50px rgba(255,59,48,0.15)" }}>
            <div style={{ color: "#ff3b30", fontSize: 22, fontWeight: 800, letterSpacing: 6, marginBottom: 12 }}>⚠️ WARNING ALERT</div>
            <div style={{ color: "#ffffff", fontSize: 56, fontWeight: 900 }}>{data.metric || data.title}</div>
            <div style={{ color: "#ff8b80", fontSize: 24, fontWeight: 600, marginTop: 10 }}>{data.metricLabel || data.badge}</div>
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
  const totalScenes = SCENES.length;
  return (
    <AbsoluteFill style={{ backgroundColor: "#020506" }}>
      <Audio src={staticFile("audio/voiceover.mp3")} />
      {SCENES.map((scene, i) => (
        <Sequence
          key={i}
          from={Math.round((i * 16770) / totalScenes)}
          durationInFrames={Math.round(16770 / totalScenes) + 1}
        >
          <DocumentaryScene data={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
