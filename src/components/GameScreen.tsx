/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GameSettings, Bubble, PopMessage, FlyingStar, Badge, BubbleType } from '../types';
import { Play, Pause, RotateCcw, Home, Maximize2, Minimize2, Award } from 'lucide-react';
import { audio } from '../utils/audio';

interface GameScreenProps {
  settings: GameSettings;
  badges: Badge[];
  onAddStars: (amount: number) => void;
  onPopBubbleCount: (amount: number) => void;
  onUnlockBadge: (id: string) => void;
  onHome: () => void;
}

const ENCOURAGING_MESSAGES = [
  "Great Job!",
  "Awesome!",
  "Fantastic!",
  "Wonderful!",
  "Nice Work!",
  "Keep Going!",
  "Excellent!",
  "Super!",
  "You Did It!",
  "Amazing!"
];

export const GameScreen: React.FC<GameScreenProps> = ({
  settings,
  badges,
  onAddStars,
  onPopBubbleCount,
  onUnlockBadge,
  onHome,
}) => {
  const [level, setLevel] = useState(1);
  const [levelStars, setLevelStars] = useState(0); // stars earned in current level
  const [levelProgress, setLevelProgress] = useState(0); // bubbles popped in current level
  const [totalStars, setTotalStars] = useState(0); // tracking local total stars in active game
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [popMessages, setPopMessages] = useState<PopMessage[]>([]);
  const [flyingStars, setFlyingStars] = useState<FlyingStar[]>([]);
  const [celebrationParticleBursts, setCelebrationParticleBursts] = useState<{ id: string; x: number; y: number; color: string }[]>([]);
  const [heartParticles, setHeartParticles] = useState<{ id: string; x: number; y: number; size: number; delay: number }[]>([]);
  
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLevelCleared, setShowLevelCleared] = useState(false);

  const arenaRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number | null>(null);

  // Sound & Speech Helpers
  const playPopSound = (type: BubbleType) => {
    if (type === 'golden') {
      audio.playGoldenPop();
    } else if (type === 'rainbow') {
      audio.playRainbowPop();
    } else if (type === 'heart') {
      audio.playHeartPop();
    } else {
      audio.playPop();
    }
  };

  const getLevelTarget = (lvl: number) => {
    if (lvl === 1) return 5;
    if (lvl === 2) return 8;
    if (lvl === 3) return 12;
    return 15; // Cap at 15 for level 4 and higher to prevent fatigue
  };

  // Speak when level completes
  useEffect(() => {
    if (showLevelCleared && settings.voiceOn) {
      audio.speakEncouragement(`Congratulations! You cleared Level ${level}! Amazing job!`);
    }
  }, [showLevelCleared, level, settings.voiceOn]);

  // Create a bubble with custom types
  const createBubble = (startY: number = -120): Bubble => {
    const id = Math.random().toString(36).substr(2, 9);
    
    // Choose bubble type with random probabilities
    // Golden: 5%, Heart: 10%, Rainbow: 10%, Normal: 75%
    const rand = Math.random();
    let type: BubbleType = 'normal';
    if (rand < 0.05) {
      type = 'golden';
    } else if (rand < 0.15) {
      type = 'heart';
    } else if (rand < 0.25) {
      type = 'rainbow';
    }

    // Set bubble dimensions based on size settings
    let sizeRange = { min: 70, max: 100 };
    if (settings.size === 'extra-large') {
      sizeRange = { min: 110, max: 150 };
    }
    const size = Math.floor(Math.random() * (sizeRange.max - sizeRange.min)) + sizeRange.min;

    // Set speed based on settings (Very Slow vs Slow)
    // Always incredibly gentle and non-stressful
    let speedFactor = settings.speed === 'very-slow' ? 0.35 : 0.65;
    const speed = (Math.random() * 0.4 + 0.6) * speedFactor;

    // Pastel colors mapped to normal bubbles
    const colors = ['#FFC6E5', '#A7D8FF', '#FFF4A3', '#B8F5B8', '#DCC6FF', '#FFD1A9'];
    const color = type === 'normal' ? colors[Math.floor(Math.random() * colors.length)] : '';

    return {
      id,
      x: Math.random() * 80 + 10, // Percent x-coordinate (between 10% and 90% width)
      y: startY,
      size,
      color,
      speed,
      type,
      wobbleSpeed: Math.random() * 2 + 1,
      wobbleAmount: Math.random() * 5 + 3,
      swaySpeed: Math.random() * 0.02 + 0.01,
      swayAmount: Math.random() * 30 + 15,
      angle: Math.random() * Math.PI * 2,
    };
  };

  // Populate initial screen with bubbles floating up
  useEffect(() => {
    // Generate initial bubbles scattered vertically so they don't spawn all at once
    const initialBubbles: Bubble[] = [];
    const count = getLevelTarget(level);
    for (let i = 0; i < count; i++) {
      // Scatter initial starting Y values from -100px down to -1000px
      initialBubbles.push(createBubble(Math.random() * -600 - 50));
    }
    setBubbles(initialBubbles);
    setLevelProgress(0);
    setLevelStars(0);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [level, settings.size, settings.speed]);

  // Main animation frame loop
  const animate = (time: number) => {
    if (previousTimeRef.current !== null && !isPaused && !showLevelCleared) {
      const delta = time - previousTimeRef.current;

      setBubbles((prevBubbles) => {
        // Update positions of existing bubbles
        const updated = prevBubbles.map((b) => {
          const nextY = b.y + b.speed * (delta / 16);
          const nextAngle = b.angle + b.swaySpeed * (delta / 16);
          return {
            ...b,
            y: nextY,
            angle: nextAngle,
          };
        });

        // Filter out bubbles that have floated entirely off the screen top
        // And spawn new replacements seamlessly to keep the screen active
        const visible = updated.filter((b) => {
          if (arenaRef.current) {
            const screenHeight = arenaRef.current.offsetHeight;
            return b.y < screenHeight + 150;
          }
          return true;
        });

        // Spawn replacement bubbles for those that floated away
        const missingCount = prevBubbles.length - visible.length;
        for (let i = 0; i < missingCount; i++) {
          visible.push(createBubble(-100));
        }

        return visible;
      });
    }

    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPaused, showLevelCleared, settings]);

  // Bubble tap action
  const handleBubblePop = (bubble: Bubble, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (isPaused || showLevelCleared) return;

    // 1. Play POP Sound corresponding to bubble type
    playPopSound(bubble.type);

    // 2. Determine star value
    const starValue = bubble.type === 'golden' ? 5 : 1;
    onAddStars(starValue);
    onPopBubbleCount(1);
    setLevelProgress((prev) => prev + 1);
    setLevelStars((prev) => prev + starValue);
    setTotalStars((prev) => prev + starValue);

    // 3. Remove popped bubble and instantly spawn a new one at the bottom
    setBubbles((prev) => {
      const filtered = prev.filter((b) => b.id !== bubble.id);
      return [...filtered, createBubble(-120)];
    });

    // 4. Create nice text and sparkle effect where bubble was popped
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const arenaRect = arenaRef.current?.getBoundingClientRect();
    const relativeX = arenaRect ? clientX - arenaRect.left : clientX;
    const relativeY = arenaRect ? clientY - arenaRect.top : clientY;

    // Spawn popping message
    const msgId = Math.random().toString();
    const encouragingText = ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
    const messageText = bubble.type === 'golden' ? `⭐ +5 Gold! ${encouragingText}` : `⭐ +1 ${encouragingText}`;
    
    // Voice encouragement
    if (settings.voiceOn && Math.random() < 0.35) {
      audio.speakEncouragement(encouragingText);
    }

    const colorClasses = {
      normal: 'text-blue-600',
      golden: 'text-amber-500 font-black',
      rainbow: 'text-purple-600 font-extrabold',
      heart: 'text-pink-600'
    };

    setPopMessages((prev) => [
      ...prev,
      {
        id: msgId,
        text: messageText,
        x: relativeX,
        y: relativeY,
        color: colorClasses[bubble.type],
      },
    ]);

    // Clean up pop messages after 1.5 seconds
    setTimeout(() => {
      setPopMessages((prev) => prev.filter((m) => m.id !== msgId));
    }, 1500);

    // 5. Generate fly star particles to animate up to the score
    const scoreElement = document.getElementById('stars-total-display');
    const scoreRect = scoreElement?.getBoundingClientRect();
    const targetX = scoreRect ? scoreRect.left + scoreRect.width / 2 : window.innerWidth - 80;
    const targetY = scoreRect ? scoreRect.top + scoreRect.height / 2 : 40;

    const starId = Math.random().toString();
    setFlyingStars((prev) => [
      ...prev,
      {
        id: starId,
        x: clientX,
        y: clientY,
        targetX,
        targetY,
        delay: 0,
      },
    ]);

    // Clean up flying stars
    setTimeout(() => {
      setFlyingStars((prev) => prev.filter((s) => s.id !== starId));
    }, 1000);

    // 6. Spawn circular ring burst and particle explosion
    const burstColor = bubble.type === 'golden' ? '#FBBF24' : bubble.type === 'rainbow' ? '#C084FC' : bubble.type === 'heart' ? '#F472B6' : bubble.color || '#6EC6FF';
    const burstId = Math.random().toString();
    setCelebrationParticleBursts((prev) => [
      ...prev,
      {
        id: burstId,
        x: relativeX,
        y: relativeY,
        color: burstColor
      }
    ]);
    setTimeout(() => {
      setCelebrationParticleBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 800);

    // 7. Special Badges and hearts triggers
    if (bubble.type === 'rainbow') {
      onUnlockBadge('rainbow-popper');
    } else if (bubble.type === 'golden') {
      onUnlockBadge('gold-finder');
    } else if (bubble.type === 'heart') {
      onUnlockBadge('heart-picker');
      // Spawn extra drifting love hearts!
      const heartCount = 6;
      const newHearts = Array.from({ length: heartCount }).map((_, i) => ({
        id: Math.random().toString(),
        x: relativeX + (Math.random() * 100 - 50),
        y: relativeY + (Math.random() * 100 - 50),
        size: Math.random() * 20 + 15,
        delay: i * 100,
      }));
      setHeartParticles((prev) => [...prev, ...newHearts]);
      setTimeout(() => {
        setHeartParticles((prev) => prev.filter((h) => !newHearts.some(nh => nh.id === h.id)));
      }, 2000);
    }

    // 8. 10-stars threshold celebration trigger
    const currentAbsoluteTotal = totalStars + starValue;
    if (currentAbsoluteTotal >= 10 && !badges.find(b => b.id === 'star-collector')?.unlocked) {
      onUnlockBadge('star-collector');
      triggerMajorStarCelebration(clientX, clientY);
    }

    // 9. Level cleared check
    const targetPopped = getLevelTarget(level);
    if (levelProgress + 1 >= targetPopped) {
      // Level Cleared celebration!
      setTimeout(() => {
        audio.playLevelUp();
        setShowLevelCleared(true);
        if (level >= 4) {
          onUnlockBadge('bubble-master');
        }
        onUnlockBadge('bubble-hero');
      }, 400);
    }
  };

  // Helper to trigger major celebratory elements
  const triggerMajorStarCelebration = (x: number, y: number) => {
    audio.playGentleApplause();
    if (settings.voiceOn) {
      audio.speakEncouragement("Fantastic! You've unlocked the Star Collector badge!");
    }
  };

  // Fullscreen support
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.warn("Fullscreen request failed:", err);
      });
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Advance level
  const handleNextLevel = () => {
    setShowLevelCleared(false);
    setLevel((prev) => prev + 1);
  };

  const activeTargetGoal = getLevelTarget(level);

  return (
    <div 
      className={`relative w-full h-full select-none overflow-hidden flex flex-col ${
        settings.theme === 'night' 
          ? 'bg-gradient-to-b from-[#1E293B] to-[#0F172A]' 
          : 'bg-gradient-to-b from-[#EAF8FF] to-[#D1F0FF]'
      }`}
    >
      
      {/* Dynamic Game Headbox */}
      <div className="w-full p-4 flex justify-between items-center z-20 flex-shrink-0 bg-white/40 dark:bg-black/20 backdrop-blur-xs border-b border-white/20">
        
        {/* Left Side: Level */}
        <div 
          id="level-display-card"
          className="bg-white/90 dark:bg-slate-800/90 px-4 py-2 rounded-2xl flex items-center gap-2 border-2 border-pastel-blue shadow-xs"
        >
          <span className="text-xl">🏆</span>
          <span className="font-extrabold text-blue-800 dark:text-blue-300 text-lg">
            Level {level}
          </span>
          <div className="text-xs bg-blue-100 dark:bg-blue-900/60 dark:text-blue-300 text-blue-800 px-2 py-0.5 rounded-lg font-black ml-1">
            {levelProgress}/{activeTargetGoal} Pop
          </div>
        </div>

        {/* Right Side: Score, Fullscreen, Pause */}
        <div className="flex items-center gap-2">
          {/* Total Star Display */}
          <div 
            id="stars-total-display"
            className="bg-white/90 dark:bg-slate-800/90 px-4 py-2 rounded-2xl flex items-center gap-2 border-2 border-pastel-yellow shadow-xs relative transition-transform"
          >
            <span className="text-xl animate-spin" style={{ animationDuration: '6s' }}>⭐</span>
            <span className="font-extrabold text-amber-700 dark:text-amber-300 text-lg">
              Stars : {levelStars}
            </span>
          </div>

          {/* Fullscreen Button */}
          <button
            id="game-fullscreen-btn"
            onClick={toggleFullscreen}
            className="p-2.5 bg-white/90 dark:bg-slate-800/90 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer active:scale-90"
            style={{ minWidth: '44px', minHeight: '44px' }}
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>

          {/* Pause Button */}
          <button
            id="game-pause-btn"
            onClick={() => setIsPaused(true)}
            className="p-2.5 bg-pastel-blue/80 hover:bg-pastel-blue dark:bg-blue-900/80 dark:hover:bg-blue-900 text-blue-900 dark:text-blue-200 border-2 border-blue-300 dark:border-blue-800 rounded-xl transition-all cursor-pointer active:scale-90"
            style={{ minWidth: '44px', minHeight: '44px' }}
            title="Pause Game"
          >
            <Pause size={20} fill="currentColor" />
          </button>
        </div>
      </div>

      {/* Bubble Arena */}
      <div 
        ref={arenaRef}
        id="bubble-game-arena"
        className="relative flex-grow w-full overflow-hidden cursor-crosshair"
        onClick={() => {
          // Play a tiny water drop effect or nothing when tapping the blank sky
          if (settings.soundOn && Math.random() < 0.15) audio.playChime();
        }}
      >
        {/* Sky Background Elements */}
        {/* Soft clouds floating in the far background */}
        <div className="absolute top-10 left-10 opacity-30 select-none pointer-events-none animate-sway">
          ☁️
        </div>
        <div className="absolute top-32 right-12 opacity-25 select-none pointer-events-none animate-sway" style={{ animationDelay: '2s' }}>
          ☁️
        </div>

        {/* Bubbles */}
        {bubbles.map((bubble) => {
          // Calculate horizontal swaying using sine function
          const swayX = Math.sin(bubble.angle) * bubble.swayAmount;
          
          return (
            <button
              key={bubble.id}
              id={`bubble-active-${bubble.id}`}
              onMouseDown={(e) => handleBubblePop(bubble, e)}
              onTouchStart={(e) => handleBubblePop(bubble, e)}
              className="absolute select-none outline-none cursor-pointer rounded-full active:scale-90"
              style={{
                left: `calc(${bubble.x}% + ${swayX}px)`,
                bottom: `${bubble.y}px`,
                width: `${bubble.size}px`,
                height: `${bubble.size}px`,
                touchAction: 'none',
                willChange: 'bottom, left',
                zIndex: 10,
              }}
            >
              {/* Bubble Body with perfect shading layers */}
              <div 
                className={`relative w-full h-full rounded-full transition-all duration-100 shadow-inner flex items-center justify-center`}
                style={{
                  background: bubble.type === 'golden'
                    ? 'radial-gradient(circle at 35% 35%, #FDE047 10%, #EAB308 60%, #CA8A04 90%)'
                    : bubble.type === 'rainbow'
                    ? 'radial-gradient(circle at 35% 35%, #FFC6E5 0%, #A7D8FF 40%, #FFF4A3 70%, #B8F5B8 100%)'
                    : `radial-gradient(circle at 35% 35%, #FFFFFF 0%, ${bubble.color} 40%, ${bubble.color}dd 85%)`,
                  boxShadow: bubble.type === 'golden'
                    ? 'inset -5px -5px 12px rgba(113, 63, 0, 0.4), 0 4px 8px rgba(251, 191, 36, 0.3)'
                    : 'inset -5px -5px 12px rgba(0,0,0,0.12), 0 4px 8px rgba(0,0,0,0.06)',
                  // Wobble movement using custom styling
                  transform: `scale(${1 + Math.sin(bubble.angle * bubble.wobbleSpeed) * 0.04}, ${1 - Math.sin(bubble.angle * bubble.wobbleSpeed) * 0.04})`,
                  border: bubble.type === 'rainbow' ? '1.5px solid rgba(255, 255, 255, 0.6)' : '1px solid rgba(255, 255, 255, 0.45)'
                }}
              >
                {/* 3D Specular reflection highlight on top-left of bubble */}
                <div 
                  className="absolute top-[12%] left-[12%] rounded-full bg-white/70"
                  style={{
                    width: `${bubble.size * 0.22}px`,
                    height: `${bubble.size * 0.12}px`,
                    transform: 'rotate(-30deg)',
                  }}
                />

                {/* Sub-reflection ring for glass realism */}
                <div 
                  className="absolute inset-[8%] rounded-full border border-white/20 pointer-events-none"
                />

                {/* Inside details (icon overlays for special bubbles) */}
                {bubble.type === 'golden' && (
                  <span className="text-xl sm:text-2xl drop-shadow-md select-none">✨</span>
                )}
                {bubble.type === 'heart' && (
                  <span className="text-2xl sm:text-3xl drop-shadow-md select-none animate-pulse">💖</span>
                )}
                {bubble.type === 'rainbow' && (
                  <span className="text-xl sm:text-2xl drop-shadow-sm select-none">🌈</span>
                )}
              </div>
            </button>
          );
        })}

        {/* Bubble Trail Sparks (Active when pointer moves, but we can do simple CSS trail) */}
        {/* Sparkle explosion elements rendering */}
        {celebrationParticleBursts.map((burst) => (
          <div
            key={burst.id}
            className="absolute pointer-events-none z-30"
            style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
          >
            {/* Pop Ring expanding outward */}
            <div 
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 animate-ping"
              style={{
                width: '100px',
                height: '100px',
                borderColor: burst.color,
                animationDuration: '0.6s',
              }}
            />
            {/* Pop Particles */}
            {Array.from({ length: 8 }).map((_, idx) => {
              const angle = (idx * Math.PI) / 4;
              const velocity = 40 + Math.random() * 30;
              const dx = Math.cos(angle) * velocity;
              const dy = Math.sin(angle) * velocity;
              return (
                <div
                  key={idx}
                  className="absolute w-3.5 h-3.5 rounded-full transition-transform duration-500 ease-out"
                  style={{
                    backgroundColor: burst.color,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0)`,
                    animation: 'fade-explode 0.6s forwards',
                    animationDelay: `${idx * 15}ms`
                  }}
                />
              );
            })}
          </div>
        ))}

        {/* Floating Hearts from popped Heart Bubbles */}
        {heartParticles.map((hp) => (
          <div
            key={hp.id}
            className="absolute pointer-events-none text-red-500 select-none z-30 animate-bounce"
            style={{
              left: `${hp.x}px`,
              top: `${hp.y}px`,
              fontSize: `${hp.size}px`,
              animationDuration: '1.2s',
              animationDelay: `${hp.delay}ms`,
              opacity: 0,
              animationName: 'float-fade-up',
              animationTimingFunction: 'ease-out',
              animationFillMode: 'forwards'
            }}
          >
            💝
          </div>
        ))}

        {/* Encouraging pop messages */}
        {popMessages.map((msg) => (
          <div
            key={msg.id}
            className={`absolute pointer-events-none font-bold text-xl sm:text-2xl drop-shadow-md select-none z-30 whitespace-nowrap transition-all duration-1000 ${msg.color}`}
            style={{
              left: `${msg.x}px`,
              top: `${msg.y - 20}px`,
              transform: 'translate(-50%, -50%)',
              animation: 'float-up-fade-out 1.2s forwards',
            }}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Screen Flying Stars Animation Layer (rendered outside overflow of arena) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-40">
        {flyingStars.map((star) => (
          <div
            key={star.id}
            className="absolute text-2xl select-none"
            style={{
              left: `${star.x}px`,
              top: `${star.y}px`,
              animationName: 'fly-to-score',
              animationDuration: '0.8s',
              animationTimingFunction: 'cubic-bezier(0.25, 1, 0.5, 1)',
              animationFillMode: 'forwards',
              // Custom dynamic targets passed as variables
              '--target-x': `${star.targetX}px`,
              '--target-y': `${star.targetY}px`,
            } as React.CSSProperties}
          >
            ⭐
          </div>
        ))}
      </div>

      {/* PAUSE MODAL OVERLAY */}
      {isPaused && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xs w-full p-6 text-center shadow-2xl border-4 border-pastel-blue transform transition-all duration-300">
            <h3 className="text-3xl font-black text-gray-800 mb-2 flex items-center justify-center gap-2">
              ⏸️ Game Paused
            </h3>
            <p className="text-gray-500 font-medium mb-6">
              Take a breath! Everything is safe here.
            </p>

            <div className="space-y-3">
              {/* Resume Button */}
              <button
                id="pause-resume-btn"
                onClick={() => setIsPaused(false)}
                className="w-full py-3 bg-gradient-to-r from-pastel-blue to-blue-400 hover:from-blue-300 hover:to-blue-500 text-blue-900 font-black text-xl rounded-2xl shadow-md transition-all active:scale-95 cursor-pointer"
                style={{ minHeight: '48px' }}
              >
                Resume Pop!
              </button>

              {/* Reset Level */}
              <button
                id="pause-reset-btn"
                onClick={() => {
                  setLevelProgress(0);
                  setLevelStars(0);
                  setBubbles(bubbles.map(b => createBubble(-120)));
                  setIsPaused(false);
                }}
                className="w-full py-3 bg-pastel-yellow/60 hover:bg-pastel-yellow text-amber-900 font-bold text-lg rounded-2xl border-2 border-amber-200 transition-all active:scale-95 cursor-pointer"
                style={{ minHeight: '48px' }}
              >
                Restart Level
              </button>

              {/* Back to Home Screen */}
              <button
                id="pause-home-btn"
                onClick={onHome}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-lg rounded-2xl transition-all active:scale-95 cursor-pointer"
                style={{ minHeight: '48px' }}
              >
                Home Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL CLEARED CONGRATULATIONS MODAL */}
      {showLevelCleared && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border-4 border-pastel-green transform transition-all duration-300 animate-gentle relative overflow-hidden">
            
            {/* Shiny soft-glow lights in background */}
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#FFC6E5] via-[#FFF4A3] to-[#B8F5B8]" />

            <div className="text-6xl mb-3 animate-bounce">🎉</div>
            <h3 className="text-3xl font-black text-green-700 mb-1">
              Level {level} Cleared!
            </h3>
            <p className="text-purple-600 font-bold text-lg mb-4">
              Amazing Popping!
            </p>

            {/* Level Stats Cards */}
            <div className="bg-pastel-blue/20 rounded-2xl p-4 mb-6 grid grid-cols-2 gap-2 border border-pastel-blue/40">
              <div className="text-center">
                <span className="text-sm font-semibold text-gray-500 uppercase block">Bubbles Popped</span>
                <span className="text-2xl font-black text-blue-800">{levelProgress}</span>
              </div>
              <div className="text-center border-l border-white">
                <span className="text-sm font-semibold text-gray-500 uppercase block">Stars Earned</span>
                <span className="text-2xl font-black text-amber-600">⭐ {levelStars}</span>
              </div>
            </div>

            {/* Next Level / Badges Button */}
            <div className="space-y-3">
              <button
                id="level-cleared-next-btn"
                onClick={handleNextLevel}
                className="w-full py-4 bg-gradient-to-r from-[#B8F5B8] to-green-400 hover:from-[#a0e8a0] hover:to-green-500 text-green-950 font-black text-2xl rounded-2xl shadow-md border-b-4 border-green-600 transition-all active:scale-95 cursor-pointer"
                style={{ minHeight: '52px' }}
              >
                Level {level + 1} ➔
              </button>

              <button
                id="level-cleared-home-btn"
                onClick={onHome}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-lg rounded-2xl transition-all active:scale-95 cursor-pointer"
                style={{ minHeight: '48px' }}
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline styles for custom animations */}
      <style>{`
        @keyframes fade-explode {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(calc(-50% + var(--dx, 0px)), calc(-50% + var(--dy, 0px))) scale(0.2);
            opacity: 0;
          }
        }
        @keyframes float-fade-up {
          0% {
            transform: translateY(0);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          100% {
            transform: translateY(-120px) translateX(20px);
            opacity: 0;
          }
        }
        @keyframes float-up-fade-out {
          0% {
            transform: translate(-50%, -50%) translateY(0);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) translateY(-60px);
            opacity: 0;
          }
        }
        @keyframes fly-to-score {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(
              calc(var(--target-x) - 100%),
              calc(var(--target-y) - 100%)
            ) scale(1.4);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
