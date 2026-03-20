
import { Investigator, GameMap, MapCell, Skill, Occupation, Scenario } from './types';

export const DEFAULT_SKILLS: Skill[] = [
  { name: '會計', base: 5, current: 5, checked: false },
  { name: '人類學', base: 1, current: 1, checked: false },
  { name: '估價', base: 5, current: 5, checked: false },
  { name: '考古學', base: 1, current: 1, checked: false },
  { name: '藝術/工藝 (攝影)', base: 5, current: 5, checked: false },
  { name: '藝術/工藝 (美術)', base: 5, current: 5, checked: false },
  { name: '魅惑', base: 15, current: 15, checked: false },
  { name: '攀爬', base: 20, current: 20, checked: false },
  { name: '信用評級', base: 0, current: 0, checked: false },
  { name: '克蘇魯神話', base: 0, current: 0, checked: false },
  { name: '喬裝', base: 5, current: 5, checked: false },
  { name: '閃避', base: 0, current: 0, checked: false }, 
  { name: '駕駛 (汽車)', base: 20, current: 20, checked: false },
  { name: '電氣維修', base: 10, current: 10, checked: false },
  { name: '話術', base: 5, current: 5, checked: false },
  { name: '格鬥 (鬥毆)', base: 25, current: 25, checked: false },
  { name: '射擊 (手槍)', base: 20, current: 20, checked: false },
  { name: '射擊 (步槍/霰彈槍)', base: 25, current: 25, checked: false },
  { name: '急救', base: 30, current: 30, checked: false },
  { name: '歷史', base: 5, current: 5, checked: false },
  { name: '恐嚇', base: 15, current: 15, checked: false },
  { name: '跳躍', base: 20, current: 20, checked: false },
  { name: '母語', base: 0, current: 0, checked: false }, 
  { name: '法律', base: 5, current: 5, checked: false },
  { name: '圖書館使用', base: 20, current: 20, checked: false },
  { name: '聆聽', base: 20, current: 20, checked: false },
  { name: '鎖匠', base: 1, current: 1, checked: false },
  { name: '機械維修', base: 10, current: 10, checked: false },
  { name: '醫學', base: 1, current: 1, checked: false },
  { name: '博物學', base: 10, current: 10, checked: false },
  { name: '導航', base: 10, current: 10, checked: false },
  { name: '神祕學', base: 5, current: 5, checked: false },
  { name: '重型機械操作', base: 1, current: 1, checked: false },
  { name: '說服', base: 10, current: 10, checked: false },
  { name: '精神分析', base: 1, current: 1, checked: false },
  { name: '心理學', base: 10, current: 10, checked: false },
  { name: '騎術', base: 5, current: 5, checked: false },
  { name: '科學 (生物學)', base: 1, current: 1, checked: false },
  { name: '科學 (化學)', base: 1, current: 1, checked: false },
  { name: '科學 (天文學)', base: 1, current: 1, checked: false },
  { name: '巧手', base: 10, current: 10, checked: false },
  { name: '偵察', base: 25, current: 25, checked: false },
  { name: '潛行', base: 20, current: 20, checked: false },
  { name: '求生', base: 10, current: 10, checked: false },
  { name: '游泳', base: 20, current: 20, checked: false },
  { name: '投擲', base: 20, current: 20, checked: false },
  { name: '追蹤', base: 10, current: 10, checked: false },
];

