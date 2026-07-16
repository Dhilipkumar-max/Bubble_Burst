/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type BubbleType = 'normal' | 'rainbow' | 'golden' | 'heart';

export interface Bubble {
  id: string;
  x: number; // percentage from left, 5 to 95
  y: number; // pixels from bottom or percentage
  size: number; // size in pixels
  color: string; // hex or Tailwind color class
  speed: number; // velocity upward
  type: BubbleType;
  wobbleSpeed: number;
  wobbleAmount: number;
  swaySpeed: number;
  swayAmount: number;
  angle: number; // for current sway position
}

export interface PopMessage {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
}

export interface FlyingStar {
  id: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  delay: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface GameSettings {
  musicOn: boolean;
  soundOn: boolean;
  voiceOn: boolean;
  speed: 'very-slow' | 'slow';
  size: 'large' | 'extra-large';
  theme: 'day' | 'night';
}

export interface SkyCloud {
  id: string;
  x: number; // initial x percent
  y: number; // y percent from top
  scale: number;
  speed: number;
}

export interface SkyButterfly {
  id: string;
  x: number;
  y: number;
  scale: number;
  speedX: number;
  speedY: number;
  color: string;
}

export interface SkyBird {
  id: string;
  x: number;
  y: number;
  scale: number;
  speed: number;
}

export interface Sparkle {
  id: string;
  x: number;
  y: number;
  size: number;
}
