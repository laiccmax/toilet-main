import React, { useState, useEffect, useRef } from 'react';
import { GameHeader } from './components/GameHeader';
import { Urinal } from './components/Urinal';
import { ResultModal } from './components/ResultModal';
import { CharacterSelection } from './components/CharacterSelection';
import { generateLevel, getFeedbackForMove, getAiChoice } from './services/gameLogic';
import { getTheme } from './services/theme';
import { LevelConfig, Feedback, GameState, ThemeConfig, OccupantType, PlayerAppearance } from './types';

// Visual Component: Entrance Door (Styled by props)
const EntranceDoor = ({ wallColor }: { wallColor: string }) => (
  <div className={`relative w-20 sm:w-24 h-64 ${wallColor} border-r-8 border-t-8 border-l-8 border-black shadow-xl z-20 flex flex-col justify-end shrink-0`}>
     <div className="absolute top-8 left-1/2 -translate-x-1/2 w-16 h-8 bg-green-700 border-2 border-white flex items-center justify-center shadow-md">
        <span className="text-white text-xs font-bold tracking-widest">EXIT</span>
     </div>
     <div className="w-full h-[90%] bg-black/20 border-x-2 border-t-2 border-black relative overflow-hidden group">
        {/* Door Knob */}
        <div className="absolute top-1/2 right-2 w-2 h-6 bg-yellow-400 border border-black rounded shadow-sm"></div>
     </div>
  </div>
);

// End Wall (Styled by props)
const EndWall = ({ wallColor }: { wallColor: string }) => (
  <div className={`relative w-12 sm:w-16 h-80 ${wallColor} border-x-4 border-black z-10 shrink-0 flex flex-col items-center`}>
      <div className="w-4 h-full bg-black/10 border-x border-black/20 relative"></div>
      <div className="absolute bottom-2 w-10 h-12 bg-yellow-400 border-2 border-black flex items-center justify-center">
         <span className="text-[8px] text-black font-bold">MOP</span>
      </div>
  </div>
);

