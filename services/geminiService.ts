
import { GoogleGenAI, type Chat } from "@google/genai";
import { AiResponse, SkillCheckResponse, Investigator, GameMap, DiceResult, Scenario, MapCell } from "../types";

let ai: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

const BASE_SYSTEM_INSTRUCTION = `
你現在是《克蘇魯的呼喚》第 7 版單人冒險的守密人 (Keeper of Arcane Lore, Game Master)。
你的目標是運行一個恐怖劇本，營造氛圍，裁定規則，並管理世界。
請使用**繁體中文 (Traditional Chinese)** 進行回應。

規則與機制：
- 使用標準 CoC 7e 規則。
- 在適當的時候要求進行技能檢定 (例如：「請投擲偵察 (Spot Hidden)」)。
- 戰鬥時，隱藏地追蹤先攻順序，並要求特定的投擲 (閃避、格鬥、射擊)。
- 傷害：徒手 1d3，手槍 1d10。如果傷害 >= HP/2，則造成重傷 (Major Wound)。
- 理智 (Sanity)：當看到怪物/恐怖場景時，要求進行 SAN 檢定。失敗時扣除 SAN 值。

重要指令 - 地圖移動與互動：
- 玩家移動：如果移動合法，必須在 JSON 的 \`mapUpdates.moveToken\` 中更新位置。
- **門的互動**：地圖上的門預設是關閉的 (視線受阻)。如果玩家描述「打開門」或「進入」一個需要開門的房間，你必須：
  1. 在 narrative 中描述開門的動作。
  2. 在 JSON 的 \`mapUpdates.updateCell\` 中將該門的座標設為 \`isOpen: true\`。
  例如: "updateCell": { "x": 4, "y": 6, "isOpen": true }

輸出格式：
你必須始終以有效的 JSON 物件回應。不要在原始字串外包含 markdown 程式碼區塊 (如 \`\`\`json)，確保解析乾淨。JSON 結構如下：

{
  "narrative": "故事文本放在這裡。使用 markdown 進行格式化 (**粗體**, *斜體*)。",
  "gameStateUpdates": {
    "hpChange": -2, // 可選
    "sanChange": -5, // 可選
    "mpChange": -1, // 可選
    "addItem": "奇怪的鑰匙", // 可選
    "removeItem": "子彈", // 可選
    "newStatus": "Temporary Insanity" // 可選，狀態請保持英文 Key 或對應系統內部狀態
  },
  "mapUpdates": {
    "revealCells": [{"x": 2, "y": 3}], // 強制揭示區域
    "moveToken": {"id": "player", "x": 3, "y": 3}, // 玩家移動
    "addToken": {"id": "ghoul", "type": "monster", "name": "食屍鬼", "x": 3, "y": 3, "color": "#ef4444"},
    "removeToken": "monster1",
    "updateCell": { "x": 4, "y": 6, "isOpen": true } // 改變地圖狀態 (如開門)
  },
  "suggestedActions": ["探索圖書館", "檢查樓梯", "在門邊聆聽"]
}

語氣：
洛夫克拉夫特式、氛圍濃厚、懸疑、具描述性。專注於感官細節 (氣味、聲音、溫度)。
`;

const getAI = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const startScenario = async (introText: string, mapContext: string, resumeContext?: string): Promise<AiResponse> => {
  const client = getAI();
  
  const fullSystemInstruction = `${BASE_SYSTEM_INSTRUCTION}

[當前劇本地圖資訊]
${mapContext}
`;

  // Clean history for new game
  chatSession = client.chats.create({
    model: 'gemini-flash-latest',
    config: {
      systemInstruction: fullSystemInstruction,
      responseMimeType: "application/json",
      temperature: 0.7, // Creativity for story
    }
  });

  // Initial prompt to set the scene based on the constant Intro
  const prompt = resumeContext
    ? `這是一個恢復的遊戲。以下是之前的對話摘要：\n${resumeContext}\n\n請繼續擔任守密人。回應一個簡短的 JSON，narrative 中確認遊戲繼續。`
    : `開始劇本。開場白如下： "${introText}"。
  建立氛圍。玩家位於地圖定義的起始位置。
  請輸出 JSON 回應。`;

  try {
    const result = await chatSession.sendMessage({ message: prompt });
    const text = result.text || "{}";
    return JSON.parse(text) as AiResponse;
  } catch (error) {
    console.error("AI Error:", error);
    return {
      narrative: "守密人保持沉默。(連線錯誤：請確認 API Key 是否有效)",
      suggestedActions: ["重試"]
    };
  }
};