export const OCCUPATIONS: Occupation[] = [
    {
        name: "私家偵探 (Private Investigator)",
        skills: ["藝術/工藝 (攝影)", "喬裝", "法律", "圖書館使用", "心理學", "話術", "偵察", "射擊 (手槍)"],
        creditRating: [9, 30],
        pointFormula: 'EDU2_DEX2'
    },
    {
        name: "古物學家 (Antiquarian)",
        skills: ["估價", "藝術/工藝 (美術)", "歷史", "圖書館使用", "母語", "說服", "偵察", "神祕學"],
        creditRating: [30, 70],
        pointFormula: 'EDU4'
    },
    {
        name: "醫生 (Doctor of Medicine)",
        skills: ["急救", "母語", "醫學", "心理學", "科學 (生物學)", "科學 (化學)", "信用評級", "學術"],
        creditRating: [30, 80],
        pointFormula: 'EDU4'
    },
    {
        name: "記者 (Journalist)",
        skills: ["藝術/工藝 (攝影)", "歷史", "圖書館使用", "母語", "心理學", "偵察", "潛行", "說服"],
        creditRating: [9, 30],
        pointFormula: 'EDU4'
    },
    {
        name: "教授 (Professor)",
        skills: ["圖書館使用", "母語", "心理學", "信用評級", "歷史", "科學 (天文學)", "神祕學", "說服"],
        creditRating: [20, 70],
        pointFormula: 'EDU4'
    },
    {
        name: "罪犯 (Criminal)",
        skills: ["格鬥 (鬥毆)", "鎖匠", "射擊 (手槍)", "潛行", "心理學", "偵察", "估價", "恐嚇"],
        creditRating: [0, 9],
        pointFormula: 'EDU2_DEX2'
    },
    {
        name: "警探 (Police Detective)",
        skills: ["藝術/工藝 (攝影)", "喬裝", "法律", "聆聽", "心理學", "偵察", "射擊 (手槍)", "說服"],
        creditRating: [20, 50],
        pointFormula: 'EDU2_STR2'
    },
    {
        name: "士兵 (Soldier)",
        skills: ["攀爬", "閃避", "格鬥 (鬥毆)", "射擊 (步槍/霰彈槍)", "潛行", "求生", "急救", "機械維修"],
        creditRating: [9, 30],
        pointFormula: 'EDU2_STR2'
    },
    {
        name: "作家 (Author)",
        skills: ["藝術/工藝 (美術)", "歷史", "圖書館使用", "母語", "神祕學", "心理學", "語言", "歷史"],
        creditRating: [9, 30],
        pointFormula: 'EDU4'
    },
    {
        name: "狂熱者 (Dilettante)",
        skills: ["藝術/工藝 (美術)", "射擊 (手槍)", "母語", "騎術", "魅惑", "說服", "考古學", "信用評級"],
        creditRating: [50, 99],
        pointFormula: 'EDU4'
    },
    {
        name: "藝術家 (Artist)",
        skills: ["藝術/工藝 (美術)", "歷史", "博物學", "攝影", "心理學", "偵察", "魅惑", "信用評級"],
        creditRating: [9, 50],
        pointFormula: 'EDU2_POW2'
    },
    {
        name: "神職人員 (Clergy)",
        skills: ["歷史", "圖書館使用", "聆聽", "母語", "說服", "心理學", "語言", "信用評級"],
        creditRating: [9, 60],
        pointFormula: 'EDU4'
    }
];

export const INITIAL_INVESTIGATOR: Investigator = {
  id: 'default_arthur',
  name: "亞瑟·彭哈利根",
  occupation: "私家偵探",
  age: 34,
  gender: "男",
  residence: "阿卡姆",
  birthplace: "波士頓",
  stats: {
    STR: 60, CON: 50, SIZ: 60, DEX: 70, APP: 50,
    INT: 80, POW: 40, EDU: 70, LUCK: 55,
    SAN: 40, HP: 11, MP: 8
  },
  skills: DEFAULT_SKILLS.map(s => {
    if (s.name === '偵察') return { ...s, current: 60 };
    if (s.name === '射擊 (手槍)') return { ...s, current: 50 };
    if (s.name === '圖書館使用') return { ...s, current: 50 };
    if (s.name === '心理學') return { ...s, current: 40 };
    if (s.name === '閃避') return { ...s, current: 35 }; 
    if (s.name === '母語') return { ...s, current: 70 };
    return s;
  }),
  inventory: ['偵探筆記本', '.38 左輪手槍', '手電筒', '火柴', '隨身酒壺'],
  backstory: "一位來自波士頓、憤世嫉俗的私家偵探，見過太多世面。你收到已故叔叔關於阿卡姆房產的一封信。",
  status: 'Healthy',
  createdAt: Date.now()
};


// --- Map Generators Helpers ---
// Create explicit walls everywhere first
const createEmptyMap = (w: number, h: number): MapCell[] => {
    const cells: MapCell[] = [];
    for(let y=0; y<h; y++){
        for(let x=0; x<w; x++){
            cells.push({ x, y, type: 'wall', explored: false, visible: false, isOpen: false, lit: false });
        }
    }
    return cells;
};

const setCell = (cells: MapCell[], x: number, y: number, props: Partial<MapCell>) => {
    const idx = cells.findIndex(c => c.x === x && c.y === y);
    if(idx >= 0) cells[idx] = { ...cells[idx], ...props };
};

const fillRect = (cells: MapCell[], x1: number, y1: number, w: number, h: number, props: Partial<MapCell>) => {
    for(let y=y1; y<y1+h; y++) {
        for(let x=x1; x<x1+w; x++) {
            setCell(cells, x, y, props);
        }
    }
};

