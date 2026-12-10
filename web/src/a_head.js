{
const SPEED = (typeof window.__SPEED === 'number') ? window.__SPEED : 1;
const BOT = !!window.__BOT;
const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const SAVE_KEY = 'br_save_v23';
const VERSION = 'v47';

/* ---------- items: tier 0 white · 1 blue · 2 purple · 3 gold (rarer = stronger) ---------- */
const ITEMS = ['magnifier','beer','saw','smoke','cuffs','inverter','phone','pills','jammer','mirror'];
const ICON = {magnifier:'🔍',beer:'🍺',saw:'🪚',smoke:'🚬',cuffs:'🔗',inverter:'🔄',phone:'📱',pills:'💊',jammer:'🚫',mirror:'🔮'};
const ITEM_TIER = {smoke: 0, beer: 0, pills: 0, phone: 1, jammer: 1, mirror: 1, magnifier: 2, inverter: 2, saw: 3, cuffs: 3};
const TIER_W = [16, 10, 7, 5];
/* v46: per-item weights (magnifier and cuffs a little rarer than their tier) */
const ITEM_W = {smoke: 16, beer: 16, pills: 16, phone: 10, jammer: 10, mirror: 10, inverter: 7, magnifier: 6, saw: 5, cuffs: 4};
const TIERS = [{id: 'white', col: '#cfcac0'}, {id: 'blue', col: '#4ea8de'}, {id: 'purple', col: '#b77bff'}, {id: 'gold', col: '#f0c14b'}, {id: 'red', col: '#ff4d4f'}];
const ITEM_CHANCE = (() => { const tot = ITEMS.reduce((s, k) => s + ITEM_W[k], 0); return Object.fromEntries(ITEMS.map(k => [k, ITEM_W[k] / tot])); })();

/* ---------- difficulty table (also printed in the rules) ---------- */
const DIFF = {
  easy:   {php: 10, boss: [3, 4, 5, 6, 7],  heal: 99, pItems: 4, bItems: [1, 1, 1, 1, 1], mist: [0.34, 0.28, 0.24, 0.2, 0.17], smartFrom: 3},
  normal: {php: 9,  boss: [4, 5, 6, 7, 9],  heal: 3,  pItems: 3, bItems: [2, 2, 2, 2, 2], mist: [0.22, 0.16, 0.12, 0.08, 0.05], smartFrom: 2},
  hard:   {php: 7,  boss: [4, 6, 7, 7, 10], heal: 3,  pItems: 3, bItems: [2, 2, 2, 3, 3], mist: [0.16, 0.12, 0.08, 0.06, 0.04], smartFrom: 1}
};
const DEAL_BASE = 0.18;

const BOSSES = {
  butcher:{icon:'🔪',style:'aggressive'}, gambler:{icon:'🎲',style:'chaotic'},
  doctor:{icon:'🩺',style:'defensive'}, tactician:{icon:'♟️',style:'control'},
  dealer:{icon:'🃏',style:'card'}, digger:{icon:'⚰️',style:'digger'}, collector:{icon:'🏺',style:'hoard'}, pale:{icon:'👁',style:'card'}, mimic:{icon:'🪞',style:'card'}, p2:{icon:'👤',style:'standard'}
};
const BOSS_IDS = ['butcher','gambler','doctor','tactician','digger','collector','dealer','mimic','pale'];
const BOSS_POOL = ['butcher','gambler','doctor','tactician','digger','collector'];
/* v47: fog retired (it only hid a number); bomb, thieves and payback added */
const EVENTS = [['normal',24],['overheat',8],['blood',6],['supply',8],['vision',8],['golden',9],['swap',6],['stakes',5],['misfire',7],['echo',8],['ammo',7],['bomb',8],['thieves',8],['payback',8]];
const EV_ICON = {bomb:'💣',thieves:'🦝',payback:'🩹',ammo:'💥',normal:'🌙',overheat:'🔥',blood:'🩸',supply:'📦',vision:'👁️',fog:'🌫️',golden:'⭐',swap:'🎁',stakes:'💰',misfire:'⚙️',echo:'🔔'};
const ITEM_SKIN_NEED = 12;
/* ---------- v29 data ---------- */
const AMMO = {burst: '💥', pierce: '🗡️', freeze: '❄️', poison: '☠️', hex: '🕸️'};
const CURSES = {cblood: '🩸', ctime: '⌛', cblind: '🌑', csoul: '👻'};
const GUN_MODS = {none: '▫️', longbarrel: '📏', scope: '🔭', bigmag: '🧱', trigger: '⚡', lucky: '🍀'};
const ELITE_PASSIVES = ['armored', 'stocked', 'regen', 'sharp'];
const ROUTE_NODES = {battle: '⚔️', shop: '🛒', clinic: '🏥', elite: '💀', mystery: '❓'};
const MYSTERY_ENC = ['table', 'pact', 'armory', 'shrine', 'smith', 'seer', 'ghost', 'altar'];
const MEMORY = {self: '🔫', mag: '🔍', saw: '🪚', heal: '🚬', deal: '😈'};
const DEALER_RULES = ['firstlive', 'armorfeed', 'noselfkeep', 'special'];
const CHALLENGES = [
  {id: 'noheal', icon: '🚫', rules: {ban: ['smoke', 'pills']}},
  {id: 'nointel', icon: '🙈', rules: {ban: ['magnifier', 'phone']}},
  {id: 'double', icon: '🎴', rules: {double: true}},
  {id: 'glass3', icon: '💔', rules: {maxHp: 4}},
  {id: 'cursed', icon: '☠️', rules: {cursed: true}},
  {id: 'feast', icon: '🍖', rules: {bossItem: 1}}
];
const DAILY_RULES = ['noheal', 'nointel', 'double', 'cursed', 'feast', 'ban'];
const GENTLE_EV = ['normal','supply','vision','golden','echo','payback'];
const EV_COMBOS = [['stakes','bomb'],['overheat','blood'],['golden','stakes'],['echo','misfire'],['vision','stakes'],['thieves','payback'],['overheat','bomb']];

/* ---------- relics: r 1 common(blue) · 2 rare(purple) · 4 hybrid(gold) · 3 legendary(red) ---------- */
const TAGS = {fire:{icon:'🔥',col:'#ff7a52'}, intel:{icon:'👁',col:'#5fb6ee'}, luck:{icon:'🎲',col:'#c38bff'}, tank:{icon:'🛡',col:'#5fd38a'}, ctrl:{icon:'🧰',col:'#e9c46a'}};
const TALENT_TAG = {eye:'intel', pack:'ctrl', luck:'luck'};
const REL = {
  sharp:{icon:'🔪',tag:'fire',r:2}, chainsaw:{icon:'⛓️',tag:'fire',r:1}, slaughter:{icon:'🥩',tag:'fire',r:2}, hollow:{icon:'🎯',tag:'fire',r:1}, overkill:{icon:'💢',tag:'fire',r:2},
  insight:{icon:'🧠',tag:'intel',r:1}, prophet:{icon:'🔮',tag:'intel',r:1}, scope:{icon:'🔭',tag:'intel',r:2}, calc:{icon:'🧮',tag:'intel',r:1}, oracle:{icon:'☎️',tag:'intel',r:2},
  coin:{icon:'🪙',tag:'luck',r:1}, dice:{icon:'🎲',tag:'luck',r:1}, jackpot:{icon:'🎰',tag:'luck',r:2}, streak:{icon:'🍀',tag:'luck',r:1}, allin:{icon:'♠️',tag:'luck',r:2},
  maxhp:{icon:'🦺',tag:'tank',r:1,rep:true}, chain:{icon:'🚬',tag:'tank',r:1}, adren:{icon:'💉',tag:'tank',r:1}, leech:{icon:'🦇',tag:'tank',r:2}, thorns:{icon:'🌵',tag:'tank',r:2},
  bag:{icon:'🎒',tag:'ctrl',r:2,max:2}, keys:{icon:'🗝️',tag:'ctrl',r:1}, thief:{icon:'🧤',tag:'ctrl',r:2}, stock:{icon:'📦',tag:'ctrl',r:1}, jamsteal:{icon:'📡',tag:'ctrl',r:1},
  mark:{icon:'🩸',tags:['intel','fire'],r:4}, gunsmith:{icon:'🔧',tags:['ctrl','intel'],r:4}, warhead:{icon:'🧨',tag:'fire',r:2}, gshield:{icon:'🛡️',tags:['luck','tank'],r:4}, recycler:{icon:'♻️',tags:['ctrl','tank'],r:4},
  coldshot:{icon:'❄️',tags:['fire','ctrl'],r:4}, readbet:{icon:'🎴',tags:['intel','luck'],r:4}, reactive:{icon:'⚡',tags:['tank','fire'],r:4},
  bartender:{icon:'🍺',tag:'tank',r:1}, flip:{icon:'🔄',tag:'fire',r:1}, pharma:{icon:'⚗️',tag:'tank',r:1}, funhouse:{icon:'🪞',tag:'ctrl',r:1}, redial:{icon:'📞',tag:'intel',r:1},
  detective:{icon:'🕵️',tag:'intel',r:2}, ashtray:{icon:'🫙',tag:'tank',r:1}, pawn:{icon:'🏦',tag:'luck',r:1}, signal:{icon:'📶',tags:['ctrl','tank'],r:4}, combo:{icon:'🃏',tags:['ctrl','fire'],r:4},
  golden:{icon:'🌟',tag:'fire',r:3}, horn:{icon:'😈',tag:'luck',r:3}, thirdeye:{icon:'🧿',tag:'intel',r:3}, phoenix:{icon:'🪶',tag:'tank',r:3}, puppet:{icon:'🪆',tag:'ctrl',r:3}
};
const relTags = id => REL[id].tags || [REL[id].tag];
const RAR_TIER = {1: 1, 2: 2, 4: 3, 3: 4};
const REL_W = {1: 60, 2: 28, 4: 12};
const DEALER_COPY = ['slaughter','chain','leech','thorns','hollow','overkill','coin','stock','thief','bag','sharp','adren'];
const FATES = {bloodmoon:'🩸', arsenal:'💣', casino:'🎰', blind:'🕶️', glass:'🍷', greedy:'💰', russian:'🔫', chaos:'🌀'};
const ENC = {merchant:'🧙', table:'🎡', clinic:'💉', pact:'📜', armory:'🗄️', shrine:'⛩️', smith:'⚒️', seer:'🔮', ghost:'👻', altar:'🕯️'};
const ENC_CHANCE = 0.65;
const TALENTS = [{id:'eye',icon:'👁️'},{id:'pack',icon:'🎒'},{id:'luck',icon:'🎲'}];
const ACH_N = 45;
/* cosmetics unlocked by achievements */
const COS = {
  gun: [{id: 'classic'}, {id: 'black', ach: 28}, {id: 'gold', ach: 11}, {id: 'neon', ach: 7}, {id: 'bone', ach: 29}, {id: 'cursed', ach: 37}],
  felt: [{id: 'green'}, {id: 'wine', ach: 10}, {id: 'navy', ach: 5}, {id: 'onyx', ach: 12}, {id: 'daily', ach: 35}],
  flash: [{id: 'orange'}, {id: 'blue', ach: 17}, {id: 'violet', ach: 14}, {id: 'toxic', ach: 15}, {id: 'pale', ach: 41}],
  itemfx: [{id: 'none'}, {id: 'gold', ach: 23}, {id: 'flame', ach: 25}, {id: 'volt', ach: 21}]
};
const GUN_SKIN = {
  classic: {wood: [92, 58, 34], woodDark: [58, 36, 22], metal: [62, 64, 70], steel: [120, 124, 132]},
  black: {wood: [34, 32, 32], woodDark: [20, 20, 20], metal: [26, 27, 30], steel: [70, 72, 80]},
  gold: {wood: [110, 34, 30], woodDark: [70, 20, 18], metal: [196, 156, 62], steel: [236, 196, 96]},
  neon: {wood: [44, 22, 70], woodDark: [24, 12, 40], metal: [30, 32, 44], steel: [90, 230, 255]},
  bone: {wood: [224, 214, 192], woodDark: [180, 168, 146], metal: [150, 144, 130], steel: [204, 200, 190]},
  cursed: {wood: [40, 18, 30], woodDark: [24, 10, 18], metal: [60, 20, 26], steel: [200, 40, 60]}
};
const FELT_SKIN = {green: [[38, 78, 54], [28, 58, 40]], wine: [[92, 26, 36], [64, 16, 24]], navy: [[24, 42, 82], [16, 28, 58]], onyx: [[26, 25, 22], [180, 140, 60]], daily: [[30, 58, 72], [210, 170, 80]]};
const FLASH_SKIN = {orange: {c: [1, 0.78, 0.45], hue: [25, 55]}, blue: {c: [0.45, 0.7, 1], hue: [190, 220]}, violet: {c: [0.8, 0.45, 1], hue: [268, 300]}, toxic: {c: [0.5, 1, 0.45], hue: [95, 130]}, pale: {c: [0.92, 0.94, 1], hue: [200, 240]}};
