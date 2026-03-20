
import React, { useState, useMemo } from 'react';
import { Investigator, Skill, StatName } from '../types';
import { OCCUPATIONS, DEFAULT_SKILLS } from '../constants';
import { Dices, Save, ChevronLeft, RefreshCw, Briefcase, User, AlertCircle, Check, Feather } from 'lucide-react';

interface CharacterCreatorProps {
  onSave: (char: Investigator) => void;
  onCancel: () => void;
}

const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onSave, onCancel }) => {
  const [step, setStep] = useState<1|2|3>(1);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(25);
  const [backstory, setBackstory] = useState('');
  const [birthplace, setBirthplace] = useState('Arkham');
  const [residence, setResidence] = useState('Arkham');
  const [gender, setGender] = useState('Male');

  const [stats, setStats] = useState<Record<StatName, number>>({
      STR: 0, CON: 0, SIZ: 0, DEX: 0, APP: 0, INT: 0, POW: 0, EDU: 0, LUCK: 0, SAN: 0, HP: 0, MP: 0
  });
  const [statsRolled, setStatsRolled] = useState(false);

  const [selectedOccupationIndex, setSelectedOccupationIndex] = useState<number>(-1);
  const [occPointsAdded, setOccPointsAdded] = useState<Record<string, number>>({});
  const [intPointsAdded, setIntPointsAdded] = useState<Record<string, number>>({});
  
  const roll = (n: number, d: number, add: number = 0) => {
      let sum = 0;
      for(let i=0; i<n; i++) sum += Math.floor(Math.random()*d)+1;
      return sum + add;
  };

  const rollStats = () => {
    const newStats: any = {};
    newStats.STR = roll(3, 6) * 5;
    newStats.CON = roll(3, 6) * 5;
    newStats.SIZ = roll(2, 6, 6) * 5;
    newStats.DEX = roll(3, 6) * 5;
    newStats.APP = roll(3, 6) * 5;
    newStats.INT = roll(2, 6, 6) * 5;
    newStats.POW = roll(3, 6) * 5;
    newStats.EDU = roll(2, 6, 6) * 5;
    newStats.LUCK = roll(3, 6) * 5;

    newStats.SAN = newStats.POW;
    newStats.HP = Math.floor((newStats.SIZ + newStats.CON) / 10);
    newStats.MP = Math.floor(newStats.POW / 5);

    setStats(newStats);
    setStatsRolled(true);
    setOccPointsAdded({});
    setIntPointsAdded({});
  };

  const getRandomOccupation = () => {
      const idx = Math.floor(Math.random() * OCCUPATIONS.length);
      setSelectedOccupationIndex(idx);
      setOccPointsAdded({});
      setIntPointsAdded({});
  };

  const selectedOccupation = selectedOccupationIndex >= 0 ? OCCUPATIONS[selectedOccupationIndex] : null;

  const maxOccPoints = useMemo((): number => {
      if (!selectedOccupation || !statsRolled) return 0;
      const { EDU, STR, DEX, APP, POW } = stats;
      const edu = EDU || 0; const str = STR || 0; const dex = DEX || 0; const app = APP || 0; const pow = POW || 0;

      switch(selectedOccupation.pointFormula) {
          case 'EDU4': return edu * 4;
          case 'EDU2_STR2': return (edu * 2) + (str * 2);
          case 'EDU2_DEX2': return (edu * 2) + (dex * 2);
          case 'EDU2_APP2': return (edu * 2) + (app * 2);
          case 'EDU2_POW2': return (edu * 2) + (pow * 2);
          default: return edu * 4;
      }
  }, [selectedOccupation, stats, statsRolled]);

  const maxIntPoints = useMemo((): number => {
      if (!statsRolled) return 0;
      return (stats.INT || 0) * 2;
  }, [stats, statsRolled]);

  // Fix: Explicitly cast the result of Object.values to number[] to resolve the 'unknown' error in reduce.
  const currentOccSpent: number = (Object.values(occPointsAdded) as number[]).reduce((a: number, b: number) => a + b, 0);
  // Fix: Explicitly cast the result of Object.values to number[] to resolve the 'unknown' error in reduce.
  const currentIntSpent: number = (Object.values(intPointsAdded) as number[]).reduce((a: number, b: number) => a + b, 0);

  const getFinalSkillValue = (skill: Skill) => {
      const occAdd = occPointsAdded[skill.name] || 0;
      const intAdd = intPointsAdded[skill.name] || 0;
      let base = skill.base;
      if (skill.name === '閃避') base = Math.floor(stats.DEX / 2);
      if (skill.name === '母語') base = stats.EDU;
      return base + occAdd + intAdd;
  };

  const handlePointChange = (skillName: string, type: 'occ' | 'int', delta: number) => {
      const currentAdd = type === 'occ' ? (occPointsAdded[skillName] || 0) : (intPointsAdded[skillName] || 0);
      const newValue = Math.max(0, currentAdd + delta);
      const skill = DEFAULT_SKILLS.find(s => s.name === skillName);
      if (!skill) return;

      // Cap total skill value at 90
      let base = skill.base;
      if (skill.name === '閃避') base = Math.floor(stats.DEX / 2);
      if (skill.name === '母語') base = stats.EDU;
      const otherAdd = type === 'occ' ? (intPointsAdded[skillName] || 0) : (occPointsAdded[skillName] || 0);
      if (base + newValue + otherAdd > 90) return;

      if (type === 'occ' && (currentOccSpent - currentAdd + newValue > maxOccPoints)) return;
      if (type === 'int' && (currentIntSpent - currentAdd + newValue > maxIntPoints)) return;
      if (type === 'occ') setOccPointsAdded(prev => ({ ...prev, [skillName]: newValue }));
      else setIntPointsAdded(prev => ({ ...prev, [skillName]: newValue }));
  };

  const isValid = useMemo(() => {
      if (!name || !statsRolled || !selectedOccupation) return false;
      const crSkill = DEFAULT_SKILLS.find(s => s.name === '信用評級');
      if (crSkill) {
          const finalCR = getFinalSkillValue(crSkill);
          if (finalCR < selectedOccupation.creditRating[0] || finalCR > selectedOccupation.creditRating[1]) return false;
      }
      if (currentOccSpent > maxOccPoints) return false;
      if (currentIntSpent > maxIntPoints) return false;
      return true;
  }, [name, statsRolled, selectedOccupation, currentOccSpent, currentIntSpent, occPointsAdded, intPointsAdded]);

  const handleSave = () => {
    if (!isValid || !selectedOccupation) return;
    const finalSkills = DEFAULT_SKILLS.map(s => {
        let base = s.base;
        if (s.name === '閃避') base = Math.floor(stats.DEX / 2);
        if (s.name === '母語') base = stats.EDU;
        const added = (occPointsAdded[s.name] || 0) + (intPointsAdded[s.name] || 0);
        return { ...s, base, current: base + added };
    });

    const newInvestigator: Investigator = {
        id: crypto.randomUUID(),
        name, occupation: selectedOccupation.name, age, gender, residence, birthplace, stats, skills: finalSkills,
        inventory: ['Handkerchief', 'Matches', 'Small Cash'], backstory: backstory || 'Unknown past.', status: 'Healthy', createdAt: Date.now()
    };
    onSave(newInvestigator);
  };

  const isOccSkill = (skillName: string) => {
      if (!selectedOccupation) return false;
      if (skillName === '信用評級') return true;
      return selectedOccupation.skills.some(s => skillName === s || skillName.includes(s));
  };

  return (
    <div className="max-w-6xl mx-auto p-8 bg-[#0c0a09] border border-[#2a241f] rounded-lg h-full flex flex-col shadow-2xl relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] opacity-20 pointer-events-none"></div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-8 border-b border-[#332b24] pb-4">
        <div className="flex items-center gap-4">
            <button onClick={onCancel} className="btn-press p-2 rounded-full border border-[#332b24] text-[#855a1f] hover:text-[#d4af37] transition-colors">
                <ChevronLeft />
            </button>
            <h2 className="text-3xl font-serif text-[#d4af37] font-bold tracking-wide">New Investigator</h2>
        </div>
        <div className="flex gap-4">
            {[1, 2, 3].map(s => (
                <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border transition-all duration-500
                    ${step === s ? 'bg-[#855a1f] text-[#eaddcf] border-[#d4af37] shadow-[0_0_10px_rgba(212,175,55,0.3)]' : step > s ? 'bg-[#1c1917] text-[#855a1f] border-[#332b24]' : 'bg-[#0f0c0a] text-[#332b24] border-[#1c1917]'}
                `}>
                    {step > s ? <Check size={14}/> : s}
                </div>
            ))}
        </div>
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto custom-scrollbar px-2 space-y-8">
        
        {/* STEP 1: Details */}
        {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <h3 className="text-[#855a1f] font-serif font-bold uppercase text-sm mb-6 border-l-2 border-[#855a1f] pl-3 tracking-[0.2em]">Personal Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div>
                            <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Name</label>
                            <input 
                                type="text" value={name} onChange={e => setName(e.target.value)}
                                className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-4 rounded focus:border-[#d4af37] outline-none transition-colors font-serif text-lg placeholder-[#2a241f]"
                                placeholder="e.g. Arthur Penhallow"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Age</label>
                                <input type="number" value={age} onChange={e => setAge(parseInt(e.target.value))} className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded font-serif"/>
                            </div>
                            <div>
                                <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Gender</label>
                                <select value={gender} onChange={e => setGender(e.target.value)} className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded font-serif">
                                    <option>Male</option><option>Female</option><option>Other</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-6">
                         <div>
                            <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Birthplace</label>
                            <input type="text" value={birthplace} onChange={e => setBirthplace(e.target.value)} className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded placeholder-[#2a241f]" placeholder="City, Country"/>
                        </div>
                         <div>
                            <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Residence</label>
                            <input type="text" value={residence} onChange={e => setResidence(e.target.value)} className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded placeholder-[#2a241f]" placeholder="City, Country"/>
                        </div>
                    </div>
                </div>
                <div className="mt-8">
                    <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold flex items-center gap-2"><Feather size={14}/> Backstory</label>
                    <textarea 
                        value={backstory} onChange={e => setBackstory(e.target.value)}
                        className="w-full bg-[#151210] border border-[#332b24] text-[#a8a29e] p-4 rounded h-40 resize-none focus:border-[#d4af37] outline-none font-body italic text-lg leading-relaxed placeholder-[#2a241f]"
                        placeholder="Tragedies and secrets..."
                    />
                </div>
            </div>
        )}

        {/* STEP 2: Stats */}
        {step === 2 && (
             <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <h3 className="text-[#855a1f] font-serif font-bold uppercase text-sm mb-6 border-l-2 border-[#855a1f] pl-3 tracking-[0.2em]">Characteristics</h3>
                
                <div className="flex items-center justify-between mb-8 bg-[#151210] p-6 rounded border border-[#2a241f] shadow-inner">
                    <div>
                        <h4 className="font-serif font-bold text-[#d4af37] text-lg">Roll the Dice</h4>
                        <p className="text-xs text-[#57534e] font-sans mt-1">Determine your fate and physical limits.</p>
                    </div>
                    <button 
                        onClick={rollStats}
                        className="btn-press flex items-center gap-3 bg-[#1c1917] hover:bg-[#2a241f] border border-[#332b24] text-[#eaddcf] px-6 py-3 rounded font-bold transition-all shadow-md group"
                    >
                        {statsRolled ? <RefreshCw size={18} className="animate-spin group-hover:text-[#d4af37]"/> : <Dices size={18} className="group-hover:text-[#d4af37]"/>}
                        {statsRolled ? 'Reroll Attributes' : 'Roll Attributes'}
                    </button>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {Object.entries(stats).map(([key, val]) => {
                        if(['HP','MP','SAN'].includes(key)) return null;
                        const value = val as number;
                        return (
                            <div key={key} className={`p-4 rounded border text-center transition-all duration-500 ${value > 0 ? 'bg-[#0f0c0a] border-[#855a1f]/50 scale-100 shadow-[0_4px_10px_rgba(0,0,0,0.5)]' : 'bg-[#151210] border-[#262626] scale-95 opacity-50'}`}>
                                <div className="text-[10px] text-[#57534e] font-bold mb-2 uppercase tracking-widest">{key}</div>
                                <div className={`text-3xl font-serif font-bold ${value > 0 ? 'text-[#eaddcf]' : 'text-[#2a241f]'}`}>{value || '-'}</div>
                            </div>
                        )
                    })}
                </div>
                
                {statsRolled && (
                    <div className="grid grid-cols-3 gap-6 mt-8 border-t border-[#262626] pt-8">
                        <div className="bg-[#1c1917] p-4 rounded border border-red-900/30 flex flex-col items-center shadow-lg">
                            <span className="text-[10px] text-red-900 font-bold uppercase tracking-widest mb-1">HP</span>
                            <span className="text-4xl text-red-700 font-serif font-bold">{stats.HP}</span>
                        </div>
                        <div className="bg-[#1c1917] p-4 rounded border border-blue-900/30 flex flex-col items-center shadow-lg">
                            <span className="text-[10px] text-blue-900 font-bold uppercase tracking-widest mb-1">SAN</span>
                            <span className="text-4xl text-blue-600 font-serif font-bold">{stats.SAN}</span>
                        </div>
                        <div className="bg-[#1c1917] p-4 rounded border border-purple-900/30 flex flex-col items-center shadow-lg">
                            <span className="text-[10px] text-purple-900 font-bold uppercase tracking-widest mb-1">MP</span>
                            <span className="text-4xl text-purple-600 font-serif font-bold">{stats.MP}</span>
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* STEP 3: Occupation & Skills */}
        {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500 h-full flex flex-col">
                <h3 className="text-[#855a1f] font-serif font-bold uppercase text-sm mb-6 border-l-2 border-[#855a1f] pl-3 tracking-[0.2em]">Profession & Skills</h3>
                
                <div className="flex gap-4 mb-6">
                     <select 
                        value={selectedOccupationIndex} 
                        onChange={e => {
                            setSelectedOccupationIndex(parseInt(e.target.value));
                            setOccPointsAdded({});
                            setIntPointsAdded({});
                        }}
                        className="flex-1 bg-[#151210] border border-[#332b24] text-[#eaddcf] p-4 rounded focus:border-[#d4af37] outline-none font-serif text-lg appearance-none"
                    >
                        <option value={-1}>-- Select Occupation --</option>
                        {OCCUPATIONS.map((o, idx) => <option key={o.name} value={idx}>{o.name}</option>)}
                    </select>
                </div>

                {selectedOccupation && (
                    <div className="flex-1 flex flex-col min-h-0">
                         <div className="grid grid-cols-2 gap-6 mb-6">
                             <div className={`p-4 rounded border flex flex-col items-center transition-colors ${currentOccSpent > maxOccPoints ? 'bg-red-950/20 border-red-900' : 'bg-[#151210] border-[#d4af37]/50'}`}>
                                 <span className="text-[10px] text-[#855a1f] uppercase font-bold flex items-center gap-2 mb-1">
                                    <Briefcase size={12}/> Occupation Points
                                 </span>
                                 <span className={`text-3xl font-serif font-bold ${currentOccSpent > maxOccPoints ? 'text-red-500' : 'text-[#d4af37]'}`}>
                                     {maxOccPoints - currentOccSpent} <span className="text-sm text-[#44403c] font-sans">/ {maxOccPoints}</span>
                                 </span>
                             </div>
                             <div className={`p-4 rounded border flex flex-col items-center transition-colors ${currentIntSpent > maxIntPoints ? 'bg-red-950/20 border-red-900' : 'bg-[#151210] border-[#332b24]'}`}>
                                 <span className="text-[10px] text-[#57534e] uppercase font-bold flex items-center gap-2 mb-1">
                                    <User size={12}/> Personal Interest
                                 </span>
                                 <span className={`text-3xl font-serif font-bold ${currentIntSpent > maxIntPoints ? 'text-red-500' : 'text-[#a8a29e]'}`}>
                                     {maxIntPoints - currentIntSpent} <span className="text-sm text-[#44403c] font-sans">/ {maxIntPoints}</span>
                                 </span>
                             </div>
                         </div>
                         
                         <div className="flex gap-2 mb-4 overflow-x-auto text-xs">
                             {getFinalSkillValue(DEFAULT_SKILLS.find(s=>s.name==='信用評級')!) < selectedOccupation.creditRating[0] && (
                                 <span className="text-red-400 bg-red-950/30 px-3 py-1 rounded border border-red-900/50 flex items-center gap-2 shrink-0">
                                     <AlertCircle size={12} /> Credit Rating too low (Min: {selectedOccupation.creditRating[0]})
                                 </span>
                             )}
                             {getFinalSkillValue(DEFAULT_SKILLS.find(s=>s.name==='信用評級')!) > selectedOccupation.creditRating[1] && (
                                 <span className="text-red-400 bg-red-950/30 px-3 py-1 rounded border border-red-900/50 flex items-center gap-2 shrink-0">
                                     <AlertCircle size={12} /> Credit Rating too high (Max: {selectedOccupation.creditRating[1]})
                                 </span>
                             )}
                         </div>

                         <div className="flex-1 overflow-y-auto custom-scrollbar border border-[#2a241f] rounded bg-[#0f0c0a]">
                             <table className="w-full text-left border-collapse">
                                 <thead className="bg-[#151210] text-[#57534e] text-[10px] uppercase font-bold tracking-widest sticky top-0 z-10 shadow-md">
                                     <tr>
                                         <th className="p-3">Skill</th>
                                         <th className="p-3 text-center">Base</th>
                                         <th className="p-3 text-center w-32 text-[#855a1f]">Occupation</th>
                                         <th className="p-3 text-center w-32">Interest</th>
                                         <th className="p-3 text-center text-[#d4af37]">Total</th>
                                     </tr>
                                 </thead>
                                 <tbody className="text-sm divide-y divide-[#1c1917]">
                                     {[...DEFAULT_SKILLS].sort((a,b) => {
                                         const aOcc = isOccSkill(a.name);
                                         const bOcc = isOccSkill(b.name);
                                         if (aOcc && !bOcc) return -1;
                                         if (!aOcc && bOcc) return 1;
                                         return 0;
                                     }).map(skill => {
                                         const isOcc = isOccSkill(skill.name);
                                         const occVal = occPointsAdded[skill.name] || 0;
                                         const intVal = intPointsAdded[skill.name] || 0;
                                         let base = skill.base;
                                         if (skill.name === '閃避') base = Math.floor(stats.DEX / 2);
                                         if (skill.name === '母語') base = stats.EDU;

                                         return (
                                             <tr key={skill.name} className={`${isOcc ? 'bg-[#151210]' : ''} hover:bg-[#1c1917] transition-colors`}>
                                                 <td className="p-3">
                                                     <div className={`font-serif ${isOcc ? 'text-[#eaddcf] font-bold' : 'text-[#78716c]'}`}>
                                                         {skill.name}
                                                         {isOcc && <span className="ml-2 text-[8px] bg-[#2a241f] text-[#855a1f] px-1 py-0.5 rounded uppercase tracking-wide">Career</span>}
                                                     </div>
                                                 </td>
                                                 <td className="p-3 text-center text-[#44403c] font-mono">{base}%</td>
                                                 <td className="p-3 text-center">
                                                     {isOcc ? (
                                                         <div className="flex items-center justify-center gap-1">
                                                             <button className="w-6 h-6 rounded bg-[#1c1917] hover:bg-[#2a241f] text-[#57534e]" onClick={() => handlePointChange(skill.name, 'occ', -10)}>-</button>
                                                             <input 
                                                                type="text" readOnly value={occVal} 
                                                                className="w-10 bg-transparent text-center text-[#d4af37] font-bold focus:outline-none"
                                                             />
                                                             <button className="w-6 h-6 rounded bg-[#1c1917] hover:bg-[#2a241f] text-[#57534e]" onClick={() => handlePointChange(skill.name, 'occ', 10)}>+</button>
                                                         </div>
                                                     ) : (
                                                         <span className="text-[#2a241f] text-xs">-</span>
                                                     )}
                                                 </td>
                                                 <td className="p-3 text-center">
                                                     <div className="flex items-center justify-center gap-1">
                                                         <button className="w-6 h-6 rounded bg-[#1c1917] hover:bg-[#2a241f] text-[#57534e]" onClick={() => handlePointChange(skill.name, 'int', -10)}>-</button>
                                                         <input 
                                                            type="text" readOnly value={intVal} 
                                                            className="w-10 bg-transparent text-center text-[#a8a29e] font-bold focus:outline-none"
                                                         />
                                                         <button className="w-6 h-6 rounded bg-[#1c1917] hover:bg-[#2a241f] text-[#57534e]" onClick={() => handlePointChange(skill.name, 'int', 10)}>+</button>
                                                     </div>
                                                 </td>
                                                 <td className="p-3 text-center">
                                                     <span className={`font-bold font-mono ${base + occVal + intVal > 90 ? 'text-red-500' : 'text-[#d4af37]'}`}>
                                                         {base + occVal + intVal}%
                                                     </span>
                                                 </td>
                                             </tr>
                                         );
                                     })}
                                 </tbody>
                             </table>
                         </div>
                    </div>
                )}
            </div>
        )}
      </div>

      {/* Navigation Footer */}
      <div className="mt-8 pt-4 flex justify-between gap-4 relative z-10 border-t border-[#332b24]">
        {step > 1 ? (
             <button onClick={() => setStep(prev => (prev - 1) as any)} className="btn-press px-6 py-3 bg-[#151210] border border-[#2a241f] text-[#855a1f] hover:text-[#a8a29e] rounded transition-colors font-bold uppercase tracking-wide text-xs">
                Back
            </button>
        ) : (
            <div></div>
        )}
        
        <div className="flex gap-4">
            {step < 3 ? (
                 <button 
                    onClick={() => setStep(prev => (prev + 1) as any)}
                    disabled={(step === 1 && !name) || (step === 2 && !statsRolled)}
                    className="btn-press bg-[#1c1917] hover:bg-[#2a241f] text-[#d4af37] border border-[#332b24] px-8 py-3 rounded font-bold uppercase tracking-wide text-xs disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                >
                    Next Step
                </button>
            ) : (
                 <button 
                    onClick={handleSave}
                    disabled={!isValid}
                    className={`btn-press flex items-center gap-3 px-8 py-3 rounded font-bold uppercase tracking-wide text-xs transition-all shadow-lg
                        ${!isValid
                            ? 'bg-[#1c1917] text-[#57534e] cursor-not-allowed border border-[#2a241f]' 
                            : 'bg-[#855a1f] hover:bg-[#a8792e] text-[#eaddcf] border border-[#d4af37]'}
                    `}
                >
                    <Save size={16} />
                    Finalize Dossier
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default CharacterCreator;
