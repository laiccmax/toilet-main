import { ThemeConfig } from '../types';

const THEMES: Record<number, ThemeConfig> = {
  1: {
    id: 'tw',
    name: 'TAIWAN (Clinic)',
    bgGradient: 'bg-[#a5f3fc]', 
    bgPattern: `
      repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.5) 10px, rgba(255,255,255,0.5) 12px),
      linear-gradient(to right, #22d3ee 2px, transparent 2px),
      linear-gradient(to bottom, #22d3ee 2px, transparent 2px)
    `, // Classic Mosaic Tile
    wallColor: 'bg-[#ecfccb]', // Light Greenish
    floorColor: 'bg-[#e2e8f0]',
    urinalColor: 'bg-blue-100',
    accentColor: 'text-blue-800',
    textColor: 'text-slate-900'
  },
  2: {
    id: 'us',
    name: 'USA (Subway)',
    bgGradient: 'bg-[#1c1917]', 
    bgPattern: `
      linear-gradient(335deg, rgba(0,0,0,0.3) 23px, transparent 23px),
      linear-gradient(155deg, rgba(0,0,0,0.3) 23px, transparent 23px),
      linear-gradient(335deg, rgba(0,0,0,0.3) 23px, transparent 23px),
      linear-gradient(155deg, rgba(0,0,0,0.3) 23px, transparent 23px)
    `, // Brick-like effect overlay
    wallColor: 'bg-[#7f1d1d]', // Dark Brick Red
    floorColor: 'bg-[#292524]', // Dark Concrete
    urinalColor: 'bg-[#a8a29e]', // Dirty Metal
    accentColor: 'text-red-600',
    textColor: 'text-gray-200'
  },
  3: {
    id: 'jp',
    name: 'JAPAN (Onsen)',
    bgGradient: 'bg-[#fef3c7]', 
    bgPattern: `
       repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(120, 53, 15, 0.2) 50px, rgba(120, 53, 15, 0.2) 54px),
       repeating-linear-gradient(0deg, transparent, transparent 80px, rgba(120, 53, 15, 0.1) 80px, rgba(120, 53, 15, 0.1) 82px)
    `, // Shoji Screen / Wood lines
    wallColor: 'bg-[#d97706]', // Wood
    floorColor: 'bg-[#f5f5f4]', // Tatami-ish
    urinalColor: 'bg-white', // Clean White
    accentColor: 'text-amber-900',
    textColor: 'text-stone-800'
  },
  4: {
    id: 'af',
    name: 'AFRICA (Wild)',
    bgGradient: 'bg-gradient-to-b from-[#7c2d12] via-[#ea580c] to-[#fde047]', // Sunset
    bgPattern: `radial-gradient(circle, rgba(255,255,255,0.1) 20%, transparent 20%)`, // Dots
    wallColor: 'bg-[#713f12]', // Mud
    floorColor: 'bg-[#854d0e]', // Earth
    urinalColor: 'bg-[#fed7aa]',
    accentColor: 'text-yellow-900',
    textColor: 'text-amber-950'
  },
  5: {
    id: 'eg',
    name: 'EGYPT (Tomb)',
    bgGradient: 'bg-[#facc15]', 
    bgPattern: `
      linear-gradient(45deg, #ca8a04 25%, transparent 25%, transparent 75%, #ca8a04 75%, #ca8a04),
      linear-gradient(45deg, #ca8a04 25%, transparent 25%, transparent 75%, #ca8a04 75%, #ca8a04)
    `, // Sandstone Blocks
    wallColor: 'bg-[#a16207]', // Dark Gold
    floorColor: 'bg-[#eab308]', // Sand
    urinalColor: 'bg-[#fef9c3]', // Light Gold
    accentColor: 'text-yellow-900',
    textColor: 'text-slate-900'
  }
};

export const getTheme = (worldNum: number): ThemeConfig => {
  // Cycle through 1-5 if world > 5
  const normalizedWorld = ((worldNum - 1) % 5) + 1;
  return THEMES[normalizedWorld];
};
