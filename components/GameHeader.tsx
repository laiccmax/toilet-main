import React from 'react';
import { LevelConfig } from '../types';

interface GameHeaderProps {
  level: LevelConfig;
  score: number;
  onRestart: () => void;
  worldName: string;
}

export const GameHeader: React.FC<GameHeaderProps> = ({ level, score, onRestart, worldName }) => {
  // Calculate World and Stage
  // 1-10 -> World 1
  // 11-20 -> World 2
  const worldNum = Math.ceil(level.id / 10);
  const stageNum = (level.id - 1) % 10 + 1;

  return (
    <div className="absolute top-0 left-0 w-full p-4 sm:p-8 flex justify-between items-start pointer-events-none z-50 font-['DotGothic16'] text-white">
      
      {/* Level Info - Top Left */}
      <div className="flex flex-col items-start drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">
        <h2 className="text-xl font-bold uppercase tracking-widest text-yellow-300">{worldName}</h2>
        <h1 className="text-4xl font-black tracking-widest">
          {worldNum}-{stageNum}
        </h1>
      </div>

      {/* Center Message (Mission) */}
      <div className="hidden md:flex flex-col items-center mt-2 drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">
        <div className="bg-black/40 px-4 py-2 rounded border-2 border-white backdrop-blur-sm">
           <span className="text-yellow-300 mr-2">MISSION:</span>
           <span className="tracking-wide text-lg">{level.description}</span>
        </div>
      </div>

      {/* Score Info - Top Right */}
      <div className="flex flex-col items-end drop-shadow-[2px_2px_0_rgba(0,0,0,1)]">
        <h2 className="text-xl font-bold uppercase tracking-widest text-white">SCORE</h2>
        <div className="text-4xl font-black tracking-widest text-yellow-300 mb-2">
          {score.toString().padStart(6, '0')}
        </div>
        <button 
          onClick={onRestart}
          className="pointer-events-auto px-3 py-1 bg-red-500 hover:bg-red-600 border-2 border-white text-white text-xs font-bold shadow-[2px_2px_0_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all uppercase"
        >
          Restart
        </button>
      </div>
    </div>
  );
};
