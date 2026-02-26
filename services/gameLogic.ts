import { LevelConfig, OccupantType } from '../types';

/**
 * 核心常數：評分權重
 * 修改權重邏輯：距離 > 邊界 > 入口懲罰
 */
const SCORES = {
  ADJACENT_PENALTY: -10000,   // 緊鄰他人 (絕對禁止)
  WEIRDO_NEIGHBOR: -20000,    // 緊鄰怪人 (絕對禁止中的禁止)
  DISTANCE_BONUS: 100,        // 距離分數 (權重最高，確保距離優先)
  EDGE_BONUS: 10,             // 靠牆獎勵 (小於 1 單位距離分數，避免為了靠牆而犧牲距離)
  ENTRANCE_PENALTY: -30,      // 入口處懲罰 (大於靠牆獎勵，讓入口處的靠牆位比普通中間位差)
  FUTURE_RISK_PENALTY: -5000, // 未來風險：導致下一個人無處可去
};

const getDistanceToNearest = (index: number, occupied: Set<number>, total: number): number => {
  if (occupied.size === 0) return total; // 無人時距離視為無限大(或最大長度)
  let minDistance = Infinity;
  occupied.forEach((occIdx) => {
    const dist = Math.abs(index - occIdx);
    if (dist < minDistance) {
      minDistance = dist;
    }
  });
  return minDistance;
};

const isNextToWeirdo = (index: number, occupants: Record<number, OccupantType>): boolean => {
  const left = occupants[index - 1];
  const right = occupants[index + 1];
  const isWeirdo = (type?: OccupantType) => type && type !== 'NORMAL';
  return isWeirdo(left) || isWeirdo(right);
};

/**
 * 計算單一位置的基礎分數 (不含未來模擬)
 * 這是 NPC (下一個人) 判斷位置的依據 - 確保 NPC 有 Sense
 */
const calculateSpotScore = (
  index: number,
  totalUrinals: number,
  occupiedIndices: number[],
  occupants: Record<number, OccupantType>,
  entranceSide: 'left' | 'right'
): number => {
  const occupiedSet = new Set(occupiedIndices);
  
  // 1. 已被佔用
  if (occupiedSet.has(index)) return -99999;

  let score = 0;
  const dist = getDistanceToNearest(index, occupiedSet, totalUrinals);

  // 2. 絕對規則：緊鄰懲罰
  if (dist === 1) score += SCORES.ADJACENT_PENALTY;

  // 3. 絕對規則：怪人迴避
  if (isNextToWeirdo(index, occupants)) score += SCORES.WEIRDO_NEIGHBOR;

  // 4. 距離原則 (最高權重)
  score += dist * SCORES.DISTANCE_BONUS;

  // 5. 邊界原則
  const isEdge = index === 0 || index === totalUrinals - 1;
  if (isEdge) score += SCORES.EDGE_BONUS;

  // 6. 入口迴避 (如果是邊界且是入口側)
  if (index === 0 && entranceSide === 'left') score += SCORES.ENTRANCE_PENALTY;
  if (index === totalUrinals - 1 && entranceSide === 'right') score += SCORES.ENTRANCE_PENALTY;

  return score;
};

/**
 * 模擬 AI (下一個進來的人) 的選擇
 * 返回 AI 會選擇的最佳位置索引
 */
export const getAiChoice = (
  totalUrinals: number,
  occupiedIndices: number[],
  occupants: Record<number, OccupantType>,
  entranceSide: 'left' | 'right'
): number | null => {
  let bestScore = -Infinity;
  let candidates: number[] = [];

  for (let i = 0; i < totalUrinals; i++) {
    if (occupiedIndices.includes(i)) continue;
    const score = calculateSpotScore(i, totalUrinals, occupiedIndices, occupants, entranceSide);
    
    if (score > bestScore) {
      bestScore = score;
      candidates = [i];
    } else if (score === bestScore) {
      candidates.push(i);
    }
  }

  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
};

/**
 * 玩家的最佳位置計算 (包含未來預判)
 */
