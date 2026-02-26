import React, { useMemo } from 'react';
import { OccupantType, PlayerAppearance } from '../types';
import { CharacterAvatar } from './CharacterAvatar';

interface UrinalProps {
  index: number;
  occupantType?: OccupantType;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
  themeColor: string; // Dynamic urinal color
  isNewDiscovery?: boolean; // New prop to trigger the label
  playerAppearance?: PlayerAppearance; // Passed down to render ghost
}

// Character visual styles
const getCharacterStyle = (index: number, type: OccupantType = 'NORMAL') => {
  if (type === 'HOMELESS') {
    return { hair: 'bg-stone-600', shirt: 'bg-stone-500', pants: 'bg-stone-700', skin: 'bg-stone-400', accessories: 'homeless' };
  }
  if (type === 'DRUNK') {
    return { hair: 'bg-amber-800', shirt: 'bg-pink-300', pants: 'bg-blue-800', skin: 'bg-rose-300', accessories: 'drunk' };
  }
  if (type === 'MESSY') {
    return { hair: 'bg-yellow-900', shirt: 'bg-yellow-100', pants: 'bg-gray-800', skin: 'bg-orange-200', accessories: 'messy' };
  }

  // Normal random styles
  const styles = [
    { hair: 'bg-yellow-300', shirt: 'bg-red-500', pants: 'bg-blue-600', skin: 'bg-orange-200', accessories: 'none' }, 
    { hair: 'bg-orange-700', shirt: 'bg-green-500', pants: 'bg-indigo-700', skin: 'bg-orange-300', accessories: 'none' },
    { hair: 'bg-amber-900', shirt: 'bg-white', pants: 'bg-slate-700', skin: 'bg-orange-100', accessories: 'none' },
    { hair: 'bg-slate-300', shirt: 'bg-purple-500', pants: 'bg-black', skin: 'bg-orange-200', accessories: 'none' },
  ];
  return styles[index % styles.length];
};

const getOccupantName = (type: OccupantType) => {
  switch (type) {
    case 'HOMELESS': return '遊民';
    case 'DRUNK': return '醉漢';
    case 'MESSY': return '亂尿仔';
    default: return '';
  }
};