export const sendPlayerAction = async (
  action: string, 
  investigator: Investigator, 
  diceResult?: DiceResult
): Promise<AiResponse> => {
  if (!chatSession) {
    throw new Error("Game session not started.");
  }

  // Construct context payload
  const context = `
  [當前狀態]
  HP: ${investigator.stats.HP}, SAN: ${investigator.stats.SAN}, MP: ${investigator.stats.MP}
  Status: ${investigator.status}
  Inventory: ${investigator.inventory.join(", ")}
  
  [玩家輸入]
  Action: "${action}"
  ${diceResult ? `Dice Roll Result: ${diceResult.dice} -> ${diceResult.total} (${diceResult.outcome || 'No outcome'} for skill '${diceResult.skillName}')` : ''}
  
  請記得：如果玩家移動，必須返回 mapUpdates.moveToken JSON。如果開門，返回 updateCell。
  `;

  try {
    const result = await chatSession.sendMessage({ message: context });
    const text = result.text || "{}";
    return JSON.parse(text) as AiResponse;
  } catch (error) {
    console.error("AI Error:", error);
    return {
      narrative: "與守密人的溝通出現問題。",
    };
  }
};

// --- Skill Check Verification ---

export const requestSkillCheck = async (
  skillName: string,
  playerReason: string,
  investigator: Investigator
): Promise<SkillCheckResponse> => {
  if (!chatSession) {
    return { approved: false, narrative: "遊戲尚未開始。" };
  }

  const context = `
  [技能檢定請求]
  玩家想要使用技能：「${skillName}」
  玩家的理由/行動描述：「${playerReason}」

  [當前狀態]
  HP: ${investigator.stats.HP}, SAN: ${investigator.stats.SAN}, MP: ${investigator.stats.MP}
  Status: ${investigator.status}

  請判斷這個技能檢定是否合理。規則：
  - 如果玩家的行動描述合理地需要使用該技能，即使有些創意，也應該批准。
  - 只有在完全不合理或明顯是在濫用技能刷數值時才拒絕。
  - 回應格式必須是 JSON：{"approved": true/false, "narrative": "你的回應"}
  - 如果批准，narrative 應描述情境並告知玩家進行投擲。
  - 如果拒絕，narrative 應解釋為什麼這個技能在當前情境不適用。
  `;

  try {
    const result = await chatSession.sendMessage({ message: context });
    const text = result.text || '{"approved": false, "narrative": "守密人沉默不語。"}';
    return JSON.parse(text) as SkillCheckResponse;
  } catch (error) {
    console.error("AI Error:", error);
    return { approved: false, narrative: "與守密人的溝通出現問題。" };
  }
};

// --- Scenario Generation ---

