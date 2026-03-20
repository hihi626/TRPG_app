
import React, { useState } from 'react';
import { Investigator } from '../types';
import { ChevronLeft, Save, Feather } from 'lucide-react';

interface CharacterViewerProps {
  character: Investigator;
  onBack: () => void;
  onSave: (updated: Investigator) => void;
}

const CharacterViewer: React.FC<CharacterViewerProps> = ({ character, onBack, onSave }) => {
  const [tab, setTab] = useState<'stats' | 'skills' | 'details'>('stats');
  const [name, setName] = useState(character.name);
  const [backstory, setBackstory] = useState(character.backstory);
  const [residence, setResidence] = useState(character.residence);
  const [birthplace, setBirthplace] = useState(character.birthplace);
  const [edited, setEdited] = useState(false);

  const handleFieldChange = (setter: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setter(e.target.value);
    setEdited(true);
  };

  const handleSave = () => {
    onSave({ ...character, name, backstory, residence, birthplace });
    setEdited(false);
  };

  const statEntries = Object.entries(character.stats).filter(([key]) => !['HP', 'MP', 'SAN'].includes(key));
  const sortedSkills = [...character.skills].sort((a, b) => b.current - a.current);

  return (
    <div className="h-full flex flex-col bg-[#080706] text-[#d6d3d1] p-6 max-w-6xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 border-b border-[#332b24] pb-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="btn-press p-3 bg-[#151210] border border-[#332b24] rounded-full text-[#855a1f] hover:text-[#d4af37] hover:border-[#855a1f] transition-all shadow-md">
            <ChevronLeft size={24} />
          </button>
          <div>
            <h2 className="text-3xl font-serif text-[#d4af37] font-bold">{character.name}</h2>
            <p className="text-[#855a1f] text-xs font-bold uppercase tracking-[0.15em] mt-1">{character.occupation}</p>
          </div>
        </div>
        {edited && (
          <button onClick={handleSave} className="btn-press flex items-center gap-2 bg-[#855a1f] hover:bg-[#a8792e] text-[#eaddcf] border border-[#d4af37] px-6 py-3 rounded font-bold uppercase tracking-wide text-xs transition-all shadow-lg">
            <Save size={16} /> Save Changes
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex bg-[#12100e] rounded-lg p-1 border border-[#2a241f] shadow-inner mb-6 w-fit">
        {(['stats', 'skills', 'details'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded text-sm font-serif font-bold transition-all duration-300 capitalize ${tab === t ? 'bg-[#2a241f] text-[#d4af37] shadow-sm' : 'text-[#574c41] hover:text-[#a8a29e]'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        {tab === 'stats' && (
          <div className="animate-in fade-in duration-300">
            {/* Vitals */}
            <div className="grid grid-cols-3 gap-6 mb-8">
              <div className="bg-[#1c1917] p-5 rounded border border-red-900/30 flex flex-col items-center shadow-lg">
                <span className="text-[10px] text-red-900 font-bold uppercase tracking-widest mb-1">HP</span>
                <span className="text-4xl text-red-700 font-serif font-bold">{character.stats.HP}</span>
                <span className="text-xs text-[#44403c] mt-1">/ {Math.floor((character.stats.SIZ + character.stats.CON) / 10)}</span>
              </div>
              <div className="bg-[#1c1917] p-5 rounded border border-blue-900/30 flex flex-col items-center shadow-lg">
                <span className="text-[10px] text-blue-900 font-bold uppercase tracking-widest mb-1">SAN</span>
                <span className="text-4xl text-blue-600 font-serif font-bold">{character.stats.SAN}</span>
                <span className="text-xs text-[#44403c] mt-1">/ 99</span>
              </div>
              <div className="bg-[#1c1917] p-5 rounded border border-purple-900/30 flex flex-col items-center shadow-lg">
                <span className="text-[10px] text-purple-900 font-bold uppercase tracking-widest mb-1">MP</span>
                <span className="text-4xl text-purple-600 font-serif font-bold">{character.stats.MP}</span>
                <span className="text-xs text-[#44403c] mt-1">/ {Math.floor(character.stats.POW / 5)}</span>
              </div>
            </div>

            {/* Attributes */}
            <h3 className="text-[#855a1f] font-serif font-bold uppercase text-sm mb-4 border-l-2 border-[#855a1f] pl-3 tracking-[0.2em]">Attributes</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-8">
              {statEntries.map(([key, val]) => (
                <div key={key} className="bg-[#0f0c0a] border border-[#855a1f]/50 p-4 rounded text-center shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
                  <div className="text-[10px] text-[#57534e] font-bold mb-2 uppercase tracking-widest">{key}</div>
                  <div className="text-3xl font-serif font-bold text-[#eaddcf]">{val}</div>
                </div>
              ))}
            </div>

            {/* Status & Inventory */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-[#151210] border border-[#2a241f] rounded p-5">
                <h4 className="text-[10px] text-[#57534e] font-bold uppercase tracking-widest mb-3">Status</h4>
                <span className={`font-serif font-bold text-lg ${character.status === 'Healthy' ? 'text-emerald-600' : character.status === 'Dead' ? 'text-red-600' : 'text-amber-600'}`}>
                  {character.status}
                </span>
              </div>
              <div className="bg-[#151210] border border-[#2a241f] rounded p-5">
                <h4 className="text-[10px] text-[#57534e] font-bold uppercase tracking-widest mb-3">Inventory</h4>
                {character.inventory.length > 0 ? (
                  <ul className="space-y-1 text-sm text-[#a8a29e]">
                    {character.inventory.map((item, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="text-[#855a1f]">&#9670;</span> {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#44403c] italic">Empty pockets.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'skills' && (
          <div className="animate-in fade-in duration-300">
            <div className="border border-[#2a241f] rounded bg-[#0f0c0a] overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#151210] text-[#57534e] text-[10px] uppercase font-bold tracking-widest sticky top-0 z-10 shadow-md">
                  <tr>
                    <th className="p-3">Skill</th>
                    <th className="p-3 text-center">Base</th>
                    <th className="p-3 text-center text-[#d4af37]">Current</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-[#1c1917]">
                  {sortedSkills.map(skill => (
                    <tr key={skill.name} className="hover:bg-[#1c1917] transition-colors">
                      <td className="p-3 font-serif text-[#eaddcf]">{skill.name}</td>
                      <td className="p-3 text-center text-[#44403c] font-mono">{skill.base}%</td>
                      <td className="p-3 text-center">
                        <span className={`font-bold font-mono ${skill.current > skill.base ? 'text-[#d4af37]' : 'text-[#78716c]'}`}>
                          {skill.current}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'details' && (
          <div className="animate-in fade-in duration-300 space-y-6">
            <h3 className="text-[#855a1f] font-serif font-bold uppercase text-sm mb-4 border-l-2 border-[#855a1f] pl-3 tracking-[0.2em]">Personal Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Name</label>
                <input
                  type="text" value={name} onChange={handleFieldChange(setName)}
                  className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-4 rounded focus:border-[#d4af37] outline-none transition-colors font-serif text-lg placeholder-[#2a241f]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Age</label>
                  <div className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded font-serif">{character.age}</div>
                </div>
                <div>
                  <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Gender</label>
                  <div className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded font-serif">{character.gender}</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Birthplace</label>
                <input
                  type="text" value={birthplace} onChange={handleFieldChange(setBirthplace)}
                  className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded focus:border-[#d4af37] outline-none transition-colors placeholder-[#2a241f]"
                />
              </div>
              <div>
                <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold">Residence</label>
                <input
                  type="text" value={residence} onChange={handleFieldChange(setResidence)}
                  className="w-full bg-[#151210] border border-[#332b24] text-[#eaddcf] p-3 rounded focus:border-[#d4af37] outline-none transition-colors placeholder-[#2a241f]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[#57534e] text-xs uppercase tracking-widest mb-2 font-bold flex items-center gap-2"><Feather size={14}/> Backstory</label>
              <textarea
                value={backstory} onChange={handleFieldChange(setBackstory)}
                className="w-full bg-[#151210] border border-[#332b24] text-[#a8a29e] p-4 rounded h-48 resize-none focus:border-[#d4af37] outline-none font-body italic text-lg leading-relaxed placeholder-[#2a241f]"
                placeholder="Tragedies and secrets..."
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CharacterViewer;
