import { useState } from "react";
import { useGameState } from "./hooks/useGameState";

const PIXEL_FONT = "'Press Start 2P', monospace";
const BODY_FONT = "'Nunito', sans-serif";

const STATS = [
  { key: "strength", label: "STR", color: "#FF4D6D", emoji: "⚔️" },
  { key: "wisdom", label: "WIS", color: "#9B59FF", emoji: "📖" },
  { key: "social", label: "SOC", color: "#FFD166", emoji: "💬" },
  { key: "vitality", label: "VIT", color: "#06D6A0", emoji: "💚" },
  { key: "focus", label: "FOC", color: "#118AB2", emoji: "🎯" },
];

const TAVERN_PROMPTS = [
  "What was your plot twist today? How did it level up your wisdom stat?",
  "Which quest nearly broke you—and what power did you gain from it?",
  "Rate your party energy today: lone wolf or guild vibes?",
  "If today were a chapter title in your hero's journal, what would it be?",
];

function XPBar({ value, max, color }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ background: "#1a1a2e", borderRadius: 4, height: 8, overflow: "hidden", border: "1px solid #2a2a4a" }}>
      <div style={{
        width: `${pct}%`, height: "100%", background: color,
        transition: "width 0.8s cubic-bezier(.22,1,.36,1)",
        boxShadow: `0 0 8px ${color}88`
      }} />
    </div>
  );
}

function PixelAvatar({ level }) {
  const tier = level < 5 ? "villager" : level < 10 ? "warrior" : "legend";
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div style={{
        width: 80, height: 80, background: "linear-gradient(135deg, #1a1a3e, #2d1b69)",
        border: "2px solid #9B59FF", borderRadius: 8,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 36, imageRendering: "pixelated",
        boxShadow: "0 0 20px #9B59FF44, inset 0 0 10px #0005",
      }}>
        {tier === "villager" ? "🧑" : tier === "warrior" ? "🗡️" : "🐲"}
      </div>
      <div style={{
        position: "absolute", bottom: -6, right: -6,
        background: "#FFD166", color: "#0d0d1a", fontSize: 9,
        fontFamily: PIXEL_FONT, padding: "2px 5px", borderRadius: 3,
      }}>Lv.{level}</div>
    </div>
  );
}

