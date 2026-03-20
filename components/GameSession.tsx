
import React, { useState, useEffect, useRef } from 'react';
import { Investigator, GameMap, ChatMessage, DiceResult, Skill, MapCell, Scenario, GameSaveState } from '../types';
import { startScenario, sendPlayerAction, requestSkillCheck } from '../services/geminiService';
import DiceRoller from './DiceRoller';
import GameMapComponent from './GameMap';
import CharacterSheet from './CharacterSheet';
import { Send, Map as MapIcon, ScrollText, XCircle, Sparkles, SaveAll } from 'lucide-react';
import DOMPurify from 'dompurify';

interface GameSessionProps {
    investigator: Investigator;
    scenario: Scenario;
    savedState?: GameSaveState | null;
    onExit: () => void;
    onUpdateInvestigator?: (updated: Investigator) => void;
}

const getSaveKey = (scenarioId: string, charId: string) => `coc_game_save_${scenarioId}_${charId}`;

const GameSession: React.FC<GameSessionProps> = ({ investigator: initialInvestigator, scenario, savedState, onExit, onUpdateInvestigator }) => {
  const [investigator, setInvestigator] = useState<Investigator>(savedState?.investigatorState || initialInvestigator);
  const [gameMap, setGameMap] = useState<GameMap>(savedState?.mapState || scenario.initialMap);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(savedState?.chatHistory || []);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [diceRequest, setDiceRequest] = useState<Skill | null>(null);
  const [pendingSkill, setPendingSkill] = useState<Skill | null>(null);
  const [skillReason, setSkillReason] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);
  const investigatorRef = useRef(investigator);
  const mapRef = useRef(gameMap);
  const chatRef = useRef(chatHistory);

  // Keep refs in sync for auto-save
  useEffect(() => { investigatorRef.current = investigator; }, [investigator]);
  useEffect(() => { mapRef.current = gameMap; }, [gameMap]);
  useEffect(() => { chatRef.current = chatHistory; }, [chatHistory]);

  const saveGame = () => {
    const save: GameSaveState = {
      investigatorState: investigatorRef.current,
      mapState: mapRef.current,
      chatHistory: chatRef.current,
      scenarioId: scenario.id,
      characterId: initialInvestigator.id,
      savedAt: Date.now(),
    };
    localStorage.setItem(getSaveKey(scenario.id, initialInvestigator.id), JSON.stringify(save));
  };

  const clearSave = () => {
    localStorage.removeItem(getSaveKey(scenario.id, initialInvestigator.id));
  };

  useEffect(() => {
    // If restoring from save, just re-prime the AI with context and skip intro
    if (savedState) {
      const resumeGame = async () => {
        setLoading(true);
        // Build a summary of recent chat for AI context
        const recentChat = savedState.chatHistory.slice(-6).map(m => `${m.sender}: ${m.text}`).join('\n');
        const resumeContext = `[RESUMED SESSION]\n${recentChat}`;
        await startScenario(scenario.introText, scenario.aiMapContext, resumeContext);
        addLog('System', 'Session resumed from save.', 'meta');
        setLoading(false);
      };
      resumeGame();
      return;
    }

    const mapClone = JSON.parse(JSON.stringify(scenario.initialMap));
    if(mapClone.tokens[0]) {
        mapClone.tokens[0].name = initialInvestigator.name;
    }
    setGameMap(mapClone);

    const initGame = async () => {
      setLoading(true);
      addLog('System', `Investigator ${initialInvestigator.name} entered: ${scenario.title}`, 'meta');

      if(mapClone.tokens.length > 0) {
        const startX = mapClone.tokens[0].x;
        const startY = mapClone.tokens[0].y;
        updateMapVisibility(startX, startY, mapClone);
      }

      const aiResponse = await startScenario(scenario.introText, scenario.aiMapContext);
      addLog('Keeper', aiResponse.narrative, 'narrative');
      processAiUpdates(aiResponse, mapClone);
      setLoading(false);
    };
    initGame();
  }, [scenario.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const addLog = (sender: ChatMessage['sender'], text: string, type: ChatMessage['type'] = 'narrative') => {
    setChatHistory(prev => [...prev, {
      id: Date.now().toString() + Math.random(),
      sender,
      text,
      timestamp: Date.now(),
      type
    }]);
  };

  // FLOOD FILL VISIBILITY
  // Walls and Closed Doors block vision. Unlit areas limit visibility to ~3 cells from player.
  // Lit rooms are fully visible once reached. Dark areas use distance-limited torch light.
  const DARK_VISION_RANGE = 3;

  const updateMapVisibility = (startX: number, startY: number, map: GameMap) => {
    const visibleKeys = new Set<string>();
    const dimKeys = new Set<string>();
    // darkDist tracks distance traveled through unlit cells only (resets in lit rooms)
    const queue: {x: number, y: number, darkDist: number}[] = [{x: startX, y: startY, darkDist: 0}];
    const visited = new Map<string, number>(); // key -> best darkDist

    const isValid = (x: number, y: number) => x >= 0 && x < map.width && y >= 0 && y < map.height;
    const getCell = (x: number, y: number) => map.cells.find(c => c.x === x && c.y === y);

    const startCell = getCell(startX, startY);
    const startDarkDist = startCell?.lit ? 0 : 0; // player always sees where they stand

    visited.set(`${startX},${startY}`, 0);
    visibleKeys.add(`${startX},${startY}`);

    while (queue.length > 0) {
        const {x, y, darkDist} = queue.shift()!;

        const neighbors = [
            {nx: x+1, ny: y}, {nx: x-1, ny: y},
            {nx: x, ny: y+1}, {nx: x, ny: y-1},
            {nx: x+1, ny: y+1}, {nx: x-1, ny: y-1},
            {nx: x+1, ny: y-1}, {nx: x-1, ny: y+1}
        ];

        for (const {nx, ny} of neighbors) {
            const key = `${nx},${ny}`;
            if (!isValid(nx, ny)) continue;

            const cell = getCell(nx, ny);
            if (!cell) continue;

            // Calculate new dark distance: if this cell is lit, reset to 0; otherwise increment
            const cellIsLit = cell.lit === true;
            const newDarkDist = cellIsLit ? 0 : darkDist + 1;

            // In dark areas, enforce range limit
            if (!cellIsLit && newDarkDist > DARK_VISION_RANGE) continue;

            // Skip if already visited with a better (lower) dark distance
            if (visited.has(key) && visited.get(key)! <= newDarkDist) continue;
            visited.set(key, newDarkDist);

            visibleKeys.add(key);

            // Mark cells near the edge of dark vision as dim
            if (!cellIsLit && newDarkDist >= DARK_VISION_RANGE - 1) {
                dimKeys.add(key);
            } else {
                dimKeys.delete(key); // Clear dim if we found a better lit path
            }

            const isBlocking = cell.type === 'wall' || cell.type === 'void' || (cell.type === 'door' && !cell.isOpen);

            if (!isBlocking) {
                queue.push({x: nx, y: ny, darkDist: newDarkDist});
            }
        }
    }

    setGameMap(prev => {
        const newCells = prev.cells.map(cell => {
          const key = `${cell.x},${cell.y}`;
          const isVisible = visibleKeys.has(key);
          const isDim = dimKeys.has(key);
          return {
            ...cell,
            visible: isVisible,
            explored: cell.explored || isVisible,
            _dim: isDim
          };
        });
        return { ...prev, cells: newCells };
    });
  };

  const processAiUpdates = (response: any, currentMapState?: GameMap) => {
    if (response.gameStateUpdates) {
      setInvestigator(prev => {
        const up = response.gameStateUpdates;
        const newStats = { ...prev.stats };
        if (up.hpChange) newStats.HP = Math.max(0, newStats.HP + up.hpChange);
        if (up.sanChange) newStats.SAN = Math.max(0, newStats.SAN + up.sanChange);
        if (up.mpChange) newStats.MP = Math.max(0, newStats.MP + up.mpChange);
        
        let newInv = [...prev.inventory];
        if (up.addItem) newInv.push(up.addItem);
        if (up.removeItem) newInv = newInv.filter(i => i !== up.removeItem);

        return { ...prev, stats: newStats, inventory: newInv, status: up.newStatus || prev.status };
      });
    }

    if (response.mapUpdates) {
      setGameMap(prev => {
        let newCells = [...prev.cells];
        let newTokens = [...prev.tokens];

        if (response.mapUpdates.updateCell) {
            const uc = response.mapUpdates.updateCell;
            const idx = newCells.findIndex(c => c.x === uc.x && c.y === uc.y);
            if (idx >= 0) newCells[idx] = { ...newCells[idx], ...uc };
        }
        if (response.mapUpdates.revealCells) {
           response.mapUpdates.revealCells.forEach((rc: {x: number, y: number}) => {
             const idx = newCells.findIndex(c => c.x === rc.x && c.y === rc.y);
             if (idx >= 0) newCells[idx] = { ...newCells[idx], explored: true };
           });
        }
        if (response.mapUpdates.moveToken) {
           const mt = response.mapUpdates.moveToken;
           let tIdx = newTokens.findIndex(t => t.id === mt.id);
           if (tIdx === -1 && mt.id === 'player') tIdx = newTokens.findIndex(t => t.type === 'player');
           if (tIdx >= 0) newTokens[tIdx] = { ...newTokens[tIdx], x: mt.x, y: mt.y };
        }
        if (response.mapUpdates.addToken) newTokens.push(response.mapUpdates.addToken);
        if (response.mapUpdates.removeToken) newTokens = newTokens.filter(t => t.id !== response.mapUpdates.removeToken);

        const updatedMap = { ...prev, cells: newCells, tokens: newTokens };
        
        // Recalculate visibility if player moved
        setTimeout(() => {
             const playerToken = updatedMap.tokens.find(t => t.type === 'player');
             if (playerToken) {
                 updateMapVisibility(playerToken.x, playerToken.y, updatedMap);
             }
        }, 10);

        return updatedMap;
      });
    }
  };

  const executeAction = async (actionText: string, diceRes?: DiceResult) => {
    if (loading) return;
    setLoading(true);
    addLog('Player', actionText);

    try {
      const response = await sendPlayerAction(actionText, investigator, diceRes);
      addLog('Keeper', response.narrative, 'narrative');
      processAiUpdates(response);
      // Auto-save after each successful AI response
      setTimeout(() => saveGame(), 100);
    } catch (e) {
      addLog('System', 'Connection severed by the Void...', 'meta');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || loading) return;
    const text = inputText;
    setInputText('');
    await executeAction(text);
  };

  const handleDiceRoll = async (result: DiceResult) => {
    const outcomeLabel = result.outcome ? `(${result.outcome})` : '';
    addLog('System', `Rolled ${result.dice}: ${result.total} ${outcomeLabel}`, 'roll');

    // Immediate skill improvement on Hard Success or better
    if (result.dice === '1d100' && result.skillName && result.outcome &&
        (result.outcome === 'Hard Success' || result.outcome === 'Extreme Success' || result.outcome === 'Critical Success')) {
      const skill = investigator.skills.find(s => s.name === result.skillName);
      if (skill && skill.current < 90) {
        // Roll d100 for improvement — must roll > current skill value to improve
        const improvementRoll = Math.floor(Math.random() * 100) + 1;
        if (improvementRoll > skill.current) {
          const newVal = Math.min(90, skill.current + 1);
          setInvestigator(prev => ({
            ...prev,
            skills: prev.skills.map(s => s.name === result.skillName ? { ...s, current: newVal } : s)
          }));
          addLog('System', `Skill improvement! ${skill.name}: ${skill.current}% → ${newVal}% (rolled ${improvementRoll} > ${skill.current})`, 'meta');
        } else {
          addLog('System', `Skill improvement failed for ${skill.name} (rolled ${improvementRoll} ≤ ${skill.current})`, 'meta');
        }
      }
    }

    const actionContext = result.skillName
        ? `Rolled ${result.skillName}.`
        : `Rolled ${result.dice} (Result: ${result.total}).`;
    await executeAction(actionContext, result);
    setDiceRequest(null);
  };

  const handleSkillClick = (skill: Skill) => {
    if (loading) return;
    setPendingSkill(skill);
    setSkillReason('');
  };

  const handleSkillReasonSubmit = async () => {
    if (!pendingSkill || !skillReason.trim() || loading) return;
    setLoading(true);
    const skill = pendingSkill;
    const reason = skillReason.trim();
    setPendingSkill(null);
    setSkillReason('');

    addLog('Player', `I want to use ${skill.name}: ${reason}`);

    const response = await requestSkillCheck(skill.name, reason, investigator);
    addLog('Keeper', response.narrative, 'narrative');

    if (response.approved) {
      setDiceRequest(skill);
      addLog('System', `Approved! Roll ${skill.name} (${skill.current}%). Use the dice on the right.`, 'meta');
    }
    setLoading(false);
  };

  const handleCancelSkillRequest = () => {
    setPendingSkill(null);
    setSkillReason('');
  };

  const handleExitWithSave = () => {
    saveGame();
    onUpdateInvestigator?.(investigatorRef.current);
    onExit();
  };

  const handleExitWithoutSave = () => {
    clearSave();
    onUpdateInvestigator?.(investigatorRef.current);
    onExit();
  };

  const handleMapClick = async (cell: MapCell) => {
     if (loading) return;
     if (cell.explored) {
         let moveText = '';
         if (cell.type === 'door' && !cell.isOpen) {
             moveText = `I attempt to open the door at (${cell.x},${cell.y}).`;
         } else {
             moveText = `I move to the ${cell.description || 'area'} at (${cell.x},${cell.y}).`;
         }
         await executeAction(moveText);
     }
  };

  return (
    <div className="flex h-screen w-screen bg-[#050404] text-[#d6d3d1] font-sans overflow-hidden">
      
      {/* Left: Character Sheet */}
      <div className="w-80 flex-shrink-0 z-20 shadow-[10px_0_30px_rgba(0,0,0,0.8)] relative bg-[#0c0a09]">
        <CharacterSheet investigator={investigator} onSkillClick={handleSkillClick} />
      </div>

      {/* Center: Main Game Area (Tabletop) */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <div className="absolute inset-0 bg-[#0f0c0a] z-0"></div>

        {/* Map View */}
        <div className="flex-grow relative overflow-hidden z-10 p-6 flex flex-col">
             <div className="absolute top-4 left-6 z-20 flex items-center gap-2 text-[#d4af37] drop-shadow-md">
                <MapIcon size={16} />
                <span className="font-serif font-bold text-lg tracking-wide">{scenario.title}</span>
             </div>

             <div className="flex-1 rounded-xl border border-[#332b24] shadow-2xl bg-[#080706] overflow-hidden relative">
                 <GameMapComponent mapData={gameMap} onCellClick={handleMapClick} />
                 <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.9)]"></div>
             </div>
        </div>

        {/* Chat / Narrative Log */}
        <div className="h-[40%] flex flex-col bg-[#0c0a09] border-t border-[#332b24] z-20 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')]">
                {chatHistory.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.sender === 'Player' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
                        <div className={`max-w-[85%] rounded-lg p-4 text-sm leading-relaxed shadow-md backdrop-blur-sm
                            ${msg.sender === 'Player' 
                                ? 'bg-[#1c1917]/90 text-[#e5e5e5] border border-[#332b24] rounded-br-none' 
                                : msg.sender === 'System' 
                                    ? 'bg-transparent text-[#57534e] text-xs font-mono border border-dashed border-[#262626] py-2' 
                                    : 'bg-[#151210]/95 text-[#eaddcf] border-l-2 border-[#855a1f] font-body text-lg rounded-bl-none shadow-[0_4px_10px_rgba(0,0,0,0.3)]'}
                        `}>
                            {msg.sender === 'Keeper' && (
                                <span className="text-[#855a1f] font-serif font-bold block mb-2 text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Sparkles size={10} /> The Keeper
                                </span>
                            )}
                            <div dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(
                                    msg.text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-[#d4af37] font-serif">$1</strong>').replace(/\*(.*?)\*/g, '<em class="text-[#a8a29e]">$1</em>').replace(/\n/g, '<br/>'),
                                    { ALLOWED_TAGS: ['strong', 'em', 'br'], ALLOWED_ATTR: ['class'] }
                                )
                            }} />
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex items-center gap-3 text-[#57534e] text-xs uppercase tracking-widest p-2 animate-pulse">
                        <ScrollText size={14} className="text-[#855a1f]"/>
                        The Keeper is consulting the grimoire...
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-[#0a0908] border-t border-[#1c1917] flex gap-3 items-center relative">
                <input
                    type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Describe your action..." disabled={loading}
                    className="flex-1 bg-[#151210] border border-[#332b24] text-[#d6d3d1] p-4 rounded-lg focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]/30 placeholder-[#44403c] font-serif transition-all"
                />
                <button 
                    onClick={handleSendMessage} disabled={loading} 
                    className="btn-press bg-[#1c1917] hover:bg-[#2a241f] border border-[#332b24] text-[#d4af37] p-4 rounded-lg transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                    <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
            </div>
        </div>
      </div>

      {/* Right: Tools & Info */}
      <div className="w-80 bg-[#0c0a09] border-l border-[#2a241f] p-5 flex flex-col gap-6 z-20 shadow-[-10px_0_30px_rgba(0,0,0,0.8)]">
         <div className="flex justify-between items-center border-b border-[#262626] pb-4">
             <h2 className="text-[#57534e] uppercase tracking-[0.2em] text-xs font-bold">Tools of Fate</h2>
             <div className="flex items-center gap-2">
                 <button onClick={handleExitWithSave} className="text-[#44403c] hover:text-[#d4af37] transition-colors" title="Save & Exit">
                      <SaveAll size={18}/>
                 </button>
                 <button onClick={handleExitWithoutSave} className="text-[#44403c] hover:text-red-500 transition-colors" title="Exit Without Saving">
                      <XCircle size={18}/>
                 </button>
             </div>
         </div>

         <DiceRoller onRoll={handleDiceRoll} skillToCheck={diceRequest} />
         
         <div className="bg-[#12100e] p-5 rounded-lg border border-[#2a241f] flex-1 shadow-inner relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10"><MapIcon size={64}/></div>
            <h3 className="text-[#855a1f] font-serif text-lg mb-3 font-bold">{scenario.title.split('(')[0]}</h3>
            <p className="text-sm text-[#888] font-body italic mb-6 leading-relaxed">{scenario.description}</p>
            <div className="text-xs text-[#57534e] uppercase tracking-wider font-bold">
                Difficulty Class: <span className="text-[#d4af37]">{scenario.difficulty}</span>
            </div>
         </div>
      </div>

      {/* Skill Reason Prompt */}
      {pendingSkill && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c0a09] border border-[#332b24] rounded-lg max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-5 border-b border-[#2a241f]">
              <h3 className="text-lg font-serif text-[#d4af37] font-bold">
                Use {pendingSkill.name} ({pendingSkill.current}%)
              </h3>
              <p className="text-xs text-[#78716c] mt-1 font-body italic">
                Describe what you're doing that requires this skill.
              </p>
            </div>
            <div className="p-5">
              <input
                type="text"
                value={skillReason}
                onChange={(e) => setSkillReason(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSkillReasonSubmit()}
                placeholder="e.g. I search the bookshelf for hidden notes..."
                className="w-full bg-[#151210] border border-[#332b24] text-[#d6d3d1] p-3 rounded-lg focus:outline-none focus:border-[#d4af37] focus:ring-1 focus:ring-[#d4af37]/30 placeholder-[#44403c] font-serif"
                autoFocus
              />
            </div>
            <div className="p-4 border-t border-[#2a241f] flex gap-3 justify-end">
              <button
                onClick={handleCancelSkillRequest}
                className="px-4 py-2 text-[#57534e] hover:text-[#a8a29e] text-sm font-bold uppercase tracking-wide transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSkillReasonSubmit}
                disabled={!skillReason.trim()}
                className="btn-press px-5 py-2 bg-[#855a1f] hover:bg-[#a8792e] text-[#eaddcf] border border-[#d4af37] rounded font-bold uppercase tracking-wide text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ask Keeper
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameSession;
