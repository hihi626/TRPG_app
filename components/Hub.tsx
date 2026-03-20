
import React, { useState, useEffect } from 'react';
import { Skull, Scroll, Map, Book, Flame, Play, Trash2, Clock } from 'lucide-react';
import { GameSaveState, Scenario } from '../types';
import { SCENARIOS } from '../constants';

interface SaveEntry {
  key: string;
  save: GameSaveState;
  scenarioTitle: string;
}

interface HubProps {
  onNavigate: (view: 'character-list' | 'scenario-selection') => void;
  onResumeSave: (save: GameSaveState, scenario: Scenario) => void;
  onDeleteSave: (key: string) => void;
  customScenarios: Scenario[];
}

const Hub: React.FC<HubProps> = ({ onNavigate, onResumeSave, onDeleteSave, customScenarios }) => {
  const [saves, setSaves] = useState<SaveEntry[]>([]);

  const allScenarios = [...SCENARIOS, ...customScenarios];

  useEffect(() => {
    const entries: SaveEntry[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('coc_game_save_')) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key)!) as GameSaveState;
          const scenario = allScenarios.find(s => s.id === parsed.scenarioId);
          entries.push({
            key,
            save: parsed,
            scenarioTitle: scenario?.title || 'Unknown Scenario',
          });
        } catch { /* skip corrupted */ }
      }
    }
    entries.sort((a, b) => b.save.savedAt - a.save.savedAt);
    setSaves(entries);
  }, [customScenarios]);

  const handleDeleteSave = (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this saved session permanently?')) {
      onDeleteSave(key);
      setSaves(prev => prev.filter(s => s.key !== key));
    }
  };

  const handleResume = (entry: SaveEntry) => {
    const scenario = allScenarios.find(s => s.id === entry.save.scenarioId);
    if (scenario) {
      onResumeSave(entry.save, scenario);
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col items-center h-full w-full bg-[#050404] text-stone-300 relative overflow-hidden">

      {/* Background Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#1a1510] via-[#0a0908] to-black opacity-100" />
      <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-amber-900/10 to-transparent pointer-events-none" />

      {/* Ambient Floating Embers */}
      <div className="absolute w-2 h-2 bg-amber-500 rounded-full blur-[2px] animate-float opacity-40 top-1/4 left-1/4"></div>
      <div className="absolute w-1 h-1 bg-red-500 rounded-full blur-[1px] animate-float opacity-30 top-3/4 right-1/4 animation-delay-2000"></div>
      <div className="absolute w-1.5 h-1.5 bg-orange-400 rounded-full blur-[2px] animate-float opacity-20 bottom-10 left-10 animation-delay-4000"></div>

      <div className="z-10 flex flex-col items-center max-w-5xl w-full p-8 h-full overflow-y-auto custom-scrollbar">

        {/* Title Section */}
        <div className="mb-12 text-center relative group shrink-0 pt-8">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-amber-600/20 blur-[50px] rounded-full group-hover:bg-amber-600/30 transition-all duration-1000"></div>

            <div className="relative inline-block p-6 border border-[#332b24] bg-[#0c0a09] rounded-full mb-6 shadow-[0_0_30px_rgba(0,0,0,0.8)] ring-1 ring-amber-900/30 group-hover:ring-amber-600/50 transition-all">
                <Skull size={48} className="text-[#855a1f] group-hover:text-[#d4af37] transition-colors duration-700 drop-shadow-md" />
            </div>

            <h1 className="text-5xl md:text-7xl font-serif text-transparent bg-clip-text bg-gradient-to-b from-[#d4af37] via-[#bfa15f] to-[#5e4b35] font-bold mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] tracking-widest uppercase">
                Cthulhu
            </h1>
            <h2 className="text-lg md:text-xl text-[#855a1f] font-body italic tracking-[0.2em] border-t border-b border-[#332b24] py-2 px-10 bg-black/30 backdrop-blur-sm">
                Call of Cthulhu 7th Ed
            </h2>
        </div>

        {/* Main Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl px-4 mb-10 shrink-0">

          {/* New Game */}
          <button
            onClick={() => onNavigate('scenario-selection')}
            className="btn-press group relative h-48 bg-[#0f0c0a] border border-[#332b24] rounded-lg hover:border-[#d4af37]/50 transition-all duration-500 overflow-hidden flex flex-col items-center justify-center gap-4 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]"
          >
            <div className="absolute top-2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#855a1f] to-transparent opacity-50"></div>
            <div className="absolute bottom-2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#855a1f] to-transparent opacity-50"></div>
            <div className="relative p-4 rounded-full border border-[#2a241f] bg-[#050404] group-hover:border-[#d4af37] transition-colors duration-500 shadow-inner">
                <Map size={40} className="text-[#6b5842] group-hover:text-[#d4af37] transition-colors duration-300" />
            </div>
            <div className="z-10 text-center">
              <h3 className="text-2xl font-serif font-bold text-[#a89f91] group-hover:text-[#eaddcf] mb-1 transition-colors">
                New Game
              </h3>
              <p className="text-xs text-[#574c41] font-body italic group-hover:text-[#d4af37] transition-colors">Select a Scenario & Enter the Void</p>
            </div>
          </button>

          {/* Investigators */}
          <button
            onClick={() => onNavigate('character-list')}
            className="btn-press group relative h-48 bg-[#0f0c0a] border border-[#332b24] rounded-lg hover:border-[#855a1f]/50 transition-all duration-500 overflow-hidden flex flex-col items-center justify-center gap-4 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] hover:shadow-[0_0_20px_rgba(133,90,31,0.1)]"
          >
            <div className="absolute top-2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#332b24] to-transparent opacity-50"></div>
            <div className="absolute bottom-2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#332b24] to-transparent opacity-50"></div>
            <div className="relative p-4 rounded-full border border-[#2a241f] bg-[#050404] group-hover:border-[#a8a29e] transition-colors duration-500 shadow-inner">
                 <Scroll size={40} className="text-[#6b5842] group-hover:text-[#a8a29e] transition-colors duration-300" />
            </div>
            <div className="z-10 text-center">
              <h3 className="text-2xl font-serif font-bold text-[#a89f91] group-hover:text-[#eaddcf] mb-1 transition-colors">
                Investigators
              </h3>
              <p className="text-xs text-[#574c41] font-body italic group-hover:text-[#a8a29e] transition-colors">Manage Dossiers & Souls</p>
            </div>
          </button>
        </div>

        {/* Saved Games Section */}
        {saves.length > 0 && (
          <div className="w-full max-w-4xl px-4 mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#332b24] to-transparent"></div>
              <h3 className="text-[#57534e] uppercase tracking-[0.2em] text-xs font-bold shrink-0">Saved Sessions</h3>
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#332b24] to-transparent"></div>
            </div>

            <div className="space-y-3">
              {saves.map(entry => {
                const inv = entry.save.investigatorState;
                const msgCount = entry.save.chatHistory.filter(m => m.sender === 'Keeper').length;
                return (
                  <button
                    key={entry.key}
                    onClick={() => handleResume(entry)}
                    className="btn-press w-full bg-[#0c0a09] border border-[#2a241f] rounded-lg p-4 flex items-center gap-5 hover:border-[#855a1f] hover:shadow-[0_0_15px_rgba(212,175,55,0.05)] transition-all group text-left"
                  >
                    {/* Play icon */}
                    <div className="p-3 rounded-full bg-[#151210] border border-[#2a241f] group-hover:border-[#d4af37] transition-colors shrink-0">
                      <Play size={20} className="text-[#44403c] group-hover:text-[#d4af37] transition-colors" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-serif font-bold text-[#eaddcf] text-lg truncate">{inv.name}</span>
                        <span className="text-[8px] bg-[#2a241f] text-[#855a1f] px-2 py-0.5 rounded uppercase tracking-wide font-bold shrink-0">{inv.occupation}</span>
                      </div>
                      <div className="text-sm text-[#78716c] font-body truncate">{entry.scenarioTitle}</div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs font-mono shrink-0">
                      <div className="text-center">
                        <div className="text-[8px] text-[#57534e] uppercase tracking-widest">HP</div>
                        <div className="text-red-700 font-bold">{inv.stats.HP}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[8px] text-[#57534e] uppercase tracking-widest">SAN</div>
                        <div className="text-blue-600 font-bold">{inv.stats.SAN}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[8px] text-[#57534e] uppercase tracking-widest">Turns</div>
                        <div className="text-[#855a1f] font-bold">{msgCount}</div>
                      </div>
                    </div>

                    {/* Timestamp & Delete */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-[10px] text-[#44403c] flex items-center gap-1">
                        <Clock size={10} />
                        {formatDate(entry.save.savedAt)}
                      </div>
                      <button
                        onClick={(e) => handleDeleteSave(entry.key, e)}
                        className="opacity-0 group-hover:opacity-100 p-2 text-[#44403c] hover:text-red-500 hover:bg-red-500/10 rounded transition-all"
                        title="Delete save"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-auto pb-8 flex gap-8 text-[#443e36] text-xs font-serif tracking-widest opacity-60 hover:opacity-100 transition-opacity shrink-0">
            <span className="flex items-center gap-2"><Book size={12}/> V7.0 RULES</span>
            <span className="flex items-center gap-2"><Flame size={12} className="animate-pulse"/> GEMINI KEEPER</span>
        </div>
      </div>
    </div>
  );
};

export default Hub;
