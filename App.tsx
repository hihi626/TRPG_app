
import React, { useState, useEffect } from 'react';
import { Investigator, Scenario, GameSaveState } from './types';
import { INITIAL_INVESTIGATOR } from './constants';
import Hub from './components/Hub';
import CharacterList from './components/CharacterList';
import CharacterCreator from './components/CharacterCreator';
import GameSession from './components/GameSession';
import ScenarioSelector from './components/ScenarioSelector';
import ScenarioCreator from './components/ScenarioCreator';
import CharacterViewer from './components/CharacterViewer';

type ViewState = 'hub' | 'character-list' | 'character-creator' | 'character-viewer' | 'scenario-selection' | 'scenario-creator' | 'character-selection' | 'game';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('hub');
  const [characters, setCharacters] = useState<Investigator[]>([]);
  const [customScenarios, setCustomScenarios] = useState<Scenario[]>([]);
  const [activeCharacterId, setActiveCharacterId] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [activeSave, setActiveSave] = useState<GameSaveState | null>(null);

  // Load data from local storage
  useEffect(() => {
    try {
        const storedChars = localStorage.getItem('coc_investigators');
        if (storedChars) {
            const parsed = JSON.parse(storedChars);
            if (Array.isArray(parsed) && parsed.every(c => c.id && c.name)) {
                setCharacters(parsed);
            } else {
                setCharacters([INITIAL_INVESTIGATOR]);
            }
        } else {
            setCharacters([INITIAL_INVESTIGATOR]);
        }

        const storedScenarios = localStorage.getItem('coc_custom_scenarios');
        if (storedScenarios) {
            setCustomScenarios(JSON.parse(storedScenarios));
        }
    } catch (e) {
        console.error("Storage Error", e);
        setCharacters([INITIAL_INVESTIGATOR]);
    }
  }, []);

  const saveCharacters = (updatedList: Investigator[]) => {
      setCharacters(updatedList);
      localStorage.setItem('coc_investigators', JSON.stringify(updatedList));
  };

  const saveCustomScenarios = (updatedList: Scenario[]) => {
      setCustomScenarios(updatedList);
      localStorage.setItem('coc_custom_scenarios', JSON.stringify(updatedList));
  };

  const handleDeleteCharacter = (id: string) => {
      if (activeCharacterId === id) return; // prevent deleting active character
      saveCharacters(characters.filter(c => c.id !== id));
  };

  const handleViewCharacter = (char: Investigator) => {
      setActiveCharacterId(char.id);
      setView('character-viewer');
  };

  const handleUpdateCharacter = (updated: Investigator) => {
      saveCharacters(characters.map(c => c.id === updated.id ? updated : c));
  };

  const handleResetArthur = () => {
      const freshArthur = { ...INITIAL_INVESTIGATOR, id: 'default_arthur', createdAt: Date.now() };
      const existing = characters.find(c => c.id === 'default_arthur');
      if (existing) {
          saveCharacters(characters.map(c => c.id === 'default_arthur' ? freshArthur : c));
      } else {
          saveCharacters([freshArthur, ...characters]);
      }
  };

  const handleCreateCharacter = (newChar: Investigator) => {
      saveCharacters([...characters, newChar]);
      setView('character-list');
  };

  const handleCreateScenario = (newScenario: Scenario) => {
      saveCustomScenarios([...customScenarios, newScenario]);
      setView('scenario-selection');
  };

  const handleDeleteScenario = (id: string) => {
      if (confirm("Are you sure you want to burn this tale forever?")) {
          saveCustomScenarios(customScenarios.filter(s => s.id !== id));
      }
  };

  const handleScenarioSelect = (scenario: Scenario) => {
      setActiveScenario(scenario);
      setView('character-selection');
  };

  const handleResumeSave = (save: GameSaveState, scenario: Scenario) => {
      setActiveScenario(scenario);
      setActiveCharacterId(save.characterId);
      setActiveSave(save);
      setView('game');
  };

  const handleDeleteSave = (key: string) => {
      localStorage.removeItem(key);
  };

  const startGame = (char: Investigator) => {
      setActiveCharacterId(char.id);
      setActiveSave(null);
      setView('game');
  };

  const renderView = () => {
    switch(view) {
        case 'hub':
            return <Hub
                onNavigate={(v) => setView(v)}
                onResumeSave={handleResumeSave}
                onDeleteSave={handleDeleteSave}
                customScenarios={customScenarios}
            />;
        
        case 'character-list':
            return (
                <CharacterList
                    characters={characters}
                    onBack={() => setView('hub')}
                    onCreateNew={() => setView('character-creator')}
                    onDelete={handleDeleteCharacter}
                    onView={handleViewCharacter}
                    onResetArthur={handleResetArthur}
                />
            );
        
        case 'character-creator':
            return (
                <CharacterCreator 
                    onSave={handleCreateCharacter}
                    onCancel={() => setView('character-list')}
                />
            );

        case 'character-viewer':
            const viewChar = characters.find(c => c.id === activeCharacterId);
            if (!viewChar) return <div>Error: Character not found</div>;
            return (
                <CharacterViewer
                    character={viewChar}
                    onBack={() => setView('character-list')}
                    onSave={handleUpdateCharacter}
                />
            );

        case 'scenario-selection':
            return (
                <ScenarioSelector 
                    onSelect={handleScenarioSelect}
                    onBack={() => setView('hub')}
                    onCreate={() => setView('scenario-creator')}
                    customScenarios={customScenarios}
                    onDeleteCustom={handleDeleteScenario}
                />
            );

        case 'scenario-creator':
            return (
                <ScenarioCreator 
                    onSave={handleCreateScenario}
                    onCancel={() => setView('scenario-selection')}
                />
            );
        
        case 'character-selection':
            return (
                <CharacterList 
                    characters={characters}
                    mode="select"
                    onBack={() => setView('scenario-selection')}
                    onCreateNew={() => setView('character-creator')}
                    onSelect={startGame}
                />
            );
        
        case 'game':
            const char = characters.find(c => c.id === activeCharacterId) || characters[0];
            if (!activeScenario) return <div>Error: No scenario selected</div>;

            return (
                <GameSession
                    investigator={char}
                    scenario={activeScenario}
                    savedState={activeSave}
                    onExit={() => { setActiveSave(null); setView('hub'); }}
                    onUpdateInvestigator={handleUpdateCharacter}
                />
            );

        default:
            return <div>Error: Unknown view</div>;
    }
  };

  return (
    <div className="h-screen w-screen bg-stone-950 text-stone-200 overflow-hidden font-sans">
        {renderView()}
    </div>
  );
};

export default App;