function Tab({ label, active, onClick, icon }) {
  return (
    <button onClick={onClick} style={{
      flex: 1, padding: "10px 4px", background: active ? "#9B59FF22" : "transparent",
      border: "none", borderBottom: active ? "2px solid #9B59FF" : "2px solid transparent",
      color: active ? "#9B59FF" : "#666", fontFamily: PIXEL_FONT, fontSize: 7,
      cursor: "pointer", transition: "all 0.2s", display: "flex", flexDirection: "column",
      alignItems: "center", gap: 4,
    }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      {label}
    </button>
  );
}

function QuestCard({ quest, onComplete }) {
  const typeColors = { daily: "#FFD166", epic: "#FF4D6D", side: "#06D6A0", mystery: "#9B59FF", recovery: "#118AB2" };
  const color = typeColors[quest.type] || "#FFD166";
  
  return (
    <div style={{
      background: quest.done ? "#0d0d1a88" : "linear-gradient(135deg, #1a1a3e, #0d0d2e)",
      border: `1px solid ${quest.done ? "#2a2a4a" : color + "66"}`,
      borderRadius: 10, padding: "14px 16px", marginBottom: 10,
      opacity: quest.done ? 0.5 : 1, transition: "all 0.3s",
      boxShadow: quest.done ? "none" : `0 2px 12px ${color}22`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flex: 1 }}>
          <span style={{ fontSize: 24 }}>{quest.emoji}</span>
          <div>
            <div style={{ color: quest.done ? "#444" : "#e0e0ff", fontFamily: BODY_FONT, fontWeight: 700, fontSize: 14 }}>{quest.title}</div>
            <div style={{ color: "#888", fontFamily: BODY_FONT, fontSize: 12, marginTop: 2 }}>{quest.desc}</div>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              <span style={{ background: color + "22", color: color, fontSize: 9, fontFamily: PIXEL_FONT, padding: "2px 6px", borderRadius: 3 }}>{quest.type.toUpperCase()}</span>
              <span style={{ color: "#FFD166", fontSize: 9, fontFamily: PIXEL_FONT }}>+{quest.xp} XP</span>
            </div>
          </div>
        </div>
        {!quest.done && (
          <button onClick={() => onComplete(quest.id)} style={{
            background: "linear-gradient(135deg, #9B59FF, #FF4D6D)",
            border: "none", borderRadius: 6, color: "#fff",
            fontFamily: PIXEL_FONT, fontSize: 7, padding: "6px 10px", cursor: "pointer",
            whiteSpace: "nowrap", boxShadow: "0 2px 8px #9B59FF44"
          }}>DONE ✓</button>
        )}
        {quest.done && <span style={{ fontSize: 20 }}>✅</span>}
      </div>
    </div>
  );
}

function LogModal({ onClose, onLog }) {
  const [text, setText] = useState("");
  const [stat, setStat] = useState("wisdom");
  
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000a",
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      zIndex: 100, padding: "0 0 0 0"
    }} onClick={onClose}>
      <div style={{
        background: "linear-gradient(180deg, #1a1a3e, #0d0d2e)",
        border: "1px solid #9B59FF66", borderRadius: "16px 16px 0 0",
        padding: 24, width: "100%", maxWidth: 480,
      }} onClick={e => e.stopPropagation()}>
        <div style={{ color: "#9B59FF", fontFamily: PIXEL_FONT, fontSize: 10, marginBottom: 16 }}>📜 LOG ACTION / THOUGHT</div>
        <textarea value={text} onChange={e => setText(e.target.value)}
          placeholder="What happened? What did you think or do?"
          style={{
            width: "100%", background: "#0d0d2e", border: "1px solid #2a2a4a",
            borderRadius: 8, color: "#e0e0ff", fontFamily: BODY_FONT, fontSize: 14,
            padding: 12, resize: "none", height: 80, outline: "none", boxSizing: "border-box"
          }} />
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {STATS.map(s => (
            <button key={s.key} onClick={() => setStat(s.key)} style={{
              background: stat === s.key ? s.color + "33" : "#0d0d2e",
              border: `1px solid ${stat === s.key ? s.color : "#2a2a4a"}`,
              color: stat === s.key ? s.color : "#888",
              borderRadius: 6, padding: "5px 10px", cursor: "pointer",
              fontFamily: BODY_FONT, fontSize: 12
            }}>{s.emoji} {s.label}</button>
          ))}
        </div>
        <button onClick={() => { 
          const statInfo = STATS.find(s => s.key === stat);
          onLog(text, stat, statInfo); 
          onClose(); 
        }} style={{
          width: "100%", marginTop: 14, background: "linear-gradient(135deg, #9B59FF, #FF4D6D)",
          border: "none", borderRadius: 8, color: "#fff", fontFamily: PIXEL_FONT,
          fontSize: 9, padding: 12, cursor: "pointer",
        }}>⚡ SUBMIT LOG</button>
      </div>
    </div>
  );
}

function IntentionModal({ onSubmit }) {
  const [text, setText] = useState("");
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000e",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 300, padding: 20
    }}>
      <div style={{
        background: "linear-gradient(180deg, #1a1a3e, #0d0d2e)",
        border: "1px solid #FFD16666", borderRadius: 16,
        padding: 24, width: "100%", maxWidth: 400, textAlign: "center",
        animation: "fadeUp 0.4s ease"
      }}>
        <div style={{ fontSize: 40, marginBottom: 10 }}>🌅</div>
        <div style={{ color: "#FFD166", fontFamily: PIXEL_FONT, fontSize: 12, marginBottom: 16, lineHeight: 1.5 }}>SET YOUR DAILY INTENTION</div>
        <div style={{ color: "#ccc", fontFamily: BODY_FONT, fontSize: 14, marginBottom: 20 }}>What is your most important goal for today?</div>
        
        <input type="text" value={text} onChange={e => setText(e.target.value)}
          maxLength={140}
          placeholder="Today I will..."
          style={{
            width: "100%", background: "#0a0a18", border: "1px solid #FFD16644",
            borderRadius: 8, color: "#fff", fontFamily: BODY_FONT, fontSize: 16,
            padding: 16, outline: "none", boxSizing: "border-box", textAlign: "center"
          }} />
          
        <button onClick={() => text.trim() && onSubmit(text)} style={{
          width: "100%", marginTop: 20, background: "linear-gradient(135deg, #FFD166, #FF9F1C)",
          border: "none", borderRadius: 8, color: "#000", fontFamily: PIXEL_FONT,
          fontSize: 10, padding: 14, cursor: "pointer", fontWeight: "bold"
        }}>COMMIT</button>
      </div>
    </div>
  );
}

