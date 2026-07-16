/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GameSettings } from '../types';
import { X, Volume2, VolumeX, Music, Moon, Sun, ShieldAlert, Speech, Eye } from 'lucide-react';
import { audio } from '../utils/audio';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (settings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onClose,
}) => {
  const toggleSound = () => {
    const next = !settings.soundOn;
    audio.soundEnabled = next;
    onChange({ ...settings, soundOn: next });
    if (next) audio.playChime();
  };

  const toggleMusic = () => {
    const next = !settings.musicOn;
    audio.musicEnabled = next;
    onChange({ ...settings, musicOn: next });
    if (next) {
      audio.startBackgroundMusic();
    } else {
      audio.stopBackgroundMusic();
    }
  };

  const toggleVoice = () => {
    const next = !settings.voiceOn;
    audio.voiceEnabled = next;
    onChange({ ...settings, voiceOn: next });
    if (next) {
      audio.speakEncouragement("Voice is on! Great job!");
    }
  };

  const setSpeed = (speed: 'very-slow' | 'slow') => {
    onChange({ ...settings, speed });
    if (settings.soundOn) audio.playPop();
  };

  const setSize = (size: 'large' | 'extra-large') => {
    onChange({ ...settings, size });
    if (settings.soundOn) audio.playPop();
  };

  const toggleTheme = () => {
    const nextTheme = settings.theme === 'day' ? 'night' : 'day';
    onChange({ ...settings, theme: nextTheme });
    if (settings.soundOn) audio.playChime();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div 
        id="settings-card"
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-4 border-pastel-blue transform transition-all duration-300 animate-gentle"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            ⚙️ Game Settings
          </h2>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-3 bg-red-100 hover:bg-red-200 text-red-500 rounded-full transition-colors active:scale-95 cursor-pointer"
            aria-label="Close Settings"
            style={{ minWidth: '44px', minHeight: '44px' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Settings Body */}
        <div className="space-y-6">
          {/* Sounds and Speech */}
          <div>
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider block mb-3">
              🔊 Sounds & Music
            </span>
            <div className="grid grid-cols-1 gap-3">
              {/* Sound FX Toggle */}
              <button
                id="toggle-sound-btn"
                onClick={toggleSound}
                className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all active:scale-98 text-left cursor-pointer ${
                  settings.soundOn
                    ? 'bg-pastel-green/20 border-pastel-green text-green-700 font-bold'
                    : 'bg-gray-100 border-gray-200 text-gray-500'
                }`}
                style={{ minHeight: '48px' }}
              >
                <div className="flex items-center gap-3">
                  {settings.soundOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
                  <span>Sound Effects (Pops)</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 ${settings.soundOn ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-md transform duration-200 ${settings.soundOn ? 'translate-x-6' : ''}`} />
                </div>
              </button>

              {/* Music Toggle */}
              <button
                id="toggle-music-btn"
                onClick={toggleMusic}
                className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all active:scale-98 text-left cursor-pointer ${
                  settings.musicOn
                    ? 'bg-pastel-blue/30 border-pastel-blue text-blue-700 font-bold'
                    : 'bg-gray-100 border-gray-200 text-gray-500'
                }`}
                style={{ minHeight: '48px' }}
              >
                <div className="flex items-center gap-3">
                  <Music size={24} />
                  <span>Relaxing Music</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 ${settings.musicOn ? 'bg-blue-500' : 'bg-gray-300'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-md transform duration-200 ${settings.musicOn ? 'translate-x-6' : ''}`} />
                </div>
              </button>

              {/* Voice Encouragement Toggle */}
              <button
                id="toggle-voice-btn"
                onClick={toggleVoice}
                className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all active:scale-98 text-left cursor-pointer ${
                  settings.voiceOn
                    ? 'bg-pastel-purple/30 border-pastel-purple text-purple-700 font-bold'
                    : 'bg-gray-100 border-gray-200 text-gray-500'
                }`}
                style={{ minHeight: '48px' }}
              >
                <div className="flex items-center gap-3">
                  <Speech size={24} />
                  <span>Friendly Voice Helper</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 ${settings.voiceOn ? 'bg-purple-500' : 'bg-gray-300'}`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-md transform duration-200 ${settings.voiceOn ? 'translate-x-6' : ''}`} />
                </div>
              </button>
            </div>
          </div>

          {/* Bubble Settings */}
          <div>
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider block mb-3">
              🫧 Bubble Controls
            </span>
            
            {/* Speed Selector */}
            <div className="mb-4">
              <span className="text-sm font-medium text-gray-600 block mb-2">Float Speed</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  id="speed-very-slow-btn"
                  onClick={() => setSpeed('very-slow')}
                  className={`p-3 rounded-xl border-2 font-bold text-center transition-all cursor-pointer ${
                    settings.speed === 'very-slow'
                      ? 'bg-pastel-yellow border-amber-400 text-amber-800'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                  style={{ minHeight: '44px' }}
                >
                  🐢 Very Slow
                </button>
                <button
                  id="speed-slow-btn"
                  onClick={() => setSpeed('slow')}
                  className={`p-3 rounded-xl border-2 font-bold text-center transition-all cursor-pointer ${
                    settings.speed === 'slow'
                      ? 'bg-pastel-blue border-blue-400 text-blue-800'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                  style={{ minHeight: '44px' }}
                >
                  🎈 Slow
                </button>
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <span className="text-sm font-medium text-gray-600 block mb-2">Bubble Size</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  id="size-large-btn"
                  onClick={() => setSize('large')}
                  className={`p-3 rounded-xl border-2 font-bold text-center transition-all cursor-pointer ${
                    settings.size === 'large'
                      ? 'bg-pastel-orange/40 border-pastel-orange text-orange-800'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                  style={{ minHeight: '44px' }}
                >
                  🔘 Large
                </button>
                <button
                  id="size-extra-large-btn"
                  onClick={() => setSize('extra-large')}
                  className={`p-3 rounded-xl border-2 font-bold text-center transition-all cursor-pointer ${
                    settings.size === 'extra-large'
                      ? 'bg-pastel-pink/40 border-pastel-pink text-pink-800'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                  style={{ minHeight: '44px' }}
                >
                  🔵 Extra Large
                </button>
              </div>
            </div>
          </div>

          {/* Theme Settings */}
          <div>
            <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider block mb-3">
              🎨 Look & Feel
            </span>
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all active:scale-98 cursor-pointer ${
                settings.theme === 'day'
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-slate-900 border-slate-700 text-slate-100'
              }`}
              style={{ minHeight: '48px' }}
            >
              <div className="flex items-center gap-3 font-bold">
                {settings.theme === 'day' ? <Sun className="text-amber-500" /> : <Moon className="text-indigo-400" />}
                <span>{settings.theme === 'day' ? 'Day Sky (Bright)' : 'Night Sky (Cozy)'}</span>
              </div>
              <span className="text-xs font-semibold px-2 py-1 bg-white/40 dark:bg-black/40 rounded-lg">
                Toggle
              </span>
            </button>
          </div>
        </div>

        {/* Sensory Safe Notice */}
        <div className="mt-6 p-3 bg-blue-50 rounded-xl flex items-start gap-2.5 border border-blue-100 text-xs text-blue-700">
          <Eye size={18} className="flex-shrink-0 mt-0.5" />
          <p>
            Designed with autism safety in mind. Sound volumes are limited, flash animations are disabled, and colors are chosen to be sensory-relaxing.
          </p>
        </div>
      </div>
    </div>
  );
};
