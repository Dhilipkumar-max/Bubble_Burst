/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Badge } from '../types';
import { X, Award, Info } from 'lucide-react';
import { audio } from '../utils/audio';

interface BadgeBookProps {
  badges: Badge[];
  voiceOn: boolean;
  onClose: () => void;
}

export const BadgeBook: React.FC<BadgeBookProps> = ({
  badges,
  voiceOn,
  onClose,
}) => {
  const handleBadgeClick = (badge: Badge) => {
    if (!badge.unlocked) {
      if (audio.soundEnabled) audio.playPop();
      if (voiceOn) {
        audio.speakEncouragement(`Keep popping bubbles to unlock the ${badge.title} badge!`);
      }
      return;
    }

    if (audio.soundEnabled) audio.playChime();
    
    if (voiceOn) {
      audio.speakEncouragement(`You unlocked the ${badge.title} badge! ${badge.description}`);
    }
  };

  const unlockedCount = badges.filter(b => b.unlocked).length;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        id="badge-book-container"
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-4 border-pastel-purple transform transition-all duration-300 max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              🏆 Your Badges
            </h2>
            <p className="text-sm text-purple-600 font-semibold mt-0.5">
              Unlocked: {unlockedCount} of {badges.length}
            </p>
          </div>
          <button
            id="close-badge-book-btn"
            onClick={onClose}
            className="p-3 bg-purple-50 hover:bg-purple-100 text-purple-600 rounded-full transition-colors active:scale-95 cursor-pointer"
            aria-label="Close Badge Book"
            style={{ minWidth: '44px', minHeight: '44px' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Instructions */}
        <div className="bg-purple-50 p-3 rounded-2xl flex items-center gap-2 border border-purple-100 text-xs text-purple-700 mb-4 flex-shrink-0">
          <Info size={16} className="text-purple-500 flex-shrink-0" />
          <span>Tap on any unlocked badge to hear its special story!</span>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto p-1 flex-grow scrollbar-thin">
          {badges.map((badge) => (
            <button
              key={badge.id}
              id={`badge-item-${badge.id}`}
              onClick={() => handleBadgeClick(badge)}
              className={`p-4 rounded-2xl flex flex-col items-center text-center transition-all cursor-pointer relative ${
                badge.unlocked
                  ? 'bg-purple-50 border-2 border-purple-300 hover:bg-purple-100/50 shadow-md active:scale-95 hover:scale-[1.02]'
                  : 'bg-gray-100 border-2 border-dashed border-gray-300 opacity-60 hover:opacity-80'
              }`}
              style={{ minHeight: '120px' }}
            >
              {/* Badge Icon */}
              <div 
                className={`text-4xl mb-2 select-none filter drop-shadow-sm transition-transform duration-300 ${
                  badge.unlocked ? 'animate-pulse scale-110' : 'grayscale'
                }`}
              >
                {badge.icon}
              </div>

              {/* Badge Name */}
              <div className="font-bold text-xs sm:text-sm text-gray-800 line-clamp-1 mb-1">
                {badge.title}
              </div>

              {/* Badge State label */}
              {badge.unlocked ? (
                <span className="text-[10px] text-green-600 bg-green-100 px-2 py-0.5 rounded-full font-semibold">
                  Unlocked!
                </span>
              ) : (
                <span className="text-[10px] text-gray-400 font-semibold">
                  Locked
                </span>
              )}

              {/* Shine effect for unlocked */}
              {badge.unlocked && (
                <div className="absolute top-1 right-1 text-yellow-500 animate-spin text-[10px]">
                  ✨
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-center flex-shrink-0">
          <button
            id="badge-book-done-btn"
            onClick={onClose}
            className="px-8 py-3 bg-pastel-purple/80 hover:bg-pastel-purple text-purple-900 font-bold rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer"
            style={{ minWidth: '150px', minHeight: '44px' }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