export const Urinal: React.FC<UrinalProps> = ({ 
  index, 
  occupantType, 
  isSelected, 
  onClick, 
  disabled,
  themeColor,
  isNewDiscovery,
  playerAppearance
}) => {
  const isOccupied = !!occupantType;
  const charStyle = useMemo(() => getCharacterStyle(index, occupantType), [index, occupantType]);

  const hoverClasses = !isOccupied && !disabled ? "hover:-translate-y-1 cursor-pointer" : "cursor-not-allowed";
  
  // Animation classes based on type
  const charAnimation = occupantType === 'DRUNK' 
    ? "animate-[spin_3s_ease-in-out_infinite] origin-bottom" // Drunk wobble
    : "animate-[bounce_3s_infinite]"; // Normal bounce

  return (
    <div 
      onClick={!isOccupied && !disabled ? onClick : undefined}
      className={`relative flex-1 min-w-[3.5rem] max-w-[6rem] h-64 flex flex-col items-center justify-end group transition-transform duration-100 ${hoverClasses}`}
      role="button"
    >
      
      {/* 0. NUMBER PLATE (Moved to Top) */}
      <div className={`absolute -top-12 z-20 font-bold text-lg px-3 py-1 border-2 border-black bg-white text-black shadow-[2px_2px_0_rgba(0,0,0,0.3)]
         ${isSelected ? 'bg-yellow-300 scale-110' : ''}`}>
        {index + 1}
      </div>

      {/* NEW DISCOVERY LABEL */}
      {isNewDiscovery && occupantType && (
         <div className="absolute -top-24 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center animate-bounce">
            <div className="bg-red-600 text-white text-xs font-black px-2 py-1 rounded border-2 border-white shadow-md whitespace-nowrap">
               NEW! {getOccupantName(occupantType)}
            </div>
            <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-red-600"></div>
         </div>
      )}

      {/* 1. SELECTION ARROW */}
      {(isSelected || (!isOccupied && !disabled)) && (
        <div className={`absolute top-0 z-20 transition-opacity duration-200 
          ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          <div className={`w-0 h-0 border-l-[10px] border-r-[10px] border-t-[14px] border-l-transparent border-r-transparent 
            ${isSelected ? 'border-t-yellow-300 animate-bounce' : 'border-t-white'}`}>
          </div>
        </div>
      )}

      {/* 2. THE URINAL */}
      {/* CHANGED: Lowered from bottom-24 to bottom-12 to make it accessible */}
      <div className={`absolute bottom-12 w-16 h-24 ${themeColor} border-2 border-black rounded-t shadow-inner`}></div>
      
      {/* Messy Puddle (If Messy) */}
      {charStyle.accessories === 'messy' && (
        <div className="absolute bottom-4 w-24 h-6 bg-yellow-400/40 rounded-full blur-sm z-0 animate-pulse"></div>
      )}

      {/* Bowl */}
      <div className={`absolute bottom-12 w-12 h-16 bg-white border-2 border-slate-300 rounded-b-xl z-0
        ${isSelected ? 'shadow-[0_0_15px_rgba(255,255,0,0.6)]' : 'shadow-md'}
      `}>
         <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-2 h-4 bg-slate-300 border-x border-slate-400"></div>
         <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 bg-blue-50/50 rounded-full border-t border-slate-100"></div>
      </div>


      {/* 3. CHARACTER */}
      {isOccupied && (
        <div className={`absolute bottom-0 z-10 flex flex-col items-center ${charAnimation}`}>
          
          {/* Status Icons (Floating above head) */}
          {occupantType === 'HOMELESS' && (
             <div className="absolute -top-6 flex gap-1 animate-pulse text-xs">🪰🪰</div>
          )}
          {occupantType === 'DRUNK' && (
             <div className="absolute -top-6 animate-bounce text-xs font-bold text-pink-500">🍺</div>
          )}
           {occupantType === 'MESSY' && (
             <div className="absolute -top-6 animate-pulse text-xs font-bold text-yellow-600">💦</div>
          )}

          {/* Hair */}
          <div className={`w-10 h-4 ${charStyle.hair} relative rounded-t-sm border-2 border-black`}>
             <div className={`absolute -top-1 left-0 w-2 h-2 ${charStyle.hair} border-l-2 border-t-2 border-black`}></div>
             <div className={`absolute -top-1 right-2 w-3 h-2 ${charStyle.hair} border-r-2 border-t-2 border-black`}></div>
          </div>
          
          {/* Head */}
          <div className={`w-8 h-4 ${charStyle.skin} border-x-2 border-black relative`}>
             <div className={`absolute -left-1 top-1 w-1 h-2 bg-orange-300`}></div>
             <div className={`absolute -right-1 top-1 w-1 h-2 bg-orange-300`}></div>
             {/* Drunk Blush */}
             {occupantType === 'DRUNK' && <div className="absolute inset-0 bg-red-400/30"></div>}
             {/* Homeless Beard */}
             {occupantType === 'HOMELESS' && <div className="absolute bottom-0 w-full h-2 bg-stone-700 opacity-50"></div>}
          </div>

          {/* Body */}
          <div className={`w-12 h-10 ${charStyle.shirt} border-2 border-black flex justify-center relative`}>
             <div className={`absolute -left-2 top-0 w-3 h-8 ${charStyle.shirt} border-2 border-black rounded-l-sm`}></div>
             <div className={`absolute -right-2 top-0 w-3 h-8 ${charStyle.shirt} border-2 border-black rounded-r-sm`}></div>
             
             {/* Messy Stains */}
             {occupantType === 'MESSY' && <div className="absolute top-4 left-2 w-2 h-2 bg-yellow-600/50 rounded-full"></div>}
             {/* Homeless Rips */}
             {occupantType === 'HOMELESS' && <div className="absolute top-2 right-2 w-2 h-2 bg-black/20 transform rotate-45"></div>}
          </div>

          {/* Legs */}
          <div className="flex gap-0.5">
             <div className={`w-5 h-16 ${charStyle.pants} border-2 border-black`}></div>
             <div className={`w-5 h-16 ${charStyle.pants} border-2 border-black`}></div>
          </div>

          {/* Shoes */}
          <div className="flex gap-2 -mt-2 relative z-20">
             <div className="w-5 h-4 bg-slate-800 border-2 border-black rounded-sm"></div>
             <div className="w-5 h-4 bg-slate-800 border-2 border-black rounded-sm"></div>
          </div>
        </div>
      )}

      {/* 4. PLAYER GHOST (Selected State) */}
      {isSelected && (
          <div className="absolute bottom-0 z-10 flex flex-col items-center opacity-80">
             {playerAppearance ? (
                // Custom Player Avatar Ghost
                <div className="opacity-70 filter drop-shadow-[0_0_5px_rgba(255,255,255,0.8)] animate-pulse">
                   <CharacterAvatar appearance={playerAppearance} />
                </div>
             ) : (
                // Fallback (Should not happen if initialized correctly)
                <div className="w-10 h-32 border-4 border-dashed border-yellow-400 bg-yellow-200/30 animate-pulse"></div>
             )}
          </div>
      )}

    </div>
  );
};
