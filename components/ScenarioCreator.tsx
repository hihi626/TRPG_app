
import React, { useState } from 'react';
import { generateScenarioFromText } from '../services/geminiService';
import { Scenario } from '../types';
import GameMapComponent from './GameMap';
import { Sparkles, Save, X, BookOpen, AlertCircle, Loader2 } from 'lucide-react';

interface ScenarioCreatorProps {
  onSave: (scenario: Scenario) => void;
  onCancel: () => void;
}

const ScenarioCreator: React.FC<ScenarioCreatorProps> = ({ onSave, onCancel }) => {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedScenario, setGeneratedScenario] = useState<Scenario | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError(null);
    setGeneratedScenario(null);

    try {
      const scenario = await generateScenarioFromText(inputText);
      // Reveal ALL cells (including walls) for the preview so user sees the structure
      scenario.initialMap.cells.forEach(c => {
          c.explored = true;
          c.visible = true; // Make everything visible in preview
      });
      setGeneratedScenario(scenario);
    } catch (err) {
      setError("The ritual failed. The stars are not right. (API Error)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full bg-[#050404] text-[#d6d3d1] relative overflow-hidden">
        {/* Background FX */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-purple-900/10 via-black to-black pointer-events-none"></div>

        <div className="z-10 flex w-full h-full max-w-7xl mx-auto p-6 gap-6">
            
            {/* Left: Input Panel */}
            <div className="w-1/3 flex flex-col bg-[#0c0a09] border border-[#2a241f] rounded-lg shadow-2xl overflow-hidden">
                <div className="p-5 border-b border-[#2a241f] bg-[#151210]">
                    <h2 className="text-xl font-serif text-[#d4af37] font-bold flex items-center gap-2">
                        <BookOpen size={20} /> Tale Weaver
                    </h2>
                    <p className="text-xs text-[#57534e] mt-1">Transmute words into worlds.</p>
                </div>
                
                <div className="flex-1 p-5 flex flex-col gap-4">
                    <div className="flex-1 flex flex-col">
                        <label className="text-xs uppercase tracking-widest text-[#855a1f] font-bold mb-2">Source Material</label>
                        <textarea 
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            className="flex-1 bg-[#12100e] border border-[#332b24] rounded p-4 text-sm font-body leading-relaxed text-[#a8a29e] focus:border-[#d4af37] outline-none resize-none placeholder-[#2a241f]"
                            placeholder="Paste your story idea, module notes, or a description of a nightmare here..."
                        />
                    </div>
                    
                    {error && (
                        <div className="bg-red-950/30 border border-red-900/50 p-3 rounded text-red-400 text-xs flex items-center gap-2">
                            <AlertCircle size={14} /> {error}
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button onClick={onCancel} className="btn-press px-4 py-3 border border-[#332b24] text-[#57534e] hover:text-[#a8a29e] rounded font-bold uppercase text-xs">
                            Cancel
                        </button>
                        <button 
                            onClick={handleGenerate} 
                            disabled={loading || !inputText}
                            className="btn-press flex-1 bg-[#1c1917] hover:bg-[#2a241f] border border-[#855a1f] text-[#d4af37] py-3 rounded font-bold uppercase text-xs flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(133,90,31,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? <Loader2 size={16} className="animate-spin"/> : <Sparkles size={16} />}
                            {loading ? 'Conjuring...' : 'Generate Map'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Right: Preview Panel */}
            <div className="flex-1 flex flex-col bg-[#0c0a09] border border-[#2a241f] rounded-lg shadow-2xl relative overflow-hidden">
                {!generatedScenario ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-[#2a241f] gap-4">
                        <Sparkles size={48} className="opacity-20 animate-pulse-slow" />
                        <p className="font-serif italic">The void awaits your input...</p>
                    </div>
                ) : (
                    <>
                        <div className="p-5 border-b border-[#2a241f] bg-[#151210] flex justify-between items-start">
                            <div>
                                <h3 className="text-2xl font-serif font-bold text-[#eaddcf] mb-1">{generatedScenario.title}</h3>
                                <p className="text-xs text-[#855a1f] uppercase tracking-widest">{generatedScenario.difficulty} • {generatedScenario.initialMap.width}x{generatedScenario.initialMap.height} Grid</p>
                            </div>
                            <button 
                                onClick={() => onSave(generatedScenario)}
                                className="btn-press bg-[#855a1f] hover:bg-[#a8792e] text-[#eaddcf] px-6 py-2 rounded font-bold uppercase text-xs shadow-lg flex items-center gap-2"
                            >
                                <Save size={16} /> Save Tale
                            </button>
                        </div>
                        
                        <div className="flex-1 relative overflow-hidden bg-[#080706]">
                             <GameMapComponent mapData={generatedScenario.initialMap} onCellClick={() => {}} />
                        </div>

                        <div className="p-5 border-t border-[#2a241f] bg-[#12100e] max-h-40 overflow-y-auto custom-scrollbar">
                            <p className="text-sm text-[#888] font-body italic">{generatedScenario.introText}</p>
                        </div>
                    </>
                )}
            </div>
        </div>
    </div>
  );
};

export default ScenarioCreator;
