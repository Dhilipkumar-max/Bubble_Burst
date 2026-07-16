/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameSettings, Badge } from '../types';
import { Volume2, VolumeX, Settings, Award, Flame, Play } from 'lucide-react';
import { audio } from '../utils/audio';

interface HomeScreenProps {
  settings: GameSettings;
  badges: Badge[];
  streak: number;
  bestScore: number;
  onStartGame: () => void;
  onOpenSettings: () => void;
  onOpenBadges: () => void;
  onChangeSettings: (settings: GameSettings) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  badges,
  streak,
  bestScore,
  onStartGame,
  onOpenSettings,
  onOpenBadges,
  onChangeSettings,
}) => {
  const [cloudBlinking, setCloudBlinking] = useState(false);
  const [cloudGiggle, setCloudGiggle] = useState(false);

  // Cloud blink timer to make the illustration feel alive
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setCloudBlinking(true);
      setTimeout(() => setCloudBlinking(false), 200);
    }, 4000);
    return () => clearInterval(blinkInterval);
  }, []);

  const handleCloudClick = () => {
    setCloudGiggle(true);
    if (settings.soundOn) audio.playChime();
    if (settings.voiceOn) {
      const msgs = [
        "Hello friend! Let's pop some bubbles!",
        "I love bubbles! Do you want to play?",
        "You make me happy!",
        "You are amazing!"
      ];
      audio.speakEncouragement(msgs[Math.floor(Math.random() * msgs.length)]);
    }
    setTimeout(() => setCloudGiggle(false), 800);
  };

  const handleQuickMusicToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMusic = !settings.musicOn;
    onChangeSettings({ ...settings, musicOn: nextMusic });
    audio.musicEnabled = nextMusic;
    if (nextMusic) {
      audio.startBackgroundMusic();
    } else {
      audio.stopBackgroundMusic();
    }
  };

  const handleQuickSoundToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextSound = !settings.soundOn;
    onChangeSettings({ ...settings, soundOn: nextSound });
    audio.soundEnabled = nextSound;
    if (nextSound) audio.playChime();
  };

  const unlockedBadgesCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-6 select-none overflow-hidden">
      
      {/* Top Controls Rail */}
      <div className="w-full max-w-lg flex justify-between items-center z-10">
        {/* Streak Indicator */}
        <div 
          className="bg-white/80 backdrop-blur-xs px-4 py-2 rounded-2xl flex items-center gap-2 border-2 border-orange-200 shadow-xs cursor-pointer active:scale-95 transition-all"
          title="Daily Pop Streak"
          onClick={() => {
            if (settings.soundOn) audio.playChime();
            if (settings.voiceOn) audio.speakEncouragement(`Awesome! You have a ${streak} day play streak! Keep it up!`);
          }}
        >
          <Flame className="text-orange-500 fill-orange-500" size={24} />
          <span className="font-bold text-gray-800 text-sm">{streak} Day Streak</span>
        </div>

        {/* Quick Toggles */}
        <div className="flex gap-2">
          {/* Quick Sound Toggle */}
          <button
            id="quick-sound-toggle-btn"
            onClick={handleQuickSoundToggle}
            className={`p-3 rounded-2xl border-2 transition-all active:scale-90 cursor-pointer shadow-xs ${
              settings.soundOn 
                ? 'bg-white hover:bg-gray-50 border-pastel-blue text-blue-600' 
                : 'bg-gray-100 border-gray-200 text-gray-400'
            }`}
            style={{ minWidth: '44px', minHeight: '44px' }}
            title={settings.soundOn ? "Turn Sound FX Off" : "Turn Sound FX On"}
          >
            {settings.soundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>

          {/* Quick Music Toggle */}
          <button
            id="quick-music-toggle-btn"
            onClick={handleQuickMusicToggle}
            className={`p-3 rounded-2xl border-2 transition-all active:scale-90 cursor-pointer shadow-xs ${
              settings.musicOn 
                ? 'bg-white hover:bg-gray-50 border-pastel-green text-green-600' 
                : 'bg-gray-100 border-gray-200 text-gray-400'
            }`}
            style={{ minWidth: '44px', minHeight: '44px' }}
            title={settings.musicOn ? "Turn Music Off" : "Turn Music On"}
          >
            <span className="relative flex items-center justify-center">
              🎵
              {!settings.musicOn && (
                <span className="absolute w-5 h-0.5 bg-gray-400 rotate-45" />
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Main Illustration and Title Area */}
      <div className="flex-grow flex flex-col items-center justify-center gap-6 max-w-lg z-10 my-4">
        {/* App Title */}
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-blue-800 drop-shadow-xs flex items-center justify-center gap-2">
            <span className="animate-bounce inline-block">🫧</span>
            Bubble Pop Adventure
          </h1>
          <p className="text-sm sm:text-base text-blue-600/80 font-semibold mt-1">
            Pop, play, and smile!
          </p>
        </div>

        {/* Smiling Cloud Illustration (SVG) */}
        <div 
          onClick={handleCloudClick}
          className={`relative cursor-pointer transition-transform duration-500 hover:scale-105 active:scale-95 ${
            cloudGiggle ? 'animate-bounce scale-110' : ''
          }`}
          title="Tap me to say hello!"
        >
          <svg
            className="w-48 h-48 drop-shadow-md select-none"
            viewBox="0 0 200 150"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Soft pink blush under the cloud */}
            <circle cx="55" cy="110" r="14" fill="#FFC6E5" opacity="0.8" />
            <circle cx="145" cy="110" r="14" fill="#FFC6E5" opacity="0.8" />

            {/* Cloud Body - layered for depth */}
            <path
              d="M50 120C33.4315 120 20 106.569 20 90C20 76.5188 28.9242 65.1166 41.2585 61.4285C40.4357 58.4552 40 55.2811 40 52C40 31.0132 57.0132 14 78 14C93.4449 14 106.746 23.2127 112.597 36.4251C117.818 31.6961 124.717 28.8 132.3 28.8C148.869 28.8 162.3 42.2315 162.3 58.8C162.3 59.9535 162.235 61.0917 162.109 62.2105C172.585 66.8614 180 77.5684 180 90C180 106.569 166.569 120 150 120H50Z"
              fill="white"
            />
            {/* Inner highlights */}
            <path
              d="M48 112C36.9543 112 28 103.046 28 92C28 83.0125 33.9495 75.4137 42.1723 72.955C41.4082 70.9728 41 68.8344 41 66.6C41 52.5168 52.4168 41.1 66.5 41.1C76.8624 41.1 85.7871 47.2801 89.7132 56.126C93.2163 52.9734 97.8465 51 102.93 51C114.045 51 123.07 60.0249 123.07 71.14C123.07 71.912 123.026 72.673 122.941 73.42C129.96 76.52 135 83.66 135 92C135 103.046 126.054 112 115 112H48Z"
              fill="#F4F9FF"
            />

            {/* Kawaii Eyes */}
            {cloudBlinking ? (
              // Blink state (flat lines)
              <>
                <line x1="60" y1="85" x2="74" y2="85" stroke="#4A5568" strokeWidth="5" strokeLinecap="round" />
                <line x1="126" y1="85" x2="140" y2="85" stroke="#4A5568" strokeWidth="5" strokeLinecap="round" />
              </>
            ) : (
              // Open cheerful circular eyes
              <>
                <circle cx="67" cy="85" r="7" fill="#4A5568" />
                <circle cx="65" cy="83" r="2.5" fill="white" /> {/* eye shine */}
                <circle cx="133" cy="85" r="7" fill="#4A5568" />
                <circle cx="131" cy="83" r="2.5" fill="white" /> {/* eye shine */}
              </>
            )}

            {/* Sweet blushing cheeks */}
            <circle cx="50" cy="95" r="6" fill="#FFA7D1" opacity="0.6" />
            <circle cx="150" cy="95" r="6" fill="#FFA7D1" opacity="0.6" />

            {/* Giggly mouth */}
            <path
              d="M90 92C90 98.6274 94.4772 104 100 104C105.523 104 110 98.6274 110 92"
              stroke="#4A5568"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Floating Bubble/Sparkle around the cloud */}
          <span className="absolute -top-1 -right-4 text-3xl animate-bounce" style={{ animationDelay: '1s' }}>✨</span>
          <span className="absolute -bottom-2 -left-6 text-4xl animate-bounce" style={{ animationDelay: '0.3s' }}>🫧</span>
        </div>

        {/* Best Score Label */}
        {bestScore > 0 && (
          <div className="text-xs text-blue-700/70 font-semibold uppercase tracking-wider bg-blue-100/40 px-3 py-1 rounded-full">
            🏆 Personal Best: {bestScore} stars
          </div>
        )}
      </div>

      {/* Action Buttons Rail */}
      <div className="w-full max-w-lg flex flex-col gap-4 items-center z-10 mb-6">
        
        {/* Play Button - Gigantic, bouncy and pink/blue */}
        <button
          id="play-game-btn"
          onClick={() => {
            if (settings.soundOn) audio.playChime();
            onStartGame();
          }}
          className="w-full py-5 px-8 bg-gradient-to-r from-[#6EC6FF] to-[#39A9FF] hover:from-[#56B9FF] hover:to-[#1899FF] text-white text-3xl font-black rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 border-b-6 border-[#1B89DF] cursor-pointer"
          style={{ minHeight: '64px' }}
        >
          <Play size={36} fill="white" className="ml-1" />
          PLAY GAME
        </button>

        {/* Settings & Badges Row */}
        <div className="grid grid-cols-2 gap-4 w-full">
          {/* Settings Button */}
          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            className="py-4 px-6 bg-white hover:bg-gray-50 text-gray-700 font-bold text-lg rounded-2xl border-2 border-pastel-blue shadow-xs flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
            style={{ minHeight: '48px' }}
          >
            <Settings size={22} className="text-blue-500 animate-spin" style={{ animationDuration: '8s' }} />
            Settings
          </button>

          {/* Badges Book Button */}
          <button
            id="open-badges-btn"
            onClick={onOpenBadges}
            className="py-4 px-6 bg-[#DCC6FF]/30 hover:bg-[#DCC6FF]/40 text-purple-800 font-bold text-lg rounded-2xl border-2 border-pastel-purple shadow-xs flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer relative"
            style={{ minHeight: '48px' }}
          >
            <Award size={22} className="text-purple-600" />
            Badges
            {unlockedBadgesCount > 0 && (
              <span className="absolute -top-2.5 -right-2.5 bg-purple-600 text-white text-xs font-black rounded-full h-6 w-6 flex items-center justify-center border-2 border-white shadow-md">
                {unlockedBadgesCount}
              </span>
            )}
          </button>
        </div>
      </div>

    </div>
  );
};
