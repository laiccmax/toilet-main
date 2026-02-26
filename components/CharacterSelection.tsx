import React, { useState } from 'react';
import { PlayerAppearance } from '../types';
import { CharacterAvatar, HEAD_OPTIONS, BODY_OPTIONS, LEG_OPTIONS } from './CharacterAvatar';

interface CharacterSelectionProps {
  onStart: (appearance: PlayerAppearance) => void;
}

export const CharacterSelection: React.FC<CharacterSelectionProps> = ({ onStart }) => {
  const [appearance, setAppearance] = useState<PlayerAppearance>({
    head: 0,
    body: 0,
    legs: 0
  });

  const rotateOption = (category: keyof PlayerAppearance, direction: 1 | -1) => {
    setAppearance(prev => {
      let max = 0;
      if (category === 'head') max = HEAD_OPTIONS.length;
      if (category === 'body') max = BODY_OPTIONS.length;
      if (category === 'legs') max = LEG_OPTIONS.length;

      let next = prev[category] + direction;
      if (next < 0) next = max - 1;
      if (next >= max) next = 0;

      return { ...prev, [category]: next };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#a5f3fc] font-['DotGothic16'] text-slate-900">
      
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: `repeating-linear-gradient(45deg, #22d3ee 0, #22d3ee 1px, transparent 0, transparent 50%)`, backgroundSize: '20px 20px' }}></div>

      <div className="relative z-10 bg-white border-4 border-black p-6 sm:p-10 shadow-[8px_8px_0_rgba(0,0,0,0.2)] max-w-lg w-full flex flex-col items-center">
        
        <h1 className="text-3xl font-black mb-8 uppercase tracking-widest bg-yellow-300 px-4 border-2 border-black -rotate-2">
          建立你的角色
        </h1>

        {/* Character Preview */}
        <div className="relative w-40 h-56 bg-blue-50 border-2 border-black mb-8 flex items-end justify-center pb-4 shadow-inner">
           <CharacterAvatar appearance={appearance} scale={1.5} />
           <div className="absolute top-2 right-2 text-xs text-slate-400 font-bold">PREVIEW</div>
        </div>

        {/* Controls */}
        <div className="w-full space-y-4 mb-8">
          
          {/* Head Selector */}
          <div className="flex items-center justify-between bg-slate-100 p-2 border-2 border-black">
             <span className="font-bold w-16 text-center">頭部</span>
             <button onClick={() => rotateOption('head', -1)} className="w-8 h-8 bg-white border-2 border-black hover:bg-slate-200 active:translate-y-0.5">◀</button>
             <span className="flex-1 text-center font-bold text-blue-700">{HEAD_OPTIONS[appearance.head].name}</span>
             <button onClick={() => rotateOption('head', 1)} className="w-8 h-8 bg-white border-2 border-black hover:bg-slate-200 active:translate-y-0.5">▶</button>
          </div>

          {/* Body Selector */}
          <div className="flex items-center justify-between bg-slate-100 p-2 border-2 border-black">
             <span className="font-bold w-16 text-center">上身</span>
             <button onClick={() => rotateOption('body', -1)} className="w-8 h-8 bg-white border-2 border-black hover:bg-slate-200 active:translate-y-0.5">◀</button>
             <span className="flex-1 text-center font-bold text-blue-700">{BODY_OPTIONS[appearance.body].name}</span>
             <button onClick={() => rotateOption('body', 1)} className="w-8 h-8 bg-white border-2 border-black hover:bg-slate-200 active:translate-y-0.5">▶</button>
          </div>

          {/* Legs Selector */}
          <div className="flex items-center justify-between bg-slate-100 p-2 border-2 border-black">
             <span className="font-bold w-16 text-center">下身</span>
             <button onClick={() => rotateOption('legs', -1)} className="w-8 h-8 bg-white border-2 border-black hover:bg-slate-200 active:translate-y-0.5">◀</button>
             <span className="flex-1 text-center font-bold text-blue-700">{LEG_OPTIONS[appearance.legs].name}</span>
             <button onClick={() => rotateOption('legs', 1)} className="w-8 h-8 bg-white border-2 border-black hover:bg-slate-200 active:translate-y-0.5">▶</button>
          </div>

        </div>

        <button 
          onClick={() => onStart(appearance)}
          className="w-full py-4 bg-green-500 hover:bg-green-400 border-2 border-black text-white text-2xl font-black shadow-[4px_4px_0_black] active:translate-y-1 active:shadow-none transition-all uppercase"
        >
          START GAME
        </button>

      </div>
    </div>
  );
};
