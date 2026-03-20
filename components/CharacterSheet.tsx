
import React, { useState } from 'react';
import { Investigator, Skill } from '../types';
import { User, Activity, Briefcase, Dices, ChevronDown } from 'lucide-react';

interface StatBlockProps {
  label: string;
  val: number;
  max?: number;
  color?: string;
  onClick?: () => void;
  isInteractive?: boolean;
}

const StatBlock: React.FC<StatBlockProps> = ({ label, val, max, color = "text-stone-300", onClick, isInteractive }) => (
  <div 
    onClick={onClick}
    className={`relative flex flex-col items-center justify-center p-3 rounded-lg border bg-[#12100e] border-[#2a241f] shadow-inner group transition-all duration-300
      ${isInteractive ? 'cursor-pointer hover:border-[#855a1f] hover:bg-[#1a1714] active:scale-95' : ''}
    `}
  >
    {isInteractive && (
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Dices size={10} className="text-[#d4af37]" />
        </div>
    )}
    <span className="text-[10px] text-[#57534e] uppercase font-bold tracking-widest mb-1 group-hover:text-[#855a1f] transition-colors">{label}</span>
    
    <div className="relative">
         <span className={`text-2xl font-serif font-bold ${color} drop-shadow-sm`}>
            {val}
        </span>
        {max && <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-[9px] text-[#44403c] font-mono whitespace-nowrap">/ {max}</span>}
    </div>
  </div>
);

interface CharacterSheetProps {
  investigator: Investigator;
  onSkillClick: (skill: Skill) => void;
}

const CharacterSheet: React.FC<CharacterSheetProps> = ({ investigator, onSkillClick }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'skills' | 'inventory'>('stats');

  const getSkillValue = (name: string) => investigator.skills.find(s => s.name === name)?.current || 0;
  const cthulhuMythos = getSkillValue('克蘇魯神話'); 

  const getStatusLabel = (status: string) => {
      switch(status) {
          case 'Healthy': return 'Healthy';
          case 'Injured': return 'Injured';
          case 'Unconscious': return 'Unconscious';
          case 'Dead': return 'Deceased';
          default: return status;
      }
  };

  const getStatusColor = (status: string) => {
     if (status === 'Healthy') return 'text-emerald-500 bg-emerald-950/20 border-emerald-900/30';
     return 'text-red-500 bg-red-950/20 border-red-900/30';
  };

  return (
    <div className="h-full flex flex-col bg-[#0c0a09] border-r border-[#2a241f] relative shadow-[10px_0_30px_rgba(0,0,0,0.5)] z-20">
      
      {/* Decorative Leather Binding Effect on Left Edge (if this was left aligned, but this is left sidebar) */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#1a1714] border-r border-[#262626]"></div>

      {/* Header */}
      <div className="p-5 border-b border-[#2a241f] bg-gradient-to-b from-[#151210] to-[#0c0a09] pl-6">
        <h2 className="text-xl font-serif text-[#d4af37] font-bold leading-none mb-1 text-glow">{investigator.name}</h2>
        <p className="text-xs text-[#855a1f] uppercase tracking-widest font-bold mb-3">{investigator.occupation}</p>
        <div className="flex gap-2">
            <span className={`text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold ${getStatusColor(investigator.status)}`}>
                {getStatusLabel(investigator.status)}
            </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#2a241f] bg-[#0f0c0a] pl-1">
        {[
            { id: 'stats', icon: Activity, label: 'Stats' },
            { id: 'skills', icon: User, label: 'Skills' },
            { id: 'inventory', icon: Briefcase, label: 'Items' }
        ].map((tab) => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider transition-all
                    ${activeTab === tab.id 
                        ? 'bg-[#1c1917] text-[#eaddcf] border-b-2 border-[#d4af37]' 
                        : 'text-[#57534e] hover:text-[#a8a29e] hover:bg-[#151210]'}
                `}
            >
                <tab.icon size={12} /> {tab.label}
            </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar pl-5">
        {activeTab === 'stats' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="bg-[#151210] rounded border border-[#2a241f] p-3 shadow-inner">
                    <p className="text-[9px] text-[#57534e] text-center uppercase tracking-widest mb-3 opacity-60">Vitals</p>
                    <div className="grid grid-cols-3 gap-2">
                        <StatBlock label="HP" val={investigator.stats.HP} max={Math.floor((investigator.stats.SIZ + investigator.stats.CON)/10)} color="text-red-500" />
                        <StatBlock 
                            label="SAN" 
                            val={investigator.stats.SAN} 
                            max={99 - cthulhuMythos} 
                            color="text-blue-400" 
                            isInteractive
                            onClick={() => onSkillClick({
                                name: '理智 (SAN)',
                                base: 0,
                                current: investigator.stats.SAN,
                                checked: false
                            })}
                        />
                        <StatBlock label="MP" val={investigator.stats.MP} max={investigator.stats.POW / 5} color="text-purple-400" />
                    </div>
                </div>
                
                <div>
                    <h3 className="text-[#57534e] text-[10px] font-bold uppercase tracking-[0.2em] mb-3 pl-1 border-l-2 border-[#855a1f]">Attributes</h3>
                    <div className="grid grid-cols-3 gap-2">
                        {Object.entries(investigator.stats).map(([key, val]) => {
                            if (['HP','SAN','MP'].includes(key)) return null;
                            
                            if (key === 'LUCK') {
                                return <StatBlock 
                                    key={key} 
                                    label={key} 
                                    val={val as number} 
                                    color="text-emerald-500"
                                    isInteractive
                                    onClick={() => onSkillClick({
                                        name: '幸運 (LUCK)',
                                        base: 0,
                                        current: val as number,
                                        checked: false
                                    })}
                                />;
                            }

                            return <StatBlock key={key} label={key} val={val as number} />;
                        })}
                    </div>
                </div>

                <div className="mt-4 p-4 bg-[#12100e] rounded border border-[#262626] relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0c0a09] px-2 text-[9px] text-[#57534e] uppercase font-bold tracking-widest">Backstory</div>
                    <p className="text-sm text-[#a8a29e] leading-relaxed font-body italic opacity-80">
                        "{investigator.backstory}"
                    </p>
                </div>
            </div>
        )}

        {activeTab === 'skills' && (
            <div className="grid grid-cols-1 gap-1 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="text-[10px] text-[#57534e] uppercase tracking-widest mb-3 text-center border-b border-[#262626] pb-1">Click to Roll</div>
                {[...investigator.skills]
                    .sort((a,b) => b.current - a.current)
                    .map(skill => (
                    <button
                        key={skill.name}
                        onClick={() => onSkillClick(skill)}
                        className="flex justify-between items-center px-3 py-2 rounded hover:bg-[#1a1714] group text-left border border-transparent hover:border-[#2a241f] transition-all"
                    >
                        <span className={`text-sm font-serif ${skill.current > skill.base ? 'text-[#eaddcf]' : 'text-[#78716c]'} group-hover:text-[#d4af37]`}>
                            {skill.name}
                        </span>
                        <span className="text-xs font-mono font-bold text-[#44403c] group-hover:text-[#d4af37]">
                            {skill.current}%
                        </span>
                    </button>
                ))}
            </div>
        )}

        {activeTab === 'inventory' && (
            <ul className="space-y-3 animate-in fade-in slide-in-from-left-2 duration-300">
                {investigator.inventory.map((item, idx) => (
                    <li key={idx} className="p-3 bg-[#12100e] rounded border border-[#2a241f] text-sm text-[#a8a29e] flex items-center gap-3 font-body shadow-sm">
                        <div className="w-1.5 h-1.5 bg-[#855a1f] rotate-45"></div>
                        {item}
                    </li>
                ))}
                {investigator.inventory.length === 0 && (
                    <li className="text-[#44403c] text-sm italic text-center mt-10 font-serif">Empty pockets...</li>
                )}
            </ul>
        )}
      </div>
    </div>
  );
};

export default CharacterSheet;