// Helper to make a room with walls around it (conceptually, we just carve floor)
// Maps should be designed with explicit spacing (at least 1 cell wall between rooms)

// --- Scenario 1: Whispering Manor (Redesigned for spacing) ---
const map1 = createEmptyMap(20, 16); // Increased size
// Entrance Hall (Wide, Bottom) - lit by oil lamps
fillRect(map1, 8, 12, 5, 3, { type: 'floor', description: '玄關大廳', lit: true }); // 8-12 x 12-14
setCell(map1, 10, 15, { type: 'door', content: '公館大門', description: '通往外界的大門' }); // Door on bottom wall
// Main Corridor (Vertical, Central) - dark, no lighting
fillRect(map1, 9, 4, 3, 8, { type: 'floor', description: '中央走廊' }); // 9-11 x 4-11
// Connector Hall to Corridor
setCell(map1, 10, 12, { type: 'door', description: '大廳拱門' });

// Library (Left) - lit by fireplace
fillRect(map1, 3, 4, 5, 5, { type: 'floor', description: '圖書館', lit: true }); // 3-7 x 4-8
setCell(map1, 8, 6, { type: 'door', description: '圖書館門' }); // Door on the wall connecting to Corridor (9,6)

// Dining Room (Right) - lit by chandelier
fillRect(map1, 13, 4, 5, 5, { type: 'floor', description: '餐廳', lit: true }); // 13-17 x 4-8
setCell(map1, 12, 6, { type: 'door', description: '餐廳門' });

// Kitchen (Top Right) - dark, abandoned
fillRect(map1, 13, 0, 5, 3, { type: 'floor', description: '廚房' }); // 13-17 x 0-2
setCell(map1, 15, 3, { type: 'door', description: '廚房門' }); // Connects to Dining (15,4)

// Secret (Top Left) - dark
setCell(map1, 1, 1, { type: 'stairs', description: '地下室樓梯' });
fillRect(map1, 1, 2, 3, 1, { type: 'floor', description: '秘密通道' }); // 1-3 x 2
setCell(map1, 4, 2, { type: 'door', description: '隱藏門' });
setCell(map1, 5, 3, { type: 'door', description: '書架後的門' });
fillRect(map1, 5, 1, 1, 2, { type: 'floor', description: '秘密小室' });

// --- Scenario 2: Midnight Train ---
const map2 = createEmptyMap(20, 8); // Wider
// Car 1 (Left) - flickering lights
fillRect(map2, 1, 2, 5, 4, { type: 'floor', description: '三等車廂', lit: true });
// Connector
setCell(map2, 6, 3, { type: 'door', description: '車廂連接門' });
setCell(map2, 6, 4, { type: 'door', description: '車廂連接門' });
// Car 2 (Middle) - dining car, lit
fillRect(map2, 7, 2, 5, 4, { type: 'floor', description: '餐車', lit: true });
// Connector
setCell(map2, 12, 3, { type: 'door', description: '車廂連接門' });
setCell(map2, 12, 4, { type: 'door', description: '車廂連接門' });
// Car 3 (Right) - dark sleeping car
fillRect(map2, 13, 2, 5, 4, { type: 'floor', description: '臥鋪車廂' });
// Windows
[2,3,4,5, 8,9,10,11, 14,15,16,17].forEach(x => {
    setCell(map2, x, 1, { type: 'window' });
    setCell(map2, x, 6, { type: 'window' });
});


// --- Scenario 3: Innsmouth Docks ---
const map3 = createEmptyMap(16, 16);
// Water
fillRect(map3, 0, 0, 16, 16, { type: 'void', description: '海水' });
// Pier (Central Strip) - dark, foggy night
fillRect(map3, 6, 0, 4, 16, { type: 'floor', description: '木製碼頭' });
// Warehouse (Left Building) - dark
fillRect(map3, 1, 2, 4, 6, { type: 'floor', description: '倉庫' });
setCell(map3, 5, 4, { type: 'door', description: '倉庫大門' });


