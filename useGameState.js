import { useState, useEffect, useRef } from 'react';

const STORAGE_VERSION = "1.0";
const STORAGE_KEY = "lifequest_data";

const DEFAULT_QUESTS = [
  { id: 1, title: "Morning Grind", desc: "Meditate 10 minutes", xp: 50, stat: "wisdom", emoji: "🧘", type: "daily", done: false },
  { id: 2, title: "Iron Forge", desc: "30-min workout session", xp: 80, stat: "strength", emoji: "🏋️", type: "daily", done: false },
  { id: 3, title: "Social Guild", desc: "Call a friend or family", xp: 30, stat: "social", emoji: "📞", type: "daily", done: false },
  { id: 4, title: "Deep Work Arc", desc: "2 hours of focused work", xp: 100, stat: "focus", emoji: "💻", type: "epic", done: false },
  { id: 5, title: "Side Quest: Kindness", desc: "Random act of kindness today", xp: 40, stat: "social", emoji: "🌟", type: "side", done: false },
];

const DEFAULT_ACHIEVEMENTS = [
  { id: "slayer", title: "Slayer of Procrastination", desc: "7-day focus streak", icon: "⚡", unlocked: false },
  { id: "social", title: "Social Butterfly", desc: "Connect with 5 people in a week", icon: "🦋", unlocked: false },
  { id: "dragon", title: "Dragon Slayer", desc: "Complete an Epic Arc", icon: "🐉", unlocked: false },
];

const MYSTERY_QUESTS = [
  { title: "The Mirror", desc: "Write 3 things you like about yourself", xp: 45, stat: "wisdom", emoji: "🪞", type: "mystery" },
  { title: "Cold Shock", desc: "End your shower with 30 seconds cold water", xp: 55, stat: "vitality", emoji: "🧊", type: "mystery" },
  { title: "The Stranger", desc: "Have a real conversation with someone new", xp: 50, stat: "social", emoji: "🗣️", type: "mystery" },
  { title: "Power Pose", desc: "Stand in a power pose for 2 minutes before your next challenge", xp: 35, stat: "strength", emoji: "🦸", type: "mystery" },
  { title: "Digital Detox", desc: "No social media for the next 3 hours", xp: 70, stat: "focus", emoji: "📵", type: "mystery" },
];

const DEFAULT_STATE = {
  version: STORAGE_VERSION,
  xp: 0,
  level: 1,
  stats: { strength: 0, wisdom: 0, social: 0, vitality: 0, focus: 0 },
  quests: DEFAULT_QUESTS,
  feed: [],
  streak: 0,
  longestStreak: 0,
  achievements: DEFAULT_ACHIEVEMENTS,
  mercyRule: false,
  lastActiveDate: null,
  mercyUsedDate: null,
  firstQuestToday: false,
  dailyIntention: "",
  previousDayIntention: "",
  lastRecoveryDate: null,
  lastDecayDate: null,
  mysteryQuestUnlocked: false,
  lastActiveTimestamp: Date.now()
};

const getDaysDiff = (dateStr1, dateStr2) => {
  if (!dateStr1 || !dateStr2) return Infinity;
  const d1 = new Date(dateStr1).setHours(0, 0, 0, 0);
  const d2 = new Date(dateStr2).setHours(0, 0, 0, 0);
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
};

const getHoursDiff = (lastActiveTimestamp) => {
  if (!lastActiveTimestamp) return 0;
  return (Date.now() - lastActiveTimestamp) / (1000 * 60 * 60);
};

