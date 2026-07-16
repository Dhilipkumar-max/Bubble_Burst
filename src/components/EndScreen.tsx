/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Badge } from '../types';
import { Home, RotateCcw, Award, Star } from 'lucide-react';
import { audio } from '../utils/audio';

interface EndScreenProps {
  totalBubblesPopped: number;
  totalStarsEarned: number;
  unlockedBadges: Badge[];
  onPlayAgain: () => void;
  onHome: () => void;
  voiceOn: boolean;
}

export const EndScreen: React.FC<EndScreenProps> = ({
  totalBubblesPopped,
  totalStarsEarned,
  unlockedBadges,
  onPlayAgain,
  onHome,
  voiceOn,
}) => {
  // Voice reinforcement when entering end screen
  React.useEffect(() => {
    if (voiceOn) {
      audio.speakEncouragement(`Fantastic job, friend! You popped ${totalBubblesPopped} bubbles and earned ${totalStarsEarned} stars! You are amazing!`);
    }
    audio.playGentleApplause();
  }, [voiceOn, totalBubblesPopped, totalStarsEarned]);

  // Find the highest unlocked badge to showcase
  const showcasedBadge = unlockedBadges.length > 0 
    ? unlockedBadges[unlockedBadges.length - 1] 
    : { title: 'Bubble Hero', icon: '🫧', description: 'Popping bubbles like a champ!' };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-6 select-none overflow-hidden bg-gradient-to-b from-[#EAF8FF] to-[#D1F0FF]">
      
      {/* Tiny soft clouds moving around */}
      <div className="absolute top-12 left-10 opacity-30 select-none pointer-events-none animate-sway">☁️</div>
      <div className="absolute top-48 right-10 opacity-20 select-none pointer-events-none animate-sway" style={{ animationDelay: '1.5s' }}>☁️</div>

      {/* Main celebration card */}
      <div className="flex-grow flex flex-col items-center justify-center max-w-md w-full z-10 my-4 text-center">
        
        {/* Colorful Title Banner */}
        <div className="mb-6 animate-bounce">
          <span className="text-6xl sm:text-7xl">🎉</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-blue-800 drop-shadow-xs mb-1">
          Fantastic!
        </h1>
        <p className="text-purple-600 font-bold text-lg mb-6">
          You did a wonderful job playing today!
        </p>

        {/* Scoring Stats Container */}
        <div className="bg-white rounded-3xl p-6 shadow-xl border-4 border-pastel-blue w-full mb-6 space-y-4">
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-500 font-bold text-lg">🫧 Bubbles Popped</span>
            <span className="text-blue-600 font-black text-2xl">{totalBubblesPopped}</span>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <span className="text-gray-500 font-bold text-lg">⭐ Stars Earned</span>
            <span className="text-amber-500 font-black text-2xl flex items-center gap-1.5">
              <Star className="fill-amber-400 text-amber-400 animate-pulse" size={24} />
              {totalStarsEarned}
            </span>
          </div>

          {/* Showcased Badge Panel */}
          <div className="bg-purple-50 rounded-2xl p-4 border border-pastel-purple flex items-center gap-4">
            <div className="text-5xl select-none animate-pulse">
              {showcasedBadge.icon}
            </div>
            <div className="text-left">
              <span className="text-[10px] text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Featured Badge
              </span>
              <h4 className="font-extrabold text-gray-800 text-base mt-0.5">
                {showcasedBadge.title}
              </h4>
              <p className="text-xs text-gray-500 font-medium leading-tight mt-0.5">
                {showcasedBadge.description}
              </p>
            </div>
          </div>
        </div>

        {/* Small warm message */}
        <p className="text-xs text-blue-700/60 font-semibold max-w-xs leading-relaxed">
          Remember, there are no timers and no losing here. You can play and pop whenever you want!
        </p>
      </div>

      {/* Buttons Rail */}
      <div className="w-full max-w-md flex flex-col gap-3 z-10 mb-6">
        
        {/* Play Again Button */}
        <button
          id="end-play-again-btn"
          onClick={() => {
            if (audio.soundEnabled) audio.playChime();
            onPlayAgain();
          }}
          className="w-full py-4 bg-gradient-to-r from-pastel-green to-green-400 hover:from-green-300 hover:to-green-500 text-green-950 font-black text-2xl rounded-2xl shadow-md border-b-4 border-green-600 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
          style={{ minHeight: '52px' }}
        >
          <RotateCcw size={24} />
          Play Again
        </button>

        {/* Return to Home Button */}
        <button
          id="end-home-btn"
          onClick={onHome}
          className="w-full py-4 bg-white hover:bg-gray-50 text-gray-700 font-bold text-lg rounded-2xl border-2 border-pastel-blue transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          style={{ minHeight: '48px' }}
        >
          <Home size={20} className="text-blue-500" />
          Home Menu
        </button>
      </div>

    </div>
  );
};