// --- Scenario 4: Catacombs --- (all dark, torch-only visibility)
const map4 = createEmptyMap(18, 18);
// Start
fillRect(map4, 8, 16, 2, 2, { type: 'stairs', description: '入口' });
// Main Hall
fillRect(map4, 7, 12, 4, 4, { type: 'floor', description: '前廳' });
setCell(map4, 8, 15, { type: 'door' }); setCell(map4, 9, 15, { type: 'door' });
// Left Wing
setCell(map4, 6, 13, { type: 'door' });
fillRect(map4, 2, 12, 4, 3, { type: 'floor', description: '西側墓室' });
// Right Wing
setCell(map4, 11, 13, { type: 'door' });
fillRect(map4, 12, 12, 4, 3, { type: 'floor', description: '東側墓室' });
// Deep Path
setCell(map4, 8, 11, { type: 'door' }); setCell(map4, 9, 11, { type: 'door' });
fillRect(map4, 8, 6, 2, 5, { type: 'floor', description: '深淵通道' });
// Ritual Room - lit by eerie green flames
setCell(map4, 8, 5, { type: 'door', description: '鐵門' });
fillRect(map4, 6, 1, 6, 4, { type: 'floor', description: '儀式大廳', lit: true });


// --- Scenario 5: Asylum --- (emergency lighting flickering in corridor)
const map5 = createEmptyMap(14, 10);
// Corridor - emergency lighting
fillRect(map5, 2, 4, 10, 2, { type: 'floor', description: '走廊', lit: true });
// Cells Top - dark cells
fillRect(map5, 2, 1, 2, 2, { type: 'floor', description: 'C-101' }); setCell(map5, 3, 3, { type: 'door' });
fillRect(map5, 5, 1, 2, 2, { type: 'floor', description: 'C-102' }); setCell(map5, 6, 3, { type: 'door' });
fillRect(map5, 8, 1, 2, 2, { type: 'floor', description: 'C-103' }); setCell(map5, 9, 3, { type: 'door' });
// Cells Bottom - dark cells
fillRect(map5, 2, 7, 2, 2, { type: 'floor', description: 'C-104' }); setCell(map5, 3, 6, { type: 'door' });
fillRect(map5, 5, 7, 2, 2, { type: 'floor', description: 'C-105' }); setCell(map5, 6, 6, { type: 'door' });
// Exit
setCell(map5, 12, 4, { type: 'door', description: '封鎖門', isOpen: false }); setCell(map5, 12, 5, { type: 'door', description: '封鎖門', isOpen: false });