export const calculateBestSpots = (
  totalUrinals: number, 
  occupiedIndices: number[], 
  occupants: Record<number, OccupantType>,
  entranceSide: 'left' | 'right'
): number[] => {
  let bestFinalScore = -Infinity;
  let bestSpots: number[] = [];

  for (let i = 0; i < totalUrinals; i++) {
    if (occupiedIndices.includes(i)) continue;

    // A. 計算當前狀態分數
    let currentScore = calculateSpotScore(i, totalUrinals, occupiedIndices, occupants, entranceSide);

    // B. 未來模擬：假設玩家選了 i
    const nextOccupiedIndices = [...occupiedIndices, i];
    const nextOccupants = { ...occupants, [i]: 'NORMAL' as OccupantType }; 
    
    // 預測下一個路人(有 Sense 的 NPC)會選哪
    const nextGuyIdx = getAiChoice(totalUrinals, nextOccupiedIndices, nextOccupants, entranceSide);

    if (nextGuyIdx !== null) {
       // 計算 NPC 選完後，NPC 與最近人的距離
       const npcDist = getDistanceToNearest(nextGuyIdx, new Set(nextOccupiedIndices), totalUrinals);
       
       // 如果 NPC 雖然選了最佳位，但距離仍然只有 1 (被迫貼著某人)
       // 這代表玩家的選擇導致了局面的惡化 (沒有留出安全位)
       if (npcDist === 1) {
          currentScore += SCORES.FUTURE_RISK_PENALTY;
       }
    }

    if (currentScore > bestFinalScore) {
      bestFinalScore = currentScore;
      bestSpots = [i];
    } else if (currentScore === bestFinalScore) {
      bestSpots.push(i);
    }
  }

  return bestSpots;
};

export const getFeedbackForMove = (
  selectedIndex: number, 
  config: LevelConfig
): { valid: boolean; message: string; reason: string } => {
  const { totalUrinals, occupiedIndices, occupants, entranceSide } = config;

  const bestSpots = calculateBestSpots(totalUrinals, occupiedIndices, occupants, entranceSide);
  
  if (bestSpots.includes(selectedIndex)) {
    return {
      valid: true,
      message: "✅ 正確！",
      reason: "完美的判斷。你考慮到了現在，也預判了未來。"
    };
  }

  const occupiedSet = new Set(occupiedIndices);
  const dist = getDistanceToNearest(selectedIndex, occupiedSet, totalUrinals);
  if (dist === 1) return { valid: false, message: "❌ 太尷尬了", reason: "一定要貼著別人站嗎？這裡還有更遠的空位。" };
  if (isNextToWeirdo(selectedIndex, occupants)) return { valid: false, message: "❌ 危險！", reason: "除非無路可退，否則絕對不要站在怪人旁邊！" };

  // 檢查是否是「未來預判」導致的錯誤
  const currentScore = calculateSpotScore(selectedIndex, totalUrinals, occupiedIndices, occupants, entranceSide);
  const nextOccupiedIndices = [...occupiedIndices, selectedIndex];
  const nextOccupants = { ...occupants, [selectedIndex]: 'NORMAL' as OccupantType };
  const nextGuyIdx = getAiChoice(totalUrinals, nextOccupiedIndices, nextOccupants, entranceSide);
  
  if (nextGuyIdx !== null) {
      const npcDist = getDistanceToNearest(nextGuyIdx, new Set(nextOccupiedIndices), totalUrinals);
      // 如果因為你的選擇，導致下一個人被迫貼著人站 (NPC距離=1)
      if (npcDist === 1) {
           return { 
              valid: false, 
              message: "❌ 缺乏遠見", 
              reason: "雖然你現在的位置還行，但你害得下一個人進來後無處可去，只能被迫貼著人站。" 
          };
      }
  }

  // 如果不是未來問題，那可能是單純的分數比較 (例如沒選靠牆，或者距離不是最大)
  const bestSpot = bestSpots[0]; 
  const isEdge = selectedIndex === 0 || selectedIndex === totalUrinals - 1;
  const isEntrance = (selectedIndex === 0 && entranceSide === 'left') || (selectedIndex === totalUrinals - 1 && entranceSide === 'right');
  
  if (isEntrance) {
      return { valid: false, message: "❌ 門口好擠", reason: "雖然這是靠牆位，但就在入口旁。選另一邊靠牆的位子會更有隱私。" };
  }
  
  if (!isEdge && (bestSpot === 0 || bestSpot === totalUrinals - 1)) {
      const bestIsSafeEdge = (bestSpot === 0 && entranceSide !== 'left') || (bestSpot === totalUrinals - 1 && entranceSide !== 'right');
      if (bestIsSafeEdge) {
        return { valid: false, message: "❌ 失去優勢", reason: "明明有遠離門口的靠牆位子你不選？角落最有安全感。" };
      }
  }

  return { valid: false, message: "❌ 還有更好的", reason: "你的選擇不夠優雅，請試著將空間做更平均的分配。" };
};