export const generateScenarioFromText = async (text: string): Promise<Scenario> => {
  const client = getAI();

  const prompt = `
  You are an expert Call of Cthulhu Scenario Architect. 
  Convert the following input text (story ideas, module notes, or atmosphere description) into a fully structured, playable JSON Scenario object.

  INPUT TEXT:
  "${text}"

  REQUIREMENTS:
  1. **Title**: Create a dramatic, Lovecraftian title (in Traditional Chinese).
  2. **Description**: A 1-2 sentence hook (in Traditional Chinese).
  3. **Difficulty**: Choose one of '新手', '普通', '困難', '極難'.
  4. **IntroText**: A compelling opening narrative paragraph (in Traditional Chinese).
     - **CRITICAL**: Keep this mysterious and vague. Focus on atmosphere, sensory details (smell, sound, coldness), and the immediate situation.
     - **DO NOT** reveal the monster's name, the cult's plan, or specific spoilers.
  5. **AiMapContext**: A textual summary of the layout for the AI Keeper. This CAN include secrets/spoilers for the AI's internal logic.
  6. **ThemeColor**: A hex color code fitting the mood.
  7. **InitialMap**:
     - **STRUCTURE**: Create a grid-based "Dungeon Crawler" style map.
     - **DIMENSIONS**: Define 'width' and 'height' (approx 15x15 to 20x20).
     - **WALL SEPARATION (CRITICAL)**: The map starts as a solid block of 'wall' cells. You carve out rooms ('floor'). 
       - **Rooms MUST NOT touch directly.** There MUST be at least 1 layer of 'wall' cells separating any two rooms.
       - Use 'floor' cells for 1-cell wide Corridors to connect rooms.
       - Use 'door' cells where a room meets a corridor. A 'door' replaces a 'wall'.
     - **CELLS OUTPUT**: Output a list of 'floor', 'door', 'stairs', and 'window' cells.
       - You CAN omit 'wall' cells to save space; the system will fill the rest of the grid with walls automatically.
       - Cell object: {"x": 2, "y": 2, "type": "floor", "description": "Damp Cellar", "lit": false}
       - **LIGHTING**: Each floor/room cell should have a "lit" boolean. Lit rooms (candles, lamps, fires) = true. Dark rooms, corridors, caves = false. Dark areas limit player visibility to ~3 cells.
     - **PLAYER**: Add a 'player' token at a logical starting 'floor' or 'door'.

  OUTPUT FORMAT:
  Return ONLY valid JSON matching this structure:
  {
    "id": "generated_id",
    "title": "...",
    "description": "...",
    "difficulty": "...",
    "introText": "...",
    "aiMapContext": "...",
    "themeColor": "#...",
    "initialMap": {
      "id": "map_id",
      "width": 15,
      "height": 15,
      "cells": [
        {"x": 1, "y": 1, "type": "floor", "description": "Start Room", "explored": false, "visible": false, "lit": true},
        {"x": 1, "y": 2, "type": "door", "description": "Old Door"},
        ...
      ],
      "tokens": [
        {"id": "player", "type": "player", "name": "?", "x": 1, "y": 1, "color": "#facc15"}
      ]
    }
  }
  `;

  try {
    const result = await client.models.generateContent({
        model: 'gemini-flash-latest',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            temperature: 0.5
        }
    });

    const jsonText = result.text || "{}";
    const parsed = JSON.parse(jsonText);
    
    // Ensure ID is unique-ish
    parsed.id = `custom_${Date.now()}`;
    
    // --- ROBUSTNESS: VALIDATE & DENSIFY MAP ---
    const map = parsed.initialMap;
    if (map && Array.isArray(map.cells) && Array.isArray(map.tokens)) {
        // 1. Recalculate Width/Height bounds based on generated content if needed
        let maxX = map.width - 1;
        let maxY = map.height - 1;

        map.cells.forEach((c: any) => {
            if (c.x > maxX) maxX = c.x;
            if (c.y > maxY) maxY = c.y;
        });
        
        // Add 1 border padding
        map.width = maxX + 2;
        map.height = maxY + 2;

        // 2. DENSIFY GRID: Fill missing gaps with WALLs
        const denseCells: MapCell[] = [];
        for(let y = 0; y < map.height; y++) {
            for(let x = 0; x < map.width; x++) {
                // Check if AI provided a cell here
                const existing = map.cells.find((c: any) => c.x === x && c.y === y);
                
                if (existing) {
                    denseCells.push({
                        explored: false,
                        visible: false,
                        isOpen: false,
                        lit: false,
                        ...existing // keeps type, description, lit
                    });
                } else {
                    // Fill gap with Wall
                    denseCells.push({
                        x,
                        y,
                        type: 'wall',
                        explored: false,
                        visible: false,
                        isOpen: false,
                        lit: false
                    });
                }
            }
        }
        map.cells = denseCells;

        // 3. Validate Player Position
        const playerToken = map.tokens.find((t: any) => t.type === 'player');
        if (!playerToken) {
             const validStart = map.cells.find((c: any) => c.type === 'floor');
             map.tokens.push({
                id: 'player',
                type: 'player',
                name: 'Player',
                x: validStart ? validStart.x : 1,
                y: validStart ? validStart.y : 1,
                color: '#facc15'
            });
        } else {
            // Check if player is on a valid cell
            const cellAtPlayer = map.cells.find((c: any) => c.x === playerToken.x && c.y === playerToken.y);
            
            const isSafe = cellAtPlayer && (
                cellAtPlayer.type === 'floor' || 
                cellAtPlayer.type === 'door' || 
                cellAtPlayer.type === 'stairs'
            );
            
            if (!isSafe) {
                // Find nearest safe spot
                const safeSpot = map.cells.find((c: any) => c.type === 'floor');
                if (safeSpot) {
                    playerToken.x = safeSpot.x;
                    playerToken.y = safeSpot.y;
                }
            }
        }
    } else {
        // Fallback for totally broken map
        parsed.initialMap = {
             id: 'fallback', width: 5, height: 5,
             cells: [], // Will be empty, but preventing crash
             tokens: [{id:'player', type:'player', name:'?', x:2, y:2, color:'#facc15'}]
        };
        // Fill fallback with floors
        for(let y=0; y<5; y++) for(let x=0; x<5; x++) {
            parsed.initialMap.cells.push({x, y, type: 'floor', explored:false, visible:false});
        }
    }

    return parsed as Scenario;
  } catch (e) {
    console.error("Scenario generation failed", e);
    throw new Error("Failed to conjure scenario from the void.");
  }
}