export const SCENARIOS: Scenario[] = [
    {
        id: 'manor',
        title: '低語公館 (The Whispering Manor)',
        description: '一座繼承而來的維多利亞式宅邸，隱藏著家族的黑暗秘密。適合初學者的經典密室劇本。',
        difficulty: '新手',
        themeColor: '#78350f',
        introText: `**低語公館**\n\n1924年10月14日。冰冷的雨水拍打著阿卡姆的鵝卵石路面。你站在布萊克伍德公館（Blackwood Manor）前，這是一座腐朽的維多利亞式怪物，由你已故的叔叔賽拉斯·布萊克伍德遺贈給你。\n\n他的信跡潦草而瘋狂：*「不要賣掉它。不要燒掉它。在地下室找到神像並將其歸還大海，否則低語聲永遠不會停止。」*\n\n當你推開前門時，它發出呻吟般的聲音。裡面的空氣陳舊，聞起來有舊紙和銅的味道。你現在位於**玄關大廳**。`,
        aiMapContext: `地圖: 20x16. 
        房間: 
        1. 玄關大廳 (8,12)-(12,14). 出口南. 北接走廊.
        2. 中央走廊 (9,4)-(11,11). 縱向.
        3. 圖書館 (3,4)-(7,8). 位於走廊左側. 門在(8,6).
        4. 餐廳 (13,4)-(17,8). 位於走廊右側. 門在(12,6).
        5. 廚房 (13,0)-(17,2). 位於餐廳上方. 門在(15,3).
        6. 秘密區 (5,1)-(5,2). 入口在圖書館書架後(5,3).
        玩家起點: (10,13) 玄關大廳.`,
        initialMap: {
            id: 'manor-ground', width: 20, height: 16, cells: map1,
            tokens: [{ id: 'player', type: 'player', name: '?', x: 10, y: 13, color: '#facc15' }]
        }
    },
    {
        id: 'train',
        title: '午夜特快車 (Midnight Express)',
        description: '在前往波士頓的夜行火車上，乘客一個接一個地消失了。你被困在高速行駛的鋼鐵牢籠中。',
        difficulty: '普通',
        themeColor: '#1e3a8a',
        introText: `**午夜特快車**\n\n午夜 12:30。火車輪與鐵軌的撞擊聲如同單調的鼓點。你正坐在三等車廂中，窗外是一片漆黑的荒野。\n\n十分鐘前，一位臉色蒼白的列車員匆忙跑過，神色驚恐。隨後，前方車廂傳來了一聲非人的尖叫，被火車的轟鳴聲掩蓋。\n\n現在，車廂裡的燈光開始閃爍。你感覺到一種潮濕、腐爛的氣味從通風口飄來。`,
        aiMapContext: `地圖: 20x8 長條形. 
        區域: 
        1. 三等車廂 (1,2)-(5,5). 
        2. 餐車 (7,2)-(11,5). 
        3. 臥鋪 (13,2)-(17,5).
        車廂之間有門連接.`,
        initialMap: {
            id: 'train-cars', width: 20, height: 8, cells: map2,
            tokens: [{ id: 'player', type: 'player', name: '?', x: 3, y: 3, color: '#facc15' }]
        }
    },
    {
        id: 'docks',
        title: '印斯茅斯碼頭 (Innsmouth Docks)',
        description: '你是聯邦探員，奉命調查印斯茅斯港口的走私活動。但這裡的魚腥味掩蓋著更可怕的東西。',
        difficulty: '困難',
        themeColor: '#064e3b', 
        introText: `**印斯茅斯碼頭**\n\n濃霧籠罩著港口。海水拍打著腐朽的木樁，發出令人不安的聲音。你是獨自一人，你的搭檔十分鐘前去檢查倉庫後就再也沒有回來。\n\n你的手電筒光束在霧中顯得微弱無力。你聞到了——那種無法形容的、令人作嘔的魚腥味，混合著古老的腐爛氣息。\n\n突然，你聽到了濕漉漉的腳步聲，不是穿鞋的人發出的，而是某種赤腳拍打濕木板的聲音。`,
        aiMapContext: `地圖: 16x16. 大部分是水(Void). 玩家起點 (8,15). 碼頭主幹道(6,0)-(9,15). 倉庫(1,2)-(4,7). 只有碼頭區域可以行走.`,
        initialMap: {
            id: 'innsmouth-docks', width: 16, height: 16, cells: map3,
            tokens: [{ id: 'player', type: 'player', name: '?', x: 8, y: 15, color: '#facc15' }]
        }
    },
    {
        id: 'catacombs',
        title: '無名地下墓穴 (Nameless Catacombs)',
        description: '在巴黎的街道之下，你迷失在一個未標記的骨庫中。火把即將熄滅，而陰影中有些東西在移動。',
        difficulty: '極難',
        themeColor: '#451a03', 
        introText: `**無名地下墓穴**\n\n你的嚮導死了。他的屍體就躺在幾米外，喉嚨被撕開。現在只剩下你和最後一支火把。\n\n這裡不是遊客參觀的巴黎地下墓穴，而是更深層、更古老的地方。牆壁上不僅僅是骨頭，還有某種奇怪的符號。\n\n空氣乾燥而寒冷。你必須找到出口，或者找到這座迷宮中心的秘密來平息這裡的憤怒。`,
        aiMapContext: `地圖: 18x18 迷宮. 玩家起點 (9,17). 中央儀式廳在 (6,1). 有很多死胡同. 光線昏暗.`,
        initialMap: {
            id: 'catacombs-level1', width: 18, height: 18, cells: map4,
            tokens: [{ id: 'player', type: 'player', name: '?', x: 9, y: 17, color: '#facc15' }]
        }
    },
    {
        id: 'asylum',
        title: '阿卡姆療養院 (Arkham Asylum)',
        description: '你不是訪客，你是病人。或者你是這麼被告知的。今晚，暴動開始了，這是你逃跑的機會。',
        difficulty: '困難',
        themeColor: '#312e81',
        introText: `**阿卡姆療養院 - 隔離區**\n\n警報聲在走廊裡迴盪。尖叫聲、狂笑聲和金屬撞擊聲交織在一起。某個不知名的病患釋放了所有人。\n\n你的牢房門 (C-103) 緩緩滑開。走廊裡燈光忽明忽暗。你是清醒的嗎？還是這又是另一場藥物引發的幻覺？\n\n不管怎樣，封鎖區的大門在走廊盡頭。你必須離開這裡。`,
        aiMapContext: `地圖: 14x10. 玩家起點 (9,2). 中央走廊. 出口大門在右側. 其他牢房可能有瘋狂的病人.`,
        initialMap: {
            id: 'asylum-block', width: 14, height: 10, cells: map5,
            tokens: [{ id: 'player', type: 'player', name: '?', x: 9, y: 2, color: '#facc15' }]
        }
    }
];

export const MAP_AI_CONTEXT = SCENARIOS[0].aiMapContext;
export const INITIAL_MAP = SCENARIOS[0].initialMap;
export const SCENARIO_INTRO = SCENARIOS[0].introText;
