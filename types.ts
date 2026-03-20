
export type StatName = 'STR' | 'CON' | 'SIZ' | 'DEX' | 'APP' | 'INT' | 'POW' | 'EDU' | 'LUCK' | 'SAN' | 'HP' | 'MP';

export interface Skill {
  name: string;
  base: number;
  current: number;
  checked: boolean; // For improvement checks
}

export interface Investigator {
  id: string; // Unique ID
  name: string;
  occupation: string;
  age: number;
  gender: string;
  residence: string;
  birthplace: string;
  stats: Record<StatName, number>;
  skills: Skill[];
  inventory: string[];
  backstory: string;
  status: 'Healthy' | 'Injured' | 'Unconscious' | 'Dead' | 'Indefinite Insanity' | 'Temporary Insanity';
  portrait?: string; // Optional icon or color
  createdAt: number;
}

export type PointFormula = 'EDU4' | 'EDU2_STR2' | 'EDU2_DEX2' | 'EDU2_APP2' | 'EDU2_POW2';

export interface Occupation {
    name: string;
    skills: string[]; // List of skill names
    creditRating: [number, number]; // Min, Max
    pointFormula: PointFormula;
}

export interface MapCell {
  x: number;
  y: number;
  type: 'floor' | 'wall' | 'door' | 'stairs' | 'void' | 'object' | 'window';
  description?: string;
  explored: boolean;
  visible: boolean; // For current FOV
  content?: string; // "Bookshelf", "Bloodstain"
  isOpen?: boolean; // For doors
  lit?: boolean; // Whether this cell has lighting (unlit = limited visibility)
}

export interface MapToken {
  id: string;
  type: 'player' | 'npc' | 'monster';
  name: string;
  x: number;
  y: number;
  color: string;
}

export interface GameMap {
  id: string;
  width: number;
  height: number;
  cells: MapCell[];
  tokens: MapToken[];
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  difficulty: '新手' | '普通' | '困難' | '極難';
  introText: string;
  aiMapContext: string; // Text description for AI
  initialMap: GameMap;
  themeColor: string; // Tailswind class or hex
}

export interface ChatMessage {
  id: string;
  sender: 'Player' | 'Keeper' | 'System';
  text: string;
  timestamp: number;
  type?: 'narrative' | 'roll' | 'meta';
}

export interface DiceResult {
  dice: string; // "1d100", "1d6"
  rolls: number[];
  total: number;
  outcome?: 'Critical Success' | 'Extreme Success' | 'Hard Success' | 'Success' | 'Failure' | 'Fumble';
  skillName?: string;
}

export interface GameSaveState {
  investigatorState: Investigator;
  mapState: GameMap;
  chatHistory: ChatMessage[];
  scenarioId: string;
  characterId: string;
  savedAt: number;
}

export interface SkillCheckResponse {
  approved: boolean;
  narrative: string;
}

export interface AiResponse {
  narrative: string;
  gameStateUpdates?: {
    hpChange?: number;
    sanChange?: number;
    mpChange?: number;
    addItem?: string;
    removeItem?: string;
    newStatus?: string;
  };
  mapUpdates?: {
    revealCells?: { x: number; y: number }[];
    moveToken?: { id: string; x: number; y: number };
    addToken?: MapToken;
    removeToken?: string; // id
    updateCell?: { x: number; y: number; isOpen?: boolean; type?: MapCell['type'] };
  };
  suggestedActions?: string[];
}