export const generateLevel = (levelNum: number): LevelConfig => {
  const entranceSide = Math.random() > 0.5 ? 'left' : 'right';
  
  const createOccupants = (indices: number[], types?: OccupantType[]): Record<number, OccupantType> => {
    const rec: Record<number, OccupantType> = {};
    indices.forEach((idx, i) => {
      rec[idx] = types ? types[i] : 'NORMAL';
    });
    return rec;
  };

  // Static Tutorials
  if (levelNum === 1) return { 
    id: 1, totalUrinals: 3, occupiedIndices: [0], occupants: createOccupants([0]), 
    description: "入門：保持距離。", entranceSide: 'left' 
  };
  
  if (levelNum === 2) return { 
    id: 2, totalUrinals: 5, occupiedIndices: [0, 4], occupants: createOccupants([0, 4]), 
    description: "選擇：靠牆優先，但要注意入口。", entranceSide 
  };

  if (levelNum === 3) return {
    id: 3, totalUrinals: 6, occupiedIndices: [2], occupants: createOccupants([2], ['HOMELESS']),
    description: "警告：中間有個奇怪的人。", entranceSide
  };

  // Procedural Generation
  // 10 關以後，數量在 7, 8, 9 之間浮動
  let baseUrinals = 5 + Math.floor(levelNum / 2);
  if (levelNum > 10) {
    baseUrinals = 7 + Math.floor(Math.random() * 3); // 7, 8, or 9
  }
  const maxLimit = 9; 
  baseUrinals = Math.min(maxLimit, baseUrinals);
  
  // 調整佔用密度：40% ~ 60%
  const minOccupied = Math.floor(baseUrinals * 0.4);
  const maxOccupied = Math.floor(baseUrinals * 0.6);
  const numOccupied = minOccupied + Math.floor(Math.random() * (maxOccupied - minOccupied + 1));
  
  const occupiedSet = new Set<number>();
  const occupants: Record<number, OccupantType> = {};

  while (occupiedSet.size < numOccupied) {
    const r = Math.floor(Math.random() * baseUrinals);
    occupiedSet.add(r);
  }

  // 調整怪人機率
  const weirdoChance = Math.min(0.3, 0.1 + (levelNum * 0.015));
  
  Array.from(occupiedSet).sort((a,b)=>a-b).forEach(idx => {
    if (Math.random() < weirdoChance) {
      const weirdoTypes: OccupantType[] = ['HOMELESS', 'DRUNK', 'MESSY'];
      occupants[idx] = weirdoTypes[Math.floor(Math.random() * weirdoTypes.length)];
    } else {
      occupants[idx] = 'NORMAL';
    }
  });

  return {
    id: levelNum,
    totalUrinals: baseUrinals,
    occupiedIndices: Array.from(occupiedSet).sort((a, b) => a - b),
    occupants,
    description: `Level ${levelNum}: ${levelNum > 10 ? '專家模式' : '預判未來的訪客'}`,
    entranceSide
  };
};