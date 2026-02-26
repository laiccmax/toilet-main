import React from 'react';
import { PlayerAppearance } from '../types';

interface CharacterAvatarProps {
  appearance: PlayerAppearance;
  className?: string;
  scale?: number;
}

export const HEAD_OPTIONS = [
  { id: 0, name: '金髮', style: 'bg-yellow-300' },
  { id: 1, name: '黑髮', style: 'bg-slate-900' },
  { id: 2, name: '紅髮', style: 'bg-red-600' },
  { id: 3, name: '帽子', style: 'bg-blue-700', type: 'HAT' },
  { id: 4, name: '光頭', style: 'bg-orange-200', type: 'BALD' }, // Skin color
  { id: 5, name: '禿頭', style: 'bg-orange-200', type: 'BALDING' },
];

export const BODY_OPTIONS = [
  { id: 0, name: '紅襯衫', style: 'bg-red-500' },
  { id: 1, name: '白T恤', style: 'bg-white' },
  { id: 2, name: '西裝', style: 'bg-slate-800' },
  { id: 3, name: '裸上身', style: 'bg-orange-200' }, // Skin color
  { id: 4, name: '天使翅膀', style: 'bg-white', type: 'WINGS' },
  { id: 5, name: '背包', style: 'bg-green-700', type: 'BACKPACK' },
];