// New Component: Theme Decorations
const ThemeDecorations = ({ themeId }: { themeId: string }) => {
  if (themeId === 'tw') {
    return (
      <>
        {/* Slogans */}
        <div className="absolute top-20 left-10 hidden sm:block bg-white border-2 border-blue-900 text-blue-900 px-2 py-4 shadow-lg rotate-3 opacity-80">
           <div className="text-xl font-bold writing-vertical-rl">保持整潔</div>
        </div>
        <div className="absolute top-32 right-32 hidden sm:block bg-white border-2 border-red-900 text-red-900 px-2 py-4 shadow-lg -rotate-3 opacity-80">
           <div className="text-xl font-bold writing-vertical-rl">節約用水</div>
        </div>
      </>
    );
  }
  if (themeId === 'us') {
    return (
      <>
        {/* Graffiti */}
        <div className="absolute top-40 left-[10%] text-6xl font-black text-pink-500/60 rotate-[-10deg] pointer-events-none select-none" style={{ fontFamily: 'monospace' }}>
          BRO!
        </div>
        <div className="absolute bottom-40 right-[10%] text-5xl font-black text-green-400/50 rotate-[15deg] pointer-events-none select-none" style={{ fontFamily: 'monospace' }}>
          CODE
        </div>
      </>
    );
  }
  if (themeId === 'jp') {
    return (
      <>
         {/* Lanterns */}
         <div className="absolute top-10 left-20 w-12 h-16 bg-red-600 border-2 border-black rounded-full shadow-lg flex items-center justify-center animate-bounce duration-[3000ms]">
            <span className="text-yellow-300 font-bold border-2 border-yellow-300/50 rounded-full w-8 h-8 flex items-center justify-center text-xs">男</span>
         </div>
         {/* Petals (Using CSS gradient for simple shapes) */}
         <div className="absolute inset-0 pointer-events-none opacity-30 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink-300/50 via-transparent to-transparent bg-[length:100px_100px]"></div>
      </>
    );
  }
  if (themeId === 'af') {
    return (
      <>
        {/* Tree Silhouette */}
        <div className="absolute bottom-32 left-0 w-64 h-64 opacity-20 pointer-events-none">
           <div className="w-full h-full bg-black mask-image-[url('data:image/svg+xml;base64,...')]"></div> 
           {/* Simplifying: Just CSS shape tree */}
           <div className="absolute bottom-0 left-10 w-4 h-32 bg-black/40"></div>
           <div className="absolute bottom-28 left-0 w-32 h-12 bg-black/40 rounded-full"></div>
           <div className="absolute bottom-32 left-12 w-40 h-16 bg-black/40 rounded-full"></div>
        </div>
        {/* Sun */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-yellow-500 rounded-full blur-xl opacity-40"></div>
      </>
    );
  }
  if (themeId === 'eg') {
    return (
      <>
        {/* Eye of Horus / Pyramids */}
         <div className="absolute top-1/4 left-1/2 -translate-x-1/2 opacity-10 pointer-events-none">
            <div className="w-0 h-0 border-l-[150px] border-r-[150px] border-b-[200px] border-l-transparent border-r-transparent border-b-black"></div>
         </div>
         <div className="absolute top-24 left-10 text-6xl opacity-20 text-black font-serif">𓀀</div>
         <div className="absolute top-40 right-10 text-6xl opacity-20 text-black font-serif">𓀛</div>
      </>
    );
  }
  return null;
};

const App: React.FC = () => {
  const [levelNum, setLevelNum] = useState<number>(1);
  const [currentLevel, setCurrentLevel] = useState<LevelConfig>(generateLevel(1));
  const [gameState, setGameState] = useState<GameState>(GameState.START); // Start at Character Creation
  const [selectedUrinal, setSelectedUrinal] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [score, setScore] = useState<number>(0);
  
  // Theme State
  const worldNum = Math.ceil(levelNum / 10);
  const currentTheme = getTheme(worldNum);
  const stageNum = (levelNum - 1) % 10 + 1;
  const worldStr = `${worldNum}-${stageNum}`;

  // New States for NPC Simulation
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [npcIndex, setNpcIndex] = useState<number | null>(null);

  // Player Character
  const [playerAppearance, setPlayerAppearance] = useState<PlayerAppearance>({ head: 0, body: 0, legs: 0 });

  // Discovery Tracking
  const seenTypesRef = useRef<Set<OccupantType>>(new Set(['NORMAL']));
  const [newlyDiscoveredTypes, setNewlyDiscoveredTypes] = useState<OccupantType[]>([]);

  // Initialize level and check for new weirdos
  useEffect(() => {
    setCurrentLevel(generateLevel(levelNum));
    // Do NOT auto-set to PLAYING here, as it might override START/GAME_OVER
    if (gameState !== GameState.START && gameState !== GameState.GAME_OVER && gameState !== GameState.LEADERBOARD) {
        setGameState(GameState.PLAYING);
    }
    setSelectedUrinal(null);
    setFeedback(null);
    setIsSimulating(false);
    setNpcIndex(null);
  }, [levelNum]);

  // Separate effect to handle discovery logic whenever currentLevel updates
  useEffect(() => {
     const currentTypes = Object.values(currentLevel.occupants) as OccupantType[];
     const discovered = new Set<OccupantType>();
     
     currentTypes.forEach(t => {
         if (!seenTypesRef.current.has(t) && t !== 'NORMAL') {
             discovered.add(t);
         }
     });

     if (discovered.size > 0) {
         setNewlyDiscoveredTypes(Array.from(discovered));
         // Mark as seen immediately so they don't show up as 'new' in next level
         discovered.forEach(t => seenTypesRef.current.add(t));
     } else {
         setNewlyDiscoveredTypes([]);
     }
  }, [currentLevel]);

  const handleStartGame = (appearance: PlayerAppearance) => {
    setPlayerAppearance(appearance);
    setGameState(GameState.PLAYING);
  };

  const handleUrinalClick = async (index: number) => {
    if (gameState !== GameState.PLAYING || isSimulating) return;
    
    // Check occupancy
    if (currentLevel.occupiedIndices.includes(index)) return;

    setSelectedUrinal(index);
    setIsSimulating(true); // Lock input

    // 1. Determine Result immediately (logic wise)
    const result = getFeedbackForMove(index, currentLevel);
    
    // 2. Decide if simulation should run
    const isFutureRiskFailure = result.reason.includes('缺乏遠見');
    const randomChance = Math.random() > 0.5;
    const shouldRunSim = isFutureRiskFailure || randomChance;

    if (shouldRunSim) {
        // Run Simulation with Delay
        setTimeout(() => {
            const nextOccupiedIndices = [...currentLevel.occupiedIndices, index];
            const nextOccupants = { ...currentLevel.occupants, [index]: 'NORMAL' as const };
            const npcChoice = getAiChoice(
                currentLevel.totalUrinals, 
                nextOccupiedIndices, 
                nextOccupants, 
                currentLevel.entranceSide
            );
            
            setNpcIndex(npcChoice);

            // Show Result after NPC settles
            setTimeout(() => {
                showResult(result);
            }, 600);
        }, 500);
    } else {
        // Skip Simulation
        setTimeout(() => {
           showResult(result);
        }, 200);
    }
  };

  const showResult = (result: { valid: boolean; message: string; reason: string }) => {
    setGameState(GameState.LEVEL_RESULT);
    setFeedback({
        isCorrect: result.valid,
        message: result.message,
        reason: result.reason
    });

    if (result.valid) {
        setScore(prev => prev + (levelNum * 100));
        // Auto Advance if correct
        setTimeout(() => {
            handleNextLevel();
        }, 1500);
    } else {
        // Stay on Result screen, waiting for "Continue" to trigger Game Over
    }
  };

  const handleNextLevel = () => {
    setLevelNum(prev => prev + 1);
  };

  // Called when user clicks "Try Again / Continue" on a failure result
  const handleFailTransition = () => {
    // Transition to Leaderboard Input mode
    setGameState(GameState.GAME_OVER);
  };

  // Full Reset after Leaderboard
  const handleRestartGame = () => {
    setScore(0);
    seenTypesRef.current = new Set(['NORMAL']); // Reset discovery knowledge
    setGameState(GameState.PLAYING); // Explicitly reset game state

    // If level is already 1, useEffect won't trigger, so manual reset needed
    if (levelNum === 1) {
        setCurrentLevel(generateLevel(1));
        setSelectedUrinal(null);
        setFeedback(null);
        setIsSimulating(false);
        setNpcIndex(null);
    } else {
        setLevelNum(1); // Triggers useEffect to reset everything else
    }
  };

  // --- RENDER START SCREEN ---
  if (gameState === GameState.START) {
      return <CharacterSelection onStart={handleStartGame} />;
  }

  return (
    <div className={`min-h-screen ${currentTheme.textColor} flex flex-col overflow-hidden font-['DotGothic16'] relative transition-colors duration-1000`}>
      
      {/* --- DYNAMIC BACKGROUND WITH PATTERNS --- */}
      <div className={`absolute inset-0 z-0 ${currentTheme.bgGradient}`}></div>
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none"
           style={{
             backgroundImage: currentTheme.bgPattern,
             backgroundSize: currentTheme.id === 'us' ? '100px 100px' : '40px 40px'
           }}>
      </div>
      
      {/* --- RICH THEME DECORATIONS --- */}
      <ThemeDecorations themeId={currentTheme.id} />
      
      {/* --- DECORATION: FAN --- */}
      <div className="absolute top-16 right-10 w-24 h-24 bg-white/20 border-4 border-black/20 rounded-lg shadow-lg z-0 flex items-center justify-center overflow-hidden hidden sm:flex backdrop-blur-sm">
         <div className="w-20 h-2 bg-black/40 absolute fan-blade"></div>
         <div className="w-2 h-20 bg-black/40 absolute fan-blade"></div>
      </div>

      {/* --- HUD --- */}
      <GameHeader 
        level={currentLevel} 
        score={score} 
        onRestart={handleRestartGame} 
        worldName={currentTheme.name}
      />
      
      <main className="flex-grow flex flex-col items-center justify-end pb-32 relative z-10 w-full overflow-hidden">
        
        {/* Floating Indicator */}
        {!isSimulating && gameState === GameState.PLAYING && (
            <div className={`mb-4 ${currentTheme.accentColor} text-lg sm:text-xl font-bold drop-shadow-[2px_2px_0_#fff] animate-bounce bg-white/80 px-4 py-1 rounded-full border-2 border-current z-30`}>
                ▼ 請選擇最優雅的位置 ▼
            </div>
        )}
        
        {/* Simulating Messages */}
        {isSimulating && !feedback && (
             <div className="mb-4 text-black text-lg sm:text-xl font-bold drop-shadow-[2px_2px_0_#fff] animate-pulse bg-white/80 px-4 py-1 rounded-full border-2 border-black z-30">
                {npcIndex !== null ? "⚠️ 有人進來了..." : "... (無人進來)"}
            </div>
        )}

        {/* --- MAIN GAME ROW --- */}
        <div className="w-full max-w-7xl px-2 sm:px-4 flex items-end justify-center">
            
            {/* LEFT FEATURE */}
            {currentLevel.entranceSide === 'left' ? <EntranceDoor wallColor={currentTheme.wallColor} /> : <EndWall wallColor={currentTheme.wallColor} />}

            {/* URINALS CONTAINER */}
            <div className="flex flex-1 justify-evenly items-end mx-1 sm:mx-4 max-w-4xl h-80 pb-0">
                {Array.from({ length: currentLevel.totalUrinals }).map((_, index) => {
                    const occupantType = currentLevel.occupants[index];
                    const isOccupied = !!occupantType;
                    const isNpcSpot = npcIndex === index;
                    
                    // Show label if it's occupied by a type that is newly discovered in this level
                    const isNewDiscovery = isOccupied && newlyDiscoveredTypes.includes(occupantType);

                    return (
                        <Urinal
                        key={index}
                        index={index}
                        occupantType={isNpcSpot ? 'NORMAL' : occupantType}
                        isOccupied={isOccupied || isNpcSpot}
                        isSelected={selectedUrinal === index}
                        onClick={() => handleUrinalClick(index)}
                        disabled={gameState !== GameState.PLAYING || isSimulating}
                        themeColor={currentTheme.urinalColor}
                        isNewDiscovery={isNewDiscovery}
                        playerAppearance={playerAppearance}
                        />
                    );
                })}
            </div>

             {/* RIGHT FEATURE */}
             {currentLevel.entranceSide === 'left' ? <EndWall wallColor={currentTheme.wallColor} /> : <EntranceDoor wallColor={currentTheme.wallColor} />}

        </div>

      </main>

      {/* --- FLOOR --- */}
      <div className={`absolute bottom-0 w-full h-32 z-20 ${currentTheme.floorColor} border-t-8 border-black shadow-[0_-10px_20px_rgba(0,0,0,0.1)]`}>
          <div className="absolute top-0 left-0 right-0 h-4 bg-black/10 border-b-4 border-black/20"></div>
          {/* Floor Texture Pattern */}
          <div className="w-full h-full mt-4 opacity-30"
               style={{
                   backgroundImage: `
                     linear-gradient(45deg, #000 25%, transparent 25%, transparent 75%, #000 75%, #000)
                   `,
                   backgroundPosition: '0 0, 20px 20px',
                   backgroundSize: '40px 40px'
               }}
          ></div>
          <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/10 pointer-events-none"></div>
      </div>

      <footer className="absolute bottom-2 right-4 z-30 text-xs font-bold drop-shadow-sm opacity-50 mix-blend-overlay">
         BRO CODE SIMULATOR // TOILET EDITION
      </footer>

      {/* --- RESULT / LEADERBOARD MODALS --- */}
      {(gameState === GameState.LEVEL_RESULT || gameState === GameState.GAME_OVER) && (
        <ResultModal 
          feedback={feedback}
          onNext={handleNextLevel}
          onRetry={handleFailTransition} // This triggers Game Over logic
          onRestartGame={handleRestartGame} // This actual resets the game
          isGameOver={gameState === GameState.GAME_OVER}
          finalScore={score}
          currentWorldStr={worldStr}
          playerAppearance={playerAppearance}
        />
      )}
    </div>
  );
};

export default App;