export function useGameState() {
  const decayHappenedRef = useRef(false);
  const addXpQueueRef = useRef(0);
  const mysteryJustUnlockedRef = useRef(false);
  
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.version === STORAGE_VERSION) {
          // Merge to ensure all new schema keys exist
          return { ...DEFAULT_STATE, ...parsed }; 
        } else {
          console.warn("Storage version mismatch. Clearing local storage.");
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch(e) {
      console.error("Could not parse storage data", e);
    }
    return DEFAULT_STATE;
  });

  const [toast, setToast] = useState(null);
  const [xpDecayWarning, setXpDecayWarning] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500); 
  };

  const updateTimestamp = () => {
    setState(prev => ({ ...prev, lastActiveTimestamp: Date.now() }));
  };

  // Sync state to local storage on any change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Daily Resets & Streak Logic
  useEffect(() => {
    const today = new Date().toDateString();
    
    if (state.lastActiveDate !== today) {
      setState(prev => {
        if (!prev.lastActiveDate) {
          return { 
            ...prev, 
            streak: 1, 
            longestStreak: 1,
            lastActiveDate: today,
            firstQuestToday: false,
            previousDayIntention: prev.dailyIntention,
            dailyIntention: "",
            mysteryQuestUnlocked: false,
            quests: DEFAULT_QUESTS
          };
        }

        const diff = getDaysDiff(prev.lastActiveDate, today);
        let newStreak = prev.streak;
        let newMercyUsedDate = prev.mercyUsedDate;
        let decayedStats = { ...prev.stats };
        let decayed = false;

        if (diff === 1) {
          newStreak += 1;
        } else if (diff > 1) {
          if (prev.mercyRule) {
            const mercyDiff = prev.mercyUsedDate ? getDaysDiff(prev.mercyUsedDate, today) : Infinity;
            if (diff === 2 && mercyDiff >= 7) {
              newMercyUsedDate = today; 
            } else {
              newStreak = 1;
            }
          } else {
             newStreak = 1;
          }

          if (diff >= 2 && newStreak === 1 && prev.lastDecayDate !== today) {
             Object.keys(decayedStats).forEach(key => {
               decayedStats[key] = Math.max(0, decayedStats[key] - 5);
             });
             decayed = true;
             decayHappenedRef.current = true;
          }
        }

        let newLongestStreak = prev.longestStreak;
        if (newStreak > prev.longestStreak) {
           newLongestStreak = newStreak;
           setTimeout(() => showToast(`🏅 NEW PERSONAL RECORD! ${newStreak} days!`), 1500);
        }

        return {
          ...prev,
          streak: newStreak,
          longestStreak: newLongestStreak,
          lastActiveDate: today,
          mercyUsedDate: newMercyUsedDate,
          stats: decayedStats,
          lastDecayDate: decayed ? today : prev.lastDecayDate,
          firstQuestToday: false,
          previousDayIntention: prev.dailyIntention,
          dailyIntention: "",
          mysteryQuestUnlocked: false,
          quests: DEFAULT_QUESTS
        };
      });

    }
  }, [state.lastActiveDate, state.lastDecayDate, state.mercyRule]);

  // Separate watcher for XP decay warnings
  useEffect(() => {
    if (decayHappenedRef.current) {
      setXpDecayWarning(true);
      setTimeout(() => setXpDecayWarning(false), 5000);
      decayHappenedRef.current = false;
    }
  }, [state.lastDecayDate]);

  // Achievement unlock triggers
  useEffect(() => {
    setState(prev => {
      let changed = false;
      const newAchievements = prev.achievements.map(ach => {
        if (ach.unlocked) return ach;
        let meetsCriteria = false;
        
        switch (ach.id) {
          case 'slayer':
            if (prev.streak >= 7) meetsCriteria = true;
            break;
          case 'social':
            if (prev.stats.social >= 60) meetsCriteria = true;
            break;
          case 'dragon':
            if (prev.quests.some(q => q.type === 'epic' && q.done)) meetsCriteria = true;
            break;
          default:
            break;
        }
        
        if (meetsCriteria) {
          changed = true;
          return { ...ach, unlocked: true };
        }
        return ach;
      });

      if (changed) {
        showToast("🏆 Achievement Unlocked!");
        return { ...prev, achievements: newAchievements };
      }
      return prev;
    });
  }, [state.streak, state.stats, state.quests]);

  // Anti-Burnout / Recovery Quest
  useEffect(() => {
    const today = new Date().toDateString();
    const doneQuests = state.quests.filter(q => q.done).length;
    
    if (state.lastRecoveryDate !== today && (state.stats.vitality < 30 || doneQuests >= 5)) {
      setState(prev => {
        if (prev.quests.some(q => q.type === 'recovery')) return prev; // Already injected
        
        const recoveryQuest = { 
          id: Date.now(), 
          title: "Hero's Rest", 
          desc: "Do absolutely nothing for 20 minutes. No phone.", 
          xp: 60, stat: "vitality", emoji: "🌙", type: "recovery", done: false 
        };
        
        return {
          ...prev,
          lastRecoveryDate: today,
          quests: [...prev.quests, recoveryQuest]
        };
      });
    }
  }, [state.stats.vitality, state.quests, state.lastRecoveryDate]);

  // Handle precise XP add logic when we setState the final time
  const addXp = (amount) => {
    addXpQueueRef.current += amount;
  };

  const processXpQueue = (prevState) => {
    if (addXpQueueRef.current === 0) return prevState;
    
    let newXp = prevState.xp + addXpQueueRef.current;
    addXpQueueRef.current = 0; // Clear the queue 
    const xpToNext = 500;
    const newLevel = Math.floor(newXp / xpToNext) + 1;
    
    if (newLevel > prevState.level) {
      showToast(`🎉 Level Up! Hero Lv.${newLevel}`);
    }
    
    return {
      ...prevState,
      xp: newXp,
      level: newLevel
    };
  };

  const completeQuest = (id) => {
    updateTimestamp();
    let questXp = 0;
    let questStat = "";
    let isFirstToday = false;
    let currentStreak = state.streak;
    
    setState(prev => {
      const quest = prev.quests.find(q => q.id === id);
      if (!quest || quest.done) return prev;
      
      questXp = quest.xp;
      questStat = quest.stat;

      if (!prev.firstQuestToday) {
        isFirstToday = true;
      }

      const newQuests = prev.quests.map(q => q.id === id ? { ...q, done: true } : q);
      const newStats = { ...prev.stats, [quest.stat]: Math.min(100, (prev.stats[quest.stat] || 0) + 8) };

      if (questXp > 0) {
        let totalXp = questXp;
        
        if (isFirstToday) {
          totalXp += 25;
          setTimeout(() => showToast(`🌅 EARLY BIRD BONUS! You started — that's the hardest part. +25 XP`), 1000);
        }
        
        addXp(totalXp);
  
        if (!isFirstToday) {
          showToast(`+${questXp} XP! ${questStat.toUpperCase()} ↑`);
        }
      }

      const stateWithProcessedStats = { 
        ...prev, 
        quests: newQuests, 
        stats: newStats, 
        firstQuestToday: true
      };

      return processXpQueue(stateWithProcessedStats);
    });
  };

  const logAction = (text, statKey, statInfo) => {
    if (!text.trim()) return;
    updateTimestamp();
    
    const roll = Math.random();
    let multiplier = 1;
    let dropType = "normal";
    
    if (roll > 0.90) { 
      multiplier = 3; 
      dropType = "legendary"; 
    } else if (roll > 0.70) { 
      multiplier = 2; 
      dropType = "critical"; 
    }
    
    // Base XP is 10-40 (since Random*30 is 0-29.99, floor makes it 0-29, +10 makes it 10-39. Or 10-40 depending on exact bounds. We'll stick strictly to requested: floor(random * 30 + 10))
    const xpGain = Math.floor((Math.random() * 30 + 10) * multiplier);
    
    setState(prev => {
      const newEntry = { id: Date.now(), time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), text: `${text} +${xpGain} ${statInfo.label} XP`, emoji: statInfo.emoji, color: statInfo.color, xp: xpGain };
      const newFeed = [newEntry, ...prev.feed].slice(0, 50);
      const newStats = { ...prev.stats, [statKey]: Math.min(100, (prev.stats[statKey] || 0) + 5) }; // stat boundaries
      
      addXp(xpGain);
      
      if (dropType === "legendary") {
        showToast(`💎 LEGENDARY DROP! +${xpGain} XP!`);
      } else if (dropType === "critical") {
        showToast(`⚡ CRITICAL HIT! +${xpGain} XP!`);
      } else {
        showToast(`Logged! +${xpGain} XP`);
      }

      const partialState = { ...prev, feed: newFeed, stats: newStats };
      return processXpQueue(partialState);
    });
  };

  const toggleMercyRule = () => {
    setState(prev => ({ ...prev, mercyRule: !prev.mercyRule }));
  };

  const setDailyIntention = (text) => {
    setState(prev => ({ ...prev, dailyIntention: text }));
  };

  const saveReflection = (reflection) => {
    if (!reflection.trim()) return;
    updateTimestamp();
    addXp(50);
    
    setState(prev => {
      const newState = {
        ...prev,
        stats: { ...prev.stats, wisdom: Math.min(100, (prev.stats.wisdom || 0) + 5) }
      };
      
      if (!prev.mysteryQuestUnlocked) {
        const mysteryQuest = { ...MYSTERY_QUESTS[Math.floor(Math.random() * MYSTERY_QUESTS.length)], id: Date.now() };
        newState.mysteryQuestUnlocked = true;
        newState.quests = [...prev.quests, mysteryQuest];
        mysteryJustUnlockedRef.current = true;
      }
      
      return processXpQueue(newState);
    });

    if (mysteryJustUnlockedRef.current) {
      showToast("🔮 Your reflection unlocked a secret quest!");
      mysteryJustUnlockedRef.current = false;
    } else {
      showToast("Reflection saved! +50 WIS XP 📖");
    }
  };

  // Computed Values
  const hoursSinceLastActive = getHoursDiff(state.lastActiveTimestamp);
  const isStreakAtRisk = hoursSinceLastActive > 20 && state.streak > 0;
  
  const dailyCompletionPct = state.quests.length > 0 
    ? (state.quests.filter(q => q.done).length / state.quests.length) * 100 
    : 0;
    
  // Next milestone boundary (e.g., if xp is 140, next milestone is 200)
  const nextMilestone = Math.ceil((state.xp + 1) / 100) * 100;

  // Identity Title
  let heroTitle = "The Awakening Hero";
  const { strength, wisdom, social, vitality, focus } = state.stats;
  const maxStat = Math.max(strength, wisdom, social, vitality, focus);
  
  if (maxStat > 10) { 
    if (maxStat === strength) heroTitle = "The Iron Forger";
    else if (maxStat === wisdom) heroTitle = "The Awakened Sage";
    else if (maxStat === social) heroTitle = "The Guild Master";
    else if (maxStat === vitality) heroTitle = "The Balanced One";
    else if (maxStat === focus) heroTitle = "The Deep Worker";
  }

  return {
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
  };
}
