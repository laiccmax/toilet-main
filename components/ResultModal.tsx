import React, { useState, useEffect } from 'react';
import { Feedback, LeaderboardEntry, PlayerAppearance } from '../types';
import { saveScore, getLeaderboard } from '../services/leaderboard';
import { CharacterAvatar } from './CharacterAvatar';

interface ResultModalProps {
  feedback: Feedback | null;
  onNext: () => void;
  onRetry: () => void; // This triggers GAME_OVER state
  onRestartGame: () => void; // This actually resets the game
  isGameOver: boolean;
  finalScore: number;
  currentWorldStr: string;
  playerAppearance: PlayerAppearance;
}

export const ResultModal: React.FC<ResultModalProps> = ({ 
  feedback, 
  onNext, 
  onRetry, 
  onRestartGame,
  isGameOver,
  finalScore,
  currentWorldStr,
  playerAppearance
}) => {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [topScores, setTopScores] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (isGameOver && submitted) {
      setTopScores(getLeaderboard());
    }
  }, [isGameOver, submitted]);

  const handleSubmitScore = () => {
    if (!name.trim()) return;
    saveScore(name, finalScore, currentWorldStr, playerAppearance);
    setSubmitted(true);
  };

  // 1. GAME OVER - SUBMIT SCORE SCREEN
  if (isGameOver && !submitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px] animate-in fade-in duration-200">
         <div className="w-full max-w-md bg-slate-800 border-4 border-white p-6 shadow-2xl flex flex-col items-center text-white">
            <h1 className="text-4xl text-red-500 font-black mb-2 animate-pulse">GAME OVER</h1>
            <div className="flex items-center gap-4 mb-6">
                <div className="scale-75 origin-center border-2 border-white p-2 bg-slate-700 rounded-full">
                     <CharacterAvatar appearance={playerAppearance} />
                </div>
                <p className="text-xl">你違背了兄弟條約。</p>
            </div>
            
            <div className="text-3xl font-bold text-yellow-400 mb-8">
               FINAL SCORE: {finalScore}
            </div>

            <div className="w-full mb-4">
              <label className="block text-sm font-bold mb-2">ENTER NAME:</label>
              <input 
                type="text" 
                maxLength={10}
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                className="w-full bg-black border-2 border-white p-3 text-2xl text-center text-white outline-none focus:border-yellow-400"
                placeholder="YOUR NAME"
              />
            </div>

            <button 
              onClick={handleSubmitScore}
              className="w-full bg-green-600 border-2 border-white py-3 font-bold text-xl hover:bg-green-500 active:translate-y-1 transition-all"
            >
              SUBMIT SCORE
            </button>
         </div>
      </div>
    );
  }

  // 2. LEADERBOARD SCREEN
  if (isGameOver && submitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-[2px] animate-in fade-in duration-200">
         <div className="w-full max-w-lg bg-slate-900 border-4 border-yellow-500 p-6 flex flex-col items-center text-white h-[85vh]">
            <h2 className="text-3xl font-black text-yellow-400 mb-6 tracking-widest border-b-4 border-yellow-500 pb-2 w-full text-center">
              TOP 10 BROS
            </h2>

            <div className="w-full flex-1 overflow-y-auto mb-6 border-2 border-slate-700 bg-black/50 p-2">
              <table className="w-full text-left">
                <thead className="text-slate-400 border-b border-slate-600">
                  <tr>
                    <th className="p-2 text-center">#</th>
                    <th className="p-2 text-center">BRO</th>
                    <th className="p-2">NAME</th>
                    <th className="p-2 text-right">SCORE</th>
                  </tr>
                </thead>
                <tbody>
                  {topScores.map((entry, idx) => (
                    <tr key={idx} className={`border-b border-slate-800 ${entry.name === name && entry.score === finalScore ? "bg-white/20 text-yellow-300" : "text-slate-300"}`}>
                      <td className="p-2 font-bold text-center align-middle">{idx + 1}</td>
                      <td className="p-2 text-center align-middle">
                          <div className="inline-block scale-50 origin-center h-16 w-8 -my-6">
                            {entry.appearance ? (
                                <CharacterAvatar appearance={entry.appearance} />
                            ) : (
                                <span className="text-xs">?</span>
                            )}
                          </div>
                      </td>
                      <td className="p-2 align-middle">
                          <div className="flex flex-col">
                              <span>{entry.name}</span>
                              <span className="text-[10px] opacity-50">{entry.world}</span>
                          </div>
                      </td>
                      <td className="p-2 text-right font-mono align-middle">{entry.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button 
              onClick={onRestartGame}
              className="w-full bg-red-600 border-2 border-white py-4 font-bold text-xl hover:bg-red-500 active:translate-y-1 transition-all uppercase"
            >
              RESTART GAME
            </button>
         </div>
      </div>
    );
  }

  // 3. LEVEL SUCCESS / FAIL PREVIEW SCREEN (Standard play)
  if (!feedback) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px] animate-in fade-in duration-200">
      <div className={`
        relative w-full max-w-md bg-white border-4 border-black p-1 shadow-[8px_8px_0_rgba(0,0,0,0.5)] transform scale-100
      `}>
        {/* Inner Content */}
        <div className={`${feedback.isCorrect ? 'bg-[#5c94fc]' : 'bg-[#ff5f5f]'} p-6 border-2 border-black h-full flex flex-col items-center transition-colors duration-300`}>
            
            {/* Icon / Result */}
            <div className={`w-20 h-20 mb-4 flex items-center justify-center border-4 border-black bg-white shadow-[4px_4px_0_rgba(0,0,0,0.2)]
               ${feedback.isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                <span className="text-5xl font-black">{feedback.isCorrect ? 'O' : 'X'}</span>
            </div>

            {/* Title */}
            <h2 className="text-3xl font-black uppercase tracking-wider mb-4 text-white drop-shadow-[2px_2px_0_#000] text-center">
                {feedback.message}
            </h2>
            
            {/* Reason Box */}
            <div className="bg-white border-2 border-black p-4 w-full mb-6 shadow-[4px_4px_0_rgba(0,0,0,0.2)]">
                <p className="text-black text-lg leading-relaxed font-bold font-['DotGothic16']">
                {feedback.reason}
                </p>
            </div>

            {/* Buttons - Only show 'Continue to Game Over' if failed */}
            {!feedback.isCorrect ? (
              <button
              onClick={onRetry} 
              className={`
                  w-full py-4 px-6 font-black text-xl uppercase border-2 border-black shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none transition-all
                  bg-white text-black hover:bg-slate-100
              `}
              >
              CONTINUE...
              </button>
            ) : (
              <div className="text-white font-bold animate-pulse tracking-widest">
                ENTERING NEXT LEVEL...
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
