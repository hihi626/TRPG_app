
import React from 'react';
import { SCENARIOS } from '../constants';
import { Scenario } from '../types';
import { Map, ChevronLeft, BookOpen, Clock, AlertTriangle, Play, Plus, Sparkles, Trash2 } from 'lucide-react';

interface ScenarioSelectorProps {
  onSelect: (scenario: Scenario) => void;
  onBack: () => void;
  onCreate: () => void;
  customScenarios: Scenario[];
  onDeleteCustom?: (id: string) => void;
}

const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({ onSelect, onBack, onCreate, customScenarios, onDeleteCustom }) => {
  
  const allScenarios = [...customScenarios, ...SCENARIOS];

  const getDifficultyColor = (diff: Scenario['difficulty']) => {
      switch(diff) {
          case '新手': return 'text-emerald-400 border-emerald-900/50 bg-emerald-950/30';
          case '普通': return 'text-blue-400 border-blue-900/50 bg-blue-950/30';
          case '困難': return 'text-amber-500 border-amber-900/50 bg-amber-950/30';
          case '極難': return 'text-red-500 border-red-900/50 bg-red-950/30';
          default: return 'text-stone-400';
      }
  };

  return (
    <div className="h-full flex flex-col bg-[#080706] text-[#a8a29e] p-6 max-w-7xl mx-auto w-full relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-20 pointer-events-none"></div>

      {/* Header */}
      <div className="relative z-10 flex items-center gap-6 mb-10 border-b border-[#332b24] pb-6 bg-gradient-to-r from-transparent via-[#1c1917]/50 to-transparent">
        <button onClick={onBack} className="btn-press p-3 bg-[#151210] border border-[#332b24] rounded-full text-[#855a1f] hover:text-[#d4af37] hover:border-[#855a1f] transition-all shadow-lg">
            <ChevronLeft size={24} />
        </button>
        <div>
            <h2 className="text-4xl font-serif text-[#d4af37] font-bold flex items-center gap-3 drop-shadow-md">
                <Map size={36} className="text-[#855a1f]" />
                Select Chronicle
            </h2>
            <p className="text-[#574c41] font-body italic mt-1 text-lg">Which nightmare shall we manifest tonight?</p>
        </div>
      </div>

      {/* Grid */}
      <div className="relative z-10 flex-1 overflow-y-auto custom-scrollbar pr-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
            
            {/* Create New Card */}
            <button 
                onClick={onCreate}
                className="btn-press group min-h-[400px] border border-dashed border-[#332b24] rounded-lg flex flex-col items-center justify-center gap-6 bg-[#0a0908] hover:bg-[#0f0c0a] hover:border-[#d4af37]/50 transition-all relative overflow-hidden"
            >
                <div className="absolute inset-0 bg-gradient-to-b from-purple-900/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="p-6 bg-[#151210] rounded-full group-hover:scale-110 transition-transform shadow-lg border border-[#262626] group-hover:border-[#d4af37]/30 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.2)]">
                    <Sparkles size={40} className="text-[#57534e] group-hover:text-[#d4af37] transition-colors" />
                </div>
                <div className="text-center z-10">
                    <h3 className="text-2xl font-serif font-bold text-[#a89f91] group-hover:text-[#eaddcf] mb-2">Weave New Tale</h3>
                    <p className="text-sm text-[#574c41] font-body italic group-hover:text-[#d4af37]">Generate from Text</p>
                </div>
            </button>

            {allScenarios.map((scenario, idx) => {
                const isCustom = scenario.id.startsWith('custom_');
                return (
                <div 
                    key={scenario.id}
                    className="relative group h-full"
                    style={{ animationDelay: `${idx * 100}ms` }}
                >
                    <button 
                        onClick={() => onSelect(scenario)}
                        className="btn-press w-full h-full flex flex-col bg-[#0f0c0a] border border-[#2a241f] rounded-lg overflow-hidden hover:border-[#855a1f] transition-all duration-500 hover:shadow-[0_0_30px_rgba(133,90,31,0.15)] text-left relative"
                    >
                        {/* Decorative Corner Borders */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-[#855a1f]/30 rounded-tl-lg group-hover:border-[#d4af37]/60 transition-colors"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-[#855a1f]/30 rounded-tr-lg group-hover:border-[#d4af37]/60 transition-colors"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-[#855a1f]/30 rounded-bl-lg group-hover:border-[#d4af37]/60 transition-colors"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-[#855a1f]/30 rounded-br-lg group-hover:border-[#d4af37]/60 transition-colors"></div>

                        {/* Top Color Strip */}
                        <div className="h-1 w-full relative overflow-hidden" style={{ backgroundColor: scenario.themeColor }}>
                            <div className="absolute inset-0 bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                        </div>
                        
                        <div className="p-8 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-2xl font-serif font-bold text-[#e5e5e5] group-hover:text-[#ffb27a] transition-colors leading-tight">
                                    {scenario.title.split('(')[0]}
                                </h3>
                            </div>

                            <span className={`self-start text-xs px-3 py-1 rounded-full border uppercase tracking-wider font-bold mb-4 shadow-sm ${getDifficultyColor(scenario.difficulty)}`}>
                                {scenario.difficulty}
                            </span>
                            
                            <p className="text-[#888] font-body text-lg leading-relaxed mb-8 flex-1 group-hover:text-[#a8a29e] transition-colors line-clamp-4">
                                {scenario.description}
                            </p>

                            {/* Meta Data */}
                            <div className="grid grid-cols-2 gap-y-3 gap-x-2 border-t border-[#262626] pt-6 opacity-60 group-hover:opacity-100 transition-opacity">
                                <div className="flex items-center gap-2 text-xs text-[#737373]">
                                    <BookOpen size={14} className="text-[#525252]"/>
                                    <span>{isCustom ? 'Custom' : 'CoC 7E'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#737373]">
                                    <Clock size={14} className="text-[#525252]"/>
                                    <span>~60m</span>
                                </div>
                            </div>
                        </div>
                        
                        {/* Action Bar */}
                        <div className="bg-[#0a0908] p-4 flex items-center justify-between border-t border-[#1c1917] group-hover:bg-[#151210] transition-colors">
                            <span className="text-[#444] text-xs font-serif font-bold uppercase tracking-[0.2em] group-hover:text-[#d4af37] transition-colors">Read Grimoire</span>
                            <Play size={16} className="text-[#444] group-hover:text-[#d4af37] transition-colors transform group-hover:translate-x-1 duration-300" />
                        </div>
                    </button>

                    {/* Delete Button for Custom Scenarios */}
                    {isCustom && onDeleteCustom && (
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                onDeleteCustom(scenario.id);
                            }}
                            className="absolute top-2 right-2 p-2 bg-[#1c1917] text-[#57534e] hover:text-red-500 rounded border border-[#332b24] hover:border-red-900 opacity-0 group-hover:opacity-100 transition-all z-20"
                            title="Delete Tale"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                </div>
            )})}
        </div>
      </div>
    </div>
  );
};

export default ScenarioSelector;
