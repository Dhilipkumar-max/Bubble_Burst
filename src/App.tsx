/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { GameSettings, Badge } from './types';
import { HomeScreen } from './components/HomeScreen';
import { GameScreen } from './components/GameScreen';
import { EndScreen } from './components/EndScreen';
import { SettingsModal } from './components/SettingsModal';
import { BadgeBook } from './components/BadgeBook';
import { INITIAL_BADGES } from './utils/badges';
import { audio } from './utils/audio';

const STORAGE_SETTINGS_KEY = 'bubble-pop-settings';
const STORAGE_BADGES_KEY = 'bubble-pop-badges';
const STORAGE_STREAK_KEY = 'bubble-pop-streak';
const STORAGE_LAST_PLAY_KEY = 'bubble-pop-last-play';
const STORAGE_BEST_SCORE_KEY = 'bubble-pop-best-score';

export default function App() {
  // Screen Router state
  const [currentScreen, setCurrentScreen] = useState<'home' | 'playing' | 'end'>('home');

  // Modal display states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBadgesOpen, setIsBadgesOpen] = useState(false);

  // Statistics & Progress
  const [totalStars, setTotalStars] = useState(0);
  const [totalPopped, setTotalPopped] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [streak, setStreak] = useState(1);

  // Core Game Settings
  const [settings, setSettings] = useState<GameSettings>({
    musicOn: false,
    soundOn: true,
    voiceOn: false,
    speed: 'slow',
    size: 'large',
    theme: 'day',
  });

  // Badge list state
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);

  // 1. Load initial states from LocalStorage on mount
  useEffect(() => {
    // A. Settings
    const savedSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        audio.soundEnabled = parsed.soundOn;
        audio.musicEnabled = parsed.musicOn;
        audio.voiceEnabled = parsed.voiceOn;
      } catch (e) {
        console.warn("Failed to parse settings:", e);
      }
    }

    // B. Best Score
    const savedBestScore = localStorage.getItem(STORAGE_BEST_SCORE_KEY);
    if (savedBestScore) {
      setBestScore(parseInt(savedBestScore, 10) || 0);
    }

    // C. Badges List
    const savedBadges = localStorage.getItem(STORAGE_BADGES_KEY);
    if (savedBadges) {
      try {
        const parsed = JSON.parse(savedBadges) as Badge[];
        // Merge with initial badges list to incorporate any newly added badge definitions in code
        const merged = INITIAL_BADGES.map((initial) => {
          const found = parsed.find((p) => p.id === initial.id);
          return found ? { ...initial, unlocked: found.unlocked, unlockedAt: found.unlockedAt } : initial;
        });
        setBadges(merged);
      } catch (e) {
        console.warn("Failed to parse badges:", e);
      }
    }

    // D. Daily Streak Tracker
    calculateDailyStreak();

    // E. Initialize Speech Voice synthesis loading trigger
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  // 2. Daily Streak Calculation Logic
  const calculateDailyStreak = () => {
    const todayStr = new Date().toISOString().split('T')[0]; // Format: "YYYY-MM-DD"
    const lastPlayStr = localStorage.getItem(STORAGE_LAST_PLAY_KEY);
    const savedStreak = localStorage.getItem(STORAGE_STREAK_KEY);
    
    let currentStreakCount = parseInt(savedStreak || '1', 10) || 1;

    if (!lastPlayStr) {
      // First play ever
      localStorage.setItem(STORAGE_LAST_PLAY_KEY, todayStr);
      localStorage.setItem(STORAGE_STREAK_KEY, '1');
      setStreak(1);
    } else if (lastPlayStr === todayStr) {
      // Already played today, maintain current streak
      setStreak(currentStreakCount);
    } else {
      const lastPlayDate = new Date(lastPlayStr);
      const todayDate = new Date(todayStr);
      
      // Calculate day difference
      const diffTime = Math.abs(todayDate.getTime() - lastPlayDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Played yesterday, increment streak
        currentStreakCount += 1;
        localStorage.setItem(STORAGE_STREAK_KEY, currentStreakCount.toString());
        setStreak(currentStreakCount);
        
        // Unlock Streak badge!
        setTimeout(() => {
          unlockBadge('streak-starter');
        }, 1000);
      } else {
        // Streak broken, reset to 1
        localStorage.setItem(STORAGE_STREAK_KEY, '1');
        setStreak(1);
      }
      
      localStorage.setItem(STORAGE_LAST_PLAY_KEY, todayStr);
    }
  };

  // Helper to unlock achievement badges
  const unlockBadge = (id: string) => {
    setBadges((prevBadges) => {
      const alreadyUnlocked = prevBadges.find((b) => b.id === id)?.unlocked;
      if (alreadyUnlocked) return prevBadges;

      const nextBadges = prevBadges.map((b) => {
        if (b.id === id) {
          return { ...b, unlocked: true, unlockedAt: new Date().toISOString() };
        }
        return b;
      });

      // Save to storage
      localStorage.setItem(STORAGE_BADGES_KEY, JSON.stringify(nextBadges));
      return nextBadges;
    });
  };

  // Handle settings adjustments
  const handleSettingsChange = (newSettings: GameSettings) => {
    setSettings(newSettings);
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(newSettings));
  };

  // Play Game actions
  const handleStartGame = () => {
    setTotalStars(0);
    setTotalPopped(0);
    setCurrentScreen('playing');
    
    // Auto start music if enabled
    if (settings.musicOn) {
      audio.startBackgroundMusic();
    }
  };

  const handleStopGame = () => {
    // Game completed / end session
    setCurrentScreen('end');
    
    // Save high scores if beaten
    if (totalStars > bestScore) {
      setBestScore(totalStars);
      localStorage.setItem(STORAGE_BEST_SCORE_KEY, totalStars.toString());
    }
  };

  const handlePlayAgain = () => {
    setTotalStars(0);
    setTotalPopped(0);
    setCurrentScreen('playing');
  };

  const handleHome = () => {
    // If playing, save current high score
    if (currentScreen === 'playing' && totalStars > bestScore) {
      setBestScore(totalStars);
      localStorage.setItem(STORAGE_BEST_SCORE_KEY, totalStars.toString());
    }
    setCurrentScreen('home');
  };

  // Increment metrics in active play loop
  const handleAddStars = (amount: number) => {
    setTotalStars((prev) => prev + amount);
  };

  const handlePopBubbleCount = (amount: number) => {
    setTotalPopped((prev) => prev + amount);
  };

  // Active theme classes
  const themeClass = settings.theme === 'night' ? 'dark' : '';

  return (
    <div className={`w-screen h-screen ${themeClass} overflow-hidden font-sans relative select-none`}>
      {/* Decorative Floating Background Elements */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 select-none">
        {/* Soft glowing sun or cozy moon */}
        {settings.theme === 'day' ? (
          <div className="absolute top-10 right-10 w-24 h-24 rounded-full bg-amber-200/50 blur-xl animate-pulse" style={{ animationDuration: '6s' }} />
        ) : (
          <div className="absolute top-10 right-10 w-20 h-20 rounded-full bg-slate-100/30 blur-lg animate-pulse" style={{ animationDuration: '8s' }} />
        )}
      </div>

      {/* Screen Routing */}
      <div className="w-full h-full relative z-10">
        {currentScreen === 'home' && (
          <HomeScreen
            settings={settings}
            badges={badges}
            streak={streak}
            bestScore={bestScore}
            onStartGame={handleStartGame}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenBadges={() => setIsBadgesOpen(true)}
            onChangeSettings={handleSettingsChange}
          />
        )}

        {currentScreen === 'playing' && (
          <GameScreen
            settings={settings}
            badges={badges}
            onAddStars={handleAddStars}
            onPopBubbleCount={handlePopBubbleCount}
            onUnlockBadge={unlockBadge}
            onHome={handleStopGame} // routing to end celebration summary screen when clicked Home/Finish
          />
        )}

        {currentScreen === 'end' && (
          <EndScreen
            totalBubblesPopped={totalPopped}
            totalStarsEarned={totalStars}
            unlockedBadges={badges.filter((b) => b.unlocked)}
            onPlayAgain={handlePlayAgain}
            onHome={handleHome}
            voiceOn={settings.voiceOn}
          />
        )}
      </div>

      {/* Overlaid Modals */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onChange={handleSettingsChange}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isBadgesOpen && (
        <BadgeBook
          badges={badges}
          voiceOn={settings.voiceOn}
          onClose={() => setIsBadgesOpen(false)}
        />
      )}
    </div>
  );
}