export default function App() {
  const {
    state,
    toast,
    xpDecayWarning,
    isStreakAtRisk,
    heroTitle,
    dailyCompletionPct,
    nextMilestone,
    completeQuest,
    logAction,
    toggleMercyRule,
    setDailyIntention,
    saveReflection
  } = useGameState();

  const [tab, setTab] = useState("quests");
  const [showLog, setShowLog] = useState(false);
  const [tavernPrompt] = useState(TAVERN_PROMPTS[Math.floor(Math.random() * TAVERN_PROMPTS.length)]);
  const [reflection, setReflectionText] = useState("");

  const xpToNext = 500;
  const xpRemainder = state.xp % xpToNext;

  return (
    <>
      {/* Intention Gate - forces user to set intention if not set today */}
      {!state.dailyIntention && <IntentionModal onSubmit={setDailyIntention} />}

      {/* Background UI */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 999, overflow: "hidden" }}>
        <div style={{ position: "absolute", width: "100%", height: "2px", background: "rgba(155,89,255,0.08)", animation: "scanline 4s linear infinite" }} />
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)", pointerEvents: "none" }} />
      </div>

      {toast && (
        <div style={{
          position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg, #9B59FF, #FF4D6D)",
          color: "#fff", fontFamily: PIXEL_FONT, fontSize: 9,
          padding: "10px 20px", borderRadius: 8, zIndex: 200,
          animation: "fadeUp 0.3s ease", boxShadow: "0 4px 20px #9B59FF88", whiteSpace: "nowrap"
        }}>{toast}</div>
      )}

      {xpDecayWarning && (
        <div style={{
          position: "fixed", top: 110, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg, #780000, #c1121f)",
          color: "#fff", fontFamily: PIXEL_FONT, fontSize: 8,
          padding: "10px 20px", borderRadius: 8, zIndex: 200,
          animation: "fadeUp 0.3s ease", boxShadow: "0 4px 20px #c1121f88", textAlign: "center"
        }}>⚠️ SKILLS RUSTING!<br/>-5 to all stats while away.</div>
      )}

      {isStreakAtRisk && !toast && !xpDecayWarning && (
         <div style={{
          position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg, #FF9F1C, #FFBF69)",
          color: "#000", fontFamily: PIXEL_FONT, fontSize: 8,
          padding: "10px 20px", borderRadius: 8, zIndex: 199,
          animation: "fadeUp 0.3s ease", boxShadow: "0 4px 20px #FF9F1C88", textAlign: "center"
        }}>⚠️ STREAK AT RISK!<br/>Log anything to save it.</div>
      )}

      <div style={{ maxWidth: 480, margin: "0 auto", background: "#0a0a18", minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative" }}>

        {/* Header */}
        <div style={{
          background: "linear-gradient(180deg, #0d0d2e 0%, #0a0a18 100%)",
          padding: "16px 20px 12px", borderBottom: "1px solid #1a1a3e",
          position: "sticky", top: 0, zIndex: 50,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <PixelAvatar level={state.level} />
              <div>
                <div style={{ color: "#e0e0ff", fontFamily: PIXEL_FONT, fontSize: 9 }}>HERO_001</div>
                <div style={{ color: "#9B59FF", fontFamily: BODY_FONT, fontSize: 13, marginTop: 4, fontWeight: "bold" }}>{heroTitle}</div>
                <div style={{ marginTop: 6, width: 140 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ color: "#FFD166", fontFamily: PIXEL_FONT, fontSize: 7 }}>XP {xpRemainder}/{xpToNext}</span>
                    <span style={{ color: "#888", fontFamily: PIXEL_FONT, fontSize: 7 }}>Lv.{state.level}</span>
                  </div>
                  <XPBar value={xpRemainder} max={xpToNext} color="#FFD166" />
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <div style={{ background: "#FF4D6D22", border: `1px solid ${state.streak >= 3 ? "#06D6A0" : "#FF4D6D66"}`, borderRadius: 6, padding: "6px 10px", textAlign: "center" }}>
                <div style={{ color: state.streak >= 3 ? "#06D6A0" : "#FF4D6D", fontFamily: PIXEL_FONT, fontSize: 7 }}>
                  {state.streak >= 3 ? "🛡️ SHIELDED" : "🔥 STREAK"}
                </div>
                <div style={{ color: "#fff", fontFamily: PIXEL_FONT, fontSize: 16, marginTop: 4 }}>{state.streak}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div style={{ padding: "12px 20px", background: "#0d0d1a", borderBottom: "1px solid #1a1a3e" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {STATS.map(s => (
              <div key={s.key} style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ color: s.color, fontFamily: PIXEL_FONT, fontSize: 6 }}>{s.label}</span>
                  <span style={{ color: "#666", fontFamily: PIXEL_FONT, fontSize: 6 }}>{state.stats[s.key] || 0}</span>
                </div>
                <XPBar value={state.stats[s.key] || 0} max={100} color={s.color} />
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid #1a1a3e", background: "#0a0a18" }}>
          <Tab label="QUESTS" active={tab === "quests"} onClick={() => setTab("quests")} icon="⚔️" />
          <Tab label="FEED" active={tab === "feed"} onClick={() => setTab("feed")} icon="📜" />
          <Tab label="TAVERN" active={tab === "tavern"} onClick={() => setTab("tavern")} icon="🏰" />
          <Tab label="LORE" active={tab === "lore"} onClick={() => setTab("lore")} icon="📊" />
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px 100px" }}>

          {/* QUESTS TAB */}
          {tab === "quests" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ color: "#e0e0ff", fontFamily: PIXEL_FONT, fontSize: 9 }}>TODAY'S QUESTS</div>
                <div style={{ color: "#06D6A0", fontFamily: PIXEL_FONT, fontSize: 7 }}>{Math.round(dailyCompletionPct)}% done</div>
              </div>
              
              <div style={{ marginBottom: 16 }}>
                 <XPBar value={dailyCompletionPct} max={100} color="#06D6A0" />
              </div>

              {state.quests.map((q, i) => (
                <div key={q.id} className="quest-card" style={{ animationDelay: `${i * 0.07}s` }}>
                  <QuestCard quest={q} onComplete={completeQuest} />
                </div>
              ))}
              
            </div>
          )}

          {/* FEED TAB */}
          {tab === "feed" && (
            <div>
              <div style={{ color: "#e0e0ff", fontFamily: PIXEL_FONT, fontSize: 9, marginBottom: 16 }}>ACTION LOG</div>
              {state.feed.length === 0 && (
                <div style={{ textAlign: "center", color: "#666", fontFamily: BODY_FONT, fontSize: 13, padding: 20 }}>
                  No actions logged yet. Time to grind!
                </div>
              )}
              {state.feed.map((item, i) => (
                <div key={item.id} className="feed-item" style={{
                  animationDelay: `${i * 0.06}s`,
                  background: "linear-gradient(135deg, #1a1a3e, #0d0d2e)",
                  border: `1px solid ${item.color}33`,
                  borderRadius: 10, padding: "12px 14px", marginBottom: 10,
                  display: "flex", gap: 12, alignItems: "flex-start",
                }}>
                  <div style={{
                    width: 36, height: 36, background: item.color + "22",
                    border: `1px solid ${item.color}66`, borderRadius: 8,
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0
                  }}>{item.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#e0e0ff", fontFamily: BODY_FONT, fontSize: 13, lineHeight: 1.5 }}>{item.text}</div>
                    <div style={{ color: "#555", fontFamily: BODY_FONT, fontSize: 11, marginTop: 4 }}>{item.time}</div>
                  </div>
                  <div style={{ color: item.color, fontFamily: PIXEL_FONT, fontSize: 7, whiteSpace: "nowrap" }}>+{item.xp}</div>
                </div>
              ))}
            </div>
          )}

          {/* TAVERN TAB */}
          {tab === "tavern" && (
            <div>
              <div style={{ background: "linear-gradient(135deg, #1a0a2e, #0d0d2e)", border: "1px solid #9B59FF44", borderRadius: 12, padding: 20, marginBottom: 16 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 28, animation: "float 3s ease-in-out infinite" }}>🏰</span>
                  <div>
                    <div style={{ color: "#9B59FF", fontFamily: PIXEL_FONT, fontSize: 8 }}>TAVERN DEBRIEF</div>
                    <div style={{ color: "#666", fontFamily: BODY_FONT, fontSize: 11, marginTop: 2 }}>End-of-day reflection</div>
                  </div>
                </div>
                
                {state.previousDayIntention && (
                  <div style={{ marginBottom: 16, padding: "10px", background: "#FFD16611", borderLeft: "2px solid #FFD166", borderRadius: "0 8px 8px 0" }}>
                     <div style={{ color: "#FFD166", fontFamily: PIXEL_FONT, fontSize: 7, marginBottom: 6 }}>YOUR INTENTION YESTERDAY:</div>
                     <div style={{ color: "#e0e0ff", fontFamily: BODY_FONT, fontSize: 13, fontStyle: "italic" }}>"{state.previousDayIntention}"</div>
                  </div>
                )}
                
                <div style={{ background: "#0a0a18", borderRadius: 8, padding: 14, borderLeft: "3px solid #9B59FF" }}>
                  <div style={{ color: "#ccc", fontFamily: BODY_FONT, fontSize: 14, lineHeight: 1.7, fontStyle: "italic" }}>
                    "{tavernPrompt}"
                  </div>
                </div>
              </div>

              <textarea value={reflection} onChange={e => setReflectionText(e.target.value)}
                placeholder="Write your hero's journal entry here..."
                style={{
                  width: "100%", background: "#0d0d2e", border: "1px solid #2a2a4a",
                  borderRadius: 10, color: "#e0e0ff", fontFamily: BODY_FONT, fontSize: 14,
                  padding: 16, resize: "none", height: 140, outline: "none",
                  lineHeight: 1.7
                }} />

              <button onClick={() => { 
                if (reflection.trim()) {
                  saveReflection(reflection);
                  setReflectionText("");
                }
              }} style={{
                width: "100%", marginTop: 12, background: "linear-gradient(135deg, #1a0a2e, #2d1b69)",
                border: "1px solid #9B59FF66", borderRadius: 8, color: "#9B59FF",
                fontFamily: PIXEL_FONT, fontSize: 8, padding: 14, cursor: "pointer",
              }}>📖 SAVE REFLECTION</button>

              <div style={{ marginTop: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                   <div style={{ color: "#FFD166", fontFamily: PIXEL_FONT, fontSize: 8 }}>⚠️ MERCY RULE</div>
                   <button onClick={toggleMercyRule} style={{
                     background: state.mercyRule ? "#FFD166" : "#2a2a4a",
                     color: state.mercyRule ? "#000" : "#888",
                     border: "none", borderRadius: 20, padding: "4px 12px",
                     fontFamily: PIXEL_FONT, fontSize: 7, cursor: "pointer",
                     transition: "0.2s"
                   }}>{state.mercyRule ? "ON" : "OFF"}</button>
                </div>
                <div style={{ background: state.mercyRule ? "#FFD16611" : "#1a1a2e", border: `1px solid ${state.mercyRule ? "#FFD16633" : "#2a2a4a"}`, borderRadius: 10, padding: 14 }}>
                  <div style={{ color: state.mercyRule ? "#ccc" : "#666", fontFamily: BODY_FONT, fontSize: 13, lineHeight: 1.7 }}>
                    Even heroes rest before the final boss. 🌙<br />
                    When ON, missing your first day won't break your streak (Max 1 use / 7 days).
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LORE TAB */}
          {tab === "lore" && (
            <div>
              <div style={{ color: "#e0e0ff", fontFamily: PIXEL_FONT, fontSize: 9, marginBottom: 16 }}>HERO's LORE</div>
              
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                 <div style={{ flex: 1, background: "linear-gradient(135deg, #1a1a3e, #0d0d2e)", border: "1px solid #118AB244", borderRadius: 10, padding: 14, textAlign: "center" }}>
                    <div style={{ color: "#118AB2", fontFamily: PIXEL_FONT, fontSize: 6, marginBottom: 6 }}>NEXT MILESTONE</div>
                    <div style={{ color: "#fff", fontFamily: PIXEL_FONT, fontSize: 12 }}>{nextMilestone}</div>
                    <div style={{ color: "#666", fontFamily: PIXEL_FONT, fontSize: 6, marginTop: 4 }}>XP Total</div>
                 </div>
                 <div style={{ flex: 1, background: "linear-gradient(135deg, #1a1a3e, #0d0d2e)", border: "1px solid #FFD16644", borderRadius: 10, padding: 14, textAlign: "center" }}>
                    <div style={{ color: "#FFD166", fontFamily: PIXEL_FONT, fontSize: 6, marginBottom: 6 }}>LONGEST STREAK</div>
                    <div style={{ color: "#fff", fontFamily: PIXEL_FONT, fontSize: 12 }}>{state.longestStreak}</div>
                    <div style={{ color: "#666", fontFamily: PIXEL_FONT, fontSize: 6, marginTop: 4 }}>Days Active</div>
                 </div>
              </div>

              {/* Character Sheet */}
              <div style={{ background: "linear-gradient(135deg, #1a1a3e, #0d0d2e)", border: "1px solid #FFD16644", borderRadius: 12, padding: 18, marginBottom: 14 }}>
                <div style={{ color: "#FFD166", fontFamily: PIXEL_FONT, fontSize: 8, marginBottom: 14 }}>CHARACTER SHEET</div>
                {STATS.map(s => (
                  <div key={s.key} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ color: s.color, fontFamily: BODY_FONT, fontSize: 13 }}>{s.emoji} {s.key.charAt(0).toUpperCase() + s.key.slice(1)}</span>
                      <span style={{ color: s.color, fontFamily: PIXEL_FONT, fontSize: 8 }}>{state.stats[s.key] || 0}/100</span>
                    </div>
                    <XPBar value={state.stats[s.key] || 0} max={100} color={s.color} />
                  </div>
                ))}
              </div>

              {/* Achievements */}
              <div style={{ color: "#e0e0ff", fontFamily: PIXEL_FONT, fontSize: 8, marginBottom: 12 }}>🏆 ACHIEVEMENTS</div>
              {state.achievements.map((a, i) => (
                <div key={i} style={{
                  display: "flex", gap: 12, alignItems: "center",
                  background: a.unlocked ? "#1a1a3e" : "#0d0d1a",
                  border: `1px solid ${a.unlocked ? "#FFD16644" : "#2a2a4a"}`,
                  borderRadius: 10, padding: "12px 14px", marginBottom: 8, opacity: a.unlocked ? 1 : 0.5
                }}>
                  <div style={{
                    width: 40, height: 40, background: a.unlocked ? "#FFD16622" : "#0d0d2e",
                    borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20
                  }}>{a.unlocked ? a.icon : "🔒"}</div>
                  <div>
                    <div style={{ color: a.unlocked ? "#FFD166" : "#444", fontFamily: BODY_FONT, fontSize: 13, fontWeight: 700 }}>{a.title}</div>
                    <div style={{ color: "#666", fontFamily: BODY_FONT, fontSize: 11, marginTop: 2 }}>{a.desc}</div>
                  </div>
                </div>
              ))}
              
              <div style={{ height: 20 }}></div>
            </div>
          )}
        </div>

        {/* Bottom FAB */}
        <div style={{
          position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
          width: "100%", maxWidth: 480, padding: "16px 20px 24px",
          background: "linear-gradient(0deg, #0a0a18 70%, transparent)",
          display: "flex", justifyContent: "center",
        }}>
          <button onClick={() => setShowLog(true)} style={{
            background: "linear-gradient(135deg, #9B59FF, #FF4D6D)",
            border: "none", borderRadius: 50, color: "#fff", fontFamily: PIXEL_FONT,
            fontSize: 9, padding: "14px 32px", cursor: "pointer",
            boxShadow: "0 4px 24px #9B59FF66, 0 0 0 1px #9B59FF44",
            display: "flex", alignItems: "center", gap: 10,
            animation: "float 3s ease-in-out infinite",
          }}>
            <span style={{ fontSize: 18 }}>⚡</span> LOG ACTION
          </button>
        </div>
      </div>

      {showLog && <LogModal onClose={() => setShowLog(false)} onLog={logAction} />}
    </>
  );
}
