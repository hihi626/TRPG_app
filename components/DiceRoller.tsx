
import React, { useState } from 'react';
import { DiceResult, Skill } from '../types';
import { ShieldAlert, Dices, Sparkles } from 'lucide-react';

interface DiceRollerProps {
  onRoll: (result: DiceResult) => void;
  skillToCheck: Skill | null;
}

const DiceRoller: React.FC<DiceRollerProps> = ({ onRoll, skillToCheck }) => {
  const [lastResult, setLastResult] = useState<DiceResult | null>(null);

  const rollDice = (die: string, sides: number) => {
    const val = Math.floor(Math.random() * sides) + 1;
    return val;
  };

  const handleRoll = (type: 'd100' | 'd10' | 'd6') => {
    let result: DiceResult;

    if (type === 'd100') {
      if (!skillToCheck) return; 

      const tens = Math.floor(Math.random() * 10);
      const ones = Math.floor(Math.random() * 10);
      let total = (tens * 10) + ones;
      if (total === 0) total = 100;

      let outcome: DiceResult['outcome'] = 'Failure';
      const skill = skillToCheck.current;
      
      if (total === 1) outcome = 'Critical Success';
      else if (total <= Math.floor(skill / 5)) outcome = 'Extreme Success';
      else if (total <= Math.floor(skill / 2)) outcome = 'Hard Success';
      else if (total <= skill) outcome = 'Success';
      else if (total === 100) outcome = 'Fumble'; 
      else if (skill < 50 && total >= 96) outcome = 'Fumble';
      else outcome = 'Failure';

      result = { dice: '1d100', rolls: [total], total, outcome, skillName: skillToCheck.name };
    } else {
        const sides = type === 'd10' ? 10 : 6;
        const val = rollDice(type, sides);
        result = { dice: `1${type}`, rolls: [val], total: val };
    }

    setLastResult(result);
    onRoll(result);
  };

  const getOutcomeLabel = (outcome: string) => {
      switch(outcome) {
          case 'Critical Success': return 'Critical';
          case 'Extreme Success': return 'Extreme';
          case 'Hard Success': return 'Hard';
          case 'Success': return 'Success';
          case 'Failure': return 'Failure';
          case 'Fumble': return 'Fumble';
          default: return outcome;
      }
  };

  const getOutcomeColor = (outcome: string) => {
      if (outcome.includes('Success')) return 'text-[#d4af37] border-[#855a1f] bg-[#855a1f]/10';
      if (outcome.includes('Fumble')) return 'text-red-500 border-red-900 bg-red-950/30 animate-pulse';
      return 'text-[#a8a29e] border-[#44403c] bg-[#292524]/30';
  };

  return (
    <div className="bg-[#12100e] border border-[#2a241f] p-5 rounded-lg shadow-lg relative overflow-hidden group">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 -mr-4 -mt-4 w-20 h-20 bg-[#d4af37]/5 blur-[30px] rounded-full pointer-events-none"></div>

      <h3 className="text-[#a8a29e] font-serif mb-4 text-sm border-b border-[#262626] pb-2 flex items-center gap-2">
        <Dices size={16} className="text-[#855a1f]"/>
        Fate
      </h3>
      
      <div className="mb-5 min-h-[70px] flex items-center justify-center">
        {skillToCheck ? (
             <div className="w-full bg-[#0c0a09] border border-[#d4af37]/30 p-3 rounded text-center shadow-[inset_0_0_10px_rgba(0,0,0,0.8)] animate-in fade-in zoom-in duration-200">
                 <div className="text-[#57534e] text-[9px] uppercase tracking-widest mb-1">Checking Skill</div>
                 <div className="text-[#eaddcf] font-serif font-bold text-lg">{skillToCheck.name}</div>
                 <div className="flex justify-center gap-3 text-[10px] text-[#855a1f] mt-1 font-mono">
                    <span title="Regular">{skillToCheck.current}</span>
                    <span className="opacity-50">|</span>
                    <span title="Hard">{Math.floor(skillToCheck.current/2)}</span>
                    <span className="opacity-50">|</span>
                    <span title="Extreme">{Math.floor(skillToCheck.current/5)}</span>
                 </div>
             </div>
        ) : (
            <div className="w-full bg-[#151210] p-3 rounded border border-dashed border-[#262626] flex flex-col items-center gap-2 text-[#44403c] text-xs text-center">
                <ShieldAlert size={16} className="opacity-50" />
                <span>Select a skill from your dossier to test fate.</span>
            </div>
        )}
      </div>

      <div className="flex gap-3 mb-6">
        <button 
          onClick={() => handleRoll('d100')}
          disabled={!skillToCheck}
          className={`btn-press flex-1 font-bold py-2 px-4 rounded-md border transition-all flex flex-col items-center justify-center h-20 shadow-md relative overflow-hidden
            ${skillToCheck 
                ? 'bg-gradient-to-b from-[#855a1f] to-[#573e21] text-[#eaddcf] border-[#a8792e] shadow-[0_0_15px_rgba(133,90,31,0.2)] hover:brightness-110' 
                : 'bg-[#1c1917] text-[#44403c] border-[#262626] cursor-not-allowed opacity-50'}
          `}
        >
          {skillToCheck && <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>}
          <span className="text-2xl font-serif z-10 drop-shadow-md">d100</span>
          <span className="text-[9px] font-normal uppercase opacity-70 tracking-widest z-10">Check</span>
        </button>
        
        <div className="flex flex-col gap-2">
            <button 
            onClick={() => handleRoll('d10')}
            className="btn-press bg-[#1c1917] hover:bg-[#2a241f] text-[#a8a29e] font-bold py-1 px-2 rounded border border-[#332b24] w-14 flex flex-col items-center justify-center shadow-sm"
            >
            <span className="text-sm font-serif">d10</span>
            </button>
            <button 
            onClick={() => handleRoll('d6')}
            className="btn-press bg-[#1c1917] hover:bg-[#2a241f] text-[#a8a29e] font-bold py-1 px-2 rounded border border-[#332b24] w-14 flex flex-col items-center justify-center shadow-sm"
            >
            <span className="text-sm font-serif">d6</span>
            </button>
        </div>
      </div>

      {lastResult && (
        <div className="text-center bg-black/40 p-4 rounded border border-[#262626] animate-in fade-in zoom-in duration-300 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/50 to-transparent"></div>
          
          <div className="text-[9px] text-[#57534e] uppercase tracking-[0.2em] mb-2">
            Result
          </div>
          <div className="text-5xl font-serif text-[#eaddcf] font-bold mb-3 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
            {lastResult.total}
          </div>
          {lastResult.outcome && (
            <div className={`text-xs font-bold uppercase tracking-[0.15em] px-3 py-1 rounded border inline-block shadow-sm ${getOutcomeColor(lastResult.outcome)}`}>
              {getOutcomeLabel(lastResult.outcome)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DiceRoller;