export const LEG_OPTIONS = [
  { id: 0, name: '牛仔褲', style: 'bg-blue-600' },
  { id: 1, name: '黑褲', style: 'bg-black' },
  { id: 2, name: '短裙', style: 'bg-pink-400', type: 'SKIRT' },
  { id: 3, name: '短褲', style: 'bg-green-800', type: 'SHORTS' },
  { id: 4, name: '腳毛', style: 'bg-orange-200', type: 'HAIRY' },
  { id: 5, name: '尾巴', style: 'bg-stone-600', type: 'TAIL' },
];

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({ appearance, className = '', scale = 1 }) => {
  const head = HEAD_OPTIONS[appearance.head] || HEAD_OPTIONS[0];
  const body = BODY_OPTIONS[appearance.body] || BODY_OPTIONS[0];
  const legs = LEG_OPTIONS[appearance.legs] || LEG_OPTIONS[0];

  const skinColor = 'bg-orange-200';

  return (
    <div 
      className={`relative flex flex-col items-center ${className}`} 
      style={{ transform: `scale(${scale})`, transformOrigin: 'bottom center' }}
    >
      
      {/* --- HEAD --- */}
      <div className={`w-8 h-4 ${skinColor} border-x-2 border-black relative z-20 mb-[-2px]`}>
        {/* Face Details */}
        <div className={`absolute -left-1 top-1 w-1 h-2 bg-orange-300`}></div>
        <div className={`absolute -right-1 top-1 w-1 h-2 bg-orange-300`}></div>
        
        {/* Hair / Hat Logic */}
        {head.type === 'HAT' ? (
           <div className="absolute -top-3 -left-2 w-12 h-4 bg-blue-700 border-2 border-black rounded-t-sm z-30">
              <div className="absolute bottom-0 right-[-4px] w-4 h-1 bg-blue-700 border-r-2 border-b-2 border-black"></div>
           </div>
        ) : head.type === 'BALD' ? (
           <div className={`absolute -top-2 left-0 w-full h-2 ${skinColor} border-t-2 border-black rounded-t-full`}></div>
        ) : head.type === 'BALDING' ? (
            <>
               <div className={`absolute -top-2 left-0 w-full h-2 ${skinColor} border-t-2 border-black rounded-t-full`}></div>
               <div className="absolute top-0 -left-1 w-1 h-2 bg-slate-800"></div>
               <div className="absolute top-0 -right-1 w-1 h-2 bg-slate-800"></div>
            </>
        ) : (
           /* Normal Hair */
           <div className={`absolute -top-2 -left-1 w-10 h-4 ${head.style} border-2 border-black rounded-t-sm z-30`}></div>
        )}
      </div>

      {/* --- BODY --- */}
      <div className={`w-12 h-10 ${body.type === 'WINGS' || body.type === 'BACKPACK' ? 'bg-white' : body.style} border-2 border-black flex justify-center relative z-10`}>
         
         {/* Special Body Types Logic */}
         {body.type === 'WINGS' ? (
            <>
              {/* Actual Body (Shirtless usually) */}
              <div className="absolute inset-0 bg-orange-200"></div>
              {/* Wings */}
              <div className="absolute top-1 -left-6 w-6 h-8 bg-white border-2 border-black rounded-l-lg origin-right animate-[spin_1s_ease-in-out_infinite_alternate] shadow-sm"></div>
              <div className="absolute top-1 -right-6 w-6 h-8 bg-white border-2 border-black rounded-r-lg origin-left animate-[spin_1s_ease-in-out_infinite_alternate-reverse] shadow-sm"></div>
            </>
         ) : body.type === 'BACKPACK' ? (
            <>
              <div className="absolute inset-0 bg-orange-200"></div>
              {/* Backpack */}
              <div className="absolute top-0 -right-4 w-4 h-8 bg-green-800 border-2 border-black">
                 <div className="w-full h-1/2 bg-green-700 border-b border-black"></div>
              </div>
              {/* Straps */}
              <div className="absolute top-2 left-2 w-1 h-6 bg-green-900"></div>
              <div className="absolute top-2 right-2 w-1 h-6 bg-green-900"></div>
            </>
         ) : (
             // Sleeves for normal shirts
            <>
               <div className={`absolute -left-2 top-0 w-3 h-8 ${body.style} border-2 border-black rounded-l-sm`}></div>
               <div className={`absolute -right-2 top-0 w-3 h-8 ${body.style} border-2 border-black rounded-r-sm`}></div>
            </>
         )}

         {/* Nipples if shirtless */}
         {(body.style === 'bg-orange-200' || body.type === 'WINGS' || body.type === 'BACKPACK') && (
            <div className="absolute top-3 w-full flex justify-around px-2 opacity-30">
               <div className="w-1 h-1 bg-amber-700 rounded-full"></div>
               <div className="w-1 h-1 bg-amber-700 rounded-full"></div>
            </div>
         )}
      </div>

      {/* --- LEGS --- */}
      <div className="relative z-10 flex justify-center w-full">
         
         {legs.type === 'SKIRT' ? (
            <div className="w-10 h-16 bg-pink-400 border-2 border-black -mt-1" 
                 style={{ clipPath: 'polygon(10% 0, 90% 0, 100% 100%, 0% 100%)' }}></div>
         ) : legs.type === 'TAIL' ? (
             <div className="flex gap-0.5 relative">
                 <div className="w-5 h-16 bg-slate-800 border-2 border-black"></div>
                 <div className="w-5 h-16 bg-slate-800 border-2 border-black"></div>
                 {/* Tail */}
                 <div className="absolute top-4 -right-8 w-8 h-2 bg-stone-600 border-black border-2 origin-left animate-[spin_2s_linear_infinite]"></div>
             </div>
         ) : legs.type === 'HAIRY' ? (
             <div className="flex gap-0.5">
                <div className="w-5 h-16 bg-orange-200 border-2 border-black relative">
                   <div className="absolute top-2 left-1 w-1 h-1 bg-black/40 rounded-full"></div>
                   <div className="absolute top-6 right-2 w-1 h-1 bg-black/40 rounded-full"></div>
                   <div className="absolute bottom-4 left-2 w-1 h-1 bg-black/40 rounded-full"></div>
                </div>
                <div className="w-5 h-16 bg-orange-200 border-2 border-black relative">
                   <div className="absolute top-4 right-1 w-1 h-1 bg-black/40 rounded-full"></div>
                   <div className="absolute bottom-8 left-2 w-1 h-1 bg-black/40 rounded-full"></div>
                </div>
             </div>
         ) : legs.type === 'SHORTS' ? (
            <div className="flex gap-0.5">
                 <div className="w-5 h-16 bg-orange-200 border-2 border-black relative">
                    <div className="absolute top-0 w-full h-6 bg-green-800 border-b-2 border-black"></div>
                 </div>
                 <div className="w-5 h-16 bg-orange-200 border-2 border-black relative">
                     <div className="absolute top-0 w-full h-6 bg-green-800 border-b-2 border-black"></div>
                 </div>
            </div>
         ) : (
            <div className="flex gap-0.5">
               <div className={`w-5 h-16 ${legs.style} border-2 border-black`}></div>
               <div className={`w-5 h-16 ${legs.style} border-2 border-black`}></div>
            </div>
         )}
      </div>

      {/* --- SHOES --- */}
      <div className="flex gap-2 -mt-2 relative z-20">
         <div className="w-5 h-4 bg-slate-800 border-2 border-black rounded-sm"></div>
         <div className="w-5 h-4 bg-slate-800 border-2 border-black rounded-sm"></div>
      </div>

    </div>
  );
};
