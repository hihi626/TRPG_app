
import React, { useState } from 'react';
import { Investigator } from '../types';
import { UserPlus, Skull, User, ChevronLeft, Feather, Trash2, RotateCcw } from 'lucide-react';

interface CharacterListProps {
  characters: Investigator[];
  onBack: () => void;
  onCreateNew: () => void;
  onSelect?: (char: Investigator) => void;
  onDelete?: (id: string) => void;
  onView?: (char: Investigator) => void;
  onResetArthur?: () => void;
  mode?: 'view' | 'select';
}

const CharacterList: React.FC<CharacterListProps> = ({ characters, onBack, onCreateNew, onSelect, onDelete, onView, onResetArthur, mode = 'view' }) => {
  const [filter, setFilter] = useState<'alive' | 'dead'>('alive');

  const filteredChars = characters.filter(c => {
    const isDead = c.status === 'Dead';
    return filter === 'dead' ? isDead : !isDead;
  });

  return (
    <div className="h-full flex flex-col bg-[#080706] text-[#d6d3d1] p-6 max-w-6xl mx-auto w-full">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8 border-b border-[#332b24] pb-6">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className="btn-press p-3 bg-[#151210] border border-[#332b24] rounded-full text-[#855a1f] hover:text-[#d4af37] hover:border-[#855a1f] transition-all shadow-md">
            <ChevronLeft size={24} />
          </button>
          <div>
              <h2 className="text-3xl font-serif text-[#d4af37] font-bold">
                {mode === 'select' ? 'Select Persona' : 'Investigator Dossiers'}
              </h2>
              <p className="text-[#574c41] font-body italic text-sm mt-1">
                  Those who seek the truth...
              </p>
          </div>
        </div>
        
        <div className="flex bg-[#12100e] rounded-lg p-1 border border-[#2a241f] shadow-inner">
          <button 
            onClick={() => setFilter('alive')}
            className={`px-5 py-2 rounded text-sm font-serif font-bold flex items-center gap-2 transition-all duration-300 ${filter === 'alive' ? 'bg-[#2a241f] text-[#d4af37] shadow-sm' : 'text-[#574c41] hover:text-[#a8a29e]'}`}
          >
            <User size={16} /> Alive
          </button>
          <button 
             onClick={() => setFilter('dead')}
             className={`px-5 py-2 rounded text-sm font-serif font-bold flex items-center gap-2 transition-all duration-300 ${filter === 'dead' ? 'bg-[#2a241f] text-red-500 shadow-sm' : 'text-[#574c41] hover:text-[#a8a29e]'}`}
          >
            <Skull size={16} /> Deceased
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
          {/* Create New Card */}
          {filter === 'alive' && (
              <>
              <button
                onClick={onCreateNew}
                className="btn-press min-h-[220px] border border-dashed border-[#332b24] rounded-lg flex flex-col items-center justify-center gap-4 text-[#443e36] hover:text-[#d4af37] hover:border-[#d4af37]/50 hover:bg-[#0f0c0a] transition-all group bg-[#0a0908]"
              >
                <div className="p-5 bg-[#151210] rounded-full group-hover:scale-110 transition-transform shadow-lg border border-[#262626] group-hover:border-[#d4af37]/30">
                    <UserPlus size={32} />
                </div>
                <div className="flex flex-col items-center">
                    <span className="font-serif font-bold text-xl tracking-wide">New Dossier</span>
                    <span className="font-body italic text-sm opacity-50">Create a new soul</span>
                </div>
              </button>
              {onResetArthur && mode === 'view' && (
                <button
                  onClick={() => {
                    if (confirm('Reset Arthur Penhalligan to default stats?')) onResetArthur();
                  }}
                  className="btn-press min-h-[220px] border border-dashed border-[#332b24] rounded-lg flex flex-col items-center justify-center gap-4 text-[#443e36] hover:text-[#855a1f] hover:border-[#855a1f]/50 hover:bg-[#0f0c0a] transition-all group bg-[#0a0908]"
                >
                  <div className="p-5 bg-[#151210] rounded-full group-hover:scale-110 transition-transform shadow-lg border border-[#262626] group-hover:border-[#855a1f]/30">
                      <RotateCcw size={32} />
                  </div>
                  <div className="flex flex-col items-center">
                      <span className="font-serif font-bold text-lg tracking-wide">Reset Arthur</span>
                      <span className="font-body italic text-sm opacity-50">Default investigator</span>
                  </div>
                </button>
              )}
              </>
          )}

          {filteredChars.map(char => (
            <div 
                key={char.id} 
                className={`btn-press bg-[#0c0a09] border border-[#2a241f] rounded-lg p-6 flex flex-col justify-between hover:border-[#855a1f] transition-all group relative overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.5)]
                    ${(mode === 'select' && filter === 'alive') || (mode === 'view' && onView) ? 'cursor-pointer hover:ring-1 hover:ring-[#d4af37] hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]' : ''}
                `}
                onClick={() => {
                    if (mode === 'select' && filter === 'alive' && onSelect) onSelect(char);
                    if (mode === 'view' && onView) onView(char);
                }}
            >
              {/* Paper Texture Overlay */}
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] opacity-5 pointer-events-none mix-blend-overlay"></div>

              {/* Background Icon */}
              <div className="absolute -top-4 -right-4 text-[#1c1917] opacity-50 group-hover:text-[#2a241f] transition-colors duration-500 transform rotate-12">
                 {filter === 'dead' ? <Skull size={120} /> : <Feather size={120} />}
              </div>

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-3 border-b border-[#262626] pb-3">
                    <div>
                        <h3 className="text-xl font-serif text-[#e5e5e5] font-bold truncate tracking-wide">{char.name}</h3>
                        <p className="text-[#855a1f] text-xs font-bold uppercase tracking-[0.15em] mt-1">{char.occupation}</p>
                    </div>
                    {onDelete && mode === 'view' && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (confirm(`Are you sure you want to permanently delete ${char.name}?`)) {
                                    onDelete(char.id);
                                }
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-[#44403c] hover:text-red-500 hover:bg-red-500/10 rounded-lg"
                            title="Delete investigator"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
                
                <div className="space-y-3 font-mono text-xs text-[#78716c]">
                    <div className="flex justify-between items-center bg-[#151210] p-2 rounded border border-[#262626]">
                        <span className="uppercase tracking-widest text-[#57534e]">Health</span>
                        <div className="flex items-center gap-2">
                             <div className="w-16 h-1.5 bg-[#262626] rounded-full overflow-hidden">
                                <div className="h-full bg-red-900/80" style={{ width: `${(char.stats.HP / Math.floor((char.stats.SIZ + char.stats.CON)/10)) * 100}%` }}></div>
                             </div>
                             <span className={char.stats.HP < 5 ? 'text-red-500 font-bold' : 'text-[#d6d3d1]'}>{char.stats.HP}</span>
                        </div>
                    </div>
                    <div className="flex justify-between items-center bg-[#151210] p-2 rounded border border-[#262626]">
                        <span className="uppercase tracking-widest text-[#57534e]">Sanity</span>
                        <div className="flex items-center gap-2">
                             <div className="w-16 h-1.5 bg-[#262626] rounded-full overflow-hidden">
                                <div className="h-full bg-blue-900/80" style={{ width: `${char.stats.SAN}%` }}></div>
                             </div>
                             <span className="text-blue-400 font-bold">{char.stats.SAN}</span>
                        </div>
                    </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#262626] relative z-10">
                 <p className="text-sm text-[#888] font-body italic leading-relaxed line-clamp-2">"{char.backstory}"</p>
                 {filter === 'dead' && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[1px] rounded">
                         <div className="text-red-800 font-serif font-bold text-xl uppercase border-2 border-red-900/50 px-4 py-1 rotate-[-10deg] shadow-lg">
                             Deceased
                         </div>
                     </div>
                 )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CharacterList;
