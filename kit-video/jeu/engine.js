const NET = (typeof window !== 'undefined' && window.__NET) || 1, SF = Math.max(2, NET);
(() => {
'use strict';
/* ======================================================================
   CHRONIQUES DE VAL-CLAIR — moteur
   ====================================================================== */
const CONTENT = window.CONTENT || { characters: [], scenes: [], quests: [], events: [] };
const RUM = window.RUMEURS || { noms: { hommes: ['Jehan'], femmes: ['Berthe'], metiers: ['paysan'] }, general: ['Bonjour, Monseigneur.'] };
const SAVE_KEY = 'valclair-save-v1';

let N = 56;                               // carte N×N (56 pour les anciennes parties, 84 pour les nouvelles)
const HW = 32, HH = 16;                   // demi-tuile iso
const DAY_SEC = 150;                      // durée d'un jour à vitesse 1 (secondes)
const SEASON_DAYS = 6;
const SEASONS = ['printemps', 'ete', 'automne', 'hiver'];
const SEASON_NAME = { printemps: 'Printemps', ete: 'Été', automne: 'Automne', hiver: 'Hiver' };
const RES = ['bois', 'pierre', 'nourriture', 'or', 'fer', 'cristaux'];
const RES_NAME = { bois: 'Bois', pierre: 'Pierre', nourriture: 'Nourriture', or: 'Or', fer: 'Fer', cristaux: 'Cristaux' };
const T = { GRASS: 0, FOREST: 1, ROCK: 2, WATER: 3, MEADOW: 4, SAND: 5, MARSH: 6 };
const TIERS = [null,
  { name: 'Hameau', title: 'Seigneur' },
  { name: 'Village', title: 'Baron', need: { pop: 15 } },
  { name: 'Bourg', title: 'Vicomte', need: { pop: 40, building: 'marche' } },
  { name: 'Ville', title: 'Comte', need: { pop: 80, building: 'forge' } },
  { name: 'Cité', title: 'Duc', need: { pop: 150, building: 'cathedrale' } }];
const NEIGHBORS = {
  khazbar: { name: 'Khazbar', people: 'Royaume nain', color: '#c0703a', sells: { pierre: 10, fer: 22 }, buys: { nourriture: 9, bois: 8 }, start: 30, desc: 'Des nains bourrus qui creusent sous les montagnes. Ils adorent la bière et méprisent la mauvaise pierre.' },
  aelwen: { name: 'Aelwen', people: 'Sylve elfique', color: '#5fa77a', sells: { bois: 7, cristaux: 55 }, buys: { pierre: 12, or: 0 }, start: 15, desc: 'Une forêt ancienne et ses gardiens. Raffinés, méfiants, sensibles aux cadeaux.' },
  valmont: { name: 'Valmont', people: 'Comté humain', color: '#6f86c7', sells: { nourriture: 8, bois: 9 }, buys: { fer: 20, cristaux: 45, pierre: 9 }, start: 40, desc: 'Le comté voisin. Son comte est ambitieux, un brin jaloux, mais bon payeur.' }
};
delete NEIGHBORS.aelwen.buys.or;
NEIGHBORS.aelwen.buys.nourriture = 11;

/* ------------------------- bâtiments ------------------------- */
const B = {
  manoir:   { name: 'Manoir', cat: null, size: 2, cost: {}, tier: 1, housing: 4, h: 30, wall: '#d9cba9', roof: '#41608f', roofT: 'hip', light: 90, win: 6, desc: 'Votre demeure. Le cœur de Val-Clair.' },
  maison:   { name: 'Maison', cat: 'habitat', size: 1, cost: { bois: 20 }, tier: 1, housing: 5, h: 13, wall: '#e6d6b2', roof: '#b25a3c', roofT: 'gable', light: 34, win: 2, desc: 'Loge 5 villageois.' },
  maison_pierre: { name: 'Maison de pierre', cat: 'habitat', size: 1, cost: { pierre: 35, bois: 15 }, tier: 3, housing: 10, h: 20, wall: '#b8b1a3', roof: '#7a3f34', roofT: 'gable', light: 40, win: 3, desc: 'Loge 10 villageois.' },
  ferme:    { name: 'Ferme', cat: 'production', size: 2, cost: { bois: 30 }, tier: 1, workers: 3, prod: { nourriture: 16 }, h: 12, wall: '#c7a274', roof: '#c8a046', roofT: 'gable', light: 24, win: 1, desc: 'Champs de blé. Peu productive en hiver.', season: { printemps: 1, ete: 1.2, automne: 1.35, hiver: 0.25 } },
  bucheron: { name: 'Camp de bûcherons', cat: 'production', size: 1, cost: { bois: 10, pierre: 5 }, tier: 1, workers: 2, prod: { bois: 11 }, near: { t: T.FOREST, r: 3, full: 10 }, h: 11, wall: '#9b7650', roof: '#6b5233', roofT: 'gable', light: 24, win: 1, desc: 'Coupe du bois. À placer près d\'une forêt.' },
  carriere: { name: 'Carrière', cat: 'production', size: 1, cost: { bois: 25 }, tier: 1, workers: 3, prod: { pierre: 8 }, near: { t: T.ROCK, r: 2, full: 5 }, h: 8, wall: '#a39a8c', roof: '#6d6559', roofT: 'flat', light: 20, desc: 'Extrait la pierre. À placer près des rochers.' },
  puits:    { name: 'Puits', cat: 'services', size: 1, cost: { pierre: 12 }, tier: 1, bonheur: 3, special: 'puits', firewatch: 5, desc: 'Bonheur. Protège du feu dans un rayon de 5.' },
  chemin:   { name: 'Chemin', cat: 'habitat', size: 1, cost: { pierre: 1 }, tier: 1, road: true, drag: true, desc: 'Les villageois y marchent plus vite. Glisser pour tracer.' },
  grenier:  { name: 'Grenier', cat: 'production', size: 2, cost: { bois: 60, pierre: 20 }, tier: 2, storage: 150, h: 18, wall: '#b18a5e', roof: '#7d4f2f', roofT: 'gable', win: 1, desc: 'Stockage +150 pour chaque ressource.' },
  peche:    { name: 'Pêcherie', cat: 'production', size: 1, cost: { bois: 30 }, tier: 2, workers: 2, prod: { nourriture: 11 }, near: { t: T.WATER, r: 1, full: 2 }, h: 9, wall: '#9e8662', roof: '#4f6d7a', roofT: 'gable', light: 24, win: 1, desc: 'Poisson frais. Au bord de l\'eau.', season: { printemps: 1, ete: 1, automne: 1, hiver: 0.6 } },
  marche:   { name: 'Marché', cat: 'services', size: 2, cost: { bois: 60, pierre: 30, or: 20 }, tier: 2, workers: 2, tax: 0.4, special: 'marche', light: 40, desc: 'Ouvre le commerce avec les voisins. Impôts +40 %.' },
  taverne:  { name: 'Taverne', cat: 'services', size: 1, cost: { bois: 45, pierre: 15 }, tier: 2, workers: 2, bonheur: 7, prod: { or: 5 }, cons: { nourriture: 3 }, h: 16, wall: '#d6bf91', roof: '#8d3b2d', roofT: 'gable', light: 55, win: 3, desc: 'Bière et chansons. Bonheur et un peu d\'or.' },
  chapelle: { name: 'Chapelle', cat: 'services', size: 1, cost: { bois: 30, pierre: 40 }, tier: 2, workers: 1, bonheur: 8, h: 18, wall: '#e9e1cf', roof: '#5a6b85', roofT: 'gable', spire: true, light: 40, win: 2, desc: 'Réconfort et bonheur.' },
  lanterne: { name: 'Lanterne', cat: 'services', size: 1, cost: { bois: 4, or: 2 }, tier: 2, bonheur: 0.6, special: 'lanterne', light: 120, desc: 'Éclaire les rues la nuit.' },
  palissade:{ name: 'Palissade', cat: 'defense', size: 1, cost: { bois: 4 }, tier: 2, defense: 1, wallT: 'bois', drag: true, desc: 'Mur de rondins. Défense +1 par segment.' },
  porte:    { name: 'Porte fortifiée', cat: 'defense', size: 1, cost: { pierre: 20, bois: 10 }, tier: 2, defense: 2, walk: true, gate: true, desc: 'Passage dans vos murs : les villageois la traversent au lieu d\'escalader.' },
  tour_guet:{ name: 'Tour de guet', cat: 'defense', size: 1, cost: { bois: 30, pierre: 20 }, tier: 2, workers: 1, defense: 6, soldiers: 1, h: 34, wall: '#a07c55', roof: '#6e4a2c', roofT: 'hip', narrow: true, light: 100, win: 1, desc: 'Un guetteur. Défense +6.' },
  mine_fer: { name: 'Mine de fer', cat: 'production', size: 1, cost: { bois: 40, pierre: 30 }, tier: 3, workers: 3, prod: { fer: 5 }, near: { t: T.ROCK, r: 1, full: 3 }, h: 10, wall: '#7f776c', roof: '#4a443d', roofT: 'gable', light: 30, win: 1, desc: 'Du fer. Collée aux rochers.' },
  forge:    { name: 'Forge', cat: 'production', size: 1, cost: { bois: 40, pierre: 45 }, tier: 3, workers: 2, prod: { or: 12 }, cons: { fer: 3, bois: 2 }, boost: 0.06, h: 14, wall: '#8d7a64', roof: '#3e3a36', roofT: 'gable', light: 50, win: 1, smoke: 2, desc: 'Outils et armes : production +6 % et de l\'or.' },
  boulangerie:{ name: 'Boulangerie', cat: 'production', size: 1, cost: { bois: 30, pierre: 30 }, tier: 3, workers: 2, prod: { nourriture: 10 }, bonheur: 2, h: 13, wall: '#e2c59a', roof: '#a8542f', roofT: 'gable', light: 34, win: 2, desc: 'Pain chaud : nourriture et bonheur.' },
  mur:      { name: 'Mur de pierre', cat: 'defense', size: 1, cost: { pierre: 6 }, tier: 3, defense: 2, wallT: 'pierre', drag: true, desc: 'Rempart solide. Défense +2 par segment.' },
  caserne:  { name: 'Caserne', cat: 'defense', size: 2, cost: { bois: 80, pierre: 80, fer: 20 }, tier: 3, workers: 6, defense: 24, soldiers: 6, cons: { nourriture: 4 }, h: 18, wall: '#a69b88', roof: '#7b2f2a', roofT: 'hip', light: 50, win: 3, flag: true, desc: 'Six soldats. Défense +24.' },
  jardin:   { name: 'Jardin', cat: 'prestige', size: 1, cost: { pierre: 10, or: 15 }, tier: 3, bonheur: 4, special: 'jardin', desc: 'Fleurs et bancs. Bonheur.' },
  tour_mage:{ name: 'Tour du mage', cat: 'prestige', size: 1, cost: { pierre: 120, or: 80, fer: 20 }, tier: 4, workers: 1, prod: { cristaux: 2 }, defense: 15, h: 52, wall: '#6d6488', roof: '#3a2f6a', roofT: 'hip', narrow: true, light: 110, lightColor: '150,170,255', win: 2, desc: 'Produit des cristaux. Défense magique +15.' },
  guilde:   { name: 'Guilde marchande', cat: 'prestige', size: 2, cost: { bois: 100, pierre: 100, or: 100 }, tier: 4, workers: 3, tax: 0.5, trade: 0.15, h: 24, wall: '#d5c7a8', roof: '#2f5e57', roofT: 'hip', light: 50, win: 4, desc: 'Impôts +50 %, meilleurs prix au commerce.' },
  cathedrale:{ name: 'Cathédrale', cat: 'prestige', size: 3, cost: { pierre: 300, or: 200, bois: 100, cristaux: 10 }, tier: 4, workers: 4, bonheur: 25, renom: 30, special: 'cathedrale', light: 80, desc: 'Gloire et bonheur. Nécessaire pour devenir une Cité.' },
  chateau:  { name: 'Château', cat: 'prestige', size: 3, cost: { pierre: 500, or: 300, fer: 80, cristaux: 30 }, tier: 5, workers: 8, defense: 60, soldiers: 8, bonheur: 10, renom: 60, special: 'chateau', light: 120, desc: 'Le rêve de toute une lignée.' },
  statue:   { name: 'Statue du Fondateur', cat: 'prestige', size: 1, cost: { pierre: 50, or: 30 }, tier: 1, quest: true, bonheur: 6, renom: 10, special: 'statue', desc: 'Débloquée par une quête.' },
  bosquet:  { name: 'Bosquet enchanté', cat: 'prestige', size: 1, cost: { bois: 20, or: 20 }, tier: 1, quest: true, bonheur: 8, prod: { cristaux: 1 }, special: 'bosquet', light: 70, lightColor: '140,255,190', desc: 'Débloqué par une quête. Lucioles et cristaux.' }
};
const CATS = [['habitat', 'Habitat'], ['production', 'Production'], ['services', 'Services'], ['defense', 'Défense'], ['prestige', 'Prestige']];

/* ------------------------- utilitaires ------------------------- */
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rnd = Math.random;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f < 1) { r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
const iso = (x, y) => [(x - y) * HW, (x + y) * HH];
function fmt(n) { n = Math.floor(n); return n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(n); }
function costText(cost) { return Object.entries(cost).map(([r, v]) => `${v} ${RES_NAME[r].toLowerCase()}`).join(', '); }

/* ------------------------- état ------------------------- */
let S = null;       // état sauvegardé
let tiles, occ;     // terrain, occupation (id de bâtiment ou 0)
let bById = new Map();
let villagers = []; // entités animées (dérivées de S.pop)
let effects = [];   // particules
let raiders = [], soldiers = [], carts = [], dragon = null;
let cat = null;
let rates = {};     // taux par jour affichés
let derived = { housing: 0, workersNeeded: 0, defense: 0, storage: 200, boost: 0, tax: 0, trade: 0 };
let modalOpen = false, dialogOpen = false;
let tool = null;     // {type:'build', id} | {type:'cut'} | {type:'demolish'}
let selected = null; // id bâtiment sélectionné
let hover = { x: -1, y: -1, sx: 0, sy: 0 };
let dragLine = null;
let cam = { x: 0, y: 0, z: 1 };
let terrainCanvas = null, terrainSeason = null, terrainDirty = true;

function newState(lord, opt) {
  opt = opt || {}; const k = opt.diff === 'paisible' ? 1.5 : opt.diff === 'rude' ? 0.7 : 1;
  return {
    mapV: 4, fog: true, jobs: { ferme: 3 }, dens: {}, densSeen: {}, hamletsSeen: {}, extraSites: [], mapN: opt.mapN || 104, diff: opt.diff || 'normal', sitesDone: {},
    v: 1, seed: (Math.random() * 1e9) | 0, lord: lord || 'Aldéric', time: 0.3, day: 1,
    res: { bois: Math.round(80 * k), pierre: Math.round(30 * k), nourriture: Math.round(60 * k), or: Math.round(30 * k), fer: 0, cristaux: 0 },
    buildings: [], nextId: 1, tier: 1, bonheur: 60, happyMod: 0, renom: 0,
    pop: [], // {id,name,f,job,char}
    nextVid: 1, growth: 0, decline: 0,
    flags: {}, scenesDone: {}, chars: {}, quests: {}, unlocked: {},
    relations: { khazbar: NEIGHBORS.khazbar.start, aelwen: NEIGHBORS.aelwen.start, valmont: NEIGHBORS.valmont.start },
    buffs: [], ach: {}, stats: { trades: 0, raidsWon: 0, raidsLost: 0, trees: 0, built: 0, quests: 0, scenes: 0, cat: 0, fireSaved: 0, gifts: 0 },
    log: [], eventsSeen: {}, lastEventDay: 0, nightEventDone: 0, dayEventDone: 0, cutTiles: [], speed: 1, raidPending: null, wyrmRetry: 0
  };
}

/* ------------------------- génération de carte ------------------------- */
function genMap() {
  if (S.mapV >= 2) return genMap2();
  hgt = null; deco = null; treeK = null; tint = null; sites = []; siteAt = new Map(); hamlets = []; dens = []; blockAt = new Map();
  rnd = mulberry(S.seed);
  tiles = new Uint8Array(N * N); occ = new Int32Array(N * N);
  const G = 8, grid = [];
  for (let i = 0; i < (G + 1) * (G + 1) * 3; i++) grid.push(rnd());
  const noise = (x, y, o) => {
    const gx = x / N * G, gy = y / N * G, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    const g = (a, b) => grid[((b * (G + 1) + a) * 3 + o) % grid.length];
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (g(ix, iy) * (1 - sx) + g(ix + 1, iy) * sx) * (1 - sy) + (g(ix, iy + 1) * (1 - sx) + g(ix + 1, iy + 1) * sx) * sy;
  };
  const c = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, n1 = noise(x, y, 0) * 0.7 + rnd() * 0.3, n2 = noise(x, y, 1), d = Math.hypot(x - c, y - c);
    let t = T.GRASS;
    if (n2 > 0.62) t = T.MEADOW;
    if (n1 > 0.56 && d > 6) t = T.FOREST;
    if (x + y < 18 + noise(x, y, 2) * 10 && rnd() > 0.25) t = T.ROCK;
    if (x + y < 10) t = T.ROCK;
    tiles[i] = t;
  }
  // quelques îlots rocheux
  for (let k = 0; k < 4; k++) {
    const rx = 8 + rnd() * (N - 16) | 0, ry = 8 + rnd() * (N - 16) | 0;
    if (Math.hypot(rx - c, ry - c) < 10) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (rnd() > 0.45) setT(rx + dx, ry + dy, T.ROCK);
  }
  // rivière : de l'arête gauche à l'arête basse
  let ry = N * 0.62 + rnd() * 6, w = 1.6;
  for (let x = 0; x < N; x++) {
    ry += (rnd() - 0.5) * 1.4 + (x > N * 0.6 ? 0.25 : 0);
    for (let dy = -3; dy <= 3; dy++) {
      const yy = Math.round(ry + dy);
      if (Math.abs(dy) <= w) setT(x, yy, T.WATER);
      else if (Math.abs(dy) <= w + 1.2 && getT(x, yy) !== T.WATER && rnd() > 0.3) setT(x, yy, T.SAND);
    }
  }
  // clairière centrale
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - c, y - c);
    if (d < 6.5 && tiles[y * N + x] !== T.WATER) tiles[y * N + x] = d < 5 ? T.GRASS : (tiles[y * N + x] === T.FOREST ? T.GRASS : tiles[y * N + x]);
  }
  // forêts garanties près du centre (bûcherons)
  for (let k = 0; k < 14; k++) { const a = rnd() * 6.28, r = 7 + rnd() * 3; setT(Math.round(c + Math.cos(a) * r), Math.round(c + Math.sin(a) * r), T.FOREST); }
  for (const i of S.cutTiles) tiles[i] = T.GRASS; costGrid = null;
  rnd = Math.random;
}
/* ------------------------- relief, nuages d'exploration, métiers ------------------------- */
const LH = 12;                      // hauteur d'un niveau de relief, en pixels
let hgt = null, seen = null, fogCv = null, fogDirty = true, fogQuiet = false;
function tileH(x, y) { x = Math.floor(x); y = Math.floor(y); return hgt && x >= 0 && y >= 0 && x < N && y < N ? hgt[y * N + x] * LH : 0; }
function smoothH(x, y) { // hauteur lissée, pour les êtres qui marchent
  if (!hgt) return 0; const gx = x - 0.5, gy = y - 0.5, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
  const h = (a, b) => hgt[clamp(b, 0, N - 1) * N + clamp(a, 0, N - 1)];
  return ((h(ix, iy) * (1 - fx) + h(ix + 1, iy) * fx) * (1 - fy) + (h(ix, iy + 1) * (1 - fx) + h(ix + 1, iy + 1) * fx) * fy) * LH;
}
function genRelief(fbm) {
  hgt = new Uint8Array(N * N); const c = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, d = Math.hypot(x - c, y - c); if (tiles[i] === T.WATER) continue;
    let h = (fbm(x, y, 8) - 0.4) * 11; h *= clamp((d - 8) / 7, 0, 1);
    h += Math.max(0, (26 - (x + y)) / 5);
    if (tiles[i] === T.ROCK) h += 1; if (tiles[i] === T.MARSH || tiles[i] === T.SAND) h = 0;
    hgt[i] = clamp(Math.floor(h), 0, 5);
  }
  for (let pass = 0, ch = true; ch && pass < 12; pass++) { // pas de falaise de plus d'un niveau
    ch = false;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; let m = 9; if (x > 0) m = Math.min(m, hgt[i - 1]); if (x < N - 1) m = Math.min(m, hgt[i + 1]); if (y > 0) m = Math.min(m, hgt[i - N]); if (y < N - 1) m = Math.min(m, hgt[i + N]); if (hgt[i] > m + 1) { hgt[i] = m + 1; ch = true; } }
    for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) { const i = y * N + x; let m = 9; if (x > 0) m = Math.min(m, hgt[i - 1]); if (x < N - 1) m = Math.min(m, hgt[i + 1]); if (y > 0) m = Math.min(m, hgt[i - N]); if (y < N - 1) m = Math.min(m, hgt[i + N]); if (hgt[i] > m + 1) { hgt[i] = m + 1; ch = true; } }
  }
}
function pickW(sx, sy) { // tuile sous le curseur, relief compris
  if (hgt) for (let h = 5; h > 0; h--) { const [wx, wy] = s2w(sx, sy + h * LH * cam.z); if (inMap(Math.floor(wx), Math.floor(wy)) && hgt[Math.floor(wy) * N + Math.floor(wx)] >= h) return [wx, wy]; }
  return s2w(sx, sy);
}
/* nuages */
function isSeen(x, y) { return !seen || (inMap(x, y) && seen[y * N + x] === 1); }
function reveal(cx, cy, r) {
  if (!seen) return; let ch = false; const found = [];
  for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(N - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(N - 1, Math.ceil(cx + r)); x++) {
    if (seen[y * N + x] || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue; seen[y * N + x] = 1; ch = true; const st = siteAt.get(y * N + x); if (st) found.push(st); const bl = blockAt.get(y * N + x); if (bl) discover(bl);
  }
  if (ch) { fogDirty = true; miniDirty = true; }
  if (!fogQuiet && !S.demo) for (const st of found) { toast(`Vos éclaireurs ont repéré un lieu ancien : <b>${esc(SITES[st.k].name)}</b> ✦`, 'gold'); sfx('ach'); addLog(`Repéré : ${SITES[st.k].name}.`); }
}
function discover(bl) {
  if (S.demo) return;
  if (bl.hamlet) { const nb = bl.hamlet.nb; S.hamletsSeen = S.hamletsSeen || {}; if (S.hamletsSeen[nb]) return; S.hamletsSeen[nb] = S.day; S.flags['vu_' + nb] = true; if (fogQuiet) return; S.relations[nb] = clamp(S.relations[nb] + 5, 0, 100); toast(`Découverte : <b>${esc(HAMLET[nb].name)}</b>. Vos voisins apprécient la visite (relation +5).`, 'gold'); sfx('ach'); addLog(`Découverte : ${HAMLET[nb].name}.`); }
  else if (bl.den) { S.densSeen = S.densSeen || {}; if (S.densSeen[bl.den.i]) return; S.densSeen[bl.den.i] = S.day; if (fogQuiet) return; toast('Vos éclaireurs ont trouvé une <b>tanière de loups</b> dans les bois.', 'bad'); addLog('Une tanière de loups a été repérée.'); }
}
/* vision : on ne voit vivre que les zones où l'on a des gens ou des bâtiments */
let vis = null, visT = 0;
function isVis(x, y) { return !seen || (!!vis && inMap(x, y) && vis[y * N + x] === 1 && seen[y * N + x] === 1); }
function updateVis(dt) {
  if (!seen) { vis = null; return; } visT -= dt; if (visT > 0 && vis && vis.length === N * N) return; visT = 0.4;
  const nv = new Uint8Array(N * N);
  const mark = (cx, cy, r) => { for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(N - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(N - 1, Math.ceil(cx + r)); x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) nv[y * N + x] = 1; };
  for (const bd of S.buildings) { const b = B[bd.t]; mark(bd.x + b.size / 2, bd.y + b.size / 2, b.road || b.wallT ? 2.5 : bd.t === 'tour_guet' ? 13 : bd.t === 'manoir' ? 11 : 6 + b.size); }
  for (const e of villagers) if (!e.hidden) mark(e.x, e.y, e.v.job === EXPLO ? 5.5 : 4);
  for (const e of soldiers) mark(e.x, e.y, 4.5);
  for (const w of wolves) if (w.tame) mark(w.x, w.y, 3.5);
  let ch = !vis || vis.length !== nv.length; if (!ch) for (let i = 0; i < nv.length; i++) if (nv[i] !== vis[i]) { ch = true; break; }
  vis = nv; if (ch) fogDirty = true;
}
function fogLeft() { if (!seen) return 0; let n = 0; for (let i = 0; i < seen.length; i++) if (!seen[i]) n++; return n; }
function encodeSeen() { if (!seen) return null; const by = new Uint8Array(Math.ceil(seen.length / 8)); for (let i = 0; i < seen.length; i++) if (seen[i]) by[i >> 3] |= 1 << (i & 7); let s = ''; for (const b of by) s += String.fromCharCode(b); return btoa(s); }
function decodeSeen(str) { const out = new Uint8Array(N * N); try { const s = atob(str); for (let i = 0; i < out.length; i++) if (s.charCodeAt(i >> 3) >> (i & 7) & 1) out[i] = 1; } catch (e) { } return out; }
function buildFog() {
  fogDirty = false; if (!seen || !terrainCanvas) return;
  const k = 1 / 8, w = Math.ceil(terrainCanvas.width / NET * k), h = Math.ceil(terrainCanvas.height / NET * k);
  if (!fogCv) fogCv = document.createElement('canvas'); if (fogCv.width !== w || fogCv.height !== h) { fogCv.width = w; fogCv.height = h; }
  const g = fogCv.getContext('2d'); g.clearRect(0, 0, w, h);
  const cell = (x, y, col, grow, up) => { const cx = ((x - y) * HW + TOX) * k, cy = ((x + y) * HH + TOY - (hgt ? hgt[y * N + x] * LH : 0)) * k - up; g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy - grow); g.lineTo(cx + HW * k + grow * 2, cy + HH * k); g.lineTo(cx, cy + HH * 2 * k + grow); g.lineTo(cx - HW * k - grow * 2, cy + HH * k); g.closePath(); g.fill(); };
  if (vis) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (seen[y * N + x] && !vis[y * N + x]) cell(x, y, 'rgba(22,28,44,.3)', 0.5, 0);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!seen[y * N + x]) cell(x, y, '#8d9aab', 1.2, 0);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!seen[y * N + x]) {
    const hs = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0, m = hs % 11, px = ((x - y) * HW + TOX) * k + (hs >> 8) % 5 - 2, py = ((x + y) * HH + TOY) * k + (hs >> 12) % 4;
    if (m === 0 || m === 1) { g.fillStyle = m ? '#bcc6d2' : '#d3dae3'; g.beginPath(); g.ellipse(px, py, 8 + (hs >> 4) % 6, 3.5 + (hs >> 6) % 3, 0, 0, 7); g.fill(); }
    else if (m === 2) { g.fillStyle = '#7b8797'; g.beginPath(); g.ellipse(px, py + 2, 9 + (hs >> 4) % 5, 3, 0, 0, 7); g.fill(); }
  }
}
function drawFog() {
  if (!seen) return; if (fogDirty) buildFog(); if (!fogCv) return;
  ctx.imageSmoothingEnabled = true; const far = isFar();
  if (!far) { const dr = Math.sin(animT * 0.25) * 5 * cam.z; ctx.globalAlpha = 0.3; blitWorld(fogCv, 1 / 8, dr, -9 * cam.z); ctx.globalAlpha = 1; }
  blitWorld(fogCv, 1 / 8);
}
function frontierNear(fx, fy) { // tuile connue, accessible à pied, en bordure des nuages
  let best = null, bs = 1e9;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (!seen[i] || !reachable(x, y) || !(costGrid[i] < 3)) continue;
    if (isSeen(x + 3, y) && isSeen(x - 3, y) && isSeen(x, y + 3) && isSeen(x, y - 3) && x > 2 && y > 2 && x < N - 3 && y < N - 3) continue;
    if (x <= 2 || y <= 2 || x >= N - 3 || y >= N - 3) { if (isSeen(clamp(x + 3, 0, N - 1), y) && isSeen(clamp(x - 3, 0, N - 1), y) && isSeen(x, clamp(y + 3, 0, N - 1)) && isSeen(x, clamp(y - 3, 0, N - 1))) continue; }
    const sc = Math.hypot(x - fx, y - fy) + Math.random() * 5; if (sc < bs) { bs = sc; best = [x, y]; }
  }
  return best;
}
function explorerTarget(e) {
  const t = seen ? frontierNear(e.x, e.y) : null;
  if (!t) return { pt: wanderPt(near(manor()), 3), act: 'talk', label: fogLeft() ? 'attend un pont pour explorer plus loin' : 'a exploré toute la vallée' };
  return { pt: [t[0] + 0.5, t[1] + 0.5], act: 'idle', label: 'explore la vallée' };
}
/* métiers : le seigneur décide qui fait quoi */
const EXPLO = 'explorateur', EXPLO_MAX = 4;
function isChild(v) { return !v.char && v.look % 5 === 0; }
function canWork(v) { return !isChild(v) && v.char !== 'enfant'; }
function jobSlots() { const m = {}; for (const bd of S.buildings) { const w = B[bd.t].workers; if (w) m[bd.t] = (m[bd.t] || 0) + w; } if (S.fog) m[EXPLO] = EXPLO_MAX; return m; }
function jobName(t) { return t === EXPLO ? 'Explorateur' : B[t].name; }
function autoJobs() {
  let avail = S.pop.filter(canWork).length; const keep = S.jobs && S.jobs[EXPLO] ? Math.min(S.jobs[EXPLO], avail) : 0; S.jobs = {}; if (keep) { S.jobs[EXPLO] = keep; avail -= keep; }
  for (const v of S.pop) if (v.job !== EXPLO) v.job = null;
  for (const bd of S.buildings.filter(bd => B[bd.t].workers).sort((a, b) => prio(a) - prio(b))) { const n = Math.min(B[bd.t].workers, avail); S.jobs[bd.t] = (S.jobs[bd.t] || 0) + n; avail -= n; }
}
function syncJobs() {
  if (!S.jobs) autoJobs();
  const slots = jobSlots(), adults = S.pop.filter(canWork);
  for (const v of S.pop) { v._work = null; if (v.job && (!slots[v.job] || !canWork(v) || (v.job === EXPLO && v.char))) v.job = null; }
  for (const t in slots) {
    const want = Math.min(S.jobs[t] || 0, slots[t]), have = adults.filter(v => v.job === t);
    for (let k = have.length - 1; k >= want; k--) have[k].job = null;
    if (have.length < want) { const pool = adults.filter(v => !v.job && !v.char).concat(t === EXPLO ? [] : adults.filter(v => !v.job && v.char)); for (let k = 0; k < want - have.length && k < pool.length; k++) pool[k].job = t; }
  }
  const byT = {}; for (const v of adults) if (v.job) (byT[v.job] = byT[v.job] || []).push(v);
  S.jobs = {}; for (const t in byT) S.jobs[t] = byT[t].length;
  for (const bd of S.buildings) { const w = B[bd.t].workers; if (!w) continue; const l = byT[bd.t] || []; bd.staff = 0; while (bd.staff < w && l.length) { l.shift()._work = bd.id; bd.staff++; } }
  return adults.filter(v => !v.job).length;
}
function setJob(t, delta) {
  const slots = jobSlots(), cur = S.jobs[t] || 0;
  if (delta > 0) { if (cur >= (slots[t] || 0)) { toast(t === EXPLO ? `Pas plus de ${EXPLO_MAX} explorateurs.` : 'Tous les postes sont pourvus : construisez un autre bâtiment de ce type.'); return; } if (derived.unemployed <= 0) { toast('Plus aucun villageois libre. Retirez-en d\'une autre tâche ou attirez de nouveaux habitants.', 'bad'); return; } }
  S.jobs[t] = Math.max(0, cur + delta); recompute(); sfx('click'); if (t === EXPLO && delta > 0) { const ex = villagers.filter(e => e.v.job === EXPLO && !(e.orders && e.orders.length)); if (ex.length) { setTool(null); setSel(ex); } toast('Explorateur prêt : <b>clic droit</b> sur la carte pour l\'envoyer quelque part, <b>Maj + clic droit</b> pour enchaîner des étapes. Touche <b>E</b> pour le retrouver.', 'gold'); } renderDrawer(); renderTop(); refreshBadges(); if (selected) renderInfo(true);
}
/* ------------------------- monde vivant : hameaux voisins, loups, faune (cartes v4) ------------------------- */
let hamlets = [], dens = [], blockAt = new Map(), wolves = [], deer = [], birds = [], meteorFx = null, birdT = 12;
const HAMLET = {
  khazbar: { name: 'Avant-poste de Khazbar', text: 'Trois maisons de pierre trapues, une forge qui ne s\'éteint jamais et une odeur de bière brune. Les nains de l\'avant-poste surveillent le col et pèsent tout ce qui passe.', items: [['maison_pierre', 0, 0], ['forge', 2, 0], ['mine_fer', 0, 2], ['maison_pierre', 2, 2]] },
  aelwen: { name: 'Clairière d\'Aelwen', text: 'Des demeures en forme de bourgeons, tissées de branches vivantes. Les elfes de la clairière vous observent longtemps avant de vous saluer.', items: [['elfe', 0, 0], ['elfe', 2, 1], ['bosquet', 1, 2], ['elfe', 0, 2]] },
  valmont: { name: 'Hameau de Valmont', text: 'Un hameau de paysans à la frontière du comté : quelques chaumières, une auberge bruyante et un puits où s\'échangent toutes les nouvelles.', items: [['maison', 0, 0], ['maison', 2, 0], ['taverne', 0, 2], ['puits', 1, 1], ['maison', 2, 2]] }
};
function genWorld4() {
  const c = N / 2; hamlets = []; dens = []; blockAt = new Map();
  const far = (x, y, d) => !hamlets.some(h => Math.hypot(h.x + 1 - x, h.y + 1 - y) < d + 2) && !sites.some(s => Math.hypot(s.x - x, s.y - y) < d) && !dens.some(s => Math.hypot(s.x - x, s.y - y) < d);
  const anchors = { khazbar: [0.25, 0.2], aelwen: [0.6, 0.13], valmont: [0.5, 0.9] };
  for (const nb in anchors) for (let tries = 0; tries < 500; tries++) {
    const sp = 6 + tries * 0.05, x = Math.round(N * anchors[nb][0] + (rnd() - 0.5) * sp), y = Math.round(N * anchors[nb][1] + (rnd() - 0.5) * sp);
    if (x < 3 || y < 3 || x > N - 7 || y > N - 7 || Math.hypot(x - c, y - c) < 20) continue;
    let ok = true; for (let dy = -1; dy <= 3; dy++) for (let dx = -1; dx <= 3; dx++) { const t = getT(x + dx, y + dy); if (t === T.WATER || t < 0 || siteAt.has((y + dy) * N + x + dx)) ok = false; }
    if (!ok) continue;
    const h = { nb, x, y, items: HAMLET[nb].items.map(([k, dx, dy], i) => ({ k, x: x + dx, y: y + dy, v: i + 1 })) }; hamlets.push(h);
    for (let dy = -1; dy <= 3; dy++) for (let dx = -1; dx <= 3; dx++) { const t = getT(x + dx, y + dy); if (t !== T.MEADOW && !(nb === 'aelwen' && t === T.FOREST && (dx < 0 || dy < 0 || dx > 2 || dy > 2))) setT(x + dx, y + dy, nb === 'khazbar' && rnd() < 0.3 ? T.SAND : T.GRASS); blockAt.set((y + dy) * N + x + dx, { hamlet: h, free: true }); }
    for (const it of h.items) blockAt.set(it.y * N + it.x, { hamlet: h });
    break;
  }
  const deepForest = (x, y) => { if (getT(x, y) !== T.FOREST) return false; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (getT(x + dx, y + dy) === T.FOREST) n++; return n >= 7; };
  const nd = N > 110 ? 5 : 4;
  for (let tries = 0; dens.length < nd && tries < 6000; tries++) {
    const x = 4 + rnd() * (N - 8) | 0, y = 4 + rnd() * (N - 8) | 0, d = Math.hypot(x - c, y - c);
    if (!deepForest(x, y) || d < 13 || d > N * 0.47 || !far(x, y, 10) || blockAt.has(y * N + x)) continue;
    setT(x, y, T.GRASS); const dn = { x, y, i: dens.length }; dens.push(dn); blockAt.set(y * N + x, { den: dn });
  }
  const kinds = ['champignons', 'cabane', 'tresor', 'stele', 'tombe', 'nid'];
  for (let k = 0, tries = 0; k < kinds.length && tries < 8000; tries++) {
    const x = 4 + rnd() * (N - 8) | 0, y = 4 + rnd() * (N - 8) | 0, d = Math.hypot(x - c, y - c);
    if (!deepForest(x, y) || d < 12 || !far(x, y, 8) || blockAt.has(y * N + x)) continue;
    setT(x, y, T.MEADOW); const st = { k: kinds[k], x, y, i: sites.length }; sites.push(st); siteAt.set(y * N + x, st); k++;
  }
}
function getWorldSprite(k, state) {
  const key = 'w' + k + (state || ''); if (spriteCache.has(key)) return spriteCache.get(key);
  const c = document.createElement('canvas'); c.width = 100 * SF; c.height = 110 * SF; const g = c.getContext('2d'); g.scale(SF, SF); g.translate(50, 78);
  g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(0, 17, 24, 10, 0, 0, 7); g.fill();
  if (k === 'elfe') {
    g.fillStyle = '#3f8f7a'; g.beginPath(); g.moveTo(-14, 17); g.quadraticCurveTo(-15, -10, 0, -36); g.quadraticCurveTo(15, -10, 14, 17); g.quadraticCurveTo(0, 25, -14, 17); g.fill();
    g.fillStyle = 'rgba(0,30,30,.25)'; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(15, -10, 14, 17); g.quadraticCurveTo(7, 22, 0, 23); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(190,240,200,.5)'; g.lineWidth = 1; for (const a of [-8, -3, 4, 9]) { g.beginPath(); g.moveTo(a, 19); g.quadraticCurveTo(a * 0.9, -8, 0, -34); g.stroke(); }
    g.fillStyle = state ? '#ffe9a8' : '#2a4a44'; g.beginPath(); g.moveTo(-9, 20); g.quadraticCurveTo(-9, 4, -5, 2); g.quadraticCurveTo(-1, 4, -1, 22); g.fill();
    g.fillStyle = state ? '#ffe9a8' : '#bfe6d2'; g.beginPath(); g.arc(6, -4, 2, 0, 7); g.fill();
    g.fillStyle = '#8fd0a0'; g.beginPath(); g.moveTo(0, -36); g.quadraticCurveTo(6, -44, 2, -48); g.quadraticCurveTo(-4, -43, 0, -36); g.fill();
  } else { // tanière
    const rock = (pts, col) => poly(g, pts, col, 'rgba(40,35,30,.45)');
    rock([[-22, 18], [-18, -2], [-6, -14], [8, -12], [20, 0], [23, 16], [8, 24], [-10, 24]], '#8d877c');
    rock([[-6, -14], [8, -12], [3, -2], [-10, -3]], '#a59f93'); rock([[-18, -2], [-6, -14], [-10, -3], [-14, 8]], '#9a948a');
    g.fillStyle = '#16120f'; g.beginPath(); g.moveTo(-10, 22); g.quadraticCurveTo(-11, 2, 0, 1); g.quadraticCurveTo(11, 2, 10, 23); g.closePath(); g.fill();
    if (state === 'cleared') { g.strokeStyle = '#7a5434'; g.lineWidth = 2.4; for (const [a, b2, c2, d] of [[-10, 8, 10, 12], [-10, 16, 10, 13], [-8, 20, 9, 5]]) { g.beginPath(); g.moveTo(a, b2); g.lineTo(c2, d); g.stroke(); } }
    else if (state === 'tamed') { g.strokeStyle = '#5b3f28'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(17, 20); g.lineTo(17, -6); g.stroke(); g.fillStyle = '#6fae54'; g.beginPath(); g.moveTo(17, -6); g.lineTo(27, -3); g.lineTo(17, 1); g.fill(); g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(-3, 12, 1, 0, 7); g.arc(3, 12, 1, 0, 7); g.fill(); }
    else { g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(-3, 12, 1, 0, 7); g.arc(3, 12, 1, 0, 7); g.fill(); g.strokeStyle = '#e9e4d8'; g.lineWidth = 1.4; g.lineCap = 'round'; for (const [a, b2, c2, d] of [[-20, 24, -14, 27], [14, 27, 20, 23], [-17, 28, -19, 23]]) { g.beginPath(); g.moveTo(a, b2); g.lineTo(c2, d); g.stroke(); } g.lineCap = 'butt'; }
  }
  const s = { c, ox: 50, oy: 78, w: 100, h: 110 }; spriteCache.set(key, s); return s;
}
function denState(d) { return (S.dens && S.dens[d.i]) || null; }
function worldFlags() { S.flags.loups = dens.some(d => !denState(d)); }
function initBeasts() {
  wolves = []; deer = []; birds = [];
  for (const d of dens) { const st = denState(d); if (st === 'cleared') continue; for (let k = 0; k < (st ? 1 : 2); k++) wolves.push({ den: d, x: d.x + 0.5 + (k ? 0.9 : -0.6), y: d.y + 1.3, wait: Math.random() * 4, phase: 0, dir: 1, tame: !!st }); }
  if (!(S.mapV >= 4)) return; const m = manor();
  for (let k = 0, tries = 0; k < Math.round(N / 11) && tries < 600; tries++) { const x = 3 + Math.random() * (N - 6) | 0, y = 3 + Math.random() * (N - 6) | 0, t = getT(x, y); if ((t !== T.GRASS && t !== T.MEADOW) || occ[y * N + x] || blockAt.has(y * N + x) || (m && Math.hypot(x - m.x, y - m.y) < 13)) continue; deer.push({ x: x + 0.5, y: y + 0.5, wait: Math.random() * 6, phase: 0, dir: 1, male: k % 2 === 0, hx: x, hy: y }); k++; }
}
function beastStep(e, dt, sp) {
  if (e.tx == null) { e.moving = false; return; }
  const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy); if (d < 0.08) { e.tx = null; e.moving = false; return; }
  const st = Math.min(d, dt * sp); e.x += dx / d * st; e.y += dy / d * st; e.dir = dx - dy; e.phase += dt * 10; e.moving = true;
}
function beastGoal(e, cx, cy, r) { for (let k = 0; k < 6; k++) { const tx = cx + (Math.random() - 0.5) * 2 * r, ty = cy + (Math.random() - 0.5) * 2 * r, t = getT(Math.floor(tx), Math.floor(ty)); if (t < 0 || t === T.WATER || t === T.ROCK || occ[Math.floor(ty) * N + Math.floor(tx)] || (hgt && Math.abs(tileH(tx, ty) - tileH(e.x, e.y)) > LH)) continue; e.tx = tx; e.ty = ty; return; } }
function updateBeasts(dt) {
  if (!dt) return; const night = isNight();
  for (const w of wolves) { beastStep(w, dt, night ? 2.4 : 1.2); if (w.tx != null) continue; w.wait -= dt; w.sleep = !night && !w.tame && w.wait > 1; if (w.wait > 0) continue; w.wait = night ? 1 + Math.random() * 3 : 5 + Math.random() * 8; beastGoal(w, w.den.x + 0.5, w.den.y + 1, night && !w.tame ? 5.5 : 1.8); }
  for (const d of deer) { let sc = false; for (const v of villagers) if (!v.hidden && Math.abs(v.x - d.x) < 2.5 && Math.abs(v.y - d.y) < 2.5) { sc = true; break; } if (sc && d.tx == null) { beastGoal(d, d.x, d.y, 6); d.run = true; } beastStep(d, dt, d.run ? 4 : 1.1); if (d.tx != null) continue; d.run = false; d.wait -= dt; if (d.wait > 0) continue; d.wait = 4 + Math.random() * 9; beastGoal(d, d.hx, d.hy, 4); }
  birdT -= dt; if (birdT < 0 && darkness() < 0.5) { birdT = 18 + Math.random() * 30; const [wx, wy] = s2w(-60, H * (0.2 + Math.random() * 0.6)), a = (Math.random() - 0.5) * 0.5; for (let k = 0; k < 5; k++) birds.push({ x: wx - Math.abs(k - 2) * 0.9, y: wy + Math.abs(k - 2) * 0.9 + (k - 2) * 0.7, vx: 3.2 + a, vy: -3.2 + a, life: 26, ph: k }); }
  for (const b of birds) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; } birds = birds.filter(b => b.life > 0);
  if (Math.random() < dt * 0.35) { const [wx, wy] = s2w(Math.random() * W, Math.random() * H), x = Math.floor(wx), y = Math.floor(wy); if (getT(x, y) === T.WATER && isVis(x, y) && !occ[y * N + x]) effects.push({ k: 'ring', x: wx, y: wy, z: 0, life: 1 }); }
}
function drawBeast(e, kind) {
  const [sx, sy] = w2sE(e.x, e.y); if (sx < -30 || sx > W + 30 || sy < -40 || sy > H + 30) return;
  const s = cam.z * (kind === 'deer' ? 1.2 : 1.05), col = kind === 'deer' ? '#a9744a' : e.tame ? '#a7adb3' : '#70757c', dk = kind === 'deer' ? '#7d5233' : e.tame ? '#80868c' : '#51565c';
  ctx.save(); ctx.translate(sx, sy); if (e.dir < 0) ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5 * s, 2 * s, 0, 0, 7); ctx.fill();
  if (e.sleep) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -2 * s, 4.6 * s, 2.3 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(3.4 * s, -1.6 * s, 2 * s, 1.4 * s, 0.3, 0, 7); ctx.fill(); ctx.restore(); return; }
  const L = kind === 'deer' ? 5 : 3.6, by = -L - 1.6;
  ctx.strokeStyle = dk; ctx.lineWidth = (kind === 'deer' ? 0.9 : 1.2) * s; ctx.lineCap = 'round';
  for (const [hx, p] of [[-3, 0], [-2.2, Math.PI], [2.6, Math.PI], [3.4, 0]]) { const sw = e.moving ? Math.sin(e.phase + p) * 1.6 : 0; ctx.beginPath(); ctx.moveTo(hx * s, (by + 1) * s); ctx.lineTo((hx + sw * 0.4) * s, (by + 1 + L * 0.5) * s); ctx.lineTo((hx + sw) * s, 0); ctx.stroke(); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, by * s, 4.6 * s, 2.3 * s, 0, 0, 7); ctx.fill();
  if (kind === 'deer') {
    ctx.strokeStyle = col; ctx.lineWidth = 1.7 * s; ctx.beginPath(); ctx.moveTo(3.6 * s, (by - 0.6) * s); ctx.lineTo(5.4 * s, (by - 4.2) * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(6.4 * s, (by - 4.6) * s, 1.9 * s, 1.2 * s, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2ece0'; ctx.beginPath(); ctx.arc(-4.6 * s, (by - 0.6) * s, 1.1 * s, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(0, (by + 1.2) * s, 3.2 * s, 0.9 * s, 0, 0, 7); ctx.fill();
    if (e.male) { ctx.strokeStyle = '#d9c8a6'; ctx.lineWidth = 0.7 * s; ctx.beginPath(); for (const d of [-0.6, 0.8]) { ctx.moveTo((5.8 + d) * s, (by - 5.4) * s); ctx.lineTo((5.4 + d * 2.4) * s, (by - 8.6) * s); ctx.moveTo((5.6 + d * 1.6) * s, (by - 7) * s); ctx.lineTo((6.6 + d * 2.6) * s, (by - 7.8) * s); } ctx.stroke(); }
    ctx.fillStyle = '#2a1d14'; ctx.fillRect(6.9 * s, (by - 5) * s, 0.6 * s, 0.6 * s);
  } else {
    ctx.strokeStyle = col; ctx.lineWidth = 1.8 * s; ctx.beginPath(); ctx.moveTo(-4.2 * s, (by - 0.4) * s); ctx.quadraticCurveTo(-7 * s, (by + 0.4) * s, -7.6 * s, (by + 2.6 + (e.moving ? Math.sin(e.phase) * 0.5 : 0)) * s); ctx.stroke();
    ctx.beginPath(); ctx.arc(4.8 * s, (by - 1.4) * s, 2.1 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(5.6 * s, (by - 2.2) * s); ctx.lineTo(8.6 * s, (by - 0.8) * s); ctx.lineTo(5.6 * s, (by + 0.3) * s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(3.4 * s, (by - 2.6) * s); ctx.lineTo(3.8 * s, (by - 5) * s); ctx.lineTo(5 * s, (by - 3.2) * s); ctx.lineTo(5.6 * s, (by - 4.8) * s); ctx.lineTo(6.2 * s, (by - 2.6) * s); ctx.fill();
    ctx.fillStyle = darkness() > 0.4 ? '#ffe36a' : '#2a1d14'; ctx.fillRect(5.6 * s, (by - 2) * s, 0.8 * s, 0.7 * s);
  }
  ctx.restore();
}
function drawSky() { // ombres de nuages, oiseaux, étoile filante
  for (const b of birds) { const [sx, sy] = w2s(b.x, b.y, 0), z = cam.z, f = Math.sin(animT * 9 + b.ph) * 3 * z; ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fillRect(sx - 2 * z, sy, 4 * z, 1.5 * z); ctx.strokeStyle = '#2a2a2e'; ctx.lineWidth = 1.3 * z; ctx.beginPath(); ctx.moveTo(sx - 4 * z, sy - 100 * z - f); ctx.lineTo(sx, sy - 100 * z); ctx.lineTo(sx + 4 * z, sy - 100 * z - f); ctx.stroke(); }
  if (meteorFx) { const m = meteorFx; m.t += 0.016 / 1.3; const t = Math.min(1, m.t), [sx, sy] = w2s(m.x, m.y, (1 - t) * 700); const x = sx + (1 - t) * 380 * cam.z; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(x, sy, x + 90 * cam.z, sy - 160 * cam.z); g.addColorStop(0, 'rgba(210,225,255,.95)'); g.addColorStop(1, 'rgba(150,170,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 4 * cam.z; ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x + 90 * cam.z, sy - 160 * cam.z); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, sy, 4 * cam.z, 0, 7); ctx.fill(); ctx.restore(); if (t >= 1) { for (let k = 0; k < 26; k++) effects.push({ k: 'spark2', x: m.x, y: m.y, z: 4, vx: (Math.random() - 0.5) * 60, vz: 20 + Math.random() * 30, life: 1.2, col: k % 2 ? '#cfd8ff' : '#fff2b0' }); puff(m.x, m.y, 14, '#b9b2c8'); sfx('ach'); meteorFx = null; } }
}
function drawCloudShadows() {
  const d = darkness(); if (d > 0.6) return; ctx.fillStyle = `rgba(20,30,50,${0.075 * (1 - d)})`;
  for (let i = 0; i < 7; i++) { const span = N + 30, t = animT * 0.22 + i * 41.3, wx = ((i * 37.7 + t) % span) - 15, wy = ((i * 61.3 + N - t * 0.55) % span + span) % span - 15; const [X, Y] = iso(wx, wy), sx = (X - cam.x) * cam.z + W / 2, sy = (Y - cam.y) * cam.z + H / 2; if (sx < -500 * cam.z || sx > W + 500 * cam.z || sy < -300 * cam.z || sy > H + 300 * cam.z) continue; ctx.beginPath(); ctx.ellipse(sx, sy, (230 + (i % 3) * 70) * cam.z, (95 + (i % 2) * 40) * cam.z, 0, 0, 7); ctx.ellipse(sx + 150 * cam.z, sy + 40 * cam.z, 150 * cam.z, 70 * cam.z, 0, 0, 7); ctx.fill(); }
}
function nightWorld() { // au crépuscule : loups en maraude, étoile filante
  if (S.demo) return; const m = manor();
  const near = dens.filter(d => !denState(d) && Math.hypot(d.x - m.x, d.y - m.y) < 26);
  if (near.length && S.day >= 6 && Math.random() < Math.min(0.35, 0.13 * near.length)) {
    if (derived.defense >= 6) toast('Vos guetteurs ont repoussé une meute de loups venue rôder près des étables.');
    else { const n = Math.min(S.res.nourriture, Math.round(4 + S.pop.length * 0.15)); if (n > 0) { S.res.nourriture -= n; toast(`Des loups ont emporté des bêtes cette nuit : <b>−${n} nourriture</b>. ${S.densSeen && Object.keys(S.densSeen).length ? 'Leur tanière vous attend.' : 'Leur tanière se cache quelque part dans les bois.'}`, 'bad'); addLog(`Les loups ont volé ${n} de nourriture.`); sfx('dusk'); } }
  }
  if (S.mapV >= 4 && S.day >= 4 && Math.random() < 0.09 && (S.extraSites || []).filter(s => !S.sitesDone[s.i]).length < 2) {
    for (let k = 0; k < 80; k++) { const a = Math.random() * 6.28, r = 9 + Math.random() * 22, x = Math.round(m.x + Math.cos(a) * r), y = Math.round(m.y + Math.sin(a) * r), t = getT(x, y), i = y * N + x; if ((t !== T.GRASS && t !== T.MEADOW) || occ[i] || blockAt.has(i) || siteAt.has(i)) continue;
      S.extraSites = S.extraSites || []; const st = { k: 'meteore', x, y, i: 100 + S.extraSites.length }; S.extraSites.push(st); sites.push(st); siteAt.set(i, st); meteorFx = { x: x + 0.5, y: y + 0.5, t: 0 }; fogQuiet = true; reveal(x + 0.5, y + 0.5, 2.6); fogQuiet = false; toast('Une étoile est tombée du ciel, non loin du village ! ✦', 'gold'); addLog('Une étoile est tombée près de Val-Clair.'); break; }
  }
}
function openHamlet(h) {
  const d = HAMLET[h.nb], nb = NEIGHBORS[h.nb], rel = Math.round(S.relations[h.nb]), market = countB('marche') > 0;
  openModal(`<h2>${esc(d.name)}</h2><p style="color:${nb.color}">${esc(nb.people)}</p><p>${esc(d.text)}</p><p>Relation : <b>${rel}/100</b>${market ? '' : '<br>Bâtissez un marché pour commercer avec eux.'}</p><div class="choices">${market ? '<button data-c>Ouvrir le commerce</button>' : ''}<button data-g ${S.res.or < 40 ? 'disabled' : ''}>Offrir un présent (40 or)</button><button data-n>Repartir</button></div>`, r => {
    const c = r.querySelector('[data-c]'); if (c) c.onclick = () => { closeModal(); if (drawerName !== 'commerce') toggleDrawer('commerce'); };
    r.querySelector('[data-g]').onclick = () => { closeModal(); gift(h.nb); }; r.querySelector('[data-n]').onclick = closeModal; });
}
function openDen(dn) {
  const st = denState(dn);
  if (st) { toast(st === 'tamed' ? 'Les loups de cette tanière veillent sur vos terres.' : 'Cette tanière est vide et condamnée.'); return; }
  const canHunt = derived.defense >= 8, canFeed = S.res.nourriture >= 30;
  openModal(`<h2>Tanière de loups</h2><p>Une gueule sombre entre les rochers, des os blanchis sur le seuil. Deux paires d'yeux jaunes vous regardent sans ciller. Tant que la meute vit ici, vos étables ne seront pas tranquilles.</p><div class="choices"><button data-h ${canHunt ? '' : 'disabled'}>Organiser une battue${canHunt ? '' : ' (défense 8 requise)'}</button><button data-f ${canFeed ? '' : 'disabled'}>Leur offrir de la viande, patiemment (30 nourriture)</button><button data-n>Les laisser tranquilles</button></div>`, r => {
    const done = (state, fx, txt) => { S.dens = S.dens || {}; S.dens[dn.i] = state; S.stats[state] = (S.stats[state] || 0) + 1; const out = applyEffects(fx); spriteCache.delete('wtaniere' + state); initWolvesFor(dn); worldFlags(); closeModal(); openModal(`<h2>Tanière de loups</h2><p>${txt}</p><p class="gain">${out.map(esc).join(' · ')}</p><div class="choices"><button data-n>Continuer</button></div>`, q => { q.querySelector('[data-n]').onclick = closeModal; }); renderTop(); checkAch(); };
    r.querySelector('[data-h]').onclick = () => done('cleared', { res: { nourriture: 35, or: 12 }, renom: 3 }, 'La battue dure jusqu\'au soir. La meute est chassée par-delà les collines, la tanière murée de planches. On rapporte des peaux et de la viande, et les bergers dormiront mieux.');
    r.querySelector('[data-f]').onclick = () => done('tamed', { res: { nourriture: -30 }, bonheur: 2 }, 'Jour après jour, vous laissez de la viande à l\'orée du bois. Un matin, la louve grise vient la prendre devant vous. Désormais la meute garde vos lisières : gare aux pillards qui passeront par là. (Défense +5)');
    r.querySelector('[data-n]').onclick = closeModal; });
}
function initWolvesFor(dn) { wolves = wolves.filter(w => w.den !== dn); if (denState(dn) === 'tamed') wolves.push({ den: dn, x: dn.x + 0.5, y: dn.y + 1.3, wait: 2, phase: 0, dir: 1, tame: true }); }
/* carte « grande vallée » (parties créées depuis la version 5) */
let deco = null, treeK = null, tint = null, sites = [], siteAt = new Map();
const SITES = {
  ruine: { name: 'Tour en ruine', text: 'Une vieille tour de guet, effondrée depuis des générations. Sous les gravats, vos gens dégagent de belles pierres taillées et un coffret rouillé.', fx: { res: { pierre: 60, or: 25 } } },
  cercle: { name: 'Cercle de pierres levées', text: 'Sept pierres dressées, couvertes de mousse et de signes anciens. L\'air y vibre doucement. Au centre, quelque chose scintille dans l\'herbe.', fx: { res: { cristaux: 4 }, renom: 5 } },
  autel: { name: 'Autel oublié', text: 'Un petit autel de pierre, dédié à une sainte dont personne ne sait plus le nom. Vous y déposez quelques fleurs. Au village, la nouvelle réchauffe les cœurs.', fx: { bonheur: 6, renom: 3 } },
  epave: { name: 'Chariot abandonné', text: 'Un chariot de marchand renversé dans les hautes herbes, une roue brisée. Son propriétaire n\'est jamais revenu. Les caisses, elles, sont encore pleines.', fx: { res: { nourriture: 50, bois: 30, or: 15 } } },
  arbre: { name: 'Le Vieux Chêne', text: 'Un chêne si large que six hommes n\'en feraient pas le tour. Les anciens disent qu\'il était déjà vieux à la fondation de Val-Clair. À son pied, le bois mort ne manque pas.', fx: { res: { bois: 70 }, bonheur: 2 } },
  champignons: { name: 'Rond de sorcières', text: 'Au cœur du bois, des champignons rouges poussent en cercle parfait. Sylvène jurerait qu\'on y danse la nuit. En attendant, ceux du bord sont délicieux.', fx: { res: { nourriture: 40 }, bonheur: 3 } },
  cabane: { name: 'Cabane de l\'ermite', text: 'Une cabane de rondins, vide depuis longtemps. Sur la table, un carnet couvert d\'une écriture serrée : des années d\'observations sur les astres, les plantes et les pierres.', fx: { res: { cristaux: 3 }, buff: { id: 'inspiration', days: 3 } } },
  tresor: { name: 'Coffre enterré', text: 'Une croix gravée sur une souche. Vos gens creusent, par curiosité. La pelle heurte du fer : un coffre de brigand, oublié avec son propriétaire.', fx: { res: { or: 80 } } },
  stele: { name: 'Stèle elfique', text: 'Une stèle blanche, lisse comme un galet, où courent des lettres d\'argent. Vous la faites dégager des ronces et nettoyer. Les elfes le sauront : ils savent toujours.', fx: { relation: { aelwen: 12 }, res: { cristaux: 2 } } },
  tombe: { name: 'Tombe du chevalier', text: 'Une dalle moussue, une épée plantée droite, un écu rongé. On ne lit plus le nom. Vous faites dire une prière, et le forgeron reprend avec respect le bon fer qui rouillait là.', fx: { res: { fer: 25 }, renom: 6 } },
  nid: { name: 'Nid de griffon', text: 'Un nid large comme une charrette, abandonné. Parmi les branches, des plumes dorées longues comme le bras et quelques babioles brillantes volées aux voyageurs.', fx: { res: { or: 30 }, renom: 8, bonheur: 2 } },
  meteore: { name: 'Étoile tombée', text: 'Au fond d\'un petit cratère encore tiède repose une pierre noire veinée de bleu. Elle bourdonne doucement quand on l\'approche. Maëlis en paierait cher, Brann aussi.', fx: { res: { cristaux: 8, fer: 15 }, renom: 4 } },
  source: { name: 'Source claire', text: 'Une eau limpide jaillit entre deux rochers. Elle est fraîche, douce, et l\'on jurerait qu\'elle délasse les jambes fatiguées. Vos gens en rapportent des outres pleines.', fx: { bonheur: 4, buff: { id: 'benediction', days: 3 } } }
};
function genMap2() {
  rnd = mulberry(S.seed);
  tiles = new Uint8Array(N * N); occ = new Int32Array(N * N); deco = new Uint8Array(N * N); treeK = new Uint8Array(N * N); tint = new Float32Array(N * N); sites = []; siteAt = new Map();
  const hsh = (a, b, o) => { let h = Math.imul((a * 374761393 + b * 668265263 + o * 2147483647 + S.seed) | 0, 1274126177); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const vn = (x, y, o, cell) => { const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (hsh(ix, iy, o) * (1 - sx) + hsh(ix + 1, iy, o) * sx) * (1 - sy) + (hsh(ix, iy + 1, o) * (1 - sx) + hsh(ix + 1, iy + 1, o) * sx) * sy; };
  const fbm = (x, y, o) => vn(x, y, o, 13) * 0.6 + vn(x, y, o + 10, 6) * 0.28 + vn(x, y, o + 20, 3) * 0.12;
  const c = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, f = fbm(x, y, 0), m = fbm(x, y, 1), bio = vn(x, y, 2, 17), d = Math.hypot(x - c, y - c);
    let t = T.GRASS;
    if (m > 0.6) t = T.MEADOW;
    const deep = x > N * 0.58 && y < N * 0.5 ? 0.09 : 0; // le Bois Profond, au nord-est
    if (f + deep > 0.56 + (rnd() - 0.5) * 0.1 && d > 7) t = T.FOREST;
    if (x + y - (20 + vn(x, y, 3, 9) * 16) < 0 && rnd() > 0.18) t = T.ROCK;
    if (x + y < 12) t = T.ROCK;
    if (Math.hypot(x - N * 0.86, y - N * 0.84) < 6 + vn(x, y, 4, 5) * 6 && rnd() > 0.35) t = T.ROCK; // collines du sud-est
    tiles[i] = t; tint[i] = 0.89 + vn(x, y, 5, 7) * 0.22;
    treeK[i] = x + y < N * 0.72 + bio * 14 ? (rnd() < 0.78 ? 0 : 1) : bio > 0.5 && x + y > N ? (rnd() < 0.8 ? 2 : 1) : (rnd() < 0.12 ? 0 : 1);
  }
  // affleurements rocheux, dont un garanti près du village
  const blob = (bx, by, r, t, p) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.hypot(dx, dy) <= r + 0.3 && rnd() < p) setT(bx + dx, by + dy, t); };
  { const a = Math.PI * (1.05 + rnd() * 0.4), r = 10.5 + rnd() * 2; blob(Math.round(c + Math.cos(a) * r), Math.round(c + Math.sin(a) * r), 2, T.ROCK, 0.7); }
  for (let k = 0; k < 9; k++) { const rx = 6 + rnd() * (N - 12) | 0, ry = 6 + rnd() * (N - 12) | 0, r = 1 + (rnd() * 2 | 0); if (Math.hypot(rx - c, ry - c) < 13) continue; blob(rx, ry, r, T.ROCK, 0.6); }
  // lac de l'est, plage et marais
  const lx = N * 0.8, ly = N * 0.25;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dl = Math.hypot(x - lx, (y - ly) * 1.2), r = 4.6 + vn(x, y, 6, 4) * 3;
    if (dl < r) setT(x, y, T.WATER);
    else if (dl < r + 1.4 && rnd() > 0.25) setT(x, y, T.SAND);
    else if (dl < r + 5 && y > ly && vn(x, y, 7, 4) > 0.42) setT(x, y, T.MARSH);
  }
  const stream = (x, y, drift, w) => { // coule vers le sud jusqu'à trouver de l'eau
    for (let k = 0; k < N * 2 && y < N; k++, y++) {
      x += (rnd() - 0.5) * 1.5 + drift; const xi = Math.round(x);
      if (k > 4 && getT(xi, y) === T.WATER && getT(xi, y + 1) === T.WATER) break;
      setT(xi, y, T.WATER); if (w > 1 || rnd() < 0.35) setT(xi + 1, y, T.WATER);
      for (const dx of [-1, 2]) if (getT(xi + dx, y) !== T.WATER && getT(xi + dx, y) !== T.ROCK && rnd() < 0.35) setT(xi + dx, y, T.SAND);
    }
  };
  // rivière principale : de l'arête gauche à l'arête basse
  let ry = N * 0.62 + rnd() * 6; const bank = [];
  for (let x = 0; x < N; x++) {
    ry += (rnd() - 0.5) * 1.4 + (x > N * 0.6 ? 0.25 : 0); const w = 1.7 + Math.sin(x * 0.17) * 0.6;
    for (let dy = -4; dy <= 4; dy++) {
      const yy = Math.round(ry + dy);
      if (Math.abs(dy) <= w) setT(x, yy, T.WATER);
      else if (Math.abs(dy) <= w + 1.2 && getT(x, yy) !== T.WATER && rnd() > 0.3) setT(x, yy, T.SAND);
    }
    bank.push(ry);
  }
  stream(N * 0.12 + rnd() * 6, 9, 0.1, 1);            // torrent de la montagne
  stream(lx - 1, Math.round(ly + 3), -0.22, 1);       // déversoir du lac
  for (let k = 0; k < 3; k++) { // marais des berges
    const bx = 6 + rnd() * (N - 12) | 0, by = Math.round(bank[bx] + 4 + rnd() * 2);
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) { const t = getT(bx + dx, by + dy); if (Math.hypot(dx * 0.8, dy) < 3.4 && (t === T.GRASS || t === T.MEADOW || t === T.FOREST) && rnd() < 0.8) setT(bx + dx, by + dy, T.MARSH); }
  }
  // clairière centrale
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - c, y - c), i = y * N + x;
    if (d < 7.5 && tiles[i] !== T.WATER) tiles[i] = d < 6 ? T.GRASS : (tiles[i] === T.FOREST || tiles[i] === T.MARSH ? T.GRASS : tiles[i]);
  }
  for (let k = 0; k < 16; k++) { const a = rnd() * 6.28, r = 8.5 + rnd() * 2.5; setT(Math.round(c + Math.cos(a) * r), Math.round(c + Math.sin(a) * r), T.FOREST); }
  // lieux anciens à découvrir
  const kinds = ['ruine', 'cercle', 'autel', 'epave', 'arbre', 'source'];
  for (let k = 0, tries = 0; k < kinds.length && tries < 4000; tries++) {
    const x = 4 + rnd() * (N - 8) | 0, y = 4 + rnd() * (N - 8) | 0, t = getT(x, y), d = Math.hypot(x - c, y - c);
    if ((t !== T.GRASS && t !== T.MEADOW && t !== T.FOREST) || d < 15 || d > N * 0.48 || sites.some(s => Math.hypot(s.x - x, s.y - y) < 12)) continue;
    let wet = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const tt = getT(x + dx, y + dy); if (tt === T.WATER || tt < 0) wet = true; }
    if (wet) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (getT(x + dx, y + dy) === T.FOREST || getT(x + dx, y + dy) === T.ROCK) setT(x + dx, y + dy, T.GRASS);
    setT(x, y, T.MEADOW); sites.push({ k: kinds[k], x, y, i: k }); siteAt.set(y * N + x, sites[sites.length - 1]); k++;
  }
  if (S.mapV >= 4) genWorld4(); else { hamlets = []; dens = []; blockAt = new Map(); }
  // petit décor au sol
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, t = tiles[i], r = rnd(); if (Math.hypot(x - c, y - c) < 5 || siteAt.has(i) || blockAt.has(i)) continue;
    if (t === T.GRASS || t === T.MEADOW) deco[i] = r < 0.04 ? 1 : r < 0.055 ? 2 : r < 0.065 ? 3 : r < 0.085 ? 4 : 0;
    else if (t === T.MARSH) deco[i] = r < 0.6 ? 5 : 0;
    else if (t === T.SAND) deco[i] = r < 0.07 ? 2 : 0;
  }
  if (S.mapV >= 3) genRelief(fbm); else hgt = null;
  for (const i of S.cutTiles) tiles[i] = T.GRASS; costGrid = null;
  rnd = Math.random;
}
function getSiteSprite(k) {
  const key = 'site' + k; if (spriteCache.has(key)) return spriteCache.get(key);
  const c = document.createElement('canvas'); c.width = 100 * SF; c.height = 110 * SF; const g = c.getContext('2d'); g.scale(SF, SF); g.translate(50, 78);
  const stone = (u, v, w, h, col) => { const p = P(u, v, 0); poly(g, [[p[0] - w, p[1]], [p[0] - w * 0.7, p[1] - h], [p[0] + w * 0.5, p[1] - h * 1.08], [p[0] + w, p[1] - h * 0.2], [p[0] + w * 0.6, p[1] + 2]], col, 'rgba(40,35,30,.45)'); poly(g, [[p[0] - w * 0.7, p[1] - h], [p[0] + w * 0.5, p[1] - h * 1.08], [p[0] + w * 0.1, p[1] - h * 0.6]], 'rgba(255,255,255,.2)'); };
  g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(0, 16, 26, 11, 0, 0, 7); g.fill();
  if (k === 'ruine') {
    box(g, 0.15, 0.15, 0.85, 0.85, 0, 16, '#a8a195', { stone: true }); box(g, 0.15, 0.15, 0.5, 0.85, 16, 30, '#a8a195', { stone: true }); box(g, 0.15, 0.15, 0.5, 0.45, 30, 40, '#9d968a', { stone: true });
    stone(1.05, 0.6, 5, 5, '#9a948a'); stone(0.7, 1.1, 4, 4, '#a9a398'); g.fillStyle = '#5d8a3a'; g.beginPath(); g.arc(-12, 2, 4, 0, 7); g.arc(-8, -22, 3, 0, 7); g.fill();
  } else if (k === 'cercle') {
    for (let a = 0; a < 7; a++) { const an = a / 7 * 6.28 + 0.3; stone(0.5 + Math.cos(an) * 0.62, 0.5 + Math.sin(an) * 0.62, 3.2, 13 + (a % 3) * 4, ['#8f8a84', '#9c968c', '#857f78'][a % 3]); }
    g.fillStyle = 'rgba(160,200,255,.55)'; g.beginPath(); g.arc(0, 14, 2.4, 0, 7); g.fill();
  } else if (k === 'autel') {
    box(g, 0.25, 0.25, 0.75, 0.75, 0, 5, '#b3ab9c', { stone: true }); box(g, 0.33, 0.33, 0.67, 0.67, 5, 14, '#c2baa9'); box(g, 0.44, 0.44, 0.56, 0.56, 14, 30, '#cfc8b8');
    const p = P(0.5, 0.5, 24); g.fillStyle = '#cfc8b8'; g.fillRect(p[0] - 7, p[1] - 2, 14, 3.5);
    g.fillStyle = '#e889a8'; for (const [dx, dy] of [[-12, 20], [-7, 23], [9, 22], [14, 18]]) { g.beginPath(); g.arc(dx, dy, 1.6, 0, 7); g.fill(); }
  } else if (k === 'epave') {
    poly(g, [P(0.2, 0.3, 4), P(0.9, 0.3, 12), P(0.9, 0.75, 12), P(0.2, 0.75, 4)], '#7a5434', 'rgba(40,25,12,.5)');
    poly(g, [P(0.2, 0.75, 4), P(0.9, 0.75, 12), P(0.9, 0.75, 2), P(0.2, 0.75, 0)], '#5e4028');
    const w = P(0.75, 0.82, 5); g.strokeStyle = '#3a2a1e'; g.lineWidth = 2; g.beginPath(); g.ellipse(w[0], w[1], 4, 7, 0.3, 0, 7); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(w[0] - 3, w[1] - 5); g.lineTo(w[0] + 3, w[1] + 5); g.moveTo(w[0] + 3, w[1] - 5); g.lineTo(w[0] - 3, w[1] + 5); g.stroke();
    box(g, 0.3, 0.38, 0.52, 0.6, 7, 14, '#a07a44', { planks: true }); box(g, 0.05, 0.85, 0.25, 1.05, 0, 7, '#946c3c', { planks: true });
  } else if (k === 'arbre') {
    g.fillStyle = '#5b3f28'; g.beginPath(); g.moveTo(-9, 18); g.quadraticCurveTo(-5, 6, -6, -22); g.lineTo(6, -22); g.quadraticCurveTo(5, 6, 10, 18); g.quadraticCurveTo(0, 14, -9, 18); g.fill();
    g.strokeStyle = '#4a3220'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, 14); g.lineTo(-1, -18); g.moveTo(3, 12); g.lineTo(2, -10); g.stroke();
    for (const [x, y, r, col] of [[0, -40, 19, '#3f7a2e'], [-17, -30, 14, '#4c8a33'], [17, -30, 14, '#3d7429'], [-8, -50, 13, '#5a9a3c'], [9, -52, 12, '#4c8a33'], [0, -26, 13, '#629f3c']]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(-8, -54, 6, 0, 7); g.fill();
  } else if (k === 'champignons') {
    for (let a = 0; a < 8; a++) { const an = a / 8 * 6.28, p = P(0.5 + Math.cos(an) * 0.42, 0.5 + Math.sin(an) * 0.42, 0), h = 4 + (a % 3) * 1.5; g.fillStyle = '#f2ece0'; g.fillRect(p[0] - 1, p[1] - h, 2, h); g.fillStyle = a % 4 === 1 ? '#d9a02e' : '#c8372b'; g.beginPath(); g.ellipse(p[0], p[1] - h, 3.6, 2.4, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(p[0] - 1.6, p[1] - h - 1.6, 1, 1); g.fillRect(p[0] + 0.8, p[1] - h - 1.2, 1, 1); }
    g.fillStyle = 'rgba(190,255,190,.5)'; g.beginPath(); g.arc(0, 15, 2, 0, 7); g.fill();
  } else if (k === 'cabane') {
    box(g, 0.2, 0.22, 0.82, 0.8, 0, 12, '#8a6440', { planks: true });
    poly(g, [P(0.12, 0.85, 11), P(0.9, 0.85, 11), P(0.9, 0.5, 24), P(0.12, 0.5, 24)], '#5d6b3a', 'rgba(30,25,15,.4)'); poly(g, [P(0.9, 0.85, 11), P(0.9, 0.15, 11), P(0.9, 0.5, 24)], '#7a5a38', 'rgba(30,25,15,.4)');
    const d = P(0.42, 0.8, 0); g.fillStyle = '#3a2a1e'; g.fillRect(d[0] - 2.5, d[1] - 9, 5, 9); g.fillStyle = '#6fae54'; g.beginPath(); g.arc(-14, 6, 4, 0, 7); g.arc(12, -24, 3, 0, 7); g.fill();
  } else if (k === 'tresor') {
    g.fillStyle = '#6b4a2c'; g.beginPath(); g.ellipse(-8, 10, 7, 4, 0, 0, 7); g.fill(); g.fillRect(-15, 2, 14, 8); g.fillStyle = '#d7b07a'; g.beginPath(); g.ellipse(-8, 2, 7, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#8b2e2e'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-11, 0); g.lineTo(-5, 4); g.moveTo(-5, 0); g.lineTo(-11, 4); g.stroke();
    g.fillStyle = '#4a3626'; g.beginPath(); g.ellipse(9, 20, 13, 6, 0, 0, 7); g.fill(); box(g, 0.62, 0.55, 0.98, 0.8, -2, 7, '#8a5a2c', { planks: true }); const b = P(0.8, 0.8, 3); g.fillStyle = '#e1b54c'; g.fillRect(b[0] - 7, b[1] - 1.5, 13, 2); g.fillRect(b[0] - 1.5, b[1] - 3, 3, 4);
  } else if (k === 'stele') {
    box(g, 0.3, 0.3, 0.7, 0.7, 0, 4, '#cfd6d0', { stone: true }); const p = P(0.5, 0.5, 4); poly(g, [[p[0] - 6, p[1] + 3], [p[0] - 5, p[1] - 30], [p[0], p[1] - 38], [p[0] + 5, p[1] - 30], [p[0] + 6, p[1] + 3]], '#e9efe9', 'rgba(60,80,70,.5)'); poly(g, [[p[0], p[1] - 38], [p[0] + 5, p[1] - 30], [p[0] + 6, p[1] + 3], [p[0], p[1] + 4]], 'rgba(60,90,80,.18)');
    g.strokeStyle = '#7fd6c0'; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0] - 2, p[1] - 26); g.quadraticCurveTo(p[0] + 3, p[1] - 22, p[0] - 2, p[1] - 17); g.quadraticCurveTo(p[0] + 3, p[1] - 12, p[0] - 2, p[1] - 7); g.stroke(); g.fillStyle = '#5d8a3a'; g.beginPath(); g.arc(-10, 20, 3.5, 0, 7); g.arc(11, 18, 3, 0, 7); g.fill();
  } else if (k === 'tombe') {
    poly(g, [P(0.25, 0.3, 2), P(0.75, 0.3, 2), P(0.75, 0.85, 2), P(0.25, 0.85, 2)], '#a8a195', 'rgba(40,35,30,.5)'); poly(g, [P(0.25, 0.85, 2), P(0.75, 0.85, 2), P(0.75, 0.85, 0), P(0.25, 0.85, 0)], '#8d877c');
    const p = P(0.5, 0.36, 2); g.strokeStyle = '#c9d0d6'; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] - 24); g.stroke(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(p[0] - 5, p[1] - 18); g.lineTo(p[0] + 5, p[1] - 18); g.stroke(); g.fillStyle = '#e1b54c'; g.beginPath(); g.arc(p[0], p[1] - 25, 1.6, 0, 7); g.fill();
    const q = P(0.62, 0.8, 2); g.fillStyle = '#7b2f2a'; g.beginPath(); g.moveTo(q[0] - 5, q[1] - 9); g.lineTo(q[0] + 5, q[1] - 9); g.lineTo(q[0] + 5, q[1] - 3); g.lineTo(q[0], q[1] + 2); g.lineTo(q[0] - 5, q[1] - 3); g.fill(); g.fillStyle = '#d9c8a6'; g.fillRect(q[0] - 0.8, q[1] - 8, 1.6, 8);
  } else if (k === 'nid') {
    g.fillStyle = '#6b4a2c'; g.beginPath(); g.ellipse(0, 14, 20, 10, 0, 0, 7); g.fill(); g.fillStyle = '#3a2a1e'; g.beginPath(); g.ellipse(0, 12, 14, 6, 0, 0, 7); g.fill();
    g.strokeStyle = '#8b6a44'; g.lineWidth = 1.3; for (let a = 0; a < 16; a++) { const an = a / 16 * 6.28; g.beginPath(); g.moveTo(Math.cos(an) * 14, 13 + Math.sin(an) * 6.5); g.lineTo(Math.cos(an + 0.5) * 22, 14 + Math.sin(an + 0.5) * 11); g.stroke(); }
    g.fillStyle = '#efe6cf'; g.beginPath(); g.ellipse(-4, 9, 4, 5.4, -0.2, 0, 7); g.ellipse(5, 10, 3.8, 5, 0.25, 0, 7); g.fill(); g.strokeStyle = '#e1b54c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(13, 8); g.quadraticCurveTo(22, -4, 18, -14); g.stroke();
  } else if (k === 'meteore') {
    g.fillStyle = '#4a3f38'; g.beginPath(); g.ellipse(0, 16, 20, 9.5, 0, 0, 7); g.fill(); g.fillStyle = '#2c2522'; g.beginPath(); g.ellipse(0, 17, 14, 6, 0, 0, 7); g.fill();
    poly(g, [[-7, 17], [-5, 7], [2, 4], [8, 10], [6, 19], [-2, 21]], '#2a2a3a', 'rgba(150,170,255,.7)'); g.strokeStyle = '#8fa8ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, 9); g.lineTo(1, 14); g.lineTo(-1, 19); g.moveTo(1, 14); g.lineTo(6, 12); g.stroke();
    g.fillStyle = 'rgba(160,180,255,.35)'; g.beginPath(); g.arc(0, 12, 12, 0, 7); g.fill();
  } else {
    stone(0.3, 0.45, 7, 11, '#9a948a'); stone(0.72, 0.3, 6, 8, '#a9a398');
    poly(g, [P(0.35, 0.55, 0), P(0.8, 0.5, 0), P(0.95, 0.85, 0), P(0.5, 1, 0), P(0.3, 0.8, 0)], '#6fb3d6', 'rgba(255,255,255,.5)');
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-2, 6); g.quadraticCurveTo(0, 12, 3, 20); g.stroke();
  }
  const s = { c, ox: 50, oy: 78, w: 100, h: 110 }; spriteCache.set(key, s); return s;
}
function exploreSite(st) {
  if (S.sitesDone[st.i]) { toast(`${SITES[st.k].name} : vous avez déjà exploré ce lieu.`); return; }
  S.sitesDone[st.i] = S.day; S.stats.sites = (S.stats.sites || 0) + 1;
  const d = SITES[st.k], out = applyEffects(d.fx); sfx('ach'); puff(st.x + 0.5, st.y + 0.5, 12, '#f0d98a'); addLog(`Découverte : ${d.name}.`);
  openModal(`<h2>${esc(d.name)}</h2><p>${esc(d.text)}</p><p class="gain">${out.map(esc).join(' · ')}</p><div class="choices"><button data-n>Continuer</button></div>`, r => { r.querySelector('[data-n]').onclick = closeModal; });
  renderTop(); checkAch();
}
function inMap(x, y) { return x >= 0 && y >= 0 && x < N && y < N; }
function getT(x, y) { return inMap(x, y) ? tiles[y * N + x] : -1; }
function setT(x, y, t) { if (inMap(x, y)) tiles[y * N + x] = t; }

/* ------------------------- sprites ------------------------- */
const spriteCache = new Map();
function P(u, v, z) { return [(u - v) * HW, (u + v) * HH - z]; }
function poly(g, pts, fill, stroke) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 0.6; g.stroke(); }
}
function line(g, a, b, col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
// point sur une façade : 'L' = face avant gauche (v = v1), 'R' = face avant droite (u = u1) ; a ∈ [0,1] le long de la façade
function FP(f, bx, a, z) { const [u0, v0, u1, v1] = bx; return f === 'L' ? P(u0 + (u1 - u0) * a, v1, z) : P(u1, v0 + (v1 - v0) * a, z); }
function fquad(g, f, bx, a0, a1, z0, z1, col, stroke) { poly(g, [FP(f, bx, a0, z0), FP(f, bx, a1, z0), FP(f, bx, a1, z1), FP(f, bx, a0, z1)], col, stroke); }
function stoneTex(g, f, bx, z0, z1, col, seed) {
  const r = mulberry(seed); const rowH = 3.2; let row = 0;
  for (let z = z0 + rowH; z < z1 - 0.5; z += rowH, row++) line(g, FP(f, bx, 0, z), FP(f, bx, 1, z), 'rgba(40,30,20,.22)', 0.5);
  row = 0;
  for (let z = z0; z < z1 - 0.5; z += rowH, row++) { let a = row % 2 ? 0.06 : 0; while (a < 1) { a += 0.11 + r() * 0.1; if (a < 0.98) line(g, FP(f, bx, a, z), FP(f, bx, a, Math.min(z1, z + rowH)), 'rgba(40,30,20,.2)', 0.5); }
    if (r() < 0.5) { const a0 = r() * 0.85; fquad(g, f, bx, a0, a0 + 0.1, z + 0.3, Math.min(z1, z + rowH - 0.3), r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'); } }
}
function plankTex(g, f, bx, z0, z1) { for (let a = 0.08; a < 1; a += 0.09) line(g, FP(f, bx, a, z0), FP(f, bx, a, z1), 'rgba(50,30,15,.25)', 0.5); }
function windowOn(g, f, bx, a, z0, z1, o) {
  const w = o.w || 0.11, lit = o.lit;
  fquad(g, f, bx, a - w - 0.025, a + w + 0.025, z0 - 1, z1 + 1, o.frame || '#5a3d26');
  fquad(g, f, bx, a - w, a + w, z0, z1, lit ? '#ffd27a' : '#2c3640');
  if (lit) fquad(g, f, bx, a - w, a + w, z0 + (z1 - z0) * 0.5, z1, '#ffe7a6');
  else fquad(g, f, bx, a - w, a - w * 0.2, z0 + (z1 - z0) * 0.55, z1, 'rgba(160,200,230,.35)');
  line(g, FP(f, bx, a, z0), FP(f, bx, a, z1), o.frame || '#5a3d26', 0.6); line(g, FP(f, bx, a - w, (z0 + z1) / 2), FP(f, bx, a + w, (z0 + z1) / 2), o.frame || '#5a3d26', 0.6);
  if (o.arch) { const m = FP(f, bx, a, z1 + 2.2); g.fillStyle = o.frame || '#5a3d26'; g.beginPath(); const p0 = FP(f, bx, a - w - 0.025, z1 + 1), p1 = FP(f, bx, a + w + 0.025, z1 + 1); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(m[0], m[1] - 2, p1[0], p1[1]); g.fill(); }
  if (o.shutter) { fquad(g, f, bx, a - w - 0.09, a - w - 0.03, z0 - 0.5, z1 + 0.5, o.shutter, 'rgba(0,0,0,.25)'); fquad(g, f, bx, a + w + 0.03, a + w + 0.09, z0 - 0.5, z1 + 0.5, o.shutter, 'rgba(0,0,0,.25)'); }
  if (o.flowers) { fquad(g, f, bx, a - w - 0.03, a + w + 0.03, z0 - 2.4, z0 - 0.6, '#6b4a2c'); const fl = ['#e8738a', '#f2d24b', '#ffffff', '#c0504a']; for (let k = 0; k < 4; k++) { const p = FP(f, bx, a - w + k * w * 0.66, z0 - 0.4); g.fillStyle = '#5d8a3a'; g.fillRect(p[0] - 1, p[1] - 1.4, 2, 1.6); g.fillStyle = fl[(k + Math.round(a * 10)) % 4]; g.fillRect(p[0] - 0.7, p[1] - 2.2, 1.4, 1.4); } }
}
function doorOn(g, f, bx, a, z0, h, o = {}) {
  const w = o.w || 0.09;
  fquad(g, f, bx, a - w - 0.03, a + w + 0.03, z0, z0 + h + 1.2, o.frame || '#4a3020');
  fquad(g, f, bx, a - w, a + w, z0, z0 + h, o.col || '#7a4e2c');
  for (let k = -1; k <= 1; k++) line(g, FP(f, bx, a + k * w * 0.5, z0), FP(f, bx, a + k * w * 0.5, z0 + h), 'rgba(40,20,10,.35)', 0.5);
  const kn = FP(f, bx, a + w * 0.6, z0 + h * 0.45); g.fillStyle = '#d9b45a'; g.fillRect(kn[0] - 0.6, kn[1] - 0.6, 1.2, 1.2);
  if (o.step) { const [u0, v0, u1, v1] = bx; const st = f === 'L' ? [[u0 + (u1 - u0) * (a - w - 0.04), v1], [u0 + (u1 - u0) * (a + w + 0.04), v1 + 0.08]] : [[u1, v0 + (v1 - v0) * (a - w - 0.04)], [u1 + 0.08, v0 + (v1 - v0) * (a + w + 0.04)]];
    box(g, st[0][0], st[0][1], st[1][0], st[1][1], 0, 1.4, '#9c958a'); }
}
function timberFace(g, f, bx, z0, z1, col, pattern) {
  const c = col || '#4a3020', zm = z0 + (z1 - z0) * 0.5;
  line(g, FP(f, bx, 0, z0 + 0.4), FP(f, bx, 1, z0 + 0.4), c, 1.3); line(g, FP(f, bx, 0, z1 - 0.4), FP(f, bx, 1, z1 - 0.4), c, 1.3);
  for (const a of [0.02, 0.98]) line(g, FP(f, bx, a, z0), FP(f, bx, a, z1), c, 1.4);
  if (pattern === 'x') { line(g, FP(f, bx, 0.04, z0), FP(f, bx, 0.3, z1), c, 1); line(g, FP(f, bx, 0.96, z0), FP(f, bx, 0.7, z1), c, 1); line(g, FP(f, bx, 0.5, z0), FP(f, bx, 0.5, z1), c, 1); }
  else { line(g, FP(f, bx, 0, zm), FP(f, bx, 1, zm), c, 1); line(g, FP(f, bx, 0.04, zm), FP(f, bx, 0.25, z1), c, 0.9); line(g, FP(f, bx, 0.96, zm), FP(f, bx, 0.75, z1), c, 0.9); }
}
function box(g, u0, v0, u1, v1, z0, z1, col, opt = {}) {
  const ol = 'rgba(40,25,15,.4)', bx = [u0, v0, u1, v1];
  poly(g, [P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)], shade(col, 0.9), ol);
  poly(g, [P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)], shade(col, 0.72), ol);
  if (!opt.noTop) poly(g, [P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], shade(col, 1.08), ol);
  if (opt.stone) { stoneTex(g, 'L', bx, z0, z1, col, (u0 * 97 + v0 * 31) | 0); stoneTex(g, 'R', bx, z0, z1, col, (u1 * 53 + v1 * 17) | 0); }
  if (opt.planks) { plankTex(g, 'L', bx, z0, z1); plankTex(g, 'R', bx, z0, z1); }
  if (opt.plinth) { const ph = Math.min(4, (z1 - z0) * 0.25); fquad(g, 'L', bx, 0, 1, z0, z0 + ph, shade('#9a9184', 0.92), ol); fquad(g, 'R', bx, 0, 1, z0, z0 + ph, shade('#9a9184', 0.74), ol); stoneTex(g, 'L', bx, z0, z0 + ph, '#9a9184', 3); stoneTex(g, 'R', bx, z0, z0 + ph, '#9a9184', 5); }
  const zb = opt.plinth ? z0 + Math.min(4, (z1 - z0) * 0.25) : z0;
  if (opt.timber) { timberFace(g, 'L', bx, zb, z1, null, opt.timber === 'x' ? 'x' : null); timberFace(g, 'R', bx, zb, z1, null, opt.timber === 'x' ? 'x' : null); }
  if (opt.win) {
    const n = opt.win, h0 = zb + (z1 - zb) * 0.38, h1 = zb + (z1 - zb) * 0.76;
    const wopt = { lit: opt.lit, shutter: opt.shutter, w: Math.min(0.12, 0.35 / n), arch: opt.arch, flowers: opt.flowers };
    const door = opt.door !== false, dA = n === 1 ? 0.3 : n === 2 ? 0.5 : 0.5;
    const Lpos = !door ? Array.from({ length: n }, (_, k) => (k + 0.5) / n) : n === 1 ? [0.74] : n === 2 ? [0.2, 0.8] : Array.from({ length: n }, (_, k) => (k + 0.5) / n).filter(t => Math.abs(t - dA) > 0.15);
    for (const t of Lpos) windowOn(g, 'L', bx, t, h0, h1, wopt);
    for (let k = 0; k < n; k++) windowOn(g, 'R', bx, (k + 0.5) / n, h0, h1, wopt);
    if (door) doorOn(g, 'L', bx, dA, z0, Math.min(11, (zb - z0) + (z1 - zb) * 0.55), { step: opt.plinth });
  }
}
function roofGable(g, u0, v0, u1, v1, z, rh, col, opt = {}) {
  const vm = (v0 + v1) / 2, ov = opt.thatch ? 0.1 : 0.07, eave = opt.thatch ? 2.2 : 1;
  // pignon (mur triangulaire) côté droit, dans la couleur du mur
  poly(g, [P(u1, v0, z), P(u1, v1, z), P(u1, vm, z + rh)], opt.wall ? shade(opt.wall, 0.72) : shade(col, 0.62), 'rgba(40,20,10,.4)');
  if (opt.wall && opt.timber) { line(g, P(u1, vm, z + rh - 1), P(u1, vm, z), '#4a3020', 1); line(g, P(u1, v0 + 0.1, z + 1), P(u1, vm, z + rh * 0.7), '#4a3020', 0.8); line(g, P(u1, v1 - 0.1, z + 1), P(u1, vm, z + rh * 0.7), '#4a3020', 0.8); }
  if (opt.wall) { const w = P(u1, vm, z + rh * 0.38); g.fillStyle = opt.lit ? '#ffd27a' : '#2c3640'; g.beginPath(); g.ellipse(w[0], w[1], 1.3, 2, 0, 0, 7); g.fill(); }
  // pan arrière
  poly(g, [P(u0 - ov, v0 - ov, z - eave), P(u1 + ov, v0 - ov, z - eave), P(u1 + ov, vm, z + rh), P(u0 - ov, vm, z + rh)], shade(col, 0.78), 'rgba(40,20,10,.4)');
  // pan avant
  const front = [P(u0 - ov, vm, z + rh), P(u1 + ov, vm, z + rh), P(u1 + ov, v1 + ov, z - eave), P(u0 - ov, v1 + ov, z - eave)];
  poly(g, front, shade(col, 1), 'rgba(40,20,10,.45)');
  g.save(); g.beginPath(); front.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
  const r = mulberry((u0 * 1000 + v0 * 77 + rh) | 0);
  if (opt.thatch) {
    for (let k = 0; k < 70; k++) { const a = r(), t = r(); const p = P(u0 - ov + (u1 - u0 + 2 * ov) * a, vm + (v1 + ov - vm) * t, z + rh * (1 - t) - eave * t); line(g, p, [p[0] - 0.8, p[1] + 3.2], r() < 0.5 ? 'rgba(90,60,20,.35)' : 'rgba(255,240,190,.25)', 0.7); }
  } else {
    const rows = opt.slate ? 7 : 6;
    for (let k = 1; k <= rows; k++) { const t = k / (rows + 0.4); const zz = z + rh * (1 - t) - eave * t, vv = vm + (v1 + ov - vm) * t;
      line(g, P(u0 - ov, vv, zz), P(u1 + ov, vv, zz), 'rgba(40,15,5,.28)', 0.7);
      const t2 = (k - 1) / (rows + 0.4), zz2 = z + rh * (1 - t2) - eave * t2, vv2 = vm + (v1 + ov - vm) * t2;
      for (let a = (k % 2 ? 0.05 : 0.11); a < 1; a += opt.slate ? 0.1 : 0.12) { const uu = u0 - ov + (u1 - u0 + 2 * ov) * a; line(g, P(uu, vv2, zz2), P(uu, vv, zz), 'rgba(40,15,5,.18)', 0.5); }
      if (r() < 0.6) { const a = r() * 0.85, uu = u0 - ov + (u1 - u0 + 2 * ov) * a; poly(g, [P(uu, vv2, zz2), P(uu + 0.1, vv2, zz2), P(uu + 0.1, vv, zz), P(uu, vv, zz)], r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'); } }
  }
  g.restore();
  // faîtage + bord d'avant-toit
  line(g, P(u0 - ov, vm, z + rh + 0.3), P(u1 + ov, vm, z + rh + 0.3), shade(col, opt.thatch ? 0.7 : 0.6), opt.thatch ? 2.4 : 1.6);
  line(g, P(u0 - ov, v1 + ov, z - eave), P(u1 + ov, v1 + ov, z - eave), shade(col, 0.6), opt.thatch ? 1.8 : 1);
  line(g, P(u1 + ov, vm, z + rh), P(u1 + ov, v1 + ov, z - eave), shade(col, 0.55), opt.thatch ? 1.8 : 1.2);
}
function roofHip(g, u0, v0, u1, v1, z, rh, col, opt = {}) {
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, ov = 0.07, A = P(um, vm, z + rh);
  poly(g, [P(u0 - ov, v0 - ov, z), P(u1 + ov, v0 - ov, z), A], shade(col, 0.85));
  poly(g, [P(u0 - ov, v0 - ov, z), P(u0 - ov, v1 + ov, z), A], shade(col, 0.95));
  const L = [P(u0 - ov, v1 + ov, z), P(u1 + ov, v1 + ov, z), A], R = [P(u1 + ov, v0 - ov, z), P(u1 + ov, v1 + ov, z), A];
  poly(g, L, shade(col, 1.02), 'rgba(40,20,10,.4)'); poly(g, R, shade(col, 0.7), 'rgba(40,20,10,.4)');
  for (const [tri, sh] of [[L, 'rgba(40,15,5,.22)'], [R, 'rgba(0,0,0,.2)']]) {
    g.save(); g.beginPath(); tri.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
    for (let k = 1; k < 7; k++) { const t = k / 7; const a = [tri[0][0] + (tri[2][0] - tri[0][0]) * t, tri[0][1] + (tri[2][1] - tri[0][1]) * t], b = [tri[1][0] + (tri[2][0] - tri[1][0]) * t, tri[1][1] + (tri[2][1] - tri[1][1]) * t]; line(g, a, b, sh, 0.6); }
    g.restore();
  }
  line(g, P(u1 + ov, v1 + ov, z), A, shade(col, 0.55), 1.2);
}
function chimney(g, u, v, z0, z1, col) { box(g, u, v, u + 0.17, v + 0.17, z0, z1, col || '#8f8378', { stone: true }); box(g, u - 0.02, v - 0.02, u + 0.19, v + 0.19, z1, z1 + 1.5, '#6f665c'); }
function barrel(g, u, v) { const p = P(u, v, 0); g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(p[0], p[1] - 3, 2.6, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#3f3a34'; g.lineWidth = 0.6; for (const d of [-1.8, 1.8]) { g.beginPath(); g.ellipse(p[0], p[1] - 3 + d, 2.6, 0.8, 0, 0, 7); g.stroke(); } g.fillStyle = '#5a3a20'; g.beginPath(); g.ellipse(p[0], p[1] - 6.6, 2.2, 0.9, 0, 0, 7); g.fill(); }
function woodpile(g, u, v) { for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { const p = P(u + k * 0.07 + r * 0.035, v, r * 2.6); g.fillStyle = '#7a5232'; g.beginPath(); g.ellipse(p[0], p[1] - 1.3, 1.6, 1.3, 0, 0, 7); g.fill(); g.fillStyle = '#d7b07a'; g.beginPath(); g.ellipse(p[0] + 0.5, p[1] - 1.3, 0.9, 0.9, 0, 0, 7); g.fill(); } }
function fence(g, pts) { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]]; for (let t = 0; t <= 1; t += 0.25) { const p = P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0); line(g, p, [p[0], p[1] - 4], '#6b4a2c', 0.9); } line(g, P(a[0], a[1], 3), P(b[0], b[1], 3), '#7a5a3a', 0.9); line(g, P(a[0], a[1], 1.5), P(b[0], b[1], 1.5), '#7a5a3a', 0.7); } }
function bush(g, u, v, col) { const p = P(u, v, 0); g.fillStyle = col || '#4f8a3a'; g.beginPath(); g.arc(p[0] - 1.5, p[1] - 2, 2.4, 0, 7); g.arc(p[0] + 1.5, p[1] - 2.3, 2.6, 0, 7); g.arc(p[0], p[1] - 3.8, 2.4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.arc(p[0] - 0.5, p[1] - 4.5, 1.2, 0, 7); g.fill(); }
function patch(g, u0, v0, u1, v1, col) { poly(g, [P(u0, v0, 0), P(u1, v0, 0), P(u1, v1, 0), P(u0, v1, 0)], col); }

// Maisons : trois modèles de base, trois maisons de pierre
function drawHouse(g, id, variant, lit, season) {
  const v = variant % 3, snow = season === 'hiver';
  const roofSnow = (fn) => { fn(); };
  if (id === 'maison') {
    if (v === 0) { // chaumière à colombages
      patch(g, 0.05, 0.62, 0.95, 0.97, snow ? '#e6eaec' : '#7ea456');
      box(g, 0.18, 0.16, 0.86, 0.66, 0, 13, '#efe3c6', { win: 2, lit, timber: true, plinth: true, shutter: '#4f6d5a', flowers: !snow });
      roofGable(g, 0.18, 0.16, 0.86, 0.66, 13, 12, snow ? '#e8eef2' : '#c9a45a', { thatch: true, wall: '#efe3c6', timber: true, lit });
      chimney(g, 0.28, 0.2, 13, 27);
      woodpile(g, 0.88, 0.25); fence(g, [[0.08, 0.95], [0.6, 0.95]]); bush(g, 0.82, 0.86, snow ? '#9db0a6' : null);
    } else if (v === 1) { // maison à encorbellement, deux niveaux
      box(g, 0.22, 0.2, 0.8, 0.72, 0, 9, '#a39a8c', { stone: true, win: 1, lit, shutter: '#7a3f34' });
      box(g, 0.17, 0.15, 0.85, 0.77, 9, 19, '#f1e6cc', { win: 2, lit, timber: 'x', door: false, noTop: false });
      roofGable(g, 0.17, 0.15, 0.85, 0.77, 19, 13, snow ? '#e8eef2' : '#b25a3c', { wall: '#f1e6cc', timber: true, lit });
      chimney(g, 0.66, 0.22, 19, 34);
      barrel(g, 0.9, 0.62); barrel(g, 0.9, 0.78);
    } else { // longère avec jardin potager
      patch(g, 0.08, 0.66, 0.92, 0.96, snow ? '#e3e6e6' : '#6b5236');
      if (!snow) for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { const p = P(0.14 + j * 0.16, 0.72 + k * 0.08, 0); g.fillStyle = k % 2 ? '#7fb24f' : '#5d9a3a'; g.beginPath(); g.arc(p[0], p[1] - 1, 1.6, 0, 7); g.fill(); }
      box(g, 0.12, 0.2, 0.9, 0.62, 0, 12, '#e6cfa2', { win: 3, lit, plinth: true, shutter: '#3f5a7a' });
      roofGable(g, 0.12, 0.2, 0.9, 0.62, 12, 10, snow ? '#e8eef2' : '#6f5a4e', { slate: true, wall: '#e6cfa2', lit });
      chimney(g, 0.72, 0.25, 12, 25);
      fence(g, [[0.06, 0.98], [0.94, 0.98], [0.94, 0.66]]);
    }
  } else { // maison de pierre
    if (v === 0) { // maison bourgeoise
      box(g, 0.15, 0.15, 0.87, 0.8, 0, 22, '#c2b9a8', { stone: true, win: 2, lit, shutter: '#2f5e57', arch: true, flowers: !snow });
      box(g, 0.13, 0.13, 0.89, 0.82, 10.5, 11.8, '#a59c8c');
      roofGable(g, 0.15, 0.15, 0.87, 0.8, 22, 14, snow ? '#e8eef2' : '#41566f', { slate: true, wall: '#c2b9a8', lit });
      chimney(g, 0.25, 0.2, 22, 38); chimney(g, 0.68, 0.2, 22, 36);
    } else if (v === 1) { // maison-tour
      box(g, 0.12, 0.3, 0.6, 0.85, 0, 15, '#b8b0a2', { stone: true, win: 1, lit, shutter: '#7a3f34' });
      roofGable(g, 0.12, 0.3, 0.6, 0.85, 15, 10, snow ? '#e8eef2' : '#7a3f34', { wall: '#b8b0a2', lit });
      box(g, 0.55, 0.15, 0.9, 0.55, 0, 28, '#c9c1b2', { stone: true, win: 1, lit, door: false, arch: true });
      roofHip(g, 0.55, 0.15, 0.9, 0.55, 28, 14, snow ? '#e8eef2' : '#7a3f34');
      barrel(g, 0.1, 0.92);
    } else { // maison à pans de bois sur rez de pierre
      box(g, 0.18, 0.18, 0.86, 0.78, 0, 10, '#aaa192', { stone: true, win: 2, lit, shutter: '#5a4a7a' });
      box(g, 0.14, 0.14, 0.9, 0.82, 10, 22, '#ede0c2', { win: 2, lit, timber: 'x', door: false });
      roofGable(g, 0.14, 0.14, 0.9, 0.82, 22, 15, snow ? '#e8eef2' : '#5b4a3e', { wall: '#ede0c2', timber: true, lit });
      chimney(g, 0.7, 0.2, 22, 39);
      bush(g, 0.08, 0.9, snow ? '#9db0a6' : '#5d8a3a');
    }
  }
}
function tree(g, kind, season, s) {
  const pal = {
    printemps: ['#5f9e3f', '#7fbf4f', '#4b8a34'], ete: ['#4c8a33', '#629f3c', '#3d7429'],
    automne: ['#c8762e', '#e0a43a', '#a4502a'], hiver: ['#e8eef2', '#cfd9df', '#6b8070']
  }[season];
  if (kind === 2) { // bouleau : tronc blanc, feuillage clair et élancé
    g.fillStyle = '#e9e4d8'; g.fillRect(-1.2 * s, -16 * s, 2.4 * s, 17 * s); g.fillStyle = '#4a4038'; for (const y of [-3, -8, -12]) g.fillRect(-1.2 * s, y * s, 1.4 * s, 0.8 * s);
    const bp = { printemps: ['#9fce5a', '#b6dc6e', '#86b948'], ete: ['#8fbe4c', '#a6cf5e', '#78a83e'], automne: ['#eac23c', '#f2d65a', '#d9a62e'], hiver: ['#eef3f5', '#dfe7ea', '#b9c6c9'] }[season];
    [[0, -26, 6], [-4, -20, 5.5], [4, -19, 5.5], [0, -15, 5], [1, -31, 4]].forEach(([x, y, r], i) => { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fillStyle = bp[i % 3]; g.fill(); });
    return;
  }
  g.fillStyle = '#5b3f28'; g.fillRect(-1.5 * s, -8 * s, 3 * s, 9 * s);
  if (kind === 0) { // sapin
    const cs = season === 'hiver' ? ['#2f5a3c', '#e9f0f2'] : ['#2f6b3f', '#3d7f4b'];
    for (let k = 0; k < 3; k++) {
      g.beginPath(); g.moveTo(0, (-30 + k * 7) * s); g.lineTo(-9 * s + k * 1.5 * s * -0.5, (-14 + k * 6) * s); g.lineTo((9 - k * 0.2) * s, (-14 + k * 6) * s); g.closePath();
      g.fillStyle = k === 0 && season === 'hiver' ? cs[1] : (k % 2 ? cs[1] : cs[0]); g.fill();
    }
  } else {
    const blobs = [[0, -20, 9], [-5, -15, 7], [5, -14, 7], [0, -12, 7]];
    blobs.forEach(([x, y, r], i) => { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fillStyle = pal[i % 3]; g.fill(); });
    g.beginPath(); g.arc(-3 * s, -23 * s, 3 * s, 0, 7); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill();
    if (kind === 3 && season !== 'hiver') { g.fillStyle = season === 'printemps' ? '#ffd0e0' : '#d0392b'; for (const [x, y] of [[-5, -18], [2, -22], [6, -14], [-1, -12], [-7, -13], [3, -17], [0, -26]]) { g.beginPath(); g.arc(x * s, y * s, 1.15 * s, 0, 7); g.fill(); } }
  }
}
function getTreeSprite(kind, season, v) {
  const key = `t${kind}${season}${v}`; if (spriteCache.has(key)) return spriteCache.get(key);
  const c = document.createElement('canvas'); c.width = 40 * SF; c.height = 46 * SF; const g = c.getContext('2d');
  g.scale(SF, SF); g.translate(20, 42); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 0, 10, 4, 0, 0, 7); g.fill();
  tree(g, kind, season, 0.85 + v * 0.12);
  const s = { c, ox: 20, oy: 42, w: 40, h: 46 }; spriteCache.set(key, s); return s;
}
function getRockSprite(v) {
  const key = 'r' + v; if (spriteCache.has(key)) return spriteCache.get(key);
  const c = document.createElement('canvas'); c.width = 50 * SF; c.height = 40 * SF; const g = c.getContext('2d'); g.scale(SF, SF); g.translate(25, 30);
  const r = mulberry(v * 99 + 7);
  for (let k = 0; k < 3; k++) {
    const x = (r() - 0.5) * 22, y = (r() - 0.5) * 8, w = 8 + r() * 8, h = 6 + r() * 12;
    poly(g, [[x - w, y], [x - w * 0.6, y - h], [x + w * 0.3, y - h * 1.1], [x + w, y - h * 0.3], [x + w * 0.8, y + 3], [x - w * 0.5, y + 4]], ['#9a948a', '#8a847a', '#a9a398'][k], 'rgba(40,35,30,.4)');
    poly(g, [[x - w * 0.6, y - h], [x + w * 0.3, y - h * 1.1], [x + w * 0.1, y - h * 0.6]], 'rgba(255,255,255,.18)');
  }
  const s = { c, ox: 25, oy: 30, w: 50, h: 40 }; spriteCache.set(key, s); return s;
}

function drawBuildingInto(g, id, lit, season, variant = 0) {
  let b = B[id]; const s = b.size, m = 0.12;
  const VAR = { maison: [{ roof: '#b25a3c', timber: 1, chim: 1 }, { roof: '#c9a45a', wall: '#ece0c4', timber: 0, chim: 0, thatch: 1 }, { roof: '#6f5a4e', wall: '#e2cfa8', timber: 1, chim: 1 }], maison_pierre: [{ roof: '#7a3f34', chim: 1 }, { roof: '#41566f', chim: 0 }, { roof: '#5b4a3e', chim: 1 }] }[id];
  const vv = VAR ? VAR[variant % VAR.length] : {};
  if (id === 'maison' || id === 'maison_pierre') { drawHouse(g, id, variant, lit, season); return; }
  if (VAR) b = Object.assign({}, b, vv.roof ? { roof: vv.roof } : {}, vv.wall ? { wall: vv.wall } : {});
  const u0 = m, v0 = m, u1 = s - m, v1 = s - m;
  if (b.road) return;
  if (b.wallT) {
    const col = b.wallT === 'bois' ? '#8a6440' : '#a8a196';
    box(g, 0.3, 0.3, 0.7, 0.7, 0, b.wallT === 'bois' ? 14 : 16, col);
    if (b.wallT === 'bois') { g.fillStyle = '#6e4e30'; const p = P(0.5, 0.5, 18); g.beginPath(); g.moveTo(p[0] - 5, p[1] + 3); g.lineTo(p[0], p[1] - 3); g.lineTo(p[0] + 5, p[1] + 3); g.fill(); }
    else { for (const [a, bq] of [[0.3, 0.45], [0.55, 0.7]]) box(g, a, 0.3, bq, 0.7, 16, 20, col); }
    return;
  }
  switch (b.special) {
    case 'puits': {
      box(g, 0.25, 0.25, 0.75, 0.75, 0, 6, '#9c958a');
      poly(g, [P(0.32, 0.32, 6.1), P(0.68, 0.32, 6.1), P(0.68, 0.68, 6.1), P(0.32, 0.68, 6.1)], '#2c5d80');
      g.strokeStyle = '#5b3f28'; g.lineWidth = 2; let a = P(0.3, 0.5, 6), c = P(0.3, 0.5, 20); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); a = P(0.7, 0.5, 6); c = P(0.7, 0.5, 20); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke();
      roofGable(g, 0.2, 0.3, 0.8, 0.7, 19, 6, '#8d4a33'); return;
    }
    case 'lanterne': {
      g.strokeStyle = '#3a2c22'; g.lineWidth = 2; const a = P(0.5, 0.5, 0), c = P(0.5, 0.5, 24); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke();
      g.fillStyle = lit ? '#ffe19a' : '#6b5a3c'; g.fillRect(c[0] - 3, c[1] - 6, 6, 7); g.fillStyle = '#2d221a'; g.fillRect(c[0] - 4, c[1] - 8, 8, 2); return;
    }
    case 'jardin': {
      poly(g, [P(0.05, 0.05, 0), P(0.95, 0.05, 0), P(0.95, 0.95, 0), P(0.05, 0.95, 0)], '#6fae54');
      const fl = ['#f2d24b', '#e8738a', '#ffffff', '#b57be0'];
      for (let k = 0; k < 18; k++) { const p = P(0.12 + (k * 37 % 76) / 100, 0.12 + (k * 53 % 76) / 100, 1); g.fillStyle = fl[k % 4]; g.fillRect(p[0] - 1.2, p[1] - 1.2, 2.4, 2.4); }
      box(g, 0.4, 0.4, 0.6, 0.6, 0, 4, '#bdb6a8'); const t = P(0.5, 0.5, 5); g.fillStyle = '#7ec4e6'; g.beginPath(); g.ellipse(t[0], t[1], 4, 2, 0, 0, 7); g.fill(); return;
    }
    case 'statue': {
      box(g, 0.25, 0.25, 0.75, 0.75, 0, 9, '#c9c2b4');
      const p = P(0.5, 0.5, 9); g.fillStyle = '#d6a64a';
      g.beginPath(); g.moveTo(p[0] - 4, p[1]); g.lineTo(p[0] - 3, p[1] - 14); g.lineTo(p[0] + 3, p[1] - 14); g.lineTo(p[0] + 4, p[1]); g.fill();
      g.beginPath(); g.arc(p[0], p[1] - 17, 3, 0, 7); g.fill(); g.fillRect(p[0] + 3, p[1] - 22, 1.5, 12); return;
    }
    case 'bosquet': {
      poly(g, [P(0.05, 0.05, 0), P(0.95, 0.05, 0), P(0.95, 0.95, 0), P(0.05, 0.95, 0)], '#3f7d5a');
      for (const [u, v] of [[0.25, 0.3], [0.7, 0.25], [0.3, 0.75], [0.75, 0.7]]) { const p = P(u, v, 0); g.save(); g.translate(p[0], p[1]); tree(g, 1, 'ete', 0.55); g.restore(); }
      const c = P(0.5, 0.5, 6); const gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 9); gr.addColorStop(0, '#d9fff0'); gr.addColorStop(1, 'rgba(120,255,190,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], 9, 0, 7); g.fill();
      poly(g, [[c[0], c[1] - 7], [c[0] + 3, c[1]], [c[0], c[1] + 4], [c[0] - 3, c[1]]], '#9ff5d0'); return;
    }
    case 'marche': {
      poly(g, [P(0.05, 0.05, 0), P(1.95, 0.05, 0), P(1.95, 1.95, 0), P(0.05, 1.95, 0)], '#b9a582');
      const cols = ['#c0392b', '#2f6db0', '#d4a12a', '#3d8b4f'];
      [[0.2, 0.2], [1.1, 0.2], [0.2, 1.1], [1.1, 1.1]].forEach(([u, v], k) => {
        box(g, u, v, u + 0.7, v + 0.7, 0, 6, '#8a6a46');
        poly(g, [P(u - 0.05, v - 0.05, 12), P(u + 0.75, v - 0.05, 12), P(u + 0.75, v + 0.75, 9), P(u - 0.05, v + 0.75, 9)], cols[k]);
        poly(g, [P(u + 0.2, v - 0.05, 12), P(u + 0.35, v - 0.05, 12), P(u + 0.35, v + 0.75, 9), P(u + 0.2, v + 0.75, 9)], '#f3ead7');
        poly(g, [P(u + 0.5, v - 0.05, 12), P(u + 0.65, v - 0.05, 12), P(u + 0.65, v + 0.75, 9), P(u + 0.5, v + 0.75, 9)], '#f3ead7');
      }); return;
    }
    case 'cathedrale': {
      box(g, 0.3, 0.6, 2.7, 2.4, 0, 30, '#e3dccb', { win: 4, lit });
      roofGable(g, 0.3, 0.6, 2.7, 2.4, 30, 18, '#4d5f7c');
      box(g, 2.0, 0.3, 2.8, 1.1, 0, 52, '#ddd5c3', { win: 1, lit });
      roofHip(g, 1.95, 0.25, 2.85, 1.15, 52, 26, '#3f506c');
      const c = P(2.4, 0.7, 80); g.fillStyle = '#e8c45c'; g.fillRect(c[0] - 0.8, c[1] - 9, 1.6, 9); g.fillRect(c[0] - 3.5, c[1] - 6.5, 7, 1.6);
      const r = P(0.3, 1.5, 22); g.fillStyle = lit ? '#ffcf7a' : '#7c4b6b'; g.beginPath(); g.arc(r[0] + 3, r[1], 4, 0, 7); g.fill(); return;
    }
    case 'chateau': {
      box(g, 0.4, 0.4, 2.6, 2.6, 0, 22, '#b9b2a4', { win: 3, lit });
      for (let k = 0; k < 6; k++) { box(g, 0.4 + k * 0.37, 2.45, 0.6 + k * 0.37, 2.6, 22, 26, '#b9b2a4'); box(g, 2.45, 0.4 + k * 0.37, 2.6, 0.6 + k * 0.37, 22, 26, '#b9b2a4'); }
      box(g, 1.1, 1.1, 1.9, 1.9, 22, 50, '#c4bdae', { win: 2, lit }); roofHip(g, 1.05, 1.05, 1.95, 1.95, 50, 20, '#2f4c7a');
      for (const [u, v] of [[0.1, 0.1], [2.3, 0.1], [0.1, 2.3], [2.3, 2.3]]) { box(g, u, v, u + 0.6, v + 0.6, 0, 38, '#aaa395', { win: 1, lit }); roofHip(g, u - 0.05, v - 0.05, u + 0.65, v + 0.65, 38, 16, '#2f4c7a'); }
      const f = P(1.5, 1.5, 70); g.strokeStyle = '#3a2c22'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0], f[1] - 14); g.stroke(); g.fillStyle = '#d9a94e'; g.fillRect(f[0], f[1] - 14, 9, 5); return;
    }
  }
  if (id === 'ferme') { // les champs sont peints au sol ; ici seulement la grange et la clôture
    box(g, 0.1, 0.1, 0.9, 0.85, 0, 12, b.wall, { win: 1, lit, timber: true }); roofGable(g, 0.1, 0.1, 0.9, 0.85, 12, 9, b.roof);
    g.fillStyle = '#7a5a3a'; for (let k = 0; k < 3; k++) { const p = P(0.95, 0.1 + k * 0.3, 0); g.fillRect(p[0] - 1, p[1] - 6, 2, 6); } return;
  }
  if (id === 'porte') {
    box(g, 0.05, 0.3, 0.3, 0.7, 0, 24, '#a8a196'); box(g, 0.7, 0.3, 0.95, 0.7, 0, 24, '#a8a196');
    box(g, 0.05, 0.35, 0.95, 0.65, 18, 24, '#9b9488'); roofGable(g, 0.0, 0.3, 1.0, 0.7, 24, 6, '#7b2f2a');
    const f = P(0.5, 0.65, 16); g.fillStyle = '#d9a94e'; g.fillRect(f[0] - 3, f[1], 6, 7); return;
  }
  const hh = b.h, inset = b.narrow ? 0.28 : 0;
  const a0 = u0 + inset, b0 = v0 + inset, a1 = u1 - inset, b1 = v1 - inset;
  if (id === 'carriere') {
    poly(g, [P(0.05, 0.05, 0), P(0.95, 0.05, 0), P(0.95, 0.95, 0), P(0.05, 0.95, 0)], '#8f877b');
    box(g, 0.15, 0.15, 0.5, 0.45, 0, 7, '#a59d90'); box(g, 0.55, 0.5, 0.85, 0.85, 0, 5, '#b2aa9c');
    const p = P(0.6, 0.25, 0); g.strokeStyle = '#5b3f28'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 3, p[1] - 16); g.lineTo(p[0] + 10, p[1] - 12); g.stroke(); return;
  }
  box(g, a0, b0, a1, b1, 0, hh, b.wall, { win: b.win, lit, timber: ['taverne', 'boulangerie', 'manoir', 'guilde'].includes(id) ? true : false, plinth: !b.narrow && hh > 10, stone: ['chapelle', 'forge', 'mine_fer', 'caserne'].includes(id) || b.narrow && id !== 'tour_guet', planks: ['bucheron', 'grenier', 'peche', 'tour_guet'].includes(id), shutter: { taverne: '#7a3f34', boulangerie: '#4f6d5a', manoir: '#2f4a6a', guilde: '#2f5e57', caserne: '#7b2f2a' }[id], arch: ['chapelle', 'tour_mage', 'manoir'].includes(id), flowers: id === 'taverne' || id === 'boulangerie' });
  if (vv.chim) box(g, a1 - 0.3, b0 + 0.15, a1 - 0.12, b0 + 0.33, hh, hh + 14 + s * 3, '#8f8378');
  if (b.roofT === 'gable') roofGable(g, a0, b0, a1, b1, hh, 8 + s * 4, b.roof, { wall: b.wall, lit, timber: ['taverne', 'boulangerie', 'manoir'].includes(id), slate: ['chapelle', 'forge', 'mine_fer'].includes(id) });
  if (vv.chim) box(g, a1 - 0.3, b0 + 0.15, a1 - 0.12, b0 + 0.33, hh + 6, hh + 14 + s * 3, '#8f8378');
  if (id === 'maison' && variant % 3 === 2) { g.fillStyle = '#c0504a'; for (let k = 0; k < 3; k++) { const p = P(a0 + 0.2 + k * 0.08, b1 + 0.02, hh * 0.35); g.beginPath(); g.arc(p[0], p[1], 1.4, 0, 7); g.fill(); } }
  else if (b.roofT === 'hip') roofHip(g, a0, b0, a1, b1, hh, b.narrow ? 14 : 8 + s * 5, b.roof);
  if (b.spire) { const c = P(a1 - 0.15, (b0 + b1) / 2, hh + 11); box(g, a1 - 0.3, 0.4, a1, 0.6, hh, hh + 12, b.wall); roofHip(g, a1 - 0.32, 0.38, a1 + 0.02, 0.62, hh + 12, 14, b.roof); g.fillStyle = '#e8c45c'; g.fillRect(c[0] - 0.6, c[1] - 26, 1.2, 6); }
  if (b.flag) { const f = P(s / 2, s / 2, hh + 20); g.strokeStyle = '#3a2c22'; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0], f[1] - 14); g.stroke(); g.fillStyle = '#d9a94e'; g.fillRect(f[0], f[1] - 14, 8, 5); }
  if (id === 'manoir') { box(g, 1.3, 0.1, 1.85, 0.65, 0, 44, '#cfc09c', { win: 1, lit }); roofHip(g, 1.25, 0.05, 1.9, 0.7, 44, 16, b.roof); const f = P(1.57, 0.37, 60); g.strokeStyle = '#3a2c22'; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0], f[1] - 12); g.stroke(); g.fillStyle = '#d9a94e'; g.fillRect(f[0], f[1] - 12, 7, 4); }
  if (id === 'bucheron') { for (let k = 0; k < 3; k++) { const p = P(0.75, 0.35 + k * 0.12, 1 + k * 0); g.fillStyle = '#8b5e34'; g.beginPath(); g.ellipse(p[0], p[1] - 2, 4, 2, 0, 0, 7); g.fill(); g.fillStyle = '#d7b07a'; g.beginPath(); g.ellipse(p[0] + 3.5, p[1] - 2, 1.5, 2, 0, 0, 7); g.fill(); } }
  if (id === 'tour_mage') { const c = P(0.5, 0.5, hh + 26); g.fillStyle = lit ? '#bfd0ff' : '#8f9de0'; g.beginPath(); g.arc(c[0], c[1], 3, 0, 7); g.fill(); }
}
function getBuildingSprite(id, lit, season, variant = 0) {
  const b = B[id]; const key = `b${id}${lit ? 1 : 0}v${variant % 3}${id.startsWith('maison') && season === 'hiver' ? 'h' : ''}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const s = b.size, H = 110, c = document.createElement('canvas'), w = s * HW * 2 + 24, h = s * HH * 2 + H + 10; c.width = w * SF; c.height = h * SF;
  const g = c.getContext('2d'); const ox = w / 2, oy = H;
  g.scale(SF, SF); g.translate(ox, oy);
  // ombre
  if (id === 'ferme') poly(g, [P(0.05, 0.05, 0), P(1.05, 0.05, 0), P(1.1, 1.0, 0), P(0.05, 0.95, 0)], 'rgba(0,0,0,.14)');
  else if (!b.wallT && id !== 'porte') poly(g, [P(0.05, 0.05, 0), P(s + 0.1, 0.05, 0), P(s + 0.15, s + 0.15, 0), P(0.05, s + 0.1, 0)], 'rgba(0,0,0,.14)');
  drawBuildingInto(g, id, lit, season, variant);
  const sp = { c, ox, oy, w, h }; spriteCache.set(key, sp); return sp;
}

/* ------------------------- terrain pré-rendu ------------------------- */
const TERRAIN_COL = {
  printemps: { 0: '#7fae4c', 1: '#5f9440', 2: '#8b8a78', 3: '#3f7fa8', 4: '#8ab950', 5: '#d8c48e', 6: '#6f8f52' },
  ete: { 0: '#88ad46', 1: '#668f3b', 2: '#8f8b76', 3: '#3b7aa3', 4: '#95b84c', 5: '#dcc88f', 6: '#74894a' },
  automne: { 0: '#a2a24a', 1: '#867a3a', 2: '#8d8674', 3: '#3a6f93', 4: '#b39f4a', 5: '#d6bf8a', 6: '#8a8448' },
  hiver: { 0: '#dfe6e8', 1: '#c9d3d4', 2: '#a9adb0', 3: '#7fa6bf', 4: '#e6ecec', 5: '#e2e2da', 6: '#c3cfcc' }
};
let TOX = N * HW + 40; const TOY = 100;
function setMapSize(n) { N = n; TOX = N * HW + 40; terrainCanvas = null; terrainDirty = true; costGrid = null; }
function drawDeco(g, k, x, y, season, r) {
  const snow = season === 'hiver';
  if (k === 1) { const cols = snow ? ['#b9c8c0', '#dfe8ea'] : season === 'automne' ? ['#a8702e', '#c8923a'] : ['#4f8434', '#69a043']; g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x, y + 2, 8, 3, 0, 0, 7); g.fill(); g.fillStyle = cols[0]; g.beginPath(); g.arc(x - 3, y - 2, 5, 0, 7); g.arc(x + 3, y - 1, 4.5, 0, 7); g.fill(); g.fillStyle = cols[1]; g.beginPath(); g.arc(x, y - 4, 4.5, 0, 7); g.fill(); if (!snow) { g.fillStyle = '#c0392b'; g.fillRect(x - 3, y - 3, 1.5, 1.5); g.fillRect(x + 2, y - 5, 1.5, 1.5); } }
  else if (k === 2) { poly(g, [[x - 6, y + 1], [x - 4, y - 5], [x + 2, y - 6], [x + 6, y - 1], [x + 4, y + 3], [x - 3, y + 3]], snow ? '#c9ced2' : '#9a948a', 'rgba(40,35,30,.35)'); poly(g, [[x - 4, y - 5], [x + 2, y - 6], [x, y - 2]], 'rgba(255,255,255,.22)'); }
  else if (k === 3) { g.fillStyle = '#6b4a2c'; g.fillRect(x - 3, y - 4, 6, 5); g.fillStyle = '#d7b07a'; g.beginPath(); g.ellipse(x, y - 4, 3, 1.5, 0, 0, 7); g.fill(); }
  else if (k === 4) { if (snow) return; for (let i = 0; i < 6; i++) { g.fillStyle = ['#f4e36b', '#ffffff', '#e889a8', '#b48be0'][i % 4]; g.beginPath(); g.arc(x - 9 + r() * 18, y - 5 + r() * 10, 1.4, 0, 7); g.fill(); } }
  else if (k === 5) { g.lineWidth = 1; for (let i = 0; i < 5; i++) { const rx = x - 8 + r() * 16, ry = y - 3 + r() * 8, h = 8 + r() * 6; g.strokeStyle = snow ? '#b8b08a' : '#6f8a3a'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + 1, ry - h); g.stroke(); g.fillStyle = '#6b4a2c'; g.fillRect(rx, ry - h - 3, 2, 4); } }
}
/* niveau de détail : vue lointaine pré-rendue, résolution adaptée à la fluidité */
const FAR = 0.62;
let farCv = null, farDirty = true, quality = 1, ftAvg = 16, qT = 0, qHold = 0, qWait = 12, qSlow = 0;
function isFar() { return cam.z < (quality < 0.8 ? 0.85 : FAR); }
function buildFar() { // sol, arbres et rochers à demi-échelle, dessinés une fois pour toutes
  farDirty = false; if (!terrainCanvas) return;
  const k = 0.5, w = Math.ceil(terrainCanvas.width / NET * k), h = Math.ceil(terrainCanvas.height / NET * k), season = curSeason();
  if (!farCv) farCv = document.createElement('canvas'); if (farCv.width !== w || farCv.height !== h) { farCv.width = w; farCv.height = h; }
  const g = farCv.getContext('2d'); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(terrainCanvas, 0, 0, w, h);
  for (let sm = 0; sm <= 2 * N - 2; sm++) for (let x = Math.max(0, sm - N + 1); x <= Math.min(N - 1, sm); x++) {
    const y = sm - x, i = y * N + x, t = tiles[i]; if (occ[i]) continue; let sp = null;
    if (t === T.FOREST) { let kind = treeK ? treeK[i] : (x * 31 + y * 17) % 3 === 0 ? 0 : 1; if (kind === 1 && (x * 11 + y * 23) % 9 === 0) kind = 3; sp = getTreeSprite(kind, season, (x * 13 + y * 7) % 3); }
    else if (t === T.ROCK && ((x * 7 + y * 13) % 3 === 0)) sp = getRockSprite((x + y) % 4);
    if (!sp) continue;
    const X = (x - y) * HW + TOX, Y = (x + y + 1) * HH + TOY - (hgt ? hgt[i] * LH : 0);
    g.drawImage(sp.c, (X - sp.ox) * k, (Y - sp.oy) * k, sp.w * k, sp.h * k);
  }
}
function blitWorld(cv, k, dx = 0, dy = 0) { // ne dessine que la partie du canevas visible à l'écran
  const z = cam.z / k, ox = (-TOX - cam.x) * cam.z + W / 2 + dx, oy = (-TOY - cam.y) * cam.z + H / 2 + dy;
  const sx0 = Math.max(0, Math.floor(-ox / z)), sy0 = Math.max(0, Math.floor(-oy / z)), sx1 = Math.min(cv.width, Math.ceil((W - ox) / z) + 1), sy1 = Math.min(cv.height, Math.ceil((H - oy) / z) + 1);
  if (sx1 <= sx0 || sy1 <= sy0) return;
  ctx.drawImage(cv, sx0, sy0, sx1 - sx0, sy1 - sy0, ox + sx0 * z, oy + sy0 * z, (sx1 - sx0) * z, (sy1 - sy0) * z);
}
function autoQuality(raw) { // baisse la résolution si l'image saccade, la remonte quand tout va bien
  if (raw > 0.25 || document.hidden) return; ftAvg += (raw * 1000 - ftAvg) * 0.06; qT += raw; qHold += raw; if (qT < 1.5) return;
  const base = Math.min(2, window.devicePixelRatio || 1);
  if (ftAvg > 27 && base * quality > 0.62 && ++qSlow < 2) { qT = 0; return; }
  if (ftAvg <= 27) qSlow = 0;
  if (ftAvg > 27 && base * quality > 0.62) { qSlow = 0; quality = Math.max(0.62 / base, quality - 0.25); if (qHold < qWait + 6) qWait = Math.min(180, qWait * 2); qT = 0; qHold = 0; ftAvg = 16; resize(); }
  else if (ftAvg < 19 && quality < 1 && qHold > qWait) { quality = Math.min(1, quality + 0.25); qT = 0; qHold = 0; ftAvg = 16; resize(); }
}
function buildTerrain() {
  farDirty = true;
  const season = curSeason();
  if (!terrainCanvas) { terrainCanvas = document.createElement('canvas'); terrainCanvas.width = (N * HW * 2 + 80) * NET; terrainCanvas.height = (N * HH * 2 + 140) * NET; }
  const g = terrainCanvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, terrainCanvas.width, terrainCanvas.height); g.scale(NET, NET);
  const cols = TERRAIN_COL[season], r = mulberry(S.seed + 3);
  const roads = new Set(S.buildings.filter(b => B[b.t].road).map(b => b.y * N + b.x));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = tiles[y * N + x], [X, Y] = iso(x, y), hz = hgt ? hgt[y * N + x] : 0, cx = X + TOX, cy = Y + TOY - hz * LH;
    let col = roads.has(y * N + x) ? (season === 'hiver' ? '#b9aa94' : '#b08d5e') : cols[t];
    const j = (0.94 + r() * 0.1) * (tint && t !== T.WATER ? tint[y * N + x] : 1);
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + HW, cy + HH); g.lineTo(cx, cy + HH * 2); g.lineTo(cx - HW, cy + HH); g.closePath();
    g.fillStyle = shade(col.startsWith('#') ? col : '#888888', j); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.035)'; g.lineWidth = 1; g.stroke();
    if (hz) { // falaises vers les voisins plus bas
      const hl = y < N - 1 ? hgt[(y + 1) * N + x] : 0, hr = x < N - 1 ? hgt[y * N + x + 1] : 0, rock = t === T.ROCK, wtr = season === 'hiver';
      if (hz > hl) { const d = (hz - hl) * LH; poly(g, [[cx - HW, cy + HH], [cx, cy + HH * 2], [cx, cy + HH * 2 + d], [cx - HW, cy + HH + d]], rock ? '#7d786c' : wtr ? '#9c8f80' : '#86663f'); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(cx - HW * 0.6, cy + HH * 1.4 + d * 0.45, 5, 1.5); poly(g, [[cx - HW, cy + HH], [cx, cy + HH * 2], [cx, cy + HH * 2 + 2.5], [cx - HW, cy + HH + 2.5]], shade(col.startsWith('#') ? col : '#888888', 0.8)); }
      if (hz > hr) { const d = (hz - hr) * LH; poly(g, [[cx, cy + HH * 2], [cx + HW, cy + HH], [cx + HW, cy + HH + d], [cx, cy + HH * 2 + d]], rock ? '#656157' : wtr ? '#84786a' : '#6a4f30'); poly(g, [[cx, cy + HH * 2], [cx + HW, cy + HH], [cx + HW, cy + HH + 2.5], [cx, cy + HH * 2 + 2.5]], shade(col.startsWith('#') ? col : '#888888', 0.66)); }
    }
    if (hz && tint) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + HW, cy + HH); g.lineTo(cx, cy + HH * 2); g.lineTo(cx - HW, cy + HH); g.closePath(); g.fillStyle = `rgba(255,255,220,${Math.min(0.2, hz * 0.045)})`; g.fill(); }
    if (t === T.MEADOW && season !== 'hiver') { for (let k = 0; k < 4; k++) { g.fillStyle = ['#f4e36b', '#ffffff', '#e889a8'][k % 3]; g.fillRect(cx - 14 + r() * 28, cy + 8 + r() * 16, 2, 2); } }
    if (t === T.WATER && tint) { let land = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const tt = getT(x + dx, y + dy); if (tt >= 0 && tt !== T.WATER) land++; } if (land) { g.fillStyle = 'rgba(190,230,240,.22)'; g.fill(); } else if (getT(x + 2, y) === T.WATER && getT(x - 2, y) === T.WATER && getT(x, y + 2) === T.WATER && getT(x, y - 2) === T.WATER) { g.fillStyle = 'rgba(10,30,70,.16)'; g.fill(); } }
    if (t === T.MARSH) { g.fillStyle = season === 'hiver' ? 'rgba(150,180,195,.5)' : 'rgba(60,95,110,.45)'; for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(cx - 9 + r() * 18, cy + 9 + r() * 14, 5 + r() * 4, 2 + r() * 1.5, 0, 0, 7); g.fill(); } }
    if (deco && deco[y * N + x] && !occ[y * N + x] && !roads.has(y * N + x)) drawDeco(g, deco[y * N + x], cx, cy + HH, season, r);
    { const th = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0, wtr = season === 'hiver', ux = cx - 12 + (th >> 3) % 24, uy = cy + 8 + (th >> 9) % 16;
      if (t === T.WATER && !wtr && !roads.has(y * N + x) && th % 9 === 0 && (getT(x + 1, y) !== T.WATER || getT(x - 1, y) !== T.WATER || getT(x, y + 1) !== T.WATER || getT(x, y - 1) !== T.WATER)) { g.fillStyle = '#4f9a58'; g.beginPath(); g.ellipse(ux, uy, 4, 2.2, 0, 0.5, 6.2); g.lineTo(ux, uy); g.fill(); if (th % 2) { g.fillStyle = '#ffd0e6'; g.beginPath(); g.arc(ux + 1, uy - 1, 1.3, 0, 7); g.fill(); } }
      else if (t === T.FOREST) { g.fillStyle = wtr ? 'rgba(120,140,150,.18)' : 'rgba(30,60,20,.2)'; g.beginPath(); g.ellipse(cx, cy + HH, 20, 9, 0, 0, 7); g.fill(); if (!wtr && th % 7 === 0) { g.fillStyle = '#f2ece0'; g.fillRect(ux, uy - 3, 1.4, 3); g.fillStyle = '#c8372b'; g.beginPath(); g.ellipse(ux + 0.7, uy - 3, 2.4, 1.6, 0, Math.PI, 0); g.fill(); } else if (th % 11 === 0) { g.fillStyle = '#6b4a2c'; g.fillRect(ux - 4, uy, 9, 2.4); g.fillStyle = '#d7b07a'; g.beginPath(); g.ellipse(ux + 5, uy + 1.2, 1, 1.3, 0, 0, 7); g.fill(); } }
      else if (t === T.ROCK && (wtr || hz >= 4)) { g.fillStyle = 'rgba(245,248,252,.8)'; g.beginPath(); g.moveTo(cx, cy + 3); g.lineTo(cx + HW * 0.75, cy + HH); g.lineTo(cx, cy + HH * 2 - 3); g.lineTo(cx - HW * 0.75, cy + HH); g.closePath(); g.fill(); }
      else if (t === T.SAND && th % 5 === 0) { g.fillStyle = th % 2 ? '#b9a67a' : '#f3ead2'; g.beginPath(); g.ellipse(ux, uy, 1.8, 1.1, 0, 0, 7); g.fill(); }
      else if ((t === T.GRASS || t === T.MEADOW) && !wtr && !roads.has(y * N + x) && th % 3 === 0) { g.strokeStyle = t === T.GRASS ? 'rgba(40,90,25,.45)' : 'rgba(70,120,30,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ux - 2, uy); g.lineTo(ux - 3, uy - 4); g.moveTo(ux, uy); g.lineTo(ux, uy - 5); g.moveTo(ux + 2, uy); g.lineTo(ux + 3.5, uy - 4); g.stroke(); }
    }
    if (t === T.GRASS && r() > 0.8) { g.fillStyle = 'rgba(40,80,20,.25)'; g.fillRect(cx - 10 + r() * 20, cy + 10 + r() * 12, 1.5, 3); }
    if (roads.has(y * N + x)) {
      if (t === T.WATER) { g.fillStyle = cols[3]; g.fill(); g.save(); g.translate(cx, cy);
        poly(g, [P(0.12, -0.05, 0), P(0.88, -0.05, 0), P(0.88, 1.05, 0), P(0.12, 1.05, 0)], '#8a6440');
        g.strokeStyle = 'rgba(55,35,18,.55)'; g.lineWidth = 1; for (let k = 1; k < 7; k++) { const a = P(0.12, -0.05 + k * 0.157, 0), b2 = P(0.88, -0.05 + k * 0.157, 0); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
        g.strokeStyle = '#5a3d22'; g.lineWidth = 1.6; for (const u of [0.14, 0.86]) { const a = P(u, -0.05, 4), b2 = P(u, 1.05, 4); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
        g.restore(); }
      else { g.fillStyle = 'rgba(70,50,30,.25)'; for (let k = 0; k < 3; k++) g.fillRect(cx - 8 + r() * 16, cy + 10 + r() * 12, 2, 1.5); }
    }
  }
  // champs des fermes
  const crop = { printemps: '#8dbb4f', ete: '#d8bf4a', automne: '#c99a3a', hiver: '#e3e8ea' }[season];
  for (const f of S.buildings.filter(b => b.t === 'ferme')) {
    g.save(); const [X, Y] = iso(f.x, f.y); g.translate(X + TOX, Y + TOY - tileH(f.x, f.y));
    poly(g, [P(0.05, 0.05, 0), P(1.95, 0.05, 0), P(1.95, 1.95, 0), P(0.05, 1.95, 0)], season === 'hiver' ? '#cfc9bd' : '#8a6a42');
    for (let k = 0; k < 8; k++) { const v = 0.15 + k * 0.22; poly(g, [P(0.1, v, 0), P(1.9, v, 0), P(1.9, v + 0.12, 0), P(0.1, v + 0.12, 0)], crop); }
    g.restore();
  }
  // bord de la carte (falaise)
  g.fillStyle = 'rgba(60,40,25,.9)';
  for (let x = 0; x < N; x++) { const [X, Y] = iso(x, N - 1); poly(g, [[X + TOX - HW, Y + TOY + HH], [X + TOX, Y + TOY + 2 * HH], [X + TOX, Y + TOY + 2 * HH + 14], [X + TOX - HW, Y + TOY + HH + 14]], '#5c4330'); }
  for (let y = 0; y < N; y++) { const [X, Y] = iso(N - 1, y); poly(g, [[X + TOX, Y + TOY + 2 * HH], [X + TOX + HW, Y + TOY + HH], [X + TOX + HW, Y + TOY + HH + 14], [X + TOX, Y + TOY + 2 * HH + 14]], '#46321f'); }
  terrainSeason = season; terrainDirty = false; fogDirty = true; buildMini();
}
/* mini-carte */
const MINI_COL = { 0: '#7fae4c', 1: '#3f7a35', 2: '#8f8b80', 3: '#3f7fa8', 4: '#9cc356', 5: '#d8c48e', 6: '#5f7f5c' };
let miniBase = null, miniDirty = false;
function buildMini() {
  const cvm = $('#mini'); if (!cvm) return; const w = N * 4, h = N * 2 + 2; cvm.width = w; cvm.height = h; cvm.style.width = Math.round(w * 168 / (84 * 4) * (84 / N)) + 'px';
  if (!miniBase) miniBase = document.createElement('canvas'); miniBase.width = w; miniBase.height = h; const g = miniBase.getContext('2d');
  const winter = curSeason() === 'hiver';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const id = occ[y * N + x], bd = id && bById.get(id), t = tiles[y * N + x];
    g.fillStyle = bd ? (B[bd.t].road ? '#c9a878' : B[bd.t].wallT ? '#5a4a3a' : bd.t === 'manoir' ? '#ffd76a' : '#b5402c') : siteAt.has(y * N + x) ? '#ffe08a' : winter && t !== T.WATER && t !== T.FOREST ? '#dfe6e8' : MINI_COL[t];
    const blk = blockAt.get(y * N + x); if (blk && !blk.free) g.fillStyle = blk.den ? '#3a2a2a' : NEIGHBORS[blk.hamlet.nb].color;
    if (seen && !seen[y * N + x]) g.fillStyle = '#8d9aab';
    g.fillRect((x - y) * 2 + w / 2 - 2, x + y, 4, 2.2);
    if (hgt && hgt[y * N + x] && !(seen && !seen[y * N + x])) { g.fillStyle = `rgba(255,255,255,${hgt[y * N + x] * 0.07})`; g.fillRect((x - y) * 2 + w / 2 - 2, x + y, 4, 2.2); }
  }
}
function drawMini() {
  const cvm = $('#mini'); if (!cvm || !miniBase) return; if (miniDirty) { miniDirty = false; buildMini(); } const g = cvm.getContext('2d'); g.clearRect(0, 0, cvm.width, cvm.height); g.drawImage(miniBase, 0, 0);
  const pt = (sx, sy) => { const [wx, wy] = s2w(sx, sy); return [(wx - wy) * 2 + cvm.width / 2, wx + wy]; };
  const a = pt(0, 0), b = pt(W, 0), c = pt(W, H), d = pt(0, H);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.stroke();
  if (S && !S.demo) for (const e of villagers) if (e.v.job === EXPLO) { const px = (e.x - e.y) * 2 + cvm.width / 2, py = e.x + e.y; g.fillStyle = '#ffd24a'; g.strokeStyle = '#10161e'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 5, 0, 7); g.fill(); g.stroke(); }
}
{ const cvm = $('#mini'); if (cvm) { const go = e => { const r = cvm.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width * cvm.width - cvm.width / 2, my = (e.clientY - r.top) / r.height * cvm.height; const wx = (my + mx / 2) / 2, wy = (my - mx / 2) / 2; const [X, Y] = iso(wx, wy); cam.x = X; cam.y = Y; clampCam(); }; let down = false; cvm.addEventListener('pointerdown', e => { down = true; cvm.setPointerCapture(e.pointerId); go(e); }); cvm.addEventListener('pointermove', e => { if (down) go(e); }); cvm.addEventListener('pointerup', () => down = false); } }

/* ------------------------- temps & saisons ------------------------- */
function curSeason() { return SEASONS[Math.floor((S.day - 1) / SEASON_DAYS) % 4]; }
function dayFrac() { return S.time % 1; }
function isNight() { const f = dayFrac(); return f > 0.8 || f < 0.2; }
function darkness() {
  const f = dayFrac();
  if (f >= 0.28 && f <= 0.72) return 0;
  if (f > 0.72 && f < 0.84) return (f - 0.72) / 0.12;
  if (f >= 0.16 && f < 0.28) return 1 - (f - 0.16) / 0.12;
  return 1;
}
function year() { return Math.floor((S.day - 1) / (SEASON_DAYS * 4)) + 1; }

/* ------------------------- bâtiments ------------------------- */
function canPlace(id, x, y, silent, ignoreId) {
  const b = B[id], s = b.size;
  for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) {
    const t = getT(x + dx, y + dy);
    if (t < 0) return 'Hors de la carte';
    if (!isSeen(x + dx, y + dy)) return 'Zone inexplorée : envoyez un explorateur';
    if (hgt && hgt[(y + dy) * N + x + dx] !== hgt[y * N + x]) return 'Terrain trop pentu : il faut un sol plat';
    if (t === T.WATER && !b.road) return 'Impossible sur l\'eau (un chemin y fera un pont)';
    if (t === T.ROCK) return 'Impossible sur les rochers';
    if (t === T.MARSH && !b.road) return 'Sol trop marécageux (un chemin peut le traverser)';
    if (siteAt.has((y + dy) * N + x + dx)) return 'Un lieu ancien se trouve ici';
    if (blockAt.has((y + dy) * N + x + dx)) return blockAt.get((y + dy) * N + x + dx).den ? 'Une tanière de loups occupe ce lieu' : 'Ces terres appartiennent à vos voisins';
    const o = occ[(y + dy) * N + x + dx]; if (o && o !== ignoreId) return 'Emplacement occupé';
  }
  if (b.near) { const n = countNear(x, y, s, b.near.t, b.near.r); if (n === 0) return { [T.FOREST]: 'Doit être près d\'une forêt', [T.ROCK]: 'Doit toucher des rochers', [T.WATER]: 'Doit être au bord de l\'eau' }[b.near.t]; }
  return null;
}
function countNear(x, y, s, t, r) {
  let n = 0; for (let yy = y - r; yy < y + s + r; yy++) for (let xx = x - r; xx < x + s + r; xx++) if (getT(xx, yy) === t) n++; return n;
}
function affordable(cost) { return Object.entries(cost).every(([r, v]) => S.res[r] >= v); }
function isUnlocked(id) { const b = B[id]; if (b.quest) return !!S.unlocked[id]; return S.tier >= b.tier || !!S.unlocked[id]; }
function place(id, x, y, free, rot) {
  const b = B[id]; if (!free) { for (const [r, v] of Object.entries(b.cost)) S.res[r] -= v; }
  let wood = 0;
  for (let dy = 0; dy < b.size; dy++) for (let dx = 0; dx < b.size; dx++) {
    const i = (y + dy) * N + x + dx; if (tiles[i] === T.FOREST) { tiles[i] = T.GRASS; S.cutTiles.push(i); wood += 2; }
  }
  if (wood) S.res.bois += wood;
  const bd = { id: S.nextId++, t: id, x, y, staff: 0, fire: 0 }; if (rot && canRot(id)) bd.rot = 1;
  S.buildings.push(bd); indexBuilding(bd); costGrid = null; reveal(x + b.size / 2, y + b.size / 2, bd.t === 'tour_guet' ? 13 : bd.t === 'manoir' ? 12 : 6 + b.size);
  if (b.workers && !free && !S.demo && !S.flags.hintJobs) { S.flags.hintJobs = true; toast('Ce bâtiment a besoin d\'ouvriers : ouvrez <b>Travail</b> (touche T) pour y affecter des villageois.', 'gold'); }
  if (!free) S.stats.built++;
  terrainDirty = true; if (!free) { sfx('build'); puff(x + b.size / 2, y + b.size / 2, 10); }
  recompute();
  return bd;
}
let buildRot = 0;
function canRot(id) { const b = B[id]; return !b.road && !b.wallT; }
function blitB(sp, sx, sy, flip) { if (flip) { ctx.save(); ctx.translate(sx, sy); ctx.scale(-cam.z, cam.z); ctx.drawImage(sp.c, -sp.ox, -sp.oy, sp.w, sp.h); ctx.restore(); } else ctx.drawImage(sp.c, sx - sp.ox * cam.z, sy - sp.oy * cam.z, sp.w * cam.z, sp.h * cam.z); }
function rotateBuilding(bd) { if (!canRot(bd.t)) return; bd.rot = bd.rot ? 0 : 1; costGrid = null; sfx('click'); puff(bd.x + B[bd.t].size / 2, bd.y + B[bd.t].size / 2, 5); }
function moveBuilding(bd, x, y, rot) {
  if (rot != null && canRot(bd.t)) bd.rot = rot ? 1 : 0;
  const b = B[bd.t]; let wood = 0;
  for (let dy = 0; dy < b.size; dy++) for (let dx = 0; dx < b.size; dx++) occ[(bd.y + dy) * N + bd.x + dx] = 0;
  for (let dy = 0; dy < b.size; dy++) for (let dx = 0; dx < b.size; dx++) { const i = (y + dy) * N + x + dx; if (tiles[i] === T.FOREST) { tiles[i] = T.GRASS; S.cutTiles.push(i); wood += 2; } }
  if (wood) S.res.bois += wood;
  puff(bd.x + b.size / 2, bd.y + b.size / 2, 6);
  bd.x = x; bd.y = y; indexBuilding(bd); costGrid = null; terrainDirty = true; reveal(x + b.size / 2, y + b.size / 2, bd.t === 'tour_guet' ? 13 : 6 + b.size);
  for (const e of villagers) { if (e.inside === bd.id && e.hidden) { const [dx, dy] = doorPt(bd); e.x = dx; e.y = dy; } else if (!e.hidden && e.x >= x && e.x < x + b.size && e.y >= y && e.y < y + b.size && !b.road && !b.walk) { const [dx, dy] = doorPt(bd); e.x = dx; e.y = dy; e.path = []; } }
  puff(x + b.size / 2, y + b.size / 2, 10); sfx('build'); recompute();
}
function indexBuilding(bd) { const s = B[bd.t].size; bById.set(bd.id, bd); for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) occ[(bd.y + dy) * N + bd.x + dx] = bd.id; }
function removeBuilding(bd, refund) {
  const b = B[bd.t]; if (bd.t === 'manoir') return;
  if (refund) for (const [r, v] of Object.entries(b.cost)) S.res[r] += Math.floor(v / 2);
  for (let dy = 0; dy < b.size; dy++) for (let dx = 0; dx < b.size; dx++) occ[(bd.y + dy) * N + bd.x + dx] = 0;
  S.buildings = S.buildings.filter(o => o !== bd); bById.delete(bd.id); costGrid = null;
  if (selected === bd.id) { selected = null; renderInfo(); }
  terrainDirty = true; recompute();
}
function countB(id) { let n = 0; for (const b of S.buildings) if (b.t === id) n++; return n; }

function recompute() {
  let housing = 0, need = 0, def = 0, storage = 200, boost = 0, tax = 0, trade = 0, wallsDef = 0;
  for (const bd of S.buildings) {
    const b = B[bd.t]; housing += b.housing || 0; need += b.workers || 0; storage += b.storage || 0;
    tax += b.tax || 0; trade += b.trade || 0;
    if (b.wallT) wallsDef += b.defense;
  }
  // affectation du travail : nourriture d'abord
  const avail = syncJobs();
  for (const bd of S.buildings) {
    const b = B[bd.t]; const st = b.workers ? bd.staff / b.workers : 1;
    if (b.defense && !b.wallT) def += b.defense * st;
    if (b.boost) boost += b.boost * st;
  }
  def += Math.min(wallsDef, 60 + S.pop.length * 0.4);
  for (const k in S.relations) if (S.relations[k] >= 70) def += 10;
  def += S.renom / 15;
  for (const d of dens) if (denState(d) === 'tamed') def += 5;
  if (S.buffs.some(b => b.id === 'benediction')) def *= 1.2;
  derived = { housing, workersNeeded: need, defense: Math.round(def), storage, boost: Math.min(boost, 0.3), tax, trade: Math.min(trade, 0.3), unemployed: avail };
  assignJobs();
}
function prio(bd) { const b = B[bd.t]; if (b.prod && b.prod.nourriture) return 0 + bd.id * 1e-6; if (b.soldiers) return 2 + bd.id * 1e-6; return 1 + bd.id * 1e-6; }

/* ------------------------- économie ------------------------- */
function buffActive(id) { return S.buffs.some(b => b.id === id); }
function nearFactor(bd) { const b = B[bd.t]; if (!b.near) return 1; const n = countNear(bd.x, bd.y, b.size, b.near.t, b.near.r); return clamp(0.35 + 0.65 * n / b.near.full, 0.35, 1.25); }
function economy(dd) {
  const season = curSeason(), pop = S.pop.length;
  const r = { bois: 0, pierre: 0, nourriture: 0, or: 0, fer: 0, cristaux: 0 };
  let mult = 1 + derived.boost + (buffActive('inspiration') ? 0.25 : 0) - (buffActive('peste') ? 0.3 : 0);
  mult *= 0.75 + S.bonheur / 200;
  let bonusBon = 0;
  for (const bd of S.buildings) {
    const b = B[bd.t], st = b.workers ? bd.staff / b.workers : 1;
    if (bd.fire > 0) continue;
    if (b.bonheur) bonusBon += b.bonheur * (b.workers ? 0.4 + 0.6 * st : 1) * (bd.t === 'lanterne' ? (isNight() ? 1.5 : 0.5) : 1);
    if (!b.prod || st === 0) continue;
    let canRun = true;
    if (b.cons) for (const [k, v] of Object.entries(b.cons)) if (S.res[k] < v * dd * st) canRun = false;
    if (!canRun) continue;
    if (b.cons) for (const [k, v] of Object.entries(b.cons)) r[k] -= v * st;
    let f = st * mult * nearFactor(bd) * (b.season ? b.season[season] : 1);
    if (b.prod.nourriture) { if (buffActive('abondance')) f *= 1.5; if (buffActive('secheresse')) f *= 0.5; }
    for (const [k, v] of Object.entries(b.prod)) r[k] += v * f;
  }
  for (const bd of S.buildings) { const b = B[bd.t]; if (b.cons && !b.prod) { const st = b.workers ? bd.staff / b.workers : 1; for (const [k, v] of Object.entries(b.cons)) r[k] -= v * st; } }
  // consommation et impôts
  r.nourriture -= pop * (season === 'hiver' ? 1.25 : 1) * 0.9;
  r.or += pop * 0.28 * (0.5 + S.bonheur / 100) * (1 + derived.tax);
  rates = r;
  for (const k of RES) {
    S.res[k] = Math.max(0, S.res[k] + r[k] * dd);
    if (k !== 'or' && k !== 'cristaux') S.res[k] = Math.min(S.res[k], derived.storage);
  }
  // bonheur
  const starving = S.res.nourriture <= 0.5 && r.nourriture < 0;
  let target = 42 + bonusBon * 22 / Math.max(22, pop) + S.happyMod;
  if (starving) target -= 35; else if (r.nourriture > 0) target += 6;
  if (pop > derived.housing) target -= 15;
  if (buffActive('fete')) target += 15; if (buffActive('benediction')) target += 8; if (buffActive('peste')) target -= 15;
  if (pop < 12) target += 8; // petite communauté soudée
  target = clamp(target, 0, 100);
  S.bonheur += (target - S.bonheur) * Math.min(1, dd * 1.5);
  S.happyMod *= Math.pow(0.82, dd);
  S.targetBonheur = target;
  // croissance
  const room = derived.housing - pop;
  if (room > 0 && !starving && S.bonheur >= 45 && S.res.nourriture > 4) {
    S.growth += dd * (1.2 + S.renom / 30 + (S.bonheur - 45) / 8 + Math.min(room, 10) * 0.15);
    while (S.growth >= 1 && derived.housing > S.pop.length) { S.growth -= 1; addVillager(true); }
  } else S.growth = Math.max(0, S.growth - dd);
  if ((starving || S.bonheur < 18) && pop > 3) {
    S.decline += dd * (starving ? 3 : 1.5);
    while (S.decline >= 1 && S.pop.length > 3) { S.decline -= 1; removeVillager(); }
  } else S.decline = 0;
  // buffs
  S.buffs.forEach(b => b.days -= dd); S.buffs = S.buffs.filter(b => b.days > 0);
}

/* ------------------------- villageois ------------------------- */
// Apparence et routine des personnages principaux
const LOOKS = {
  intendant: { f: false, hair: '#d9d4cc', beard: '#d9d4cc', tool: 'ledger', outfit: 'robe', hat: 'cap', old: true },
  fermiere: { f: true, hair: '#8a3a1e', tool: 'fork', hat: 'straw', size: 1.05, apron: '#e8dcc0' },
  bucheron: { f: false, hair: '#3a2616', beard: '#3a2616', tool: 'axe', size: 1.15, wide: true, hat: 'cap' },
  enfant: { f: true, hair: '#e0a040', size: 0.72, child: true, braids: true },
  marchand: { f: false, hair: '#1e1a18', beard: '#1e1a18', tool: 'pack', size: 1.08, wide: true, hat: 'hood' },
  herboriste: { f: true, hair: '#c49a5a', tool: 'basket', hat: 'hood' },
  soeur: { f: true, outfit: 'robe', hat: 'veil' },
  capitaine: { f: true, hair: '#2a1d14', tool: 'sword', cape: '#8a2f36', armor: true, hat: 'helmet', size: 1.08 },
  barde: { f: false, hair: '#6b4423', tool: 'lute', hat: 'feather' },
  forgeron: { f: false, hair: '#a8471f', beard: '#a8471f', tool: 'hammer', apron: '#4a3a2c', size: 1.15, wide: true },
  naine: { f: true, hair: '#a14b2a', beard: '#a14b2a', tool: 'pick', armor: true, hat: 'helmet', size: 0.82, wide: true },
  mage: { f: true, hair: '#e8e4f0', outfit: 'robe', tool: 'staff', hat: 'wizard' }
};
const firstB = (...ids) => { for (const id of ids) { const l = S.buildings.filter(b => b.t === id); if (l.length) return pick(l); } return null; };
const near = (bd) => bd ? aroundB(bd) : null;
// chaque entrée : [début, fin, () => {target, enter, act, label}]
const ROUTINES = {
  intendant: [[0.25, 0.42, () => ({ bd: manor(), enter: true, label: 'tient les registres du domaine' })], [0.42, 0.66, () => { const b = pick(S.buildings.filter(b => !B[b.t].road && !B[b.t].wallT)); return { pt: near(b), act: 'read', label: `inspecte : ${B[b.t].name.toLowerCase()}` }; }], [0.66, 0.8, () => ({ pt: near(manor()), act: 'read', label: 'relit ses comptes devant le manoir' })]],
  fermiere: [[0.24, 0.5, () => { const f = firstB('ferme'); return f ? { pt: fieldPt(f), act: 'hoe', label: 'travaille aux champs' } : null; }], [0.5, 0.56, () => ({ pt: near(firstB('puits', 'manoir')), act: 'idle', label: 'tire de l\'eau au puits' })], [0.56, 0.72, () => { const f = firstB('ferme'); return f ? { pt: fieldPt(f), act: 'hoe', label: 'travaille aux champs' } : null; }], [0.72, 0.8, () => ({ pt: near(firstB('taverne', 'puits', 'manoir')), act: 'talk', label: 'bavarde après la journée' })]],
  bucheron: [[0.24, 0.72, () => { const b = firstB('bucheron'); const t = b ? nearTile(b, T.FOREST) : anyForest(); return t ? { pt: [t[0] + 0.5, t[1] + 1.2], act: 'chop', label: 'abat un arbre' } : null; }], [0.72, 0.8, () => ({ pt: near(firstB('taverne', 'puits', 'manoir')), act: 'talk', label: 'raconte ses exploits de bûcheron' })]],
  enfant: [[0.27, 0.7, () => cat && Math.random() < 0.5 ? { pt: [cat.x + 0.6, cat.y + 0.6], act: 'play', label: 'court après le chat', run: true } : { pt: wanderPt(near(firstB('puits', 'manoir')), 4), act: 'play', label: 'joue près du puits', run: Math.random() < 0.5 }]],
  marchand: [[0.26, 0.75, () => { const m = firstB('marche'); return m ? { pt: near(m), act: 'talk', label: 'vante sa marchandise' } : { pt: wanderPt(near(manor()), 4), act: 'talk', label: 'cherche des clients' }; }]],
  herboriste: [[0.24, 0.48, () => { const t = anyTile(T.MEADOW) || anyForest(); return t ? { pt: [t[0] + 0.5, t[1] + 0.5], act: 'herb', label: 'cueille des herbes' } : null; }], [0.48, 0.72, () => { const h = firstB('maison', 'maison_pierre'); return { pt: near(h), act: 'idle', label: 'soigne un malade' }; }]],
  soeur: [[0.25, 0.5, () => { const c = firstB('chapelle', 'cathedrale'); return c ? { bd: c, enter: true, label: 'prie à la chapelle' } : { pt: near(manor()), act: 'pray', label: 'prie en plein air' }; }], [0.5, 0.62, () => ({ pt: near(firstB('maison', 'maison_pierre')), act: 'talk', label: 'rend visite aux familles' })], [0.62, 0.78, () => { const c = firstB('chapelle', 'cathedrale'); return { pt: near(c || manor()), act: 'pray', label: 'balaie le parvis' }; }]],
  capitaine: [[0.24, 0.95, () => { const posts = S.buildings.filter(b => ['tour_guet', 'caserne', 'mur', 'palissade', 'porte', 'tour_mage'].includes(b.t)); const p = posts.length ? pick(posts) : manor(); return { pt: near(p), act: 'guard', label: isNight() ? 'monte la garde de nuit' : 'fait sa ronde', torch: true }; }]],
  barde: [[0.3, 0.68, () => ({ pt: wanderPt(near(firstB('marche', 'puits', 'manoir')), 3), act: 'music', label: 'joue pour les passants' })], [0.68, 0.86, () => ({ pt: near(firstB('taverne', 'manoir')), act: 'music', label: 'chante à la taverne' })]],
  forgeron: [[0.25, 0.72, () => { const f = firstB('forge'); return f ? { pt: near(f), act: 'hammer', label: 'martèle le fer' } : { pt: near(manor()), act: 'hammer', label: 'répare des outils' }; }], [0.72, 0.8, () => ({ pt: near(firstB('taverne', 'puits', 'manoir')), act: 'talk', label: 'boit une chope' })]],
  naine: [[0.25, 0.72, () => { const c = firstB('mine_fer', 'carriere'); return c ? { pt: near(c), act: 'pick', label: 'juge la pierre d\'un œil expert' } : null; }], [0.72, 0.84, () => ({ pt: near(firstB('taverne', 'manoir')), act: 'talk', label: 'critique la bière locale' })]],
  mage: [[0.3, 0.9, () => { const t = firstB('tour_mage'); return t ? (dayFrac() > 0.75 ? { pt: near(t), act: 'magic', label: 'observe les astres' } : { bd: t, enter: true, label: 'étudie ses grimoires' }) : { pt: near(manor()), act: 'magic', label: 'médite' }; }]]
};
const JOB_ACT = { ferme: ['hoe', 'travaille aux champs'], bucheron: ['chop', 'coupe du bois'], carriere: ['pick', 'taille la pierre'], mine_fer: ['pick', 'creuse la mine'], peche: ['fish', 'pêche'], forge: ['hammer', 'forge'], tour_guet: ['guard', 'monte la garde'], caserne: ['guard', 's\'entraîne'], marche: ['talk', 'tient un étal'] };
const JOB_TOOL = { ferme: 'fork', bucheron: 'axe', carriere: 'pick', mine_fer: 'pick', peche: 'rod', forge: 'hammer', tour_guet: 'spear', caserne: 'spear', chateau: 'spear' };
const CARRY = { bucheron: 'log', carriere: 'stone', mine_fer: 'ore', ferme: 'sheaf', peche: 'fish', boulangerie: 'bread' };

function addVillager(walkIn, charId) {
  const f = charId && LOOKS[charId] ? LOOKS[charId].f : Math.random() < 0.5;
  const v = { id: S.nextVid++, name: pick(f ? RUM.noms.femmes : RUM.noms.hommes), f, char: charId || null, look: Math.random() * 1e6 | 0 };
  S.pop.push(v); recompute();
  const e = spawnEntity(v, walkIn);
  if (walkIn && !charId && S.pop.length > 8 && Math.random() < 0.15) toast(`${v.name} s'installe à Val-Clair.`);
  return e;
}
function removeVillager() {
  const idx = S.pop.findIndex(p => !p.char); if (idx < 0) return;
  const v = S.pop.splice(idx, 1)[0]; const e = villagers.find(e => e.v === v);
  if (e) { e.hidden = false; e.state = 'leave'; e.path = findPath(e.x, e.y, ...edgePoint()) || [edgePoint()]; }
  toast(`${v.name} quitte Val-Clair, découragé${v.f ? 'e' : ''}.`, 'bad'); recompute();
}
let reach = null;
function reachable(x, y) { // peut-on venir à pied depuis le manoir ?
  if (!costGrid) { buildCost(); reach = null; }
  if (!reach) {
    reach = new Uint8Array(N * N); const m = manor(); if (!m) return true; const [sx, sy] = doorTile(m), st = [sy * N + sx]; reach[st[0]] = 1;
    while (st.length) { const i = st.pop(), cx = i % N, cy = i / N | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (!inMap(nx, ny)) continue; const ni = ny * N + nx; if (reach[ni] || !(costGrid[ni] < 50)) continue; reach[ni] = 1; st.push(ni); } }
  }
  return inMap(x, y) && !!reach[y * N + x];
}
function edgePoint() {
  for (let k = 0; k < 80; k++) { const side = k % 4, p = 3 + Math.random() * (N - 6) | 0; const x = side === 0 ? N - 1 : side === 2 ? 0 : p, y = side === 1 ? N - 1 : side === 3 ? 0 : p; if (tileCost(x, y) <= 1.7 && reachable(x, y)) return [x + 0.5, y + 0.5]; }
  for (let k = 0; k < 40; k++) { const side = k % 2, p = 4 + Math.random() * (N - 8); const x = side ? Math.floor(p) : N - 1, y = side ? N - 1 : Math.floor(p); if (tileCost(x, y) <= 1.6) return [x + 0.5, y + 0.5]; }
  return [N / 2, N - 0.5];
}
function homeOf(v) { return v._home ? bById.get(v._home) : null; }
function assignJobs() {
  const homes = S.buildings.filter(b => B[b.t].housing); let hi = 0, cap = 0;
  S.pop.forEach(v => {
    while (hi < homes.length && cap >= B[homes[hi].t].housing) { hi++; cap = 0; }
    v._home = hi < homes.length ? homes[hi].id : null; cap++;
  });
}
function townRadius() { const m = manor(); let r = 6; if (m) for (const b of S.buildings) if (!B[b.t].road && !B[b.t].wallT) r = Math.max(r, Math.hypot(b.x - m.x, b.y - m.y)); return Math.min(r, 30); }
function arrivalPoint() { // les nouveaux venus débouchent aux abords de la ville, pas au bout de la vallée
  const m = manor(); if (!m) return edgePoint(); const R = townRadius() + 5;
  for (let k = 0; k < 80; k++) { const a = Math.random() * 6.283, d = R + Math.random() * 3 - (k > 40 ? (k - 40) * 0.2 : 0), x = Math.floor(m.x + 1 + Math.cos(a) * d), y = Math.floor(m.y + 1 + Math.sin(a) * d); if (inMap(x, y) && tileCost(x, y) <= 1.7 && reachable(x, y)) return [x + 0.5, y + 0.5]; }
  return doorPt(m);
}
function spawnEntity(v, walkIn) {
  const h = homeOf(v); let x, y;
  if (walkIn) [x, y] = arrivalPoint(); else if (h) [x, y] = doorPt(h); else { x = N / 2; y = N / 2 + 2; }
  const e = { v, x, y, path: [], wait: Math.random() * 2, hidden: false, phase: Math.random() * 6, torch: Math.random() < 0.35, off: [(Math.random() - 0.5) * 0.36, (Math.random() - 0.5) * 0.36] };
  villagers.push(e); return e;
}
function bCenter(bd) { const s = B[bd.t].size; return [bd.x + s / 2, bd.y + s / 2]; }

/* --- carte des coûts de déplacement et recherche de chemin --- */
let costGrid = null;
function buildCost() {
  costGrid = new Float32Array(N * N); reach = null;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, t = tiles[i]; let c = t === T.WATER ? Infinity : t === T.ROCK ? 4 : t === T.FOREST ? 1.7 : t === T.SAND ? 1.2 : t === T.MARSH ? 2.6 : 1;
    const id = occ[i]; const bl = blockAt.get(i); if (bl && !bl.free) c = Infinity;
    if (id) { const bd = bById.get(id), b = bd && B[bd.t]; if (!b) c = Infinity; else if (b.road) c = 0.55; else if (b.walk) c = 0.8; else if (bd.t === 'ferme' && !(x === bd.x && y === bd.y)) c = 1.3; else if (b.special === 'jardin' || b.special === 'lanterne') c = 1.5; else if (b.wallT) c = 60; else c = Infinity; }
    costGrid[i] = c;
  }
}
function tileCost(x, y) { if (!inMap(x, y)) return Infinity; if (!costGrid) buildCost(); return costGrid[y * N + x]; }
function findPath(sx, sy, tx, ty) {
  if (!costGrid) buildCost();
  const s0 = Math.floor(sx), s1 = Math.floor(sy); let t0 = Math.floor(tx), t1 = Math.floor(ty);
  if (!inMap(t0, t1)) return null;
  if (!isFinite(costGrid[t1 * N + t0])) return null;
  const start = clamp(s1, 0, N - 1) * N + clamp(s0, 0, N - 1), goal = t1 * N + t0;
  if (start === goal) return [[tx, ty]];
  const g = new Float32Array(N * N).fill(Infinity), from = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
  const heap = []; const push = (i, f) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break;[heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (; ;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break;[heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const h = i => { const dx = Math.abs(i % N - t0), dy = Math.abs((i / N | 0) - t1); return (Math.max(dx, dy) + 0.414 * Math.min(dx, dy)) * 0.55; };
  g[start] = 0; push(start, h(start)); let n = 0;
  while (heap.length && n++ < 30000) {
    const [, cur] = pop(); if (closed[cur]) continue; closed[cur] = 1; if (cur === goal) break;
    const cx = cur % N, cy = cur / N | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (!inMap(nx, ny)) continue;
      const ni = ny * N + nx; let c = costGrid[ni]; if (!isFinite(c) || closed[ni]) continue;
      if (dx && dy) { if (!isFinite(costGrid[cy * N + nx]) || !isFinite(costGrid[ny * N + cx])) continue; c *= 1.414; }
      const ng = g[cur] + c; if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; push(ni, ng + h(ni)); }
    }
  }
  if (from[goal] < 0) return null;
  const pts = []; for (let i = goal; i !== start && i >= 0; i = from[i]) pts.push([i % N + 0.5, (i / N | 0) + 0.5]);
  pts.reverse(); pts[pts.length - 1] = [tx, ty];
  // lissage : on saute les points intermédiaires alignés
  const out = []; for (let k = 0; k < pts.length; k++) { if (k > 0 && k < pts.length - 1) { const a = out[out.length - 1] || [sx, sy], b = pts[k + 1]; if (Math.abs((pts[k][0] - a[0]) * (b[1] - a[1]) - (pts[k][1] - a[1]) * (b[0] - a[0])) < 0.01) continue; } out.push(pts[k]); }
  return out;
}
// Case libre devant un bâtiment (porte), ou n'importe quelle case libre autour
function doorTile(bd) {
  const s = B[bd.t].size, c = Math.floor(s / 2);
  const cand = bd.rot ? [[bd.x + s, bd.y + c], [bd.x + c, bd.y + s], [bd.x - 1, bd.y + c], [bd.x + c, bd.y - 1]] : [[bd.x + c, bd.y + s], [bd.x + s, bd.y + c], [bd.x + c, bd.y - 1], [bd.x - 1, bd.y + c]];
  for (let k = 0; k < s; k++) cand.push([bd.x + k, bd.y + s], [bd.x + s, bd.y + k], [bd.x + k, bd.y - 1], [bd.x - 1, bd.y + k]);
  for (const [x, y] of cand) if (tileCost(x, y) < 20) return [x, y];
  return [bd.x + c, bd.y + s];
}
function doorPt(bd) { const [x, y] = doorTile(bd); return [x + 0.5, y + 0.3]; }
function bDoor(bd) { return doorPt(bd); }
function aroundB(bd) { // un point libre autour du bâtiment, côté visible de préférence
  const s = B[bd.t].size, list = [];
  for (let k = -1; k <= s; k++) list.push([bd.x + k, bd.y + s], [bd.x + s, bd.y + k]);
  const ok = list.filter(([x, y]) => tileCost(x, y) < 3); const [x, y] = ok.length ? pick(ok) : doorTile(bd);
  return [x + 0.3 + Math.random() * 0.4, y + 0.3 + Math.random() * 0.4];
}
function fieldPt(f) { const cells = [[1, 0], [0, 1], [1, 1]]; const [dx, dy] = pick(cells); return [f.x + dx + 0.2 + Math.random() * 0.6, f.y + dy + 0.2 + Math.random() * 0.6]; }
function wanderPt(c, r) { for (let k = 0; k < 10; k++) { const x = c[0] + (Math.random() - 0.5) * r * 2, y = c[1] + (Math.random() - 0.5) * r * 2; if (tileCost(Math.floor(x), Math.floor(y)) < 3) return [x, y]; } return c; }
function anyTile(t) { const m = manor(); const list = []; for (let y = Math.max(0, m.y - 12); y < Math.min(N, m.y + 14); y++) for (let x = Math.max(0, m.x - 12); x < Math.min(N, m.x + 14); x++) if (tiles[y * N + x] === t && !occ[y * N + x]) list.push([x, y]); return list.length ? pick(list) : null; }
function anyForest() { return anyTile(T.FOREST); }
function onRoad(x, y) { const i = Math.floor(y) * N + Math.floor(x); const id = occ[i]; return id && bById.get(id) && B[bById.get(id).t].road; }
function nearTile(bd, t) { const b = B[bd.t]; const r = b.near ? b.near.r : 2; const list = []; for (let y = bd.y - r; y < bd.y + b.size + r; y++) for (let x = bd.x - r; x < bd.x + b.size + r; x++) if (getT(x, y) === t && !occ[y * N + x]) list.push([x, y]); return list.length ? pick(list) : null; }

function routineTarget(e) {
  const v = e.v, f = dayFrac(), home = homeOf(v), work = v._work ? bById.get(v._work) : null;
  e.tool = null;
  if (v.char && ROUTINES[v.char]) {
    for (const [a, b, fn] of ROUTINES[v.char]) if (f >= a && f < b) { const r = fn(); if (r) return r; }
    return home ? { bd: home, enter: true, label: 'est rentré' + (LOOKS[v.char] && LOOKS[v.char].f ? 'e' : '') + ' chez soi' } : { pt: near(manor()), act: 'idle', label: 'se repose' };
  }
  const night = f > 0.79 || f < 0.24, evening = f > 0.7 && !night, lunch = f > 0.5 && f < 0.54;
  const kid = isKid(e);
  if (v.job === EXPLO) return { pt: [e.hidden && e.inside && bById.get(e.inside) ? doorPt(bById.get(e.inside))[0] : e.x, e.hidden && e.inside && bById.get(e.inside) ? doorPt(bById.get(e.inside))[1] : e.y], exact: true, act: 'idle', label: night ? 'bivouaque en attendant le jour' : 'attend une destination' };
  if (night) return home ? { bd: home, enter: true, label: 'dort' } : { pt: near(manor()), act: 'idle', label: 'cherche un toit' };
  if (kid) return Math.random() < 0.15 && home ? { bd: home, enter: true, label: 'rentre goûter' } : { pt: wanderPt(home ? doorPt(home) : near(manor()), 4), act: 'play', label: 'joue', run: Math.random() < 0.4 };
  if (evening && Math.random() < 0.45) { const p = firstB('taverne', 'marche', 'puits', 'manoir'); if (work) e.carry = CARRY[work.t] || null; return { pt: wanderPt(near(p), 1.2), act: 'talk', label: 'bavarde entre voisins' }; }
  if (evening && home) { if (work) e.carry = CARRY[work.t] || null; return { bd: home, enter: true, label: 'rentre à la maison' }; }
  if (work) {
    const b = B[work.t]; e.tool = JOB_TOOL[work.t] || null; e.carry = null;
    if (lunch && Math.random() < 0.5) return { pt: wanderPt(near(firstB('puits', 'marche', 'manoir')), 1.2), act: 'talk', label: 'casse la croûte' };
    const [act, label] = JOB_ACT[work.t] || ['idle', `travaille : ${b.name.toLowerCase()}`];
    if (work.t === 'bucheron' && Math.random() < 0.75) { const t = nearTile(work, T.FOREST); if (t) return { pt: [t[0] + 0.5, t[1] + 1.15], act: 'chop', label }; }
    if (work.t === 'ferme') return { pt: fieldPt(work), act: 'hoe', label };
    if (work.t === 'peche') { const t = nearTile(work, T.WATER); if (t) { const p = [[t[0] + 0.5, t[1] - 0.5], [t[0] - 0.5, t[1] + 0.5], [t[0] + 1.5, t[1] + 0.5], [t[0] + 0.5, t[1] + 1.5]].find(([x, y]) => tileCost(Math.floor(x), Math.floor(y)) < 3); if (p) return { pt: p, act: 'fish', label, face: t }; } }
    if (['carriere', 'mine_fer'].includes(work.t)) { const t = nearTile(work, T.ROCK); if (t && Math.random() < 0.6) { const p = [[t[0] + 0.5, t[1] + 1.3], [t[0] + 1.3, t[1] + 0.5]].find(([x, y]) => tileCost(Math.floor(x), Math.floor(y)) < 3); if (p) return { pt: p, act: 'pick', label }; } }
    if (JOB_ACT[work.t] && Math.random() < 0.55) return { pt: near(work), act, label };
    return { bd: work, enter: true, label };
  }
  return Math.random() < 0.3 && home ? { bd: home, enter: true, label: 'fait le ménage' } : { pt: wanderPt(near(firstB('marche', 'puits', 'manoir')), 3), act: 'talk', label: 'flâne en ville' };
}
function isKid(e) { return isChild(e.v); }
function updateVillagers(dt) {
  for (const e of villagers) {
    e.phase += dt * (e.run ? 7.5 : 5.5);
    if (e.state === 'leave') { if (!e.path.length || step(e, dt)) e.gone = true; continue; }
    if (e.path.length) { if (step(e, dt)) { e.hidden = !!e.enter; e.enter = false; e.act = e.nextAct; e.wait = e.hidden ? 4 + Math.random() * 6 : 3 + Math.random() * 6; if (e.v.job === EXPLO && !e.hidden) e.wait = 0.5; } if (seen && e.v.job === EXPLO && !e.hidden && !e.state) reveal(e.x, e.y, 5.5); continue; }
    if (e.act === 'chop' && Math.random() < dt * 1.5) effects.push({ k: 'dust', x: e.x - 0.2, y: e.y - 0.6, z: 8, vz: 8, life: 0.6, col: '#c9a26a' });
    if (e.act === 'hammer' && Math.random() < dt * 3) effects.push({ k: 'spark', x: e.x + 0.2, y: e.y, z: 7, life: 0.3 });
    if (e.act === 'music' && Math.random() < dt * 1.2) effects.push({ k: 'note', x: e.x, y: e.y, z: 18, vz: 10, life: 1.6 });
    if (e.act === 'magic' && Math.random() < dt * 4) effects.push({ k: 'magic', x: e.x + (Math.random() - 0.5) * 0.6, y: e.y + (Math.random() - 0.5) * 0.6, z: 6, vz: 12, life: 1 });
    e.wait -= dt; if (e.wait > 0) continue;
    if (followOrder(e)) continue;
    if (S.raidPending) { const h = homeOf(e.v); if (h && !e.hidden && !(e.v.char === 'capitaine')) { walkTo(e, { bd: h, enter: true, run: true, label: 's\'abrite des pillards' }); continue; } }
    const r = routineTarget(e); if (!r) { e.wait = 2; continue; }
    // déjà dans le bon bâtiment ?
    if (r.bd && e.hidden && e.inside === r.bd.id) { e.wait = 3 + Math.random() * 4; e.label = r.label; continue; }
    walkTo(e, r);
  }
  villagers = villagers.filter(e => !e.gone);
}
function walkTo(e, r) {
  const target = r.bd ? doorPt(r.bd) : r.pt; if (!target) { e.wait = 2; return; }
  const from = e.hidden && e.inside && bById.get(e.inside) ? doorPt(bById.get(e.inside)) : [e.x, e.y];
  if (e.hidden) { e.x = from[0]; e.y = from[1]; }
  const tgt = r.bd || r.exact ? target : [target[0] + e.off[0] * 0.5, target[1] + e.off[1] * 0.5];
  const path = findPath(from[0], from[1], tgt[0], tgt[1]);
  if (!path) {
    e.fail = (e.fail || 0) + 1; e.wait = 1 + Math.random() * 2;
    if (e.fail >= 3 && r.bd) { e.x = target[0]; e.y = target[1]; e.hidden = !!r.enter; e.inside = r.enter ? r.bd.id : null; e.fail = 0; e.label = r.label; } // inaccessible (rivière) : on le fait arriver par un autre chemin
    return;
  }
  e.fail = 0;
  e.hidden = false; e.path = path.map((p, k) => k < path.length - 1 ? [p[0] + e.off[0], p[1] + e.off[1]] : p);
  e.enter = !!r.enter; e.inside = r.enter && r.bd ? r.bd.id : null; e.run = !!r.run; e.nextAct = r.enter ? null : (r.act || 'idle'); e.act = null; e.label = r.label; e.lightTorch = !!r.torch;
}
function goTo(e, t, run, enter) { walkTo(e, { pt: t, run, enter }); }
function step(e, dt) {
  const t = e.path[0]; const dx = t[0] - e.x, dy = t[1] - e.y, d = Math.hypot(dx, dy);
  const kidF = isKid(e) || (e.v.char === 'enfant') ? 1.15 : e.v.char === 'intendant' ? 0.8 : 1;
  const sp = (onRoad(e.x, e.y) ? 1.2 : 0.78) * (e.run ? 1.6 : 1) * kidF * dt;
  if (d <= sp) { e.x = t[0]; e.y = t[1]; e.path.shift(); return e.path.length === 0; }
  e.x += dx / d * sp; e.y += dy / d * sp; e.dir = dx - dy; return false;
}
function personLabel(e) {
  const v = e.v, ch = v.char ? CHAR[v.char] : null;
  const who = ch ? `${ch.name} · ${ch.role}` : `${v.name}${isKid(e) ? ' (enfant)' : ''}`;
  return e.label ? `${who} — ${e.label}` : who;
}

/* ------------------------- personnages & scènes ------------------------- */
function check(w) {
  if (!w) return true; const pop = S.pop.length;
  if (w.minPop != null && pop < w.minPop) return false;
  if (w.maxPop != null && pop > w.maxPop) return false;
  if (w.minDay != null && S.day < w.minDay) return false;
  if (w.tier != null && S.tier < w.tier) return false;
  if (w.building && !countB(w.building)) return false;
  if (w.buildingCount) for (const [k, n] of Object.entries(w.buildingCount)) if (countB(k) < n) return false;
  if (w.season && curSeason() !== w.season) return false;
  if (w.night != null && isNight() !== w.night) return false;
  if (w.questDone && !(S.quests[w.questDone] && S.quests[w.questDone].done)) return false;
  if (w.flag && !S.flags[w.flag]) return false;
  if (w.notFlag && S.flags[w.notFlag]) return false;
  if (w.minHappiness != null && S.bonheur < w.minHappiness) return false;
  if (w.maxHappiness != null && S.bonheur > w.maxHappiness) return false;
  if (w.minRes) for (const [k, n] of Object.entries(w.minRes)) if (S.res[k] < n) return false;
  return true;
}
const CHAR = Object.fromEntries(CONTENT.characters.map(c => [c.id, c]));
function checkArrivals() {
  const arrived = [];
  for (const c of CONTENT.characters) {
    if (S.chars[c.id]) continue;
    const w = Object.assign({}, c.when); delete w.night;
    if (!check(w)) continue;
    // donner ce rôle à un villageois anonyme
    let v = S.pop.find(p => !p.char && p.job !== EXPLO) || S.pop.find(p => !p.char);
    if (!v) { if (derived.housing <= S.pop.length && c.id !== 'intendant') continue; addVillager(true, c.id); v = S.pop[S.pop.length - 1]; }
    v.char = c.id; v.name = c.name; if (LOOKS[c.id]) v.f = LOOKS[c.id].f; S.chars[c.id] = v.id; arrived.push(c);
    if (c.id !== 'intendant') addLog(`${c.name}, ${c.role}, rejoint Val-Clair.`);
  }
  const shown = arrived.filter(c => c.id !== 'intendant');
  if (shown.length === 1 && shown[0].arrival) toast(`<b>${esc(shown[0].name)}</b> — ${esc(shown[0].arrival)}`, 'gold');
  else if (shown.length > 1) toast(`Nouveaux visages à Val-Clair : <b>${shown.map(c => esc(c.name)).join(', ')}</b>. Ils ont des choses à vous dire.`, 'gold');
}
function sceneFor(charId) {
  for (const sc of CONTENT.scenes) if (sc.char === charId && !S.scenesDone[sc.id] && check(sc.when)) return sc;
  return null;
}
function questReadyFor(charId) {
  for (const q of CONTENT.quests) { const st = S.quests[q.id]; if (st && !st.done && q.giver === charId && questProgress(q).ok) return q; }
  return null;
}
function charMarker(charId) { if (questReadyFor(charId)) return '?'; if (sceneFor(charId)) return '!'; return null; }

/* ------------------------- quêtes ------------------------- */
function questProgress(q) {
  const g = q.goal || {}; let cur = 0, need = g.amount || g.count || 1;
  switch (g.type) {
    case 'build': cur = countB(g.building); need = g.count || 1; break; // les bâtiments déjà construits comptent
    case 'have': case 'deliver': cur = S.res[g.res] || 0; break;
    case 'pop': cur = S.pop.length; break;
    case 'bonheur': cur = S.bonheur; break;
    case 'trades': cur = S.stats.trades - (S.quests[q.id] ? S.quests[q.id].base || 0 : 0); break;
    case 'relation': cur = S.relations[g.neighbor] || 0; break;
    case 'defend': cur = S.stats.raidsWon - (S.quests[q.id] ? S.quests[q.id].base || 0 : 0); break;
  }
  return { cur: Math.floor(cur), need, ok: cur >= need };
}
function goalText(q) {
  const g = q.goal || {}, n = g.amount || g.count || 1;
  switch (g.type) {
    case 'build': return `Avoir ${n} × ${B[g.building] ? B[g.building].name : g.building}`;
    case 'have': return `Posséder ${n} ${RES_NAME[g.res].toLowerCase()}`;
    case 'deliver': return `Remettre ${n} ${RES_NAME[g.res].toLowerCase()}`;
    case 'pop': return `Atteindre ${n} habitants`;
    case 'bonheur': return `Bonheur à ${n} %`;
    case 'trades': return `Conclure ${n} échanges`;
    case 'relation': return `Relation avec ${NEIGHBORS[g.neighbor] ? NEIGHBORS[g.neighbor].name : g.neighbor} à ${n}`;
    case 'defend': return `Repousser ${n} attaque${n > 1 ? 's' : ''}`;
  }
  return '';
}
function startQuest(id) {
  const q = CONTENT.quests.find(q => q.id === id); if (!q || S.quests[id]) return;
  const gt = q.goal && q.goal.type; S.quests[id] = { done: false, base: gt === 'trades' ? S.stats.trades : gt === 'defend' ? S.stats.raidsWon : gt === 'build' ? countB(q.goal.building) : 0 };
  toast(`Nouvelle quête : <b>${esc(q.title)}</b>`, 'gold'); sfx('quest'); refreshBadges();
}
function completeQuest(q) {
  const st = S.quests[q.id]; if (!st || st.done) return;
  if (q.goal.type === 'deliver') S.res[q.goal.res] -= q.goal.amount;
  st.done = true; S.stats.quests++;
  applyEffects(q.reward || {});
  addLog(`Quête accomplie : ${q.title}.`); sfx('fanfare');
  refreshBadges();
}

/* ------------------------- effets ------------------------- */
function applyEffects(fx, silentList) {
  const out = [];
  if (!fx) return out;
  if (fx.res) for (const [k, v] of Object.entries(fx.res)) { if (!(k in S.res)) continue; S.res[k] = Math.max(0, S.res[k] + v); out.push(`${v > 0 ? '+' : ''}${v} ${RES_NAME[k].toLowerCase()}`); }
  if (fx.bonheur) { S.happyMod += fx.bonheur; S.bonheur = clamp(S.bonheur + fx.bonheur * 0.5, 0, 100); out.push(`${fx.bonheur > 0 ? '+' : ''}${fx.bonheur} bonheur`); }
  if (fx.renom) { S.renom = Math.max(0, S.renom + fx.renom); out.push(`${fx.renom > 0 ? '+' : ''}${fx.renom} renommée`); }
  if (fx.pop) { if (fx.pop > 0) { let n = 0; for (let k = 0; k < fx.pop; k++) { addVillager(true); n++; } out.push(`+${n} habitant${n > 1 ? 's' : ''}`); } else { for (let k = 0; k < -fx.pop; k++) removeVillager(); out.push(`${fx.pop} habitants`); } }
  if (fx.relation) for (const [k, v] of Object.entries(fx.relation)) { if (!(k in S.relations)) continue; S.relations[k] = clamp(S.relations[k] + v, 0, 100); out.push(`${v > 0 ? '+' : ''}${v} relation ${NEIGHBORS[k].name}`); }
  if (fx.setFlag) S.flags[fx.setFlag] = true;
  if (fx.reveal && seen) { const m = manor(), t = frontierNear(m.x + (Math.random() - 0.5) * 40, m.y + (Math.random() - 0.5) * 40); if (t) { reveal(t[0], t[1], fx.reveal); out.push('Carte révélée'); } }
  if (fx.buff) { S.buffs = S.buffs.filter(b => b.id !== fx.buff.id); S.buffs.push({ id: fx.buff.id, days: fx.buff.days || 2 }); out.push(BUFF_NAME[fx.buff.id] || fx.buff.id); }
  if (fx.unlock && B[fx.unlock]) { S.unlocked[fx.unlock] = true; out.push(`Débloqué : ${B[fx.unlock].name}`); renderBuild(); }
  if (fx.startQuest) startQuest(fx.startQuest);
  if (fx.fire) startFire();
  if (fx.raid) startRaid(fx.raid);
  recompute();
  return out;
}
const BUFF_NAME = { abondance: 'Abondance', secheresse: 'Sécheresse', peste: 'Épidémie', fete: 'Fête', inspiration: 'Inspiration', benediction: 'Bénédiction' };

/* ------------------------- événements ------------------------- */
function maybeEvent(night) {
  if (modalOpen || dialogOpen || S.raidPending) return false;
  const pool = CONTENT.events.filter(e => {
    if (S.eventsSeen[e.id] && S.day - S.eventsSeen[e.id] < 8) return false;
    const w = Object.assign({}, e.when || {});
    if (w.night != null && w.night !== night) return false; delete w.night;
    return check(w);
  });
  if (!pool.length) return false;
  let tot = pool.reduce((a, e) => a + (e.weight || 1), 0), r = Math.random() * tot;
  const ev = pool.find(e => (r -= e.weight || 1) < 0) || pool[0];
  S.eventsSeen[ev.id] = S.day; showEvent(ev); return true;
}
function showEvent(ev) {
  sfx('event');
  openModal(`<div class="kicker">${SEASON_NAME[curSeason()]} · jour ${S.day}</div><h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p><div class="choices">${(ev.choices || [{ text: 'Bien.' }]).map((c, i) => `<button data-i="${i}" ${lacking(c.effects) ? 'disabled style="opacity:.5"' : ''}>${esc(c.text)}${fxHint(c.effects)}${lacking(c.effects) ? `<small>Pas assez de ${lacking(c.effects)}</small>` : ''}</button>`).join('')}</div>`, root => {
    root.querySelectorAll('[data-i]').forEach(btn => btn.onclick = () => {
      const c = (ev.choices || [{ text: 'Bien.' }])[+btn.dataset.i];
      if (c.effects && c.effects.res) { for (const [k, v] of Object.entries(c.effects.res)) if (v < 0 && S.res[k] < -v) { btn.querySelector('small') && (btn.querySelector('small').textContent = 'Pas assez de ' + RES_NAME[k].toLowerCase()); return; } }
      closeModal(); const out = applyEffects(c.effects || {});
      addLog(`${ev.title} : ${c.result || c.text}`);
      if (c.result || out.length) showResult(ev.title, c.result || '', out);
    });
  });
}
function lacking(fx) { if (!fx || !fx.res) return null; for (const [k, v] of Object.entries(fx.res)) if (v < 0 && S.res[k] < -v) return RES_NAME[k].toLowerCase(); return null; }
function fxHint(fx) {
  if (!fx) return '';
  const parts = [];
  if (fx.res) for (const [k, v] of Object.entries(fx.res)) parts.push(`${v > 0 ? '+' : ''}${v} ${RES_NAME[k] ? RES_NAME[k].toLowerCase() : k}`);
  if (fx.raid) parts.push('combat');
  return parts.length ? `<small>${parts.join(' · ')}</small>` : '';
}
function showResult(title, text, out) {
  openModal(`<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${out.length ? `<p class="tag">${out.map(esc).join(' · ')}</p>` : ''}<div class="choices"><button data-ok>Continuer</button></div>`, root => root.querySelector('[data-ok]').onclick = closeModal);
}

/* ------------------------- feu ------------------------- */
function startFire() {
  const cand = S.buildings.filter(b => !B[b.t].road && !B[b.t].wallT && b.t !== 'manoir' && b.t !== 'puits' && !b.fire);
  if (!cand.length) return; const bd = pick(cand); bd.fire = 1;
  const wells = S.buildings.filter(b => b.t === 'puits' && Math.hypot(b.x - bd.x, b.y - bd.y) <= 5);
  bd.saved = wells.length > 0; bd.fireT = 0;
  toast(`Au feu ! ${B[bd.t].name} brûle${bd.saved ? ' — les villageois forment une chaîne depuis le puits' : ''} !`, 'bad'); sfx('alarm');
}
function updateFires(dd) {
  for (const bd of S.buildings.slice()) {
    if (!bd.fire) continue; bd.fireT += dd;
    const [cx, cy] = bCenter(bd); if (Math.random() < 0.6) effects.push({ k: 'fire', x: cx + (Math.random() - 0.5) * B[bd.t].size * 0.7, y: cy + (Math.random() - 0.5) * B[bd.t].size * 0.7, z: 6, vz: 18 + Math.random() * 14, life: 1 });
    if (bd.fireT > 0.12) {
      if (bd.saved) { bd.fire = 0; S.stats.fireSaved++; toast(`Le feu est éteint. ${B[bd.t].name} est sauvé !`); addLog(`Incendie maîtrisé grâce au puits.`); }
      else { toast(`${B[bd.t].name} est réduit en cendres.`, 'bad'); addLog(`${B[bd.t].name} a brûlé.`); puff(cx, cy, 20, '#555'); removeBuilding(bd, false); }
    }
  }
}

/* ------------------------- combats ------------------------- */
let raidSeq = 0;
function startRaid(strength) {
  if (S.raidPending) return; raidSeq++;
  const wyrm = S.flags.wyrm_reveille && !S.flags.wyrm_vaincu && strength >= 50;
  strength = Math.round(strength * (S.diff === 'paisible' ? 0.65 : S.diff === 'rude' ? 1.35 : 1));
  S.raidPending = { strength, wyrm, t: 0 };
  const n = wyrm ? 6 : clamp(Math.round(strength / 4), 3, 14);
  const m0 = bCenter(manor()), ang = Math.random() * Math.PI * 2;
  raiders = [];
  for (let k = 0; k < n; k++) {
    const a = ang + (Math.random() - 0.5) * 0.8, r = 15 + Math.random() * 3;
    raiders.push({ x: clamp(m0[0] + Math.cos(a) * r, 0.5, N - 0.5), y: clamp(m0[1] + Math.sin(a) * r, 0.5, N - 0.5), hp: 1, phase: Math.random() * 6, wyrmling: wyrm });
  }
  if (wyrm) dragon = { x: -8, y: -8, t: 0, breath: 0 };
  // soldats
  soldiers = [];
  for (const bd of S.buildings) { const b = B[bd.t]; if (!b.soldiers) continue; const k = Math.round(b.soldiers * bd.staff / b.workers); for (let i = 0; i < k; i++) { const [dx, dy] = bDoor(bd); soldiers.push({ x: dx, y: dy, phase: Math.random() * 6 }); } }
  toast(wyrm ? '<b>Le Wyrm de Cendre fond sur Val-Clair !</b>' : `<b>Alerte !</b> Des assaillants approchent (force ${strength}, votre défense ${derived.defense}).`, 'bad');
  sfx('alarm'); S.speed = Math.min(S.speed, 1); syncSpeed();
}
function manor() { return S.buildings.find(b => b.t === 'manoir'); }
function updateRaid(dt) {
  const R = S.raidPending; if (!R) return;
  R.t += dt; const [mx, my] = bCenter(manor());
  for (const r of raiders) { if (r.dead) continue; const d = Math.hypot(mx - r.x, my - r.y); if (d > 6) { r.x += (mx - r.x) / d * dt * 1.6; r.y += (my - r.y) / d * dt * 1.6; } r.phase += dt * 9; }
  for (const s of soldiers) {
    const tgt = raiders.filter(r => !r.dead).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
    s.phase += dt * 9; if (!tgt) continue; const d = Math.hypot(tgt.x - s.x, tgt.y - s.y);
    if (d > 0.6) { s.x += (tgt.x - s.x) / d * dt * 2; s.y += (tgt.y - s.y) / d * dt * 2; } else if (Math.random() < dt * 3) { clash(s.x, s.y); }
  }
  if (Math.random() < dt * 2) for (const t of S.buildings.filter(b => b.t === 'tour_guet' || b.t === 'tour_mage')) { const tg = raiders.find(r => !r.dead && Math.hypot(r.x - t.x, r.y - t.y) < 10); if (tg) effects.push({ k: t.t === 'tour_mage' ? 'bolt' : 'arrow', x: t.x + 0.5, y: t.y + 0.5, tx: tg.x, ty: tg.y, life: 1 }); }
  if (dragon) { dragon.t += dt; const k = Math.min(1, dragon.t / 5), cx = mx + Math.cos(dragon.t * 0.55) * 8, cy = my + Math.sin(dragon.t * 0.55) * 8; dragon.x = -8 + (cx + 8) * k; dragon.y = -8 + (cy + 8) * k; if (k >= 1 && Math.random() < dt * 8) effects.push({ k: 'fire', x: dragon.x + 0.5, y: dragon.y + 0.5, z: 55, vz: -70, life: 1 }); }
  const arrived = raiders.every(r => r.dead || Math.hypot(mx - r.x, my - r.y) <= 6.2);
  if ((arrived && R.t > 4) || R.t > 40) resolveRaid();
}
function clash(x, y) { effects.push({ k: 'spark', x, y, z: 6, life: 0.4 }); if (Math.random() < 0.3) sfx('clash'); }
function resolveRaid() {
  const R = S.raidPending; S.raidPending = null;
  const def = derived.defense * (0.85 + Math.random() * 0.3);
  const win = def >= R.strength;
  let text, out = [];
  if (win) {
    S.stats.raidsWon++; out = applyEffects({ renom: Math.round(R.strength / 4) });
    raiders.forEach(r => r.flee = true);
    if (R.wyrm) { S.flags.wyrm_vaincu = true; text = `Les carreaux des balistes, les éclairs de la tour et le courage de vos gens ont percé les écailles du Wyrm. Il s'abat sur les pentes du mont Brûlard, qui ne fumera plus jamais. On chantera cette nuit pendant mille ans.`; dragon && (dragon.dying = true); }
    else text = `Vos défenseurs (défense ${derived.defense}) ont repoussé l'attaque (force ${R.strength}). Les assaillants s'enfuient dans la nuit.`;
    sfx('fanfare');
  } else {
    S.stats.raidsLost++;
    const lossOr = Math.floor(S.res.or * 0.3), lossFood = Math.floor(S.res.nourriture * 0.25);
    out = applyEffects({ res: { or: -lossOr, nourriture: -lossFood }, bonheur: -10 });
    if (Math.random() < 0.5 || R.wyrm) startFire();
    if (R.wyrm) { S.wyrmRetry = S.day + 4; text = `Le Wyrm a ravagé une partie de la ville avant de regagner sa montagne. Il reviendra. Renforcez murs, tours et soldats (il faut une défense d'au moins ${R.strength}).`; }
    else text = `Les défenses (${derived.defense}) n'ont pas suffi face à une force de ${R.strength}. Les pillards repartent avec une partie de vos réserves. Tours, murs et caserne renforceront la défense.`;
    raiders.forEach(r => r.flee = true);
  }
  soldiers = [];
  addLog(win ? `Attaque repoussée (force ${R.strength}).` : `Attaque subie (force ${R.strength}).`);
  showResult(win ? (R.wyrm ? 'Le Wyrm est vaincu !' : 'Victoire !') : (R.wyrm ? 'Le Wyrm se retire…' : 'Pillage'), text, out);
  const rid = ++raidSeq;
  setTimeout(() => { if (rid !== raidSeq || S.raidPending) return; raiders = []; if (dragon && !dragon.dying) dragon = null; }, 4000);
  setTimeout(() => { if (rid !== raidSeq || S.raidPending) return; dragon = null; }, 9000);
  checkAch();
}

/* ------------------------- commerce ------------------------- */
function priceBuy(nb, res) { const p = NEIGHBORS[nb].sells[res]; return Math.max(1, Math.round(p * (1.25 - S.relations[nb] / 250) * (1 - derived.trade))); }
function priceSell(nb, res) { const p = NEIGHBORS[nb].buys[res]; return Math.max(1, Math.round(p * (0.75 + S.relations[nb] / 250) * (1 + derived.trade))); }
const LOT = 10;
function lotSize(res) { return res === 'cristaux' ? 2 : LOT; }
function trade(nb, res, buy) {
  if (!countB('marche')) return;
  const lot = lotSize(res);
  if (buy) { const p = priceBuy(nb, res); if (S.res.or < p) return toast('Pas assez d\'or.', 'bad'); S.res.or -= p; S.res[res] += lot; }
  else { const p = priceSell(nb, res); if (S.res[res] < lot) return toast(`Pas assez de ${RES_NAME[res].toLowerCase()}.`, 'bad'); S.res[res] -= lot; S.res.or += p; }
  S.stats.trades++; if (S.stats.trades % 3 === 0) S.relations[nb] = clamp(S.relations[nb] + 1, 0, 100);
  sfx('coin'); spawnCart(nb); checkAch(); renderDrawer();
}
function gift(nb) { if (S.res.or < 40) return toast('Il faut 40 or pour un cadeau digne de ce nom.', 'bad'); S.res.or -= 40; S.relations[nb] = clamp(S.relations[nb] + 6, 0, 100); S.stats.gifts++; sfx('coin'); toast(`${NEIGHBORS[nb].name} apprécie votre présent.`); renderDrawer(); }
function spawnCart(nb) {
  const m = S.buildings.find(b => b.t === 'marche'); if (!m || carts.length > 4) return;
  const start = nb === 'khazbar' ? [2, 2] : nb === 'aelwen' ? [N - 2, 3] : [3, N - 2];
  const hm = hamlets.find(h => h.nb === nb), hp = hm && [hm.x + 1.5, hm.y + 3.5];
  const st = hp && reachable(Math.floor(hp[0]), Math.floor(hp[1])) ? hp : edgePoint(), d = doorPt(m), go = findPath(st[0], st[1], d[0], d[1]); if (!go) return;
  carts.push({ x: st[0], y: st[1], path: go.concat([null], go.slice(0, -1).reverse(), [st]), col: NEIGHBORS[nb].color, wait: 0 });
}
function updateCarts(dt) {
  for (const c of carts) { if (c.wait > 0) { c.wait -= dt; continue; } if (!c.path.length) { c.gone = true; continue; } const t = c.path[0]; if (t === null) { c.path.shift(); c.wait = 3; continue; } const dx = t[0] - c.x, dy = t[1] - c.y, d = Math.hypot(dx, dy); if (d < 0.1) { c.path.shift(); c.wait = 2; continue; } const sp = Math.min(d, dt * 2.2); c.x += dx / d * sp; c.y += dy / d * sp; c.dir = dx - dy; }
  carts = carts.filter(c => !c.gone);
}

/* ------------------------- paliers & succès ------------------------- */
function checkTier() {
  const next = TIERS[S.tier + 1]; if (!next) return;
  const n = next.need; if (S.pop.length < n.pop) return; if (n.building && !countB(n.building)) return;
  S.tier++; const t = TIERS[S.tier];
  const unl = Object.entries(B).filter(([id, b]) => b.tier === S.tier && !b.quest && b.cat).map(([, b]) => b.name);
  addLog(`Val-Clair devient ${t.name === 'Cité' ? 'une' : 'un'} ${t.name} ! Vous êtes désormais ${t.title}.`);
  sfx('fanfare'); fireworks();
  openModal(`<div class="kicker">Nouveau palier</div><h2>Val-Clair devient ${t.name === 'Cité' || t.name === 'Ville' ? 'une' : 'un'} ${t.name}</h2><p>Les cloches sonnent, on vous acclame : vous êtes désormais <b>${t.title} ${esc(S.lord)}</b>.</p>${unl.length ? `<p><span class="tag">Nouvelles constructions</span><br>${unl.join(' · ')}</p>` : ''}${TIERS[S.tier + 1] ? `<p class="tag">Prochain palier : ${TIERS[S.tier + 1].name} — ${TIERS[S.tier + 1].need.pop} habitants${TIERS[S.tier + 1].need.building ? ' et ' + B[TIERS[S.tier + 1].need.building].name.toLowerCase() : ''}</p>` : ''}<div class="choices"><button data-ok>Longue vie à Val-Clair !</button></div>`, r => r.querySelector('[data-ok]').onclick = closeModal);
  renderBuild(); renderTop();
}
const ACH = [
  ['fondation', 'Première pierre', 'Construire votre premier bâtiment.', () => S.stats.built >= 1],
  ['village', 'De hameau à village', 'Atteindre le palier Village.', () => S.tier >= 2],
  ['bourg', 'Un bourg qui compte', 'Atteindre le palier Bourg.', () => S.tier >= 3],
  ['ville', 'Les remparts de la Ville', 'Atteindre le palier Ville.', () => S.tier >= 4],
  ['cite', 'Cité de légende', 'Atteindre le palier Cité.', () => S.tier >= 5],
  ['pop50', 'Foule joyeuse', '50 habitants.', () => S.pop.length >= 50],
  ['pop100', 'Centenaire', '100 habitants.', () => S.pop.length >= 100],
  ['pop200', 'Métropole', '200 habitants.', () => S.pop.length >= 200],
  ['bonheur', 'Seigneur bien-aimé', 'Atteindre 90 % de bonheur.', () => S.bonheur >= 90],
  ['commerce10', 'Sens des affaires', 'Conclure 10 échanges.', () => S.stats.trades >= 10],
  ['commerce50', 'Prince marchand', 'Conclure 50 échanges.', () => S.stats.trades >= 50],
  ['nains', 'Ami de la montagne', 'Relation 80 avec Khazbar.', () => S.relations.khazbar >= 80],
  ['elfes', 'Elfe-ami', 'Relation 80 avec Aelwen.', () => S.relations.aelwen >= 80],
  ['diplomate', 'Grand diplomate', 'Relation 60 avec les trois voisins.', () => Object.values(S.relations).every(v => v >= 60)],
  ['defense1', 'Premier sang', 'Repousser une attaque.', () => S.stats.raidsWon >= 1],
  ['defense5', 'Bouclier du royaume', 'Repousser cinq attaques.', () => S.stats.raidsWon >= 5],
  ['wyrm', 'Tueur de Wyrm', 'Vaincre le Wyrm de Cendre.', () => !!S.flags.wyrm_vaincu],
  ['rempart', 'Bâtisseur de remparts', '40 segments de mur ou de palissade.', () => countB('mur') + countB('palissade') >= 40],
  ['lumiere', 'Ville lumière', 'Allumer 15 lanternes.', () => countB('lanterne') >= 15],
  ['bucheron', 'Ami des haches', 'Abattre 40 arbres à la main.', () => S.stats.trees >= 40],
  ['riche', 'Coffres pleins', 'Amasser 1 000 pièces d\'or.', () => S.res.or >= 1000],
  ['hiver', 'Premier hiver', 'Survivre jusqu\'à la deuxième année.', () => year() >= 2],
  ['quetes10', 'Seigneur serviable', 'Accomplir 10 quêtes.', () => S.stats.quests >= 10],
  ['ecoute', 'Une oreille pour chacun', 'Avoir 30 conversations marquantes.', () => S.stats.scenes >= 30],
  ['pompier', 'La chaîne des seaux', 'Sauver un bâtiment d\'un incendie.', () => S.stats.fireSaved >= 1],
  ['mage', 'Arcanes', 'Bâtir une tour du mage.', () => countB('tour_mage') >= 1],
  ['chateau', 'Le château de vos rêves', 'Bâtir le château.', () => countB('chateau') >= 1],
  ['explorateur', 'Explorateur', 'Découvrir trois lieux anciens.', () => (S.stats.sites || 0) >= 3],
  ['cartographe', 'Cartographe', 'Découvrir tous les lieux anciens de la vallée.', () => { const base = sites.filter(st => st.i < 100); return base.length > 0 && base.every(st => S.sitesDone[st.i]); }],
  ['meute', 'Chef de meute', 'Apprivoiser une tanière de loups.', () => (S.stats.tamed || 0) >= 1],
  ['louvetier', 'Louvetier', 'Régler le sort de toutes les tanières.', () => dens.length > 0 && dens.every(d => denState(d))],
  ['voisins', 'Bon voisinage', 'Découvrir les trois hameaux voisins.', () => !!S.hamletsSeen && Object.keys(S.hamletsSeen).length >= 3],
  ['etoile', 'Poussière d\'étoile', 'Recueillir une étoile tombée.', () => (S.extraSites || []).some(st => S.sitesDone[st.i])],
  ['brume', 'Ciel dégagé', 'Dissiper tous les nuages de la vallée.', () => !!S.fog && !!seen && fogLeft() === 0],
  ['chat', 'Le seigneur aux chats', 'Secret : caresser le chat du village.', () => S.stats.cat >= 7, true]
];
let newAch = 0;
function checkAch() {
  for (const [id, name, desc, fn] of ACH) {
    if (S.ach[id]) continue;
    let ok = false; try { ok = fn(); } catch (e) { }
    if (ok) { S.ach[id] = S.day; newAch++; toast(`Succès débloqué : <b>${esc(name)}</b>`, 'gold'); sfx('ach'); addLog(`Succès : ${name}.`); }
  }
  refreshBadges();
}

/* ------------------------- particules ------------------------- */
function puff(x, y, n, col) { for (let k = 0; k < n; k++) effects.push({ k: 'dust', x: x + (Math.random() - 0.5), y: y + (Math.random() - 0.5), z: 2, vz: 6 + Math.random() * 10, life: 1, col: col || '#d8c9a8' }); }
function fireworks() { const m = manor(); if (!m) return; for (let k = 0; k < 6; k++) setTimeout(() => { const [cx, cy] = bCenter(m); const col = pick(['#ffd77e', '#ff7a7a', '#8fd0ff', '#b9ff9c']); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; effects.push({ k: 'spark2', x: cx + (Math.random() - 0.5) * 6, y: cy + (Math.random() - 0.5) * 6, z: 90 + Math.random() * 30, vx: Math.cos(a) * 30, vz: Math.sin(a) * 30, life: 1.4, col }); } }, k * 350); }
function updateEffects(dt) {
  for (const e of effects) {
    e.life -= dt * (e.k === 'fire' ? 1.4 : e.k === 'arrow' || e.k === 'bolt' ? 2 : e.k === 'smoke' ? 0.3 : 0.8);
    if (e.vz != null) e.z += e.vz * dt;
    if (e.k === 'spark2') { e.ox = (e.ox || 0) + e.vx * dt; e.vz -= 20 * dt; }
    if (e.k === 'smoke') e.x += dt * 0.15;
    if (e.k === 'snow') { e.z -= dt * 22; e.x += Math.sin(e.life * 6) * dt * 0.2; if (e.z < 0) e.life = 0; }
  }
  effects = effects.filter(e => e.life > 0);
}

/* ------------------------- rendu ------------------------- */
const cv = $('#game'), ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
const lightCv = document.createElement('canvas'), lctx = lightCv.getContext('2d');
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1) * quality; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; lightCv.width = Math.ceil(W / 2); lightCv.height = Math.ceil(H / 2); }
window.addEventListener('resize', resize);
function w2s(x, y, z = 0) { const [X, Y] = iso(x, y); if (hgt) z += tileH(x, y); return [(X - cam.x) * cam.z + W / 2, (Y - z - cam.y) * cam.z + H / 2]; }
function w2sE(x, y, z = 0) { const [X, Y] = iso(x, y); if (hgt) z += smoothH(x, y); return [(X - cam.x) * cam.z + W / 2, (Y - z - cam.y) * cam.z + H / 2]; }
function s2w(sx, sy) { const X = (sx - W / 2) / cam.z + cam.x, Y = (sy - H / 2) / cam.z + cam.y; return [(X / HW + Y / HH) / 2, (Y / HH - X / HW) / 2]; }

function skyColor() {
  const d = darkness(), s = curSeason();
  const day = s === 'hiver' ? [70, 86, 92] : [52, 74, 44];
  return `rgb(${day[0] * (1 - d * 0.75) | 0},${day[1] * (1 - d * 0.7) | 0},${day[2] * (1 - d * 0.5) | 0})`;
}
let lastT = performance.now(), animT = 0;
function frame(now) {
  const raw = (now - lastT) / 1000, dt = Math.min(0.1, raw); lastT = now; animT += dt; if (S) autoQuality(raw);
  if (S && !S.over) {
    const running = !modalOpen && !dialogOpen && S.speed > 0;
    const gdt = running ? dt * S.speed : 0;
    if (running) tick(gdt);
    updateVillagers(running ? dt * S.speed : 0);
    updateEffects(dt); updateCarts(running ? dt * S.speed : 0); updateBeasts(running ? dt * S.speed : 0); updateVis(dt);
    if (running) updateRaid(gdt); else if (S.raidPending) { }
    for (const r of raiders) if (r.flee) { r.y -= dt * 3; r.x -= dt * 3; }
    if (dragon && dragon.dying) { dragon.t += dt; dragon.x += dt * 3; dragon.fall = (dragon.fall || 0) + dt * 30; }
    camKeys(dt);
    render();
    if (Math.floor(animT * 4) !== Math.floor((animT - dt) * 4)) renderTop();
    drawMini();
  }
  requestAnimationFrame(frame);
}
let accum = 0, prevFrac = 0;
function tick(gdt) {
  const dd = gdt / DAY_SEC; const prevDay = S.day;
  prevFrac = dayFrac(); S.time += dd;
  if (S.time - (S.day - 1) >= 1 + 0.3 - 0.3) { }
  const newDay = Math.floor(S.time + 0.7); // le jour change à minuit (frac 0)
  if (newDay > S.day) { S.day = newDay; onNewDay(); }
  if (S.demo) return;
  economy(dd); updateFires(dd);
  accum += gdt;
  if (accum > 2) { accum = 0; checkArrivals(); checkTier(); checkAch(); refreshBadges(); }
  const f = dayFrac();
  if (prevFrac < 0.45 && f >= 0.45 && S.dayEventDone !== S.day && S.day >= 2) { S.dayEventDone = S.day; if (Math.random() < 0.6) S.evDue = 'd'; }
  if (prevFrac < 0.88 && f >= 0.88 && S.nightEventDone !== S.day && S.day >= 3) { S.nightEventDone = S.day; if (Math.random() < 0.45) S.evDue = 'n'; }
  if (S.evDue && !modalOpen && !dialogOpen && !S.raidPending) { const n = S.evDue === 'n'; S.evDue = null; if (n === isNight() || !n) maybeEvent(isNight()); }
  if (prevFrac < 0.78 && f >= 0.78) { sfx('dusk'); nightWorld(); }
  // fumée des cheminées
  if (Math.random() < gdt * 2) { const hs = S.buildings.filter(b => B[b.t].win && !B[b.t].narrow); if (hs.length) { const h = pick(hs); const b = B[h.t]; effects.push({ k: 'smoke', x: h.x + b.size * 0.3, y: h.y + b.size * 0.4, z: b.h + 12, vz: 7, life: 1 }); } }
  if (curSeason() === 'hiver' && Math.random() < gdt * 8) { const [wx, wy] = s2w(Math.random() * W, Math.random() * H * 0.8); effects.push({ k: 'snow', x: wx, y: wy, z: 120, life: 6 }); }
  if (S.wyrmRetry && S.day >= S.wyrmRetry && !S.raidPending && isNight() && !modalOpen) { S.wyrmRetry = 0; startRaid(60); }
}
function onNewDay() {
  const s = curSeason();
  if ((S.day - 1) % SEASON_DAYS === 0) { toast(`<b>${SEASON_NAME[s]}</b> arrive sur Val-Clair.`, 'gold'); addLog(`Début ${s === 'ete' ? 'de l\'été' : s === 'hiver' ? 'de l\'hiver' : s === 'automne' ? 'de l\'automne' : 'du printemps'}, année ${year()}.`); terrainDirty = true; renderBuild(); }
  if (s === 'automne' && (S.day - 1) % SEASON_DAYS === 0) toast('Maître Odon : « L\'hiver approche. Les champs ne donneront presque rien : remplissez les greniers ! »', 'gold');
  if (rates.nourriture < 0 && S.res.nourriture < -rates.nourriture * 2 && S.pop.length > 5) toast('Les réserves de nourriture seront vides dans moins de deux jours !', 'bad');
  save();
}

function render() {
  if (terrainDirty || terrainSeason !== curSeason()) buildTerrain();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = skyColor(); ctx.fillRect(0, 0, W, H);
  drawMountain();
  // terrain
  const [ox, oy] = [(-TOX - cam.x) * cam.z + W / 2, (-TOY - cam.y) * cam.z + H / 2];
  ctx.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'low';
  const far = isFar();
  if (far) { if (farDirty || !farCv) buildFar(); blitWorld(farCv, 0.5); } else blitWorld(terrainCanvas, NET);
  drawWater();
  // ghost zones
  if (tool && tool.type === 'build') drawPlacementHint();
  // objets
  const objs = [], flies = [], season = curSeason(), lit = darkness() > 0.4;
  drawCloudShadows();
  const [x0, y0] = s2w(-80, -120), [x1, y1] = s2w(W + 80, H + 200), [x2, y2] = s2w(W + 80, -120), [x3, y3] = s2w(-80, H + 200);
  const minS = Math.min(x0 + y0, x1 + y1, x2 + y2, x3 + y3) - 4, maxS = Math.max(x0 + y0, x1 + y1, x2 + y2, x3 + y3) + 4;
  const minD = Math.min(x0 - y0, x1 - y1, x2 - y2, x3 - y3) - 4, maxD = Math.max(x0 - y0, x1 - y1, x2 - y2, x3 - y3) + 4;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const s = x + y, d = x - y; if (s < minS || s > maxS || d < minD || d > maxD) continue;
    const t = tiles[y * N + x]; if (occ[y * N + x] || (seen && !seen[y * N + x])) continue;
    if (far) continue;
    if (t === T.FOREST) objs.push({ d: s + 1, f: 'tree', x, y });
    else if (t === T.MEADOW && !lit && season !== 'hiver' && cam.z > 0.75 && (x * 29 + y * 47) % 6 === 0) flies.push(x, y);
    else if (t === T.ROCK && ((x * 7 + y * 13) % 3 === 0)) objs.push({ d: s + 1, f: 'rock', x, y });
  }
  for (const bd of S.buildings) { const b = B[bd.t]; if (b.road) continue; const s = bd.x + bd.y; if (s + b.size * 2 < minS || s > maxS) continue; objs.push({ d: bd.t === 'ferme' ? s + 1 : b.wallT ? s + 1 : s + b.size, f: 'b', bd }); }
  for (const h of hamlets) for (const it of h.items) if (isSeen(it.x, it.y)) objs.push({ d: it.x + it.y + 1, f: 'ham', it, h });
  for (const dn of dens) if (isSeen(dn.x, dn.y)) objs.push({ d: dn.x + dn.y + 1, f: 'den', dn });
  for (const w of wolves) if (isVis(Math.floor(w.x), Math.floor(w.y))) objs.push({ d: w.x + w.y + 0.02, f: 'wolf', e: w });
  for (const w of deer) if (isVis(Math.floor(w.x), Math.floor(w.y))) objs.push({ d: w.x + w.y + 0.02, f: 'deer', e: w });
  for (const st of sites) if (isSeen(st.x, st.y)) objs.push({ d: st.x + st.y + 1, f: 'site', st });
  for (const e of villagers) if (!e.hidden) objs.push({ d: e.x + e.y + 0.02, f: 'v', e });
  for (const r of raiders) if (isVis(Math.floor(r.x), Math.floor(r.y))) objs.push({ d: r.x + r.y, f: 'raider', e: r });
  for (const s of soldiers) objs.push({ d: s.x + s.y, f: 'soldier', e: s });
  for (const c of carts) if (isVis(Math.floor(c.x), Math.floor(c.y))) objs.push({ d: c.x + c.y, f: 'cart', e: c });
  if (cat) objs.push({ d: cat.x + cat.y, f: 'cat', e: cat });
  objs.sort((a, b) => a.d - b.d);
  for (const o of objs) {
    if (o.f === 'tree') { let kind = treeK ? treeK[o.y * N + o.x] : (o.x * 31 + o.y * 17) % 3 === 0 ? 0 : 1; if (kind === 1 && (o.x * 11 + o.y * 23) % 9 === 0) kind = 3; const v = (o.x * 13 + o.y * 7) % 3; const sp = getTreeSprite(kind, season, v); const [sx, sy] = w2s(o.x + 0.5, o.y + 0.5); const sway = Math.sin(animT * 1.5 + o.x) * 0.6; ctx.drawImage(sp.c, sx - sp.ox * cam.z + sway, sy - sp.oy * cam.z, sp.w * cam.z, sp.h * cam.z); }
    else if (o.f === 'rock') { const sp = getRockSprite((o.x + o.y) % 4); const [sx, sy] = w2s(o.x + 0.5, o.y + 0.5); ctx.drawImage(sp.c, sx - sp.ox * cam.z, sy - sp.oy * cam.z, sp.w * cam.z, sp.h * cam.z); }
    else if (o.f === 'b') { if (tool && tool.type === 'move' && tool.bd === o.bd) ctx.globalAlpha = 0.35; drawBuilding(o.bd, lit, season); ctx.globalAlpha = 1; }
    else if (o.f === 'site') { const sp = getSiteSprite(o.st.k); const [sx, sy] = w2s(o.st.x, o.st.y); ctx.drawImage(sp.c, sx - sp.ox * cam.z, sy - sp.oy * cam.z, sp.w * cam.z, sp.h * cam.z); if (!S.sitesDone[o.st.i]) { const [px, py] = w2s(o.st.x + 0.5, o.st.y + 0.5, (o.st.k === 'arbre' ? 84 : 46) + Math.sin(animT * 3) * 3); ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#3a2610'; ctx.lineWidth = 3; ctx.font = `bold ${Math.round(17 * Math.max(0.9, cam.z))}px Cinzel, Georgia, serif`; ctx.textAlign = 'center'; ctx.strokeText('✦', px, py); ctx.fillText('✦', px, py); } }
    else if (o.f === 'ham') { const sp = o.it.k === 'elfe' ? getWorldSprite('elfe', lit ? 'lit' : '') : getBuildingSprite(o.it.k, lit && B[o.it.k].win, season, o.it.v); const [sx, sy] = w2s(o.it.x, o.it.y); ctx.drawImage(sp.c, sx - sp.ox * cam.z, sy - sp.oy * cam.z, sp.w * cam.z, sp.h * cam.z); }
    else if (o.f === 'den') { const sp = getWorldSprite('taniere', denState(o.dn) || ''); const [sx, sy] = w2s(o.dn.x, o.dn.y); ctx.drawImage(sp.c, sx - sp.ox * cam.z, sy - sp.oy * cam.z, sp.w * cam.z, sp.h * cam.z); }
    else if (o.f === 'wolf' || o.f === 'deer') drawBeast(o.e, o.f)
    else if (o.f === 'v') drawPerson(o.e, null);
    else if (o.f === 'raider') drawPerson(o.e, 'raider');
    else if (o.f === 'soldier') drawPerson(o.e, 'soldier');
    else if (o.f === 'cart') drawCart(o.e);
    else if (o.f === 'cat') drawCat(o.e);
  }
  for (let k = 0; k < flies.length; k += 2) { const x = flies[k], y = flies[k + 1], t = animT * 1.3 + x * 1.7 + y * 2.3, [sx, sy] = w2s(x + 0.5 + Math.sin(t) * 0.35, y + 0.5 + Math.cos(t * 0.8) * 0.35, 7 + Math.sin(t * 2.2) * 3), w = (1.2 + Math.abs(Math.sin(animT * 14 + x)) * 2.2) * cam.z; ctx.fillStyle = ['#ffe36a', '#ffffff', '#ff9ec4', '#9ecbff'][(x + y) % 4]; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - w, sy - 2.2 * cam.z); ctx.lineTo(sx - w, sy + 1.6 * cam.z); ctx.closePath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + w, sy - 2.2 * cam.z); ctx.lineTo(sx + w, sy + 1.6 * cam.z); ctx.closePath(); ctx.fill(); }
  drawEffects(false);
  drawFog();
  drawSky();
  drawNight();
  drawEffects(true);
  if (dragon) drawDragon();
  drawSelection();
  drawMarkers();
  if (tool && tool.type === 'build') drawGhost();
  else if (tool && tool.type === 'move' && tool.bd) drawMoveGhost();
  else if (hover.x >= 0 && tool) drawTileCursor(hover.x, hover.y, tool.type === 'demolish' ? 'rgba(224,105,79,.5)' : 'rgba(255,255,255,.35)');
  if (selected) { const bd = bById.get(selected); if (bd) drawFootprint(bd.x, bd.y, B[bd.t].size, 'rgba(217,169,78,.9)', true); }
}
function drawMountain() {
  const [sx, sy] = w2s(-2, -2); const z = cam.z;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z);
  const d = darkness();
  const col = (r, g, b) => `rgb(${r * (1 - d * 0.6) | 0},${g * (1 - d * 0.6) | 0},${b * (1 - d * 0.5) | 0})`;
  ctx.fillStyle = col(96, 92, 100);
  ctx.beginPath(); ctx.moveTo(-900, 120); ctx.lineTo(-560, -130); ctx.lineTo(-380, -40); ctx.lineTo(-160, -300); ctx.lineTo(-40, -250); ctx.lineTo(0, -310); ctx.lineTo(160, -150); ctx.lineTo(380, -230); ctx.lineTo(620, -60); ctx.lineTo(900, 120); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col(126, 118, 122);
  ctx.beginPath(); ctx.moveTo(-160, -300); ctx.lineTo(-90, -230); ctx.lineTo(-120, -180); ctx.lineTo(-40, -250); ctx.lineTo(0, -310); ctx.lineTo(40, -250); ctx.lineTo(-30, -200); ctx.lineTo(-160, -300); ctx.fill();
  ctx.fillStyle = curSeason() === 'hiver' ? col(240, 244, 248) : col(205, 200, 196);
  ctx.beginPath(); ctx.moveTo(-160, -300); ctx.lineTo(-125, -262); ctx.lineTo(-100, -270); ctx.lineTo(-70, -265); ctx.lineTo(-40, -250); ctx.lineTo(0, -310); ctx.lineTo(25, -280); ctx.lineTo(-20, -285); ctx.closePath(); ctx.fill();
  // fumée du mont Brûlard, plus dense quand la menace grandit
  if (!S.flags.wyrm_vaincu) { const k = S.tier >= 3 ? 1 : 0.4; for (let i = 0; i < 5; i++) { const t = (animT * 0.05 + i / 5) % 1; ctx.fillStyle = `rgba(90,85,90,${(1 - t) * 0.35 * k})`; ctx.beginPath(); ctx.arc(t * 60, -310 - t * 160, 14 + t * 40, 0, 7); ctx.fill(); }
    if (S.tier >= 4) { ctx.fillStyle = `rgba(255,110,40,${0.25 + Math.sin(animT * 2) * 0.1})`; ctx.beginPath(); ctx.arc(0, -308, 8, 0, 7); ctx.fill(); } }
  ctx.restore();
}
function drawWater() {
  if (isFar()) return;
  const bk = [[], [], [], []], z = cam.z;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (tiles[y * N + x] !== T.WATER || ((x * 5 + y * 3) % 4)) continue;
    const ph = (animT * 0.6 + x * 0.37 + y * 0.21) % 1; const [sx, sy] = w2s(x + 0.3 + ph * 0.4, y + 0.5);
    if (sx < -50 || sx > W + 50 || sy < -50 || sy > H + 50) continue;
    bk[Math.min(3, Math.sin(ph * Math.PI) * 4 | 0)].push(sx, sy);
  }
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, z);
  for (let b = 0; b < 4; b++) { const a = bk[b]; if (!a.length) continue; ctx.globalAlpha = 0.28 * (b + 0.5) / 4; ctx.beginPath(); for (let k = 0; k < a.length; k += 2) { ctx.moveTo(a[k] - 5 * z, a[k + 1]); ctx.lineTo(a[k] + 5 * z, a[k + 1]); } ctx.stroke(); }
  ctx.restore();
}
function drawBuilding(bd, lit, season) {
  const b = B[bd.t]; const sp = getBuildingSprite(bd.t, lit && b.win, season, bd.id);
  const [sx, sy] = w2s(bd.x, bd.y);
  if (b.wallT) { drawWall(bd); return; }
  blitB(sp, sx, sy, bd.rot);
  if (bd.t === 'ferme' && cam.z > 0.7 && !lit) for (let k = 0; k < 3; k++) { const t = animT * 0.35 + k * 2.1 + bd.id, ca = 0.35 + (Math.sin(t) * 0.5 + 0.5) * 1.3, cb = 1.82 + k * 0.05, [hx, hy] = bd.rot ? w2s(bd.x + cb, bd.y + ca) : w2s(bd.x + ca, bd.y + cb), z = cam.z, peck = Math.sin(animT * 5 + k * 3) > 0.6 ? 1.2 * z : 0, dir = Math.cos(t) > 0 ? 1 : -1; ctx.fillStyle = k === 1 ? '#c98a4a' : '#f4f0e6'; ctx.beginPath(); ctx.ellipse(hx, hy - 2.2 * z, 2.4 * z, 1.8 * z, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(hx + dir * 2.2 * z, hy - 3.6 * z + peck, 1.2 * z, 0, 7); ctx.fill(); ctx.fillStyle = '#d0392b'; ctx.fillRect(hx + dir * 2.2 * z - 0.5 * z, hy - 5.2 * z + peck, z, z); }
  if (!window.__NOUI && b.workers && bd.staff === 0 && !S.raidPending) { const [px, py] = w2s(bd.x + b.size / 2, bd.y + b.size / 2, (b.h || 10) + 26); ctx.font = `600 ${Math.round(11 * clamp(cam.z, 0.9, 1.3))}px Alegreya Sans, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,20,12,.85)'; ctx.strokeText('sans ouvriers', px, py); ctx.fillStyle = '#ffb19c'; ctx.fillText('sans ouvriers', px, py); }
}
function drawWall(bd) {
  const b = B[bd.t], col = b.wallT === 'bois' ? '#8a6440' : '#aaa397', hgt = b.wallT === 'bois' ? 15 : 17;
  ctx.save(); const [sx, sy] = w2s(bd.x, bd.y); ctx.translate(sx, sy); ctx.scale(cam.z, cam.z);
  const nb = (dx, dy) => { const id = occ[(bd.y + dy) * N + bd.x + dx]; const o = id && bById.get(id); return o && (B[o.t].wallT || B[o.t].gate); };
  const L = nb(-1, 0), Rr = nb(1, 0), U = nb(0, -1), D = nb(0, 1);
  if (U) box(ctx, 0.38, 0, 0.62, 0.5, 0, hgt, col);
  if (L) box(ctx, 0, 0.38, 0.5, 0.62, 0, hgt, col);
  box(ctx, 0.32, 0.32, 0.68, 0.68, 0, hgt + 3, col);
  if (Rr) box(ctx, 0.5, 0.38, 1, 0.62, 0, hgt, col);
  if (D) box(ctx, 0.38, 0.5, 0.62, 1, 0, hgt, col);
  if (b.wallT === 'pierre') { box(ctx, 0.32, 0.32, 0.45, 0.45, hgt + 3, hgt + 7, col); box(ctx, 0.55, 0.55, 0.68, 0.68, hgt + 3, hgt + 7, col); }
  else { ctx.fillStyle = '#6e4e30'; const p = P(0.5, 0.5, hgt + 3); ctx.beginPath(); ctx.moveTo(p[0] - 5, p[1] + 2); ctx.lineTo(p[0], p[1] - 4); ctx.lineTo(p[0] + 5, p[1] + 2); ctx.fill(); }
  ctx.restore();
}
function skinOf(v) { return ['#f1c9a5', '#d9a77f', '#b5825c', '#8b5e3c', '#e8b48f'][v.look % 5]; }
const HAIRS = ['#3a2616', '#6b4423', '#c49a5a', '#8a3a1e', '#1e1a18', '#a0703a'];
const TUNICS = ['#7b5a3a', '#5d7a4a', '#8a4b3d', '#4f6a8a', '#9a7b4a', '#6b5a7a', '#b08a5a', '#3f6b6b', '#a0603a'];
function lookOf(e, kind) {
  if (kind === 'raider') return { tunic: e.wyrmling ? '#5a2a20' : '#3d3a35', skin: e.wyrmling ? '#b04a2a' : '#c9a07a', hat: 'hood', tool: 'club', hair: '#222' };
  if (kind === 'soldier') return { tunic: '#3f5f9a', skin: '#e0b48f', hat: 'helmet', tool: 'spear', armor: true, shield: true, hair: '#3a2616' };
  const v = e.v, L = v.char && LOOKS[v.char] ? LOOKS[v.char] : null, ch = v.char ? CHAR[v.char] : null;
  if (L) return Object.assign({ tunic: ch ? ch.color : '#777777', skin: skinOf(v) }, L);
  const kid = isKid(e), old = !kid && v.look % 11 === 0;
  return { tunic: TUNICS[v.look % TUNICS.length], skin: skinOf(v), hair: old ? '#d9d4cc' : HAIRS[(v.look >> 2) % HAIRS.length], f: v.f, child: kid, old,
    beard: !v.f && !kid && (v.look >> 4) % 3 === 0 ? (old ? '#d9d4cc' : HAIRS[(v.look >> 2) % HAIRS.length]) : null,
    hat: kid ? 'none' : e.tool === 'fork' && v.look % 2 ? 'straw' : ['none', 'none', 'cap', 'hood', 'none', 'kerchief'][(v.look >> 3) % 6],
    apron: e.tool === 'hammer' ? '#4a3a2c' : null, tool: e.tool, size: kid ? 0.68 : old ? 0.95 : 0.95 + ((v.look >> 5) % 3) * 0.06, cane: old && !e.tool, ...(v.job === EXPLO ? { hat: 'feather', cape: '#3f6b4f', tool: 'pack', cane: false, apron: null } : {}) };
}
function ik(ax, ay, tx, ty, l1, l2, sgn) {
  const dx = tx - ax, dy = ty - ay; let d = Math.hypot(dx, dy) || 0.001; const ux = dx / d, uy = dy / d;
  d = clamp(d, Math.abs(l1 - l2) + 0.05, l1 + l2 - 0.02);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + ux * a - uy * h * sgn, ay + uy * a + ux * h * sgn, ax + ux * d, ay + uy * d];
}
function limb(g, s, ax, ay, tx, ty, l1, l2, sgn, w, col, col2) {
  const [mx, my, ex, ey] = ik(ax, ay, tx, ty, l1, l2, sgn);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w * s;
  g.strokeStyle = col; g.beginPath(); g.moveTo(ax * s, ay * s); g.lineTo(mx * s, my * s); g.stroke();
  g.strokeStyle = col2; g.beginPath(); g.moveTo(mx * s, my * s); g.lineTo(ex * s, ey * s); g.stroke();
  g.lineCap = 'butt';
  return [ex, ey];
}
function drawPerson(e, kind) {
  const [sx, sy] = w2sE(e.x, e.y); if (sx < -30 || sx > W + 30 || sy < -50 || sy > H + 30) { e._sx = null; return; }
  const L = lookOf(e, kind); const sz = L.size || 1;
  if (cam.z < 0.5) { const q = cam.z * 1.05 * sz, col = L.tunic && L.tunic.startsWith('#') ? L.tunic : kind === 'raider' ? '#7a2a22' : '#5b6f8f'; if (!kind && sel.has(e)) { ctx.strokeStyle = '#b6ff8a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx, sy, 7 * q, 3.4 * q, 0, 0, 7); ctx.stroke(); } ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(sx - 3 * q, sy - q, 6 * q, 2 * q); ctx.fillStyle = col; ctx.fillRect(sx - 2.4 * q, sy - 10 * q, 4.8 * q, 9.5 * q); ctx.fillStyle = L.skin || '#e8c39e'; ctx.fillRect(sx - 2 * q, sy - 14.5 * q, 4 * q, 4.5 * q); e._sx = sx; e._sy = sy; return; }
  const z = cam.z, s = z * 1.05 * sz; const moving = (e.path && e.path.length) || (kind && !e.dead);
  const sw = moving ? Math.sin(e.phase * (L.child ? 1.3 : 1)) * 2.2 : 0;
  const act = moving ? null : e.act;
  const bob = moving ? (1 - Math.abs(Math.sin(e.phase * (L.child ? 1.3 : 1)))) * 0.35 * s : 0;
  const bend = act === 'hoe' || act === 'herb' || act === 'pray' ? 2 * s : 0;
  const flip = (e.dir || 0) < 0 ? -1 : 1;
  ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 0, 4.2 * s, 1.8 * s, 0, 0, 7); ctx.fill();
  if (!kind && sel.has(e)) { ctx.strokeStyle = e.v.job === EXPLO ? '#8fd4ff' : '#b6ff8a'; ctx.lineWidth = 1.4 * z; ctx.beginPath(); ctx.ellipse(0, 0, 6.2 * s, 2.9 * s, 0, 0, 7); ctx.stroke(); }
  ctx.scale(flip, 1); ctx.translate(0, -bob);
  const robe = L.outfit === 'robe';
  const hexT = L.tunic.startsWith('#') ? L.tunic : '#777777';
  const ph = e.phase * (L.child ? 1.3 : 1), swing = moving ? Math.sin(ph) : 0;
  const off = ((e.v && e.v.id) || 0) * 0.73 + (e.x | 0) * 0.31;
  const breath = Math.sin(animT * 1.6 + off) * 0.18;
  const U = bob / s; // le sol, vu depuis le corps qui monte et descend
  // --- poses : cibles des mains (les membres ont une longueur fixe, résolue par cinématique inverse)
  let fh, bh, ta = 0, hop = 0;
  const rest = () => [-1.7, -5.6 + breath];
  if (moving) {
    const big = e.run ? 1.35 : 1;
    bh = [-1.3 + swing * 1.9 * big, -5.8 - Math.abs(swing) * 0.6];
    if (L.tool || L.cane) { fh = [3.1, -7 + Math.sin(ph * 2) * 0.25]; ta = L.tool === 'club' || L.tool === 'sword' ? 0.5 + Math.sin(ph) * 0.25 : -0.45; }
    else fh = [1.7 - swing * 1.9 * big, -5.8 - Math.abs(swing) * 0.6];
  } else switch (act) {
    case 'chop': case 'hammer': case 'pick': {
      const p = (animT * (act === 'hammer' ? 1.5 : 1.05) + off) % 1;
      const k = p < 0.6 ? Math.sin(p / 0.6 * Math.PI / 2) : p < 0.74 ? 1 - (p - 0.6) / 0.14 : 0;
      fh = [4.3 - 3.1 * k, -6.4 - 7.6 * k]; ta = 1.25 - 1.75 * k; bh = [fh[0] - 1, fh[1] + 1]; break;
    }
    case 'hoe': { const p = Math.sin(animT * 3 + off); fh = [3.7, -6 + p * 1.3]; bh = [2.9, -8.6 + p * 1.3]; break; }
    case 'fish': fh = [3.4, -7.4 + breath]; bh = [2.5, -6.6 + breath]; break;
    case 'music': fh = [2.3 + Math.sin(animT * 11) * 0.5, -6.6]; bh = [4.2, -9.2]; ta = Math.sin(animT * 12) * 0.2; break;
    case 'pray': fh = [2.7, -8.8]; bh = [2.5, -8.5]; break;
    case 'herb': fh = [3.9, -3.4 + Math.sin(animT * 3 + off) * 0.9]; bh = rest(); break;
    case 'magic': fh = [3.2, -7]; bh = [2.6, -13 + Math.sin(animT * 3) * 0.8]; break;
    case 'read': fh = [3, -8.2]; bh = [2.3, -7.9]; break;
    case 'talk': fh = [3 + Math.sin(animT * 2.3 + off) * 0.7, -7.8 + Math.sin(animT * 3.1 + off) * 1.3]; bh = rest(); break;
    case 'play': { const p = animT * 6 + off; fh = [3, -13 + Math.sin(p)]; bh = [-3, -13 + Math.cos(p)]; hop = Math.abs(Math.sin(p * 0.5)) * 1.6; break; }
    default: fh = L.tool || L.cane ? [3.1, -7 + breath] : [1.9, -5.6 + breath]; bh = rest();
  }
  if (hop) ctx.translate(0, -hop * s);
  const SH = [1.5, -10.2], SHB = [-1.3, -10.2], AL = 2.45;
  const sleeve = L.armor ? '#8a939d' : shade(hexT, 0.9), sleeveB = L.armor ? '#6f7882' : shade(hexT, 0.66);
  const leg = (hipX, p, c1, c2) => {
    const fx = hipX + (moving ? Math.sin(p) * 2.1 * (e.run ? 1.25 : 1) : 0), fy = U - (moving ? Math.max(0, Math.cos(p)) * 1.5 : 0) + (hop ? 0 : 0);
    const [x, y] = limb(ctx, s, hipX, -5, fx, fy, 2.6, 2.6, -1, 1.7, c1, c2);
    ctx.strokeStyle = '#231811'; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.moveTo(x * s, y * s); ctx.lineTo((x + 1.1) * s, y * s); ctx.stroke();
  };
  // jambe arrière
  if (!robe) leg(-0.8, ph + Math.PI, '#3b2b1f', '#2c2018');
  // cape
  if (L.cape) { ctx.fillStyle = L.cape; ctx.beginPath(); ctx.moveTo(-2.6 * s, -11 * s); ctx.lineTo(-4 * s - sw * 0.3 * s, -2 * s); ctx.lineTo(1 * s, -2.5 * s); ctx.lineTo(1.6 * s, -11 * s); ctx.fill(); }
  // dos chargé
  if (L.tool === 'pack' || e.carry) drawCarry(ctx, s, L.tool === 'pack' ? 'pack' : e.carry);
  // corps
  ctx.save(); if (bend) ctx.transform(1, 0, 0.18, 1, 0, 0);
  // bras arrière (derrière le corps)
  { const [x, y] = limb(ctx, s, SHB[0], SHB[1], bh[0], bh[1], AL, AL, 1, 1.5, sleeveB, sleeveB); ctx.fillStyle = shade('#c9a07a', 0.8); ctx.beginPath(); ctx.arc(x * s, y * s, 0.8 * s, 0, 7); ctx.fill(); }
  if (!robe) { ctx.restore(); leg(0.9, ph, '#4a3626', '#3a2a1e'); ctx.save(); if (bend) ctx.transform(1, 0, 0.18, 1, 0, 0); }
  const wide = L.wide ? 0.6 : 0;
  ctx.fillStyle = L.armor ? '#9aa3ad' : L.tunic;
  ctx.beginPath(); ctx.moveTo(-(3 + wide) * s, robe ? U * s : -4.5 * s); ctx.lineTo(-(2.4 + wide) * s, -11 * s); ctx.lineTo((2.4 + wide) * s, -11 * s); ctx.lineTo((3 + wide) * s, robe ? U * s : -4.5 * s); ctx.closePath(); ctx.fill();
  if (L.armor) { ctx.fillStyle = L.tunic; ctx.fillRect(-(2.6 + wide) * s, -6.5 * s, (5.2 + wide * 2) * s, 2 * s); }
  if (L.f && !robe && !L.armor) { ctx.fillStyle = L.tunic; ctx.beginPath(); ctx.moveTo(-3.5 * s, -2.6 * s); ctx.lineTo(-2.4 * s, -8 * s); ctx.lineTo(2.4 * s, -8 * s); ctx.lineTo(3.5 * s, -2.6 * s); ctx.fill(); }
  if (L.apron) { ctx.fillStyle = L.apron; ctx.fillRect(-1.8 * s, -9.5 * s, 3.6 * s, 6.5 * s); }
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-(2.6 + wide) * s, -7.2 * s, (5.2 + wide * 2) * s, 0.8 * s); // ceinture
  if (L.shield) { ctx.fillStyle = '#d9a94e'; ctx.beginPath(); ctx.arc(-3.4 * s, -7.5 * s, 2.4 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#3f5f9a'; ctx.fillRect(-3.8 * s, -9.4 * s, 0.8 * s, 3.8 * s); }
  // bras avant : épaule, coude, main
  const [hxu, hyu] = limb(ctx, s, SH[0], SH[1], fh[0], fh[1], AL, AL, 1, 1.6, sleeve, shade(hexT, 1.04));
  const hx = hxu * s, hy = hyu * s;
  if (L.cane) { ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(hx, hy - 0.6 * s); ctx.lineTo(hx + 0.5 * s, U * s); ctx.stroke(); }
  drawTool(ctx, s, L.tool, hx, hy, ta, act);
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.arc(hx, hy, 0.85 * s, 0, 7); ctx.fill();
  // tête
  const hy0 = -13.3 * s - (L.child ? -0.4 * s : 0);
  ctx.fillStyle = L.skin; ctx.beginPath(); ctx.arc(0, hy0, (L.child ? 2.8 : 2.5) * s, 0, 7); ctx.fill();
  if (L.hair && L.hat !== 'veil' && L.hat !== 'hood') { ctx.fillStyle = L.hair; ctx.beginPath(); ctx.arc(-0.4 * s, hy0 - 0.6 * s, 2.6 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); if (L.f) { ctx.fillRect(-2.9 * s, hy0 - 0.5 * s, 1.4 * s, 4.2 * s); } if (L.braids) { ctx.beginPath(); ctx.arc(-3 * s, hy0 + 2.5 * s, 1 * s, 0, 7); ctx.arc(2.6 * s, hy0 + 2.5 * s, 1 * s, 0, 7); ctx.fill(); } }
  if (L.beard) { ctx.fillStyle = L.beard; ctx.beginPath(); ctx.moveTo(-2.2 * s, hy0 + 0.4 * s); ctx.quadraticCurveTo(0.6 * s, hy0 + (L.wide && L.size < 0.9 ? 6.5 : 4.5) * s, 2.4 * s, hy0 + 0.4 * s); ctx.fill(); }
  ctx.fillStyle = '#2a1d14'; ctx.fillRect(1 * s, hy0 - 0.6 * s, 0.7 * s, 0.7 * s);
  drawHat(ctx, s, L, hy0);
  ctx.restore();
  ctx.restore();
  e._sx = sx; e._sy = sy;
}
function drawCarry(g, s, what) {
  const col = { log: '#8b5e34', stone: '#a6a093', ore: '#7c8590', sheaf: '#d8bf4a', fish: '#9fb6c4', bread: '#c98a3c', pack: '#7a5434' }[what] || '#8b5e34';
  g.fillStyle = col;
  if (what === 'log') { g.save(); g.translate(-3.2 * s, -10 * s); g.rotate(-0.5); g.fillRect(-1.2 * s, -5 * s, 2.4 * s, 9 * s); g.fillStyle = '#d7b07a'; g.beginPath(); g.ellipse(0, -5 * s, 1.2 * s, 0.6 * s, 0, 0, 7); g.fill(); g.restore(); }
  else if (what === 'sheaf') { g.beginPath(); g.moveTo(-4 * s, -4 * s); g.lineTo(-5.5 * s, -13 * s); g.lineTo(-2 * s, -13 * s); g.closePath(); g.fill(); }
  else if (what === 'pack') { g.fillRect(-5.2 * s, -12 * s, 3.4 * s, 7 * s); g.fillStyle = '#c0703a'; g.fillRect(-5.4 * s, -13.2 * s, 3.8 * s, 1.6 * s); }
  else { g.beginPath(); g.ellipse(-3.6 * s, -9 * s, 2 * s, 2.4 * s, 0, 0, 7); g.fill(); }
}
function drawTool(g, s, tool, hx, hy, a, act) {
  if (!tool) return;
  g.save(); g.translate(hx, hy); g.lineCap = 'round';
  const stick = (len, col, w) => { g.strokeStyle = col; g.lineWidth = w * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 1.8) * len * s, Math.sin(a - 1.8) * len * s); g.stroke(); return [Math.cos(a - 1.8) * len * s, Math.sin(a - 1.8) * len * s]; };
  switch (tool) {
    case 'axe': { const [x, y] = stick(6, '#6b4a2c', 1); g.fillStyle = '#c9d0d6'; g.beginPath(); g.arc(x, y, 1.8 * s, 0, 7); g.fill(); break; }
    case 'pick': { const [x, y] = stick(6, '#6b4a2c', 1); g.strokeStyle = '#aab3bc'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(x - 2.5 * s, y + 1 * s); g.quadraticCurveTo(x, y - 1.2 * s, x + 2.5 * s, y + 1 * s); g.stroke(); break; }
    case 'hammer': { const [x, y] = stick(4.5, '#6b4a2c', 1); g.fillStyle = '#5a5f66'; g.fillRect(x - 1.6 * s, y - 1 * s, 3.2 * s, 2 * s); break; }
    case 'fork': { g.strokeStyle = '#6b4a2c'; g.lineWidth = 0.9 * s; g.beginPath(); g.moveTo(0, 2 * s); g.lineTo(1 * s, -10 * s); g.stroke(); g.strokeStyle = '#9aa3ad'; g.beginPath(); for (const d of [-1, 0, 1]) { g.moveTo(1 * s + d * 0.8 * s, -10 * s); g.lineTo(1.1 * s + d * 0.9 * s, -12.5 * s); } g.stroke(); break; }
    case 'spear': { g.strokeStyle = '#6b4a2c'; g.lineWidth = 0.9 * s; g.beginPath(); g.moveTo(0, 3 * s); g.lineTo(0.6 * s, -13 * s); g.stroke(); g.fillStyle = '#d9dde2'; g.beginPath(); g.moveTo(0.6 * s, -16 * s); g.lineTo(-0.4 * s, -12.6 * s); g.lineTo(1.6 * s, -12.8 * s); g.fill(); break; }
    case 'sword': { g.strokeStyle = '#d9dde2'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(1.5 * s, -7 * s); g.stroke(); g.strokeStyle = '#d9a94e'; g.beginPath(); g.moveTo(-1 * s, -0.4 * s); g.lineTo(1.4 * s, 0.4 * s); g.stroke(); break; }
    case 'club': { stick(5, '#5b3f28', 1.6); break; }
    case 'staff': { g.strokeStyle = '#5b4a3a'; g.lineWidth = 1 * s; g.beginPath(); g.moveTo(0, 4 * s); g.lineTo(0.5 * s, -12 * s); g.stroke(); g.fillStyle = act === 'magic' ? '#dfe8ff' : '#9fb4ff'; g.beginPath(); g.arc(0.5 * s, -13 * s, (act === 'magic' ? 1.9 + Math.sin(animT * 6) * 0.4 : 1.4) * s, 0, 7); g.fill(); break; }
    case 'lute': { g.fillStyle = '#b07a3a'; g.beginPath(); g.ellipse(-1.5 * s, -0.5 * s, 2.2 * s, 1.7 * s, -0.5, 0, 7); g.fill(); g.strokeStyle = '#6b4a2c'; g.lineWidth = 0.8 * s; g.beginPath(); g.moveTo(-1.5 * s, -0.5 * s); g.lineTo(3 * s, -4 * s); g.stroke(); break; }
    case 'basket': { g.fillStyle = '#a07a44'; g.beginPath(); g.ellipse(0, 1 * s, 2.2 * s, 1.4 * s, 0, 0, Math.PI); g.fill(); g.fillStyle = '#6fae54'; g.beginPath(); g.arc(-0.6 * s, 0.6 * s, 0.9 * s, 0, 7); g.arc(0.8 * s, 0.4 * s, 0.8 * s, 0, 7); g.fill(); break; }
    case 'ledger': { g.fillStyle = '#6b2f2a'; g.fillRect(-1.4 * s, -1.6 * s, 2.8 * s, 3.4 * s); g.fillStyle = '#f0e6cc'; g.fillRect(-1 * s, -1.2 * s, 2 * s, 2.6 * s); break; }
    case 'rod': { g.strokeStyle = '#6b4a2c'; g.lineWidth = 0.8 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(7 * s, -7 * s); g.stroke(); if (act === 'fish') { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(7 * s, -7 * s); g.lineTo(9 * s, 4 * s + Math.sin(animT * 2) * s); g.stroke(); } break; }
  }
  g.restore();
}
function drawHat(g, s, L, hy) {
  switch (L.hat) {
    case 'hood': g.fillStyle = shade(L.tunic.startsWith('#') ? L.tunic : '#555555', 0.78); g.beginPath(); g.arc(0, hy - 0.4 * s, 3 * s, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(2.8 * s, hy + 3 * s); g.lineTo(-2.8 * s, hy + 3 * s); g.fill(); g.fillStyle = L.skin; g.beginPath(); g.arc(0.5 * s, hy + 0.3 * s, 1.9 * s, 0, 7); g.fill(); g.fillStyle = '#2a1d14'; g.fillRect(1 * s, hy - 0.6 * s, 0.7 * s, 0.7 * s); break;
    case 'cap': g.fillStyle = '#8b2e2e'; g.beginPath(); g.ellipse(0, hy - 2 * s, 2.9 * s, 1.4 * s, 0, Math.PI, 0); g.fill(); g.fillRect(-2.9 * s, hy - 2.2 * s, 5.8 * s, 0.8 * s); break;
    case 'straw': g.fillStyle = '#e2c46a'; g.beginPath(); g.ellipse(0, hy - 1.8 * s, 4.6 * s, 1.3 * s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, hy - 2.6 * s, 2.3 * s, 1.5 * s, 0, Math.PI, 0); g.fill(); break;
    case 'kerchief': g.fillStyle = '#c0504a'; g.beginPath(); g.arc(0, hy - 0.6 * s, 2.7 * s, Math.PI, 0); g.fill(); break;
    case 'helmet': g.fillStyle = '#b8c0c8'; g.beginPath(); g.arc(0, hy - 0.6 * s, 2.9 * s, Math.PI, 0); g.fill(); g.fillRect(-0.3 * s, hy - 0.6 * s, 0.6 * s, 2.6 * s); break;
    case 'veil': g.fillStyle = '#2b2b33'; g.beginPath(); g.arc(0, hy - 0.4 * s, 3 * s, Math.PI * 0.9, Math.PI * 2.1); g.lineTo(3 * s, hy + 4 * s); g.lineTo(-3 * s, hy + 4 * s); g.fill(); g.fillStyle = '#f2efe6'; g.fillRect(-2.2 * s, hy - 2.4 * s, 4.4 * s, 0.9 * s); g.fillStyle = L.skin; g.beginPath(); g.arc(0.4 * s, hy + 0.4 * s, 1.8 * s, 0, 7); g.fill(); g.fillStyle = '#2a1d14'; g.fillRect(1 * s, hy - 0.4 * s, 0.7 * s, 0.7 * s); break;
    case 'feather': g.fillStyle = '#2f5e57'; g.beginPath(); g.ellipse(0, hy - 2 * s, 3.2 * s, 1.5 * s, -0.2, Math.PI, 0); g.fill(); g.strokeStyle = '#e8d070'; g.lineWidth = 0.9 * s; g.beginPath(); g.moveTo(1.5 * s, hy - 2.5 * s); g.quadraticCurveTo(5 * s, hy - 5 * s, 4 * s, hy - 7 * s); g.stroke(); break;
    case 'wizard': g.fillStyle = '#3a2f6a'; g.beginPath(); g.moveTo(-3.8 * s, hy - 1.4 * s); g.lineTo(1 * s, hy - 10 * s); g.lineTo(3.8 * s, hy - 1.4 * s); g.fill(); g.fillStyle = '#d9c46a'; g.beginPath(); g.arc(0.5 * s, hy - 5 * s, 0.6 * s, 0, 7); g.fill(); break;
    case 'crown': g.fillStyle = '#e1b54c'; g.beginPath(); g.moveTo(-2.4 * s, hy - 2 * s); g.lineTo(-2.4 * s, hy - 4.5 * s); g.lineTo(-1.2 * s, hy - 3 * s); g.lineTo(0, hy - 5 * s); g.lineTo(1.2 * s, hy - 3 * s); g.lineTo(2.4 * s, hy - 4.5 * s); g.lineTo(2.4 * s, hy - 2 * s); g.fill(); break;
  }
}
function drawCart(c) {
  const [sx, sy] = w2sE(c.x, c.y); const s = cam.z; ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, 0, 9 * s, 3 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-7 * s, -8 * s, 14 * s, 5 * s); ctx.fillStyle = c.col; ctx.beginPath(); ctx.moveTo(-7 * s, -8 * s); ctx.quadraticCurveTo(0, -17 * s, 7 * s, -8 * s); ctx.fill();
  ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.arc(-4 * s, -2 * s, 2.4 * s, 0, 7); ctx.arc(4 * s, -2 * s, 2.4 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5c3c'; ctx.beginPath(); ctx.ellipse((c.dir > 0 ? 11 : -11) * s, -6 * s, 4 * s, 3 * s, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function drawCat(c) {
  const [sx, sy] = w2sE(c.x, c.y); const s = cam.z; ctx.save(); ctx.translate(sx, sy); if (c.dir < 0) ctx.scale(-1, 1);
  ctx.fillStyle = '#e08a3c'; ctx.beginPath(); ctx.ellipse(0, -3 * s, 4 * s, 2.3 * s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4 * s, -5 * s, 2 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(3 * s, -6.5 * s); ctx.lineTo(3.5 * s, -8.5 * s); ctx.lineTo(4.6 * s, -6.8 * s); ctx.moveTo(4.6 * s, -6.8 * s); ctx.lineTo(5.6 * s, -8.3 * s); ctx.lineTo(5.9 * s, -6 * s); ctx.fill();
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(-4 * s, -3 * s); ctx.quadraticCurveTo(-7 * s, -4 * s + Math.sin(animT * 3) * 2 * s, -6 * s, -8 * s); ctx.stroke();
  ctx.restore(); c._sx = sx; c._sy = sy;
}
function updateCat(dt) {
  if (!cat) { const m = manor(); if (!m) return; cat = { x: m.x + 2.5, y: m.y + 2.5, tx: m.x + 2, ty: m.y + 3, wait: 0, dir: 1 }; }
  if (cat.wait > 0) { cat.wait -= dt; return; }
  const dx = cat.tx - cat.x, dy = cat.ty - cat.y, d = Math.hypot(dx, dy);
  if (d < 0.05) { cat.wait = 2 + Math.random() * 5; const m = manor(); cat.tx = clamp(m.x + 1 + (Math.random() - 0.5) * 8, 1, N - 1); cat.ty = clamp(m.y + 1 + (Math.random() - 0.5) * 8, 1, N - 1); return; }
  const sp = Math.min(d, dt * 0.9); cat.x += dx / d * sp; cat.y += dy / d * sp; cat.dir = dx - dy;
}
function drawEffects(after) {
  for (const e of effects) {
    if ((e.k === 'fire' || e.k === 'spark2' || e.k === 'bolt' || e.k === 'firefly' || e.k === 'magic' || e.k === 'note') !== after) continue;
    const [sx, sy] = w2s(e.x, e.y, e.z || 0); const z = cam.z;
    if (e.k === 'smoke') { ctx.fillStyle = `rgba(220,220,225,${e.life * 0.35})`; ctx.beginPath(); ctx.arc(sx, sy, (3 + (1 - e.life) * 7) * z, 0, 7); ctx.fill(); }
    else if (e.k === 'dust') { ctx.fillStyle = e.col; ctx.globalAlpha = e.life * 0.6; ctx.beginPath(); ctx.arc(sx, sy, (2 + (1 - e.life) * 5) * z, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    else if (e.k === 'snow') { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(sx, sy, 2 * z, 2 * z); }
    else if (e.k === 'ring') { const t = 1 - e.life; ctx.strokeStyle = `rgba(255,255,255,${e.life * 0.6})`; ctx.lineWidth = z; ctx.beginPath(); ctx.ellipse(sx, sy, (2 + t * 9) * z, (1 + t * 4.5) * z, 0, 0, 7); ctx.stroke(); if (t < 0.25) { ctx.fillStyle = '#c9d6dc'; ctx.beginPath(); ctx.ellipse(sx, sy - (3 - Math.abs(t - 0.12) * 20) * z, 1.2 * z, 2.4 * z, 0.5, 0, 7); ctx.fill(); } }
    else if (e.k === 'fire') { ctx.fillStyle = `rgba(255,${120 + e.life * 100 | 0},40,${e.life})`; ctx.beginPath(); ctx.arc(sx, sy, (2 + e.life * 4) * z, 0, 7); ctx.fill(); }
    else if (e.k === 'note') { ctx.fillStyle = `rgba(255,236,170,${Math.min(1, e.life)})`; ctx.font = `bold ${Math.round(11 * z)}px Georgia, serif`; ctx.textAlign = 'center'; ctx.fillText(e.life > 0.8 ? '♪' : '♫', sx + Math.sin(e.life * 5) * 4 * z, sy); }
    else if (e.k === 'magic') { ctx.fillStyle = `rgba(170,190,255,${e.life})`; ctx.beginPath(); ctx.arc(sx, sy, 1.8 * z, 0, 7); ctx.fill(); }
    else if (e.k === 'spark') { ctx.fillStyle = `rgba(255,240,180,${e.life * 2})`; ctx.beginPath(); ctx.arc(sx, sy, 3 * z, 0, 7); ctx.fill(); }
    else if (e.k === 'spark2') { ctx.fillStyle = e.col; ctx.globalAlpha = Math.min(1, e.life); ctx.fillRect(sx + e.ox * z, sy, 2.5 * z, 2.5 * z); ctx.globalAlpha = 1; }
    else if (e.k === 'arrow' || e.k === 'bolt') { const t = 1 - e.life; const [ax, ay] = w2s(e.x + (e.tx - e.x) * t, e.y + (e.ty - e.y) * t, 30 * (1 - t) + Math.sin(t * Math.PI) * 20); ctx.strokeStyle = e.k === 'bolt' ? '#b9c8ff' : '#3a2a1e'; ctx.lineWidth = (e.k === 'bolt' ? 3 : 1.4) * z; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 6 * z, ay + 2 * z); ctx.stroke(); }
  }
}
function drawNight() {
  const d = darkness(), season = curSeason();
  const dusk = d > 0 && d < 1 ? Math.sin(d * Math.PI) : 0;
  if (dusk > 0.01) { ctx.fillStyle = `rgba(255,130,50,${dusk * 0.18})`; ctx.fillRect(0, 0, W, H); }
  if (d <= 0.01) return;
  const lw = lightCv.width, lh = lightCv.height, k = 0.5;
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, lw, lh);
  lctx.fillStyle = `rgba(12,18,48,${d * 0.72})`; lctx.fillRect(0, 0, lw, lh);
  lctx.globalCompositeOperation = 'destination-out';
  const lights = [];
  for (const bd of S.buildings) { const b = B[bd.t]; if (!b.light) continue; const [cx, cy] = bCenter(bd); lights.push([cx, cy, b.light, b.lightColor, b.h || 10]); }
  for (const bd of S.buildings) if (bd.fire) { const [cx, cy] = bCenter(bd); lights.push([cx, cy, 130, '255,140,50', 10]); }
  for (const h of hamlets) if (isSeen(h.x + 1, h.y + 1)) lights.push([h.x + 1.5, h.y + 1.5, 120, h.nb === 'aelwen' ? '150,255,200' : null, 10]);
  for (const st of sites) if (st.k === 'meteore' && !S.sitesDone[st.i]) lights.push([st.x + 0.5, st.y + 0.5, 70, '150,170,255', 4]);
  for (const e of villagers) if (!e.hidden && (e.torch || e.lightTorch)) lights.push([e.x, e.y, e.lightTorch ? 44 : 34, null, 10]);
  for (const e of villagers) if (!e.hidden && e.act === 'magic') lights.push([e.x, e.y, 60, '150,170,255', 12]);
  for (const s of soldiers) lights.push([s.x, s.y, 40, null, 10]);
  for (const r of raiders) lights.push([r.x, r.y, 38, '255,120,60', 10]);
  for (const [x, y, rad, , zz] of lights) {
    const [sx, sy] = w2s(x, y, zz * 0.5); const R = rad * cam.z * k * (0.95 + Math.sin(animT * 6 + x) * 0.03);
    if (sx * k < -R || sx * k > lw + R || sy * k < -R || sy * k > lh + R) continue;
    const g = lctx.createRadialGradient(sx * k, sy * k, 0, sx * k, sy * k, R); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.5, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g; lctx.beginPath(); lctx.arc(sx * k, sy * k, R, 0, 7); lctx.fill();
  }
  ctx.drawImage(lightCv, 0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, rad, colr, zz] of lights) {
    const [sx, sy] = w2s(x, y, zz * 0.5); const R = rad * cam.z * 0.55; if (sx < -R || sx > W + R || sy < -R || sy > H + R) continue;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R); g.addColorStop(0, `rgba(${colr || '255,170,80'},${0.22 * d})`); g.addColorStop(1, `rgba(${colr || '255,170,80'},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R, 0, 7); ctx.fill();
  }
  // lucioles d'été et du bosquet
  if (season === 'ete' || countB('bosquet')) {
    const anchors = season === 'ete' ? S.buildings.filter(b => b.t === 'ferme' || b.t === 'jardin' || b.t === 'bosquet') : S.buildings.filter(b => b.t === 'bosquet');
    for (const a of anchors) for (let i = 0; i < 6; i++) { const t = animT * 0.4 + i * 1.7 + a.id; const [sx, sy] = w2s(a.x + 1 + Math.sin(t) * 1.4, a.y + 1 + Math.cos(t * 1.3) * 1.4, 8 + Math.sin(t * 2) * 4); const al = (Math.sin(t * 3 + i) * 0.5 + 0.5) * d; ctx.fillStyle = `rgba(200,255,140,${al})`; ctx.beginPath(); ctx.arc(sx, sy, 1.8 * cam.z, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function drawDragon() {
  const dg = dragon; const [gx, gy] = w2s(dg.x, dg.y, 0); const [sx, sy] = w2s(dg.x, dg.y, Math.max(0, 70 - (dg.fall || 0))); const s = cam.z * 1.7; const flap = Math.sin(dg.t * 5);
  ctx.save(); ctx.globalAlpha = dg.dying ? Math.max(0, 1 - dg.t / 10) : 1;
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(gx, gy, 40 * s, 12 * s, 0, 0, 7); ctx.fill();
  ctx.translate(sx, sy); ctx.scale(s, s);
  ctx.fillStyle = '#3b2622';
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-40, -30 * flap - 10); ctx.lineTo(-30, -2); ctx.lineTo(-48, -20 * flap); ctx.lineTo(-14, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(40, -30 * flap - 10); ctx.lineTo(30, -2); ctx.lineTo(48, -20 * flap); ctx.lineTo(14, 6); ctx.fill();
  ctx.fillStyle = '#5a2e26'; ctx.beginPath(); ctx.ellipse(0, 4, 9, 16, 0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, 18); ctx.quadraticCurveTo(-20, 34, -8, 46); ctx.lineTo(-4, 40); ctx.quadraticCurveTo(-12, 30, 4, 18); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, -14, 5, 7, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(6, -16, 1.4, 0, 7); ctx.fill();
  ctx.restore();
}
let exArrows = [], exIdx = 0;
function explorers() { return villagers.filter(e => e.v.job === EXPLO); }
function focusExplorer(e) { if (!e) return; const d = e.hidden && e.inside && bById.get(e.inside) ? doorPt(bById.get(e.inside)) : [e.x, e.y]; const [X, Y] = iso(d[0], d[1]); cam.x = X; cam.y = Y - (hgt ? smoothH(d[0], d[1]) : 0); if (cam.z < 0.9) cam.z = 1.1; clampCam(); setTool(null); setSel([e]); sfx('click'); }
function nextExplorer() { const l = explorers(); if (!l.length) { toast('Aucun explorateur : nommez-en un dans <b>Travail</b> (T).'); return; } exIdx = (exIdx + 1) % l.length; focusExplorer(l[exIdx]); }
function drawExplorerMarks() { // fanion bleu au-dessus de chaque explorateur, flèche au bord de l'écran s'il est hors champ
  exArrows = []; if (S.demo) return; const l = explorers(); if (!l.length) return;
  const mx0 = 26, mx1 = W - 26, my0 = 78, my1 = H - 190;
  l.forEach((e, k) => {
    const d = e.hidden && e.inside && bById.get(e.inside) ? doorPt(bById.get(e.inside)) : [e.x, e.y]; const [sx, sy] = w2sE(d[0], d[1]);
    const on = sx > 10 && sx < W - 10 && sy > 60 && sy < H - 20, busy = e.orders && e.orders.length;
    if (on) { if (e.hidden) return; const z = Math.max(0.75, Math.min(1.3, cam.z)), y = sy - (cam.z < 0.5 ? 16 : 27) * cam.z - 8 - Math.sin(animT * 3 + k) * 1.5;
      ctx.strokeStyle = '#1c2a3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, y + 9 * z); ctx.lineTo(sx, y - 7 * z); ctx.stroke();
      ctx.fillStyle = busy ? '#4aa3e8' : '#ffd24a'; ctx.beginPath(); ctx.moveTo(sx, y - 7 * z); ctx.lineTo(sx + 9 * z, y - 3.5 * z); ctx.lineTo(sx, y); ctx.closePath(); ctx.fill(); ctx.stroke(); return; }
    const cx = W / 2, cy = (my0 + my1) / 2, dx = sx - cx, dy = sy - cy, t = Math.min((dx > 0 ? mx1 - cx : cx - mx0) / Math.abs(dx || 1e-6), (dy > 0 ? my1 - cy : cy - my0) / Math.abs(dy || 1e-6)), ax = cx + dx * t, ay = cy + dy * t, an = Math.atan2(dy, dx);
    ctx.save(); ctx.translate(ax, ay); ctx.fillStyle = 'rgba(20,28,40,.85)'; ctx.strokeStyle = busy ? '#4aa3e8' : '#ffd24a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); ctx.stroke();
    ctx.rotate(an); ctx.fillStyle = busy ? '#8fd4ff' : '#ffd24a'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-4, -6); ctx.lineTo(-1, 0); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill(); ctx.restore();
    exArrows.push({ x: ax, y: ay, e });
  });
}
function drawMarkers() {
  drawExplorerMarks();
  const used = [];
  for (const e of villagers) {
    if (e.hidden || !e.v.char || e._sx == null) continue; const m = charMarker(e.v.char); if (!m) continue;
    const bob = Math.sin(animT * 4) * 2; const x = e._sx; let y = e._sy - 21 * cam.z - 4 + bob;
    if (used.some(([ux, uy]) => Math.abs(ux - x) < 16 && Math.abs(uy - y) < 22)) continue; used.push([x, y]);
    ctx.fillStyle = m === '?' ? '#ffd76a' : '#fff4d6'; ctx.strokeStyle = '#3a2610'; ctx.lineWidth = 3;
    ctx.font = `bold ${Math.round(18 * Math.max(0.9, cam.z))}px Cinzel, Georgia, serif`; ctx.textAlign = 'center';
    ctx.strokeText(m, x, y); ctx.fillText(m, x, y);
  }
  if (cam.z >= 0.5) for (const h of hamlets) { if (!isSeen(h.x + 1, h.y + 1)) continue; const [px, py] = w2s(h.x + 1.5, h.y + 1.5, 62); if (px < -100 || px > W + 100 || py < 0 || py > H) continue; const label = HAMLET[h.nb].name; ctx.font = `600 ${Math.round(13 * clamp(cam.z, 0.85, 1.2))}px Cinzel, Georgia, serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(30,20,12,.85)'; ctx.strokeText(label, px, py); ctx.fillStyle = NEIGHBORS[h.nb].color; ctx.fillText(label, px, py); }
  // nom au survol
  const hv = hoverVillager; if (hv && !hv.hidden && hv._sx != null) { const label = personLabel(hv); ctx.font = `600 13px Alegreya Sans, sans-serif`; ctx.textAlign = 'center'; const w = ctx.measureText(label).width + 12; ctx.fillStyle = 'rgba(30,22,16,.85)'; ctx.fillRect(hv._sx - w / 2, hv._sy + 4, w, 18); ctx.fillStyle = '#f3e8d2'; ctx.fillText(label, hv._sx, hv._sy + 17); }
}
function drawFootprint(x, y, s, col, stroke) {
  const z = tileH(x, y), f = (a, b) => { const [X, Y] = iso(a, b); return [(X - cam.x) * cam.z + W / 2, (Y - z - cam.y) * cam.z + H / 2]; };
  const pts = [f(x, y), f(x + s, y), f(x + s, y + s), f(x, y + s)];
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
  if (stroke) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); }
}
function drawTileCursor(x, y, col) { drawFootprint(x, y, 1, col, false); }
function ghostTiles() {
  if (!tool || tool.type !== 'build' || hover.x < 0) return [];
  const b = B[tool.id];
  if (dragLine && b.drag) { const { x0, y0 } = dragLine, x1 = hover.x, y1 = hover.y; const out = []; if (Math.abs(x1 - x0) >= Math.abs(y1 - y0)) { for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) out.push([x, y0]); } else { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) out.push([x0, y]); } return out; }
  const off = Math.floor((b.size - 1) / 2); return [[hover.x - off, hover.y - off]];
}
function drawGhost() {
  const b = B[tool.id]; const list = ghostTiles(); let money = { ...S.res };
  for (const [x, y] of list) {
    const err = canPlace(tool.id, x, y); let ok = !err && Object.entries(b.cost).every(([r, v]) => money[r] >= v);
    if (ok) for (const [r, v] of Object.entries(b.cost)) money[r] -= v;
    drawFootprint(x, y, b.size, ok ? 'rgba(143,196,106,.45)' : 'rgba(224,105,79,.45)', false);
    if (!b.road) { const sp = getBuildingSprite(tool.id, false, curSeason()); const [sx, sy] = w2s(x, y); ctx.globalAlpha = 0.6; if (b.wallT) { ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.z, cam.z); box(ctx, 0.32, 0.32, 0.68, 0.68, 0, 16, b.wallT === 'bois' ? '#8a6440' : '#aaa397'); ctx.restore(); } else blitB(sp, sx, sy, tool.rot && canRot(tool.id)); ctx.globalAlpha = 1; }
  }
  // rayon de puits / défense
  if (list.length === 1 && (b.firewatch)) { const [x, y] = list[0]; ctx.save(); ctx.strokeStyle = 'rgba(126,196,230,.6)'; ctx.setLineDash([4, 4]); const [cx, cy] = w2s(x + 0.5, y + 0.5); ctx.beginPath(); ctx.ellipse(cx, cy, b.firewatch * HW * cam.z * 1.41, b.firewatch * HH * cam.z * 1.41, 0, 0, 7); ctx.stroke(); ctx.restore(); }
}
function moveTarget() { const b = B[tool.bd.t], off = Math.floor((b.size - 1) / 2); return [hover.x - off, hover.y - off]; }
function drawMoveGhost() {
  const bd = tool.bd, b = B[bd.t]; drawFootprint(bd.x, bd.y, b.size, 'rgba(255,255,255,.7)', true);
  if (hover.x < 0) return; const [x, y] = moveTarget(), err = canPlace(bd.t, x, y, false, bd.id);
  drawFootprint(x, y, b.size, err ? 'rgba(224,105,79,.45)' : 'rgba(143,196,106,.45)', false);
  if (b.road) return; const [sx, sy] = w2s(x, y); ctx.globalAlpha = 0.65;
  if (b.wallT) { ctx.save(); ctx.translate(sx, sy); ctx.scale(cam.z, cam.z); box(ctx, 0.32, 0.32, 0.68, 0.68, 0, 16, b.wallT === 'bois' ? '#8a6440' : '#aaa397'); ctx.restore(); }
  else { const sp = getBuildingSprite(bd.t, false, curSeason(), bd.id); blitB(sp, sx, sy, tool.rot); }
  ctx.globalAlpha = 1;
}
function drawPlacementHint() {
  const b = B[tool.id]; if (!b.near || hover.x < 0) return;
  const off = Math.floor((b.size - 1) / 2), x = hover.x - off, y = hover.y - off, r = b.near.r;
  for (let yy = y - r; yy < y + b.size + r; yy++) for (let xx = x - r; xx < x + b.size + r; xx++) if (getT(xx, yy) === b.near.t) drawFootprint(xx, yy, 1, 'rgba(255,230,140,.28)', false);
}

/* ------------------------- sélection et ordres de déplacement ------------------------- */
let sel = new Set(), boxSel = null;
function selList() { for (const e of sel) if (e.gone || !villagers.includes(e)) sel.delete(e); return [...sel]; }
function setSel(list, add) { if (!add) sel = new Set(); for (const e of list) sel.add(e); if (sel.size) { selected = null; } renderInfo(); }
function clearSel() { if (sel.size) { sel = new Set(); renderInfo(); } }
function orderMove(sx, sy, queue) {
  const list = selList(); if (!list.length) return;
  const [wx, wy] = pickW(sx, sy), tx = Math.floor(wx), ty = Math.floor(wy);
  if (!inMap(tx, ty)) return;
  if (!costGrid) buildCost();
  if (!(costGrid[ty * N + tx] < 50)) { toast('On ne peut pas aller là.', 'bad'); return; }
  let sent = 0, cloud = 0, n = 0;
  for (const e of list) {
    const explo = e.v.job === EXPLO;
    if (!isSeen(tx, ty) && !explo) { cloud++; continue; }
    // petite formation autour du point
    let px = wx, py = wy; for (let k = n; k < n + 12; k++) { const a = k * 2.4, r = k ? 0.45 + Math.sqrt(k) * 0.42 : 0, qx = wx + Math.cos(a) * r, qy = wy + Math.sin(a) * r; if (inMap(Math.floor(qx), Math.floor(qy)) && costGrid[Math.floor(qy) * N + Math.floor(qx)] < 5) { px = qx; py = qy; n = k + 1; break; } }
    const from = e.hidden && e.inside && bById.get(e.inside) ? doorPt(bById.get(e.inside)) : [e.x, e.y];
    const last = queue && e.orders && e.orders.length ? e.orders[e.orders.length - 1] : null;
    if (!findPath(last ? last.x : from[0], last ? last.y : from[1], px, py)) continue;
    if (queue && e.orders && e.orders.length) e.orders.push({ x: px, y: py }); else { e.orders = [{ x: px, y: py }]; e.path = []; e.wait = 0; e.enter = false; e.arrived = false; }
    sent++;
  }
  if (sent) { sfx('click'); effects.push({ k: 'ring', x: wx, y: wy, z: 0, life: 1 }); puff(wx, wy, 4, '#bfe6a8'); }
  else toast(cloud ? 'Seuls les explorateurs s\'aventurent sous les nuages.' : 'Aucun chemin ne mène là : il faut peut-être un pont.', 'bad');
  renderInfo(true);
}
function releaseOrders(list) { for (const e of list) { e.orders = null; e.arrived = false; e.wait = 0; } renderInfo(); }
function followOrder(e) { // renvoie true si l'habitant obéit à un ordre
  if (!e.orders || !e.orders.length) return false;
  const o = e.orders[0];
  if (Math.hypot(e.x - o.x, e.y - o.y) < 0.35 && !e.hidden) {
    if (e.orders.length > 1 || e.v.job === EXPLO) { e.orders.shift(); e.wait = 0.2; if (!e.orders.length) { e.orders = null; if (sel.has(e)) renderInfo(true); } return true; }
    e.act = 'idle'; e.label = 'attend vos ordres'; e.wait = 1.2; e.arrived = true; return true;
  }
  walkTo(e, { pt: [o.x, o.y], exact: true, act: 'idle', label: e.v.job === EXPLO ? 'gagne le point indiqué' : 'se rend où vous l\'avez dit', run: true });
  if (!e.path.length) { e.ofail = (e.ofail || 0) + 1; if (e.ofail > 2) { e.orders.shift(); e.ofail = 0; if (!e.orders.length) e.orders = null; } } else e.ofail = 0;
  return true;
}
function renderSelInfo(soft) {
  const el = $('#info'), list = selList(); if (!list.length) { el.hidden = true; return; }
  const one = list.length === 1 ? list[0] : null, ordered = list.filter(e => e.orders && e.orders.length).length, ex = list.filter(e => e.v.job === EXPLO).length;
  const name = e => e.v.char && CHAR[e.v.char] ? CHAR[e.v.char].name : e.v.name;
  const jobs = {}; for (const e of list) { const j = e.v.job ? jobName(e.v.job) : isChild(e.v) ? 'Enfant' : 'Sans tâche'; jobs[j] = (jobs[j] || 0) + 1; }
  const html = `<h2>${one ? esc(name(one)) : list.length + ' habitants'}</h2>`
    + (one ? `<p>${esc(one.v.job ? jobName(one.v.job) : isChild(one.v) ? 'Enfant' : 'Sans tâche')} · ${esc(one.label || 'se repose')}</p>` : `<p>${Object.entries(jobs).map(([j, n]) => `${n} × ${esc(j)}`).join(' · ')}</p>`)
    + `<p><b>Clic droit</b> sur la carte : s'y rendre.${ex ? ' <b>Maj + clic droit</b> : tracer un itinéraire en plusieurs étapes. Un explorateur ne part que là où vous l\'envoyez.' : ''}</p>`
    + (ordered ? `<div class="stat"><span>Sous vos ordres</span><b>${ordered}</b></div>` : '')
    + `<div class="row" style="margin-top:8px;flex-wrap:wrap">${one ? '<button class="btn" id="s-talk">Parler</button>' : ''}${ordered ? '<button class="btn" id="s-free">Reprendre la routine</button>' : ''}<button class="btn ghost" id="s-none">Désélectionner</button></div>`;
  if (soft && el.dataset.h === html) return; el.dataset.h = html; el.innerHTML = html; el.hidden = false;
  const t = $('#s-talk'); if (t) t.onclick = () => talkTo(one);
  const f = $('#s-free'); if (f) f.onclick = () => releaseOrders(list);
  $('#s-none').onclick = clearSel;
}
function drawSelection() {
  const list = selList(); ctx.save();
  for (const e of list) {
    if (e.orders) e.orders.forEach((o, k) => { const [fx, fy] = w2sE(o.x, o.y), z = cam.z; ctx.strokeStyle = '#3a2610'; ctx.lineWidth = 1.5 * z; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 14 * z); ctx.stroke(); ctx.fillStyle = e.v.job === EXPLO ? '#6fc3ff' : '#8fe06a'; ctx.beginPath(); ctx.moveTo(fx, fy - 14 * z); ctx.lineTo(fx + 8 * z, fy - 11 * z); ctx.lineTo(fx, fy - 8 * z); ctx.fill(); if (e.orders.length > 1) { ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(10 * Math.max(1, z))}px Alegreya Sans, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(k + 1, fx, fy - 17 * z); } });
    if (e.hidden || e._sx == null) continue;
    if (e.orders && e.orders.length && !e.arrived) { const o = e.orders[0], [fx, fy] = w2sE(o.x, o.y); ctx.strokeStyle = 'rgba(190,255,160,.45)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(e._sx, e._sy); ctx.lineTo(fx, fy); ctx.stroke(); ctx.setLineDash([]); }
  }
  if (boxSel) { const x = Math.min(boxSel.x0, boxSel.x1), y = Math.min(boxSel.y0, boxSel.y1), w = Math.abs(boxSel.x1 - boxSel.x0), h = Math.abs(boxSel.y1 - boxSel.y0); ctx.fillStyle = 'rgba(160,230,120,.14)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(190,255,150,.9)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h); }
  ctx.restore();
}

/* ------------------------- caméra & entrées ------------------------- */
const keys = {};
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (k === 'escape') { if (tool) setTool(null); else if (sel.size) clearSel(); else if (!$('#drawer').hidden) closeDrawer(); else if (selected) { selected = null; renderInfo(); } }
  if (dialogOpen || modalOpen || !S || S.demo) return;
  if (k === ' ') { e.preventDefault(); S.speed = S.speed ? 0 : (S.lastSpeed || 1); if (S.speed) S.lastSpeed = S.speed; syncSpeed(); }
  if (k === '1') { S.speed = 1; syncSpeed(); } if (k === '2') { S.speed = 2; syncSpeed(); } if (k === '3') { S.speed = 4; syncSpeed(); }
  const panels = { q: 'quetes', v: 'villageois', c: 'commerce', h: 'chronique', o: 'options', t: 'travail' };
  if (panels[k] && !['z', 'q', 's', 'd'].includes(k)) toggleDrawer(panels[k]);
  if (k === 'e') nextExplorer();
  if (k === 'x') setTool(tool && tool.type === 'select' ? null : { type: 'select' });
  if (k === 'm') setTool(tool && tool.type === 'move' ? null : { type: 'move' });
  if (k === 'r') { if (tool && (tool.type === 'build' && canRot(tool.id) || tool.type === 'move' && tool.bd && canRot(tool.bd.t))) { tool.rot = tool.rot ? 0 : 1; if (tool.type === 'build') buildRot = tool.rot; sfx('click'); } else if (!tool && selected && bById.get(selected)) { rotateBuilding(bById.get(selected)); } }
});
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
function camKeys(dt) {
  if (dialogOpen || modalOpen) return;
  const sp = 600 * dt / cam.z;
  if (keys['arrowleft'] || keys['a']) cam.x -= sp;
  if (keys['arrowright'] || keys['d']) cam.x += sp;
  if (keys['arrowup'] || keys['w'] || keys['z']) cam.y -= sp;
  if (keys['arrowdown'] || keys['s']) cam.y += sp;
  clampCam();
}
function clampCam() { cam.x = clamp(cam.x, -N * HW, N * HW); cam.y = clamp(cam.y, -200, N * HH * 2); }
let drag = null, hoverVillager = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (!S) return; cv.setPointerCapture(e.pointerId);
  if (e.button === 2) { if (sel.size && !S.demo && (!tool || tool.type === 'select')) { orderMove(e.clientX, e.clientY, e.shiftKey); return; } setTool(null); return; }
  drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false, btn: e.button, box: !S.demo && (e.shiftKey || (tool && tool.type === 'select')) && !(tool && tool.type !== 'select'), shift: e.shiftKey };
  if (tool && tool.type === 'build' && B[tool.id].drag) { const [wx, wy] = pickW(e.clientX, e.clientY); dragLine = { x0: Math.floor(wx), y0: Math.floor(wy) }; }
});
cv.addEventListener('pointermove', e => {
  if (!S) return;
  const [wx, wy] = pickW(e.clientX, e.clientY); hover.x = Math.floor(wx); hover.y = Math.floor(wy); hover.sx = e.clientX; hover.sy = e.clientY;
  if (!inMap(hover.x, hover.y)) hover.x = -1;
  if (drag && !dragLine) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true; if (drag.moved && drag.box) boxSel = { x0: drag.x, y0: drag.y, x1: e.clientX, y1: e.clientY }; else if (drag.moved) { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; clampCam(); } }
  hoverVillager = pickVillager(e.clientX, e.clientY);
  cv.style.cursor = boxSel ? 'crosshair' : drag && drag.moved ? 'grabbing' : hoverVillager ? 'pointer' : tool ? 'crosshair' : 'default';
  updateTip(e);
});
cv.addEventListener('pointerup', e => {
  if (!S || !drag) return; const d = drag; drag = null;
  if (dragLine) { const list = ghostTiles(); dragLine = null; placeList(list); return; }
  if (boxSel) { const x0 = Math.min(boxSel.x0, boxSel.x1), x1 = Math.max(boxSel.x0, boxSel.x1), y0 = Math.min(boxSel.y0, boxSel.y1), y1 = Math.max(boxSel.y0, boxSel.y1); boxSel = null; const got = villagers.filter(v => !v.hidden && v._sx != null && v._sx >= x0 && v._sx <= x1 && v._sy - 8 * cam.z >= y0 - 6 && v._sy - 8 * cam.z <= y1 + 10); setSel(got, d.shift && tool && tool.type === 'select'); if (got.length) sfx('click'); return; }
  if (d.moved) return;
  click(e.clientX, e.clientY, d.shift);
});
cv.addEventListener('pointerleave', () => { hover.x = -1; $('#tip').hidden = true; });
cv.addEventListener('wheel', e => { e.preventDefault(); const [bx, by] = [(e.clientX - W / 2) / cam.z + cam.x, (e.clientY - H / 2) / cam.z + cam.y]; cam.z = clamp(cam.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.3, 2.6); cam.x = bx - (e.clientX - W / 2) / cam.z; cam.y = by - (e.clientY - H / 2) / cam.z; clampCam(); }, { passive: false });
function pickVillager(sx, sy) {
  let best = null, bd = 14 * Math.max(1, cam.z);
  for (const e of villagers) { if (e.hidden || e._sx == null) continue; const d = Math.hypot(e._sx - sx, e._sy - 8 * cam.z - sy); if (d < bd) { bd = d; best = e; } }
  return best;
}
function placeList(list) {
  let n = 0; for (const [x, y] of list) { if (canPlace(tool.id, x, y) || !affordable(B[tool.id].cost)) continue; place(tool.id, x, y, false, tool.rot); n++; }
  if (!n && list.length) { const err = canPlace(tool.id, list[0][0], list[0][1]); toast(err || 'Ressources insuffisantes : ' + costText(B[tool.id].cost), 'bad'); }
  renderBuild(); checkAch();
}
function click(sx, sy, shift) {
  initAudio(); if (S.demo) return;
  for (const a of exArrows) if (Math.hypot(a.x - sx, a.y - sy) < 16) { focusExplorer(a.e); return; }
  if (cat && cat._sx != null && Math.hypot(cat._sx - sx, cat._sy - 4 * cam.z - sy) < 10 * Math.max(1, cam.z) && !tool) { S.stats.cat++; sfx('meow'); effects.push({ k: 'spark', x: cat.x, y: cat.y, z: 10, life: 0.5 }); if (S.stats.cat === 1) toast('Le chat du village ronronne.'); checkAch(); return; }
  const [wx, wy] = pickW(sx, sy), x = Math.floor(wx), y = Math.floor(wy);
  if (tool && tool.type === 'build') { placeList(ghostTiles()); if (B[tool.id] && (B[tool.id].size > 1 || ['tour_mage', 'chateau', 'cathedrale', 'statue', 'bosquet', 'marche'].includes(tool.id))) { } return; }
  if (tool && tool.type === 'move') {
    if (!tool.bd) { const id = inMap(x, y) && occ[y * N + x]; const bd = id && bById.get(id); if (!bd) { toast('Cliquez sur le bâtiment à déplacer.'); return; } if (bd.fire) { toast('Impossible de déplacer un bâtiment en flammes !', 'bad'); return; } if (S.raidPending) { toast('Pas pendant une attaque !', 'bad'); return; } tool.bd = bd; tool.rot = bd.rot ? 1 : 0; sfx('click'); if (canRot(bd.t)) toast('Touche <b>R</b> pour tourner le bâtiment.'); return; }
    if (hover.x < 0) return; const bd = tool.bd, [nx, ny] = moveTarget(); if (nx === bd.x && ny === bd.y) { if ((tool.rot ? 1 : 0) !== (bd.rot ? 1 : 0)) { rotateBuilding(bd); toast(`${B[bd.t].name} tourné.`); } if (tool.once) setTool(null); else tool.bd = null; return; }
    const err = canPlace(bd.t, nx, ny, false, bd.id); if (err) { toast(err, 'bad'); return; }
    moveBuilding(bd, nx, ny, tool.rot); toast(`${B[bd.t].name} déplacé.`); S.stats.moved = (S.stats.moved || 0) + 1;
    if (tool.once) { setTool(null); if (!B[bd.t].road) { selected = bd.id; renderInfo(); } } else tool.bd = null;
    checkAch(); return;
  }
  if (tool && tool.type === 'cut') { if (getT(x, y) === T.FOREST && !occ[y * N + x] && isSeen(x, y)) { setT(x, y, T.GRASS); costGrid = null; S.cutTiles.push(y * N + x); S.res.bois = Math.min(derived.storage, S.res.bois + 4); S.stats.trees++; puff(x + 0.5, y + 0.5, 6, '#7a5a34'); sfx('chop'); terrainDirty = true; checkAch(); } return; }
  if (tool && tool.type === 'demolish') { const id = inMap(x, y) && occ[y * N + x]; const bd = id && bById.get(id); if (bd && bd.t !== 'manoir') { removeBuilding(bd, true); sfx('build'); toast(`${B[bd.t].name} démoli (moitié des matériaux récupérée).`); } return; }
  const v = pickVillager(sx, sy);
  if (v) { // un clic sélectionne, un second parle ; les personnages qui ont quelque chose à dire parlent tout de suite
    if (shift) { if (sel.has(v)) { sel.delete(v); renderInfo(); } else setSel([v], true); sfx('click'); return; }
    if ((sel.has(v) && sel.size === 1) || (v.v.char && charMarker(v.v.char))) { talkTo(v); return; }
    setSel([v]); sfx('click'); return;
  }
  if (sel.size) clearSel();
  const bl = inMap(x, y) && (blockAt.get(y * N + x) || blockAt.get((y + 1) * N + x + 1)); if (bl && isSeen(x, y) && (bl.den || !bl.free || blockAt.get(y * N + x))) { sfx('click'); if (bl.den) openDen(bl.den); else openHamlet(bl.hamlet); return; }
  const st = inMap(x, y) && (siteAt.get(y * N + x) || siteAt.get((y + 1) * N + x + 1)); if (st && isSeen(st.x, st.y)) { exploreSite(st); return; }
  const id = inMap(x, y) && occ[y * N + x]; const bd = id && bById.get(id);
  if (bd && !B[bd.t].road) { selected = bd.id; renderInfo(); sfx('click'); } else { selected = null; renderInfo(); }
}
function updateTip(e) {
  const tip = $('#tip');
  if (tool && tool.type === 'build' && hover.x >= 0) {
    const list = ghostTiles(); if (list.length) { const err = canPlace(tool.id, list[0][0], list[0][1]); const b = B[tool.id]; let extra = ''; if (!err && b.near) { const f = nearFactor({ t: tool.id, x: list[0][0], y: list[0][1] }); extra = ` · rendement ${Math.round(f * 100)} %`; } tip.innerHTML = err ? `<span style="color:var(--bad)">${esc(err)}</span>` : `${esc(b.name)}${list.length > 1 ? ' × ' + list.length : ''}${extra}`; tip.hidden = false; tip.style.left = (e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; return; }
  }
  if (tool && tool.type === 'move' && hover.x >= 0) {
    let h; if (!tool.bd) { const id = occ[hover.y * N + hover.x], bd = id && bById.get(id); h = bd ? `Déplacer : ${esc(B[bd.t].name)}` : 'Cliquez sur un bâtiment à déplacer'; }
    else { const [x, y] = moveTarget(), err = canPlace(tool.bd.t, x, y, false, tool.bd.id); h = err ? `<span style="color:var(--bad)">${esc(err)}</span>` : `Poser ici : ${esc(B[tool.bd.t].name)} (gratuit)`; }
    tip.innerHTML = h; tip.hidden = false; tip.style.left = (e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; return;
  }
  if (!tool && hover.x >= 0 && isSeen(hover.x, hover.y)) { const bl = blockAt.get(hover.y * N + hover.x); if (bl) { tip.innerHTML = bl.den ? `<b>Tanière de loups</b><br>${denState(bl.den) === 'tamed' ? 'Meute apprivoisée.' : denState(bl.den) ? 'Condamnée.' : 'Cliquez pour décider de son sort.'}` : `<b>${esc(HAMLET[bl.hamlet.nb].name)}</b><br>Cliquez pour rendre visite.`; tip.hidden = false; tip.style.left = (e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; return; } }
  if (!tool && hover.x >= 0) { const st = siteAt.get(hover.y * N + hover.x); if (st && isSeen(st.x, st.y)) { tip.innerHTML = `<b>${esc(SITES[st.k].name)}</b><br>${S.sitesDone[st.i] ? 'Déjà exploré.' : 'Cliquez pour explorer.'}`; tip.hidden = false; tip.style.left = (e.clientX + 16) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; return; } }
  tip.hidden = true;
}

/* ------------------------- dialogue ------------------------- */
let dlg = null;
function talkTo(e) {
  const v = e.v; sfx('click');
  if (v.char) {
    const q = questReadyFor(v.char); if (q) { openQuestTurnIn(q); return; }
    const sc = sceneFor(v.char); if (sc) { openScene(sc); return; }
    const ch = CHAR[v.char]; const active = CONTENT.quests.find(q => S.quests[q.id] && !S.quests[q.id].done && q.giver === v.char);
    openDialog(v, [active ? `Alors, Monseigneur, où en est « ${active.title} » ? ${goalText(active)} : ${questProgress(active).cur}/${questProgress(active).need}.` : genericLine()], null);
    return;
  }
  openDialog(v, [genericLine()], null);
}
function genericLine() {
  const pools = [RUM.general];
  if (S.res.nourriture < 5) pools.push(RUM.faim, RUM.faim, RUM.faim);
  if (S.bonheur > 70) pools.push(RUM.heureux); if (S.bonheur < 35) pools.push(RUM.malheureux, RUM.malheureux);
  if (isNight()) pools.push(RUM.nuit); const s = curSeason(); if (RUM[s]) pools.push(RUM[s]);
  if (S.pop.length >= derived.housing) pools.push(RUM.sansAbri);
  if (S.stats.raidsWon + S.stats.raidsLost > 0 && Math.random() < 0.2) pools.push(RUM.apresRaid);
  if (S.tier >= 4) pools.push(RUM.ville);
  const p = pick(pools.filter(Boolean)); return p && p.length ? pick(p) : 'Belle journée, Monseigneur.';
}
function openScene(sc) {
  const v = S.pop.find(p => p.char === sc.char) || { name: CHAR[sc.char].name, char: sc.char, look: 1 };
  openDialog(v, sc.lines.slice(), sc.choices && sc.choices.length ? sc.choices : null, sc);
}
function openQuestTurnIn(q) {
  const v = S.pop.find(p => p.char === q.giver) || { name: CHAR[q.giver] ? CHAR[q.giver].name : '?', char: q.giver, look: 1 };
  completeQuest(q);
  const out = []; const r = q.reward || {};
  if (r.res) for (const [k, n] of Object.entries(r.res)) out.push(`${n > 0 ? '+' : ''}${n} ${RES_NAME[k].toLowerCase()}`);
  if (r.unlock && B[r.unlock]) out.push('Débloqué : ' + B[r.unlock].name);
  const lines = (q.doneLines && q.doneLines.length ? q.doneLines.slice() : ['Merci, Monseigneur !']);
  lines[lines.length - 1] += out.length ? `\n\n[Récompense : ${out.join(' · ')}]` : '';
  openDialog(v, lines, null, null, `Quête accomplie : ${q.title}`);
}
function openDialog(v, lines, choices, scene, header) {
  const ch = v.char ? CHAR[v.char] : null;
  dlg = { v, lines, choices, scene, i: 0 }; closeDrawer();
  dialogOpen = true; $('#dialog').hidden = false;
  $('#d-who').innerHTML = `${esc(ch ? ch.name : v.name)}<small>${esc(header || (ch ? ch.role : 'villageois' + (v.f ? 'e' : '')))}</small>`;
  drawPortrait(v, ch); showLine();
}
let typeTimer = null;
function showLine() {
  const t = $('#d-text'), c = $('#d-choices'); const line = dlg.lines[dlg.i] || '';
  clearInterval(typeTimer); let k = 0; t.textContent = '';
  typeTimer = setInterval(() => { k += 2; t.textContent = line.slice(0, k); if (k >= line.length) clearInterval(typeTimer); }, 16);
  t.onclick = () => { clearInterval(typeTimer); t.textContent = line; };
  c.innerHTML = '';
  const last = dlg.i >= dlg.lines.length - 1;
  if (!last || !dlg.choices) { const b = document.createElement('button'); b.textContent = last ? 'Au revoir' : 'Continuer ▸'; b.onclick = () => { if (last) endDialog(); else { dlg.i++; showLine(); } }; c.appendChild(b); setTimeout(() => b.focus(), 0); return; }
  dlg.choices.forEach(ch => {
    const b = document.createElement('button'); b.innerHTML = esc(ch.text) + fxHint(ch.effects);
    const lack = lacking(ch.effects); if (lack) { b.disabled = true; b.style.opacity = .5; b.innerHTML += `<small>(pas assez de ${lack})</small>`; }
    b.onclick = () => {
      if (ch.effects && ch.effects.res) for (const [k, v] of Object.entries(ch.effects.res)) if (v < 0 && S.res[k] < -v) { toast(`Pas assez de ${RES_NAME[k].toLowerCase()}.`, 'bad'); return; }
      const out = applyEffects(ch.effects || {}); markScene();
      dlg.lines = [ (ch.reply || 'Bien, Monseigneur.') + (out.length ? `\n\n[${out.join(' · ')}]` : '') ]; dlg.i = 0; dlg.choices = null; dlg.scene = null; showLine();
    };
    c.appendChild(b);
  });
}
function markScene() { if (dlg && dlg.scene && !S.scenesDone[dlg.scene.id]) { S.scenesDone[dlg.scene.id] = true; S.stats.scenes++; if (!dlg.scene.choices || !dlg.scene.choices.length) { } } }
function endDialog() {
  if (dlg && dlg.scene) { markScene(); const sc = dlg.scene; if ((!sc.choices || !sc.choices.length) && sc.effects) applyEffects(sc.effects); }
  clearInterval(typeTimer); dialogOpen = false; dlg = null; $('#dialog').hidden = true; refreshBadges(); checkAch(); save();
}
function drawPortrait(v, ch) {
  const c = $('#portrait'), g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 96, 112);
  const e = villagers.find(x => x.v === v) || { v }; const L = lookOf(e);
  const skin = L.skin, tunic = L.armor ? '#9aa3ad' : L.tunic, hair = L.hair || '#3a2616';
  const sky = g.createLinearGradient(0, 0, 0, 112); sky.addColorStop(0, isNight() ? '#1d2747' : '#86a9c6'); sky.addColorStop(1, isNight() ? '#2e2a3a' : '#c9b48a'); g.fillStyle = sky; g.fillRect(0, 0, 96, 112);
  const k = L.child ? 0.86 : 1, cy = L.child ? 56 : 50; // tête plus basse pour un enfant
  if (L.cape) { g.fillStyle = L.cape; g.beginPath(); g.moveTo(6, 112); g.quadraticCurveTo(10, 74, 48, 72); g.quadraticCurveTo(86, 74, 90, 112); g.fill(); }
  g.fillStyle = tunic; g.beginPath(); g.moveTo(12, 112); g.quadraticCurveTo(14, 78, 48, 76); g.quadraticCurveTo(82, 78, 84, 112); g.fill();
  if (L.armor) { g.fillStyle = L.tunic; g.fillRect(14, 96, 68, 7); g.fillStyle = '#c4ccd4'; g.beginPath(); g.ellipse(24, 84, 10, 7, 0.3, 0, 7); g.ellipse(72, 84, 10, 7, -0.3, 0, 7); g.fill(); }
  else { g.fillStyle = shade(tunic.startsWith('#') ? tunic : '#666666', 0.8); g.beginPath(); g.moveTo(40, 78); g.lineTo(48, 92); g.lineTo(56, 78); g.fill(); }
  if (L.apron) { g.fillStyle = L.apron; g.fillRect(34, 86, 28, 26); }
  if (L.outfit === 'robe' && L.hat === 'wizard') { g.fillStyle = '#d9c46a'; g.beginPath(); g.arc(30, 100, 2, 0, 7); g.arc(64, 94, 1.6, 0, 7); g.fill(); }
  g.fillStyle = skin; g.fillRect(42, cy + 14, 12, 14);
  g.beginPath(); g.ellipse(48, cy, 17 * k, 20 * k, 0, 0, 7); g.fill();
  // cheveux
  if (L.hat !== 'veil' && L.hat !== 'hood') {
    g.fillStyle = hair;
    if (L.f) { g.beginPath(); g.ellipse(48, cy - 10 * k, 19 * k, 14 * k, 0, Math.PI, 0); g.fill(); g.fillRect(48 - 19 * k, cy - 10 * k, 7, 30 * k); g.fillRect(48 + 12 * k, cy - 10 * k, 7, 30 * k); if (L.braids) { g.beginPath(); g.arc(48 - 18 * k, cy + 24 * k, 5, 0, 7); g.arc(48 + 18 * k, cy + 24 * k, 5, 0, 7); g.fill(); } }
    else { g.beginPath(); g.ellipse(48, cy - 12 * k, 18 * k, 11 * k, 0, Math.PI, 0); g.fill(); }
  }
  if (L.beard) { g.fillStyle = L.beard; const long = L.size && L.size < 0.9 ? 30 : L.old ? 26 : 18; g.beginPath(); g.moveTo(32, cy + 4); g.quadraticCurveTo(48, cy + long + 8, 64, cy + 4); g.quadraticCurveTo(48, cy + 16, 32, cy + 4); g.fill(); g.fillRect(40, cy + 9, 16, 3); }
  // visage
  g.fillStyle = '#2a1d14'; const er = L.child ? 2.4 : 1.9; g.beginPath(); g.arc(41, cy, er, 0, 7); g.arc(55, cy, er, 0, 7); g.fill();
  if (L.old) { g.strokeStyle = shade(skin, 0.75); g.lineWidth = 1; g.beginPath(); g.moveTo(35, cy - 4); g.lineTo(38, cy - 3); g.moveTo(61, cy - 4); g.lineTo(58, cy - 3); g.moveTo(40, cy - 9); g.lineTo(56, cy - 9); g.stroke(); }
  if (!L.beard) { g.strokeStyle = shade(skin, 0.7); g.lineWidth = 1.4; g.beginPath(); g.arc(48, cy + 9, 5, 0.2, Math.PI - 0.2); g.stroke(); }
  g.fillStyle = 'rgba(220,110,90,.25)'; g.beginPath(); g.arc(37, cy + 7, 3.5, 0, 7); g.arc(59, cy + 7, 3.5, 0, 7); g.fill();
  if (L.child) { g.fillStyle = 'rgba(150,90,60,.35)'; for (const [x, y] of [[38, cy + 4], [41, cy + 6], [56, cy + 5], [59, cy + 3]]) { g.beginPath(); g.arc(x, y, 0.9, 0, 7); g.fill(); } }
  // couvre-chefs
  const tc = tunic.startsWith('#') ? tunic : '#666666';
  switch (L.hat) {
    case 'hood': g.fillStyle = shade(L.tunic, 0.75); g.beginPath(); g.moveTo(26, cy + 20); g.quadraticCurveTo(24, cy - 28, 48, cy - 26); g.quadraticCurveTo(72, cy - 28, 70, cy + 20); g.lineTo(64, cy + 20); g.quadraticCurveTo(66, cy - 16, 48, cy - 17); g.quadraticCurveTo(30, cy - 16, 32, cy + 20); g.fill(); break;
    case 'veil': g.fillStyle = '#2b2b33'; g.beginPath(); g.moveTo(24, cy + 34); g.quadraticCurveTo(22, cy - 28, 48, cy - 26); g.quadraticCurveTo(74, cy - 28, 72, cy + 34); g.lineTo(64, cy + 34); g.quadraticCurveTo(66, cy - 14, 48, cy - 15); g.quadraticCurveTo(30, cy - 14, 32, cy + 34); g.fill(); g.fillStyle = '#f2efe6'; g.fillRect(31, cy - 17, 34, 5); break;
    case 'cap': g.fillStyle = '#8b2e2e'; g.beginPath(); g.ellipse(48, cy - 18, 19, 7, -0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(52, cy - 22, 13, 8, 0, Math.PI, 0); g.fill(); break;
    case 'straw': g.fillStyle = '#e2c46a'; g.beginPath(); g.ellipse(48, cy - 15, 30, 7, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(48, cy - 19, 15, 10, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c0504a'; g.fillRect(33, cy - 20, 30, 3); break;
    case 'kerchief': g.fillStyle = '#c0504a'; g.beginPath(); g.ellipse(48, cy - 10, 19, 13, 0, Math.PI, 0); g.fill(); break;
    case 'helmet': g.fillStyle = '#aab3bc'; g.beginPath(); g.ellipse(48, cy - 14, 19, 15, 0, Math.PI, 0); g.fill(); g.fillRect(29, cy - 15, 38, 4); g.fillRect(46, cy - 14, 4, 14); if (L.cape) { g.fillStyle = L.cape; g.beginPath(); g.moveTo(48, cy - 29); g.quadraticCurveTo(60, cy - 40, 66, cy - 30); g.lineTo(50, cy - 26); g.fill(); } break;
    case 'feather': g.fillStyle = '#2f5e57'; g.beginPath(); g.ellipse(48, cy - 16, 21, 9, -0.15, Math.PI, 0); g.fill(); g.fillRect(27, cy - 17, 42, 4); g.strokeStyle = '#e8d070'; g.lineWidth = 3; g.beginPath(); g.moveTo(58, cy - 22); g.quadraticCurveTo(80, cy - 36, 72, cy - 48); g.stroke(); break;
    case 'wizard': g.fillStyle = '#3a2f6a'; g.beginPath(); g.moveTo(24, cy - 14); g.lineTo(58, cy - 48); g.lineTo(72, cy - 14); g.closePath(); g.fill(); g.fillStyle = '#d9c46a'; g.beginPath(); g.arc(50, cy - 28, 2, 0, 7); g.arc(58, cy - 36, 1.4, 0, 7); g.fill(); break;
    case 'crown': g.fillStyle = '#e1b54c'; g.beginPath(); g.moveTo(32, cy - 16); g.lineTo(32, cy - 30); g.lineTo(40, cy - 22); g.lineTo(48, cy - 34); g.lineTo(56, cy - 22); g.lineTo(64, cy - 30); g.lineTo(64, cy - 16); g.fill(); break;
  }
  // accessoire au premier plan
  g.save(); g.translate(78, 100); g.scale(2.6, 2.6); drawTool(g, 1, L.tool, 0, 0, 0.9, null); g.restore();
}

/* ------------------------- interface ------------------------- */
const ICONS = {
  bois: '<svg viewBox="0 0 20 20"><rect x="2" y="7" width="16" height="7" rx="3.5" fill="#8b5e34"/><ellipse cx="16" cy="10.5" rx="2.5" ry="3.5" fill="#d7b07a"/><ellipse cx="16" cy="10.5" rx="1" ry="1.5" fill="#a77a48"/></svg>',
  pierre: '<svg viewBox="0 0 20 20"><path d="M3 15 L5 8 L10 5 L16 7 L18 14 L12 17 Z" fill="#a6a093"/><path d="M5 8 L10 5 L11 9 Z" fill="#c9c3b6"/></svg>',
  nourriture: '<svg viewBox="0 0 20 20"><path d="M10 18 L10 6" stroke="#c99a3a" stroke-width="1.6"/><ellipse cx="10" cy="5" rx="2" ry="3" fill="#e0b84a"/><ellipse cx="7" cy="9" rx="1.8" ry="2.6" fill="#e0b84a" transform="rotate(-30 7 9)"/><ellipse cx="13" cy="9" rx="1.8" ry="2.6" fill="#e0b84a" transform="rotate(30 13 9)"/><ellipse cx="7" cy="13" rx="1.8" ry="2.6" fill="#d4a63c" transform="rotate(-30 7 13)"/><ellipse cx="13" cy="13" rx="1.8" ry="2.6" fill="#d4a63c" transform="rotate(30 13 13)"/></svg>',
  or: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="#e3b341"/><circle cx="10" cy="10" r="4.8" fill="none" stroke="#a87a1e" stroke-width="1.2"/></svg>',
  fer: '<svg viewBox="0 0 20 20"><path d="M3 13 L6 7 L17 7 L14 13 Z" fill="#7c8590"/><path d="M6 7 L17 7 L16 9 L5.2 9 Z" fill="#a8b2bc"/></svg>',
  cristaux: '<svg viewBox="0 0 20 20"><path d="M10 2 L14 8 L10 18 L6 8 Z" fill="#8fb8ff"/><path d="M10 2 L14 8 L10 9 Z" fill="#cfe0ff"/></svg>',
  pop: '<svg viewBox="0 0 20 20"><circle cx="10" cy="6" r="3.2" fill="#e8c09a"/><path d="M4 18 Q4 10 10 10 Q16 10 16 18 Z" fill="#7a8fb0"/></svg>',
  bon: '<svg viewBox="0 0 20 20"><path d="M10 17 L3.5 10.5 A3.8 3.8 0 0 1 10 5.5 A3.8 3.8 0 0 1 16.5 10.5 Z" fill="#e0694f"/></svg>',
  renom: '<svg viewBox="0 0 20 20"><path d="M10 2 L12.3 7.2 L18 7.6 L13.6 11.2 L15 17 L10 13.8 L5 17 L6.4 11.2 L2 7.6 L7.7 7.2 Z" fill="#d9a94e"/></svg>',
  def: '<svg viewBox="0 0 20 20"><path d="M10 2 L17 5 L16 11 Q14 16 10 18 Q6 16 4 11 L3 5 Z" fill="#6f86c7"/><path d="M10 4 L10 16" stroke="#d9a94e" stroke-width="1.5"/></svg>'
};
function renderTop() {
  if (!S) return;
  $('#town .rank').textContent = `${TIERS[S.tier].name} · ${TIERS[S.tier].title} ${S.lord}`;
  const bar = $('#resbar');
  if (!bar.dataset.built) {
    bar.innerHTML = RES.map(r => `<div class="res" id="r-${r}" title="${RES_NAME[r]}">${ICONS[r]}<span class="v"></span><span class="d"></span></div>`).join('') +
      `<div class="res" id="r-pop" title="Habitants / logements">${ICONS.pop}<span class="v"></span><span class="d"></span></div>` +
      `<div class="res" id="r-bon" title="Bonheur">${ICONS.bon}<span class="v"></span><span class="d"></span></div>` +
      `<div class="res" id="r-def" title="Défense de la ville">${ICONS.def}<span class="v"></span></div>` +
      `<div class="res" id="r-renom" title="Renommée">${ICONS.renom}<span class="v"></span></div>`;
    bar.dataset.built = 1;
  }
  for (const r of RES) {
    const el = $('#r-' + r); el.classList.toggle('locked', (r === 'fer' && S.tier < 3 && S.res.fer < 1) || (r === 'cristaux' && S.tier < 4 && S.res.cristaux < 1));
    el.querySelector('.v').textContent = fmt(S.res[r]); const d = rates[r] || 0;
    const de = el.querySelector('.d'); de.textContent = Math.abs(d) < 0.05 ? '' : (d > 0 ? '+' : '') + d.toFixed(0) + '/j'; de.className = 'd ' + (d > 0.05 ? 'pos' : d < -0.05 ? 'neg' : '');
    el.classList.toggle('full', r !== 'or' && r !== 'cristaux' && S.res[r] >= derived.storage - 0.5);
    el.title = `${RES_NAME[r]} — ${d >= 0 ? '+' : ''}${d.toFixed(1)} par jour${r !== 'or' && r !== 'cristaux' ? ` · stockage ${derived.storage}` : ''}`;
  }
  $('#r-pop .v').textContent = `${S.pop.length}/${derived.housing}`; $('#r-pop .d').textContent = derived.unemployed > 0 ? `${derived.unemployed} libre${derived.unemployed > 1 ? 's' : ''}` : '';
  $('#r-pop').title = `Habitants ${S.pop.length} · logements ${derived.housing} · emplois ${derived.workersNeeded}`;
  $('#r-bon .v').textContent = Math.round(S.bonheur) + '%'; const tb = S.targetBonheur || S.bonheur; const de = $('#r-bon .d'); de.textContent = tb > S.bonheur + 1 ? '▲' : tb < S.bonheur - 1 ? '▼' : ''; de.className = 'd ' + (tb > S.bonheur + 1 ? 'pos' : 'neg');
  $('#r-def .v').textContent = derived.defense; $('#r-renom .v').textContent = Math.floor(S.renom);
  $('#day').textContent = `Jour ${S.day} · An ${year()}`;
  const f = dayFrac(); const hours = Math.floor(f * 24), mins = Math.floor((f * 24 - hours) * 6) * 10;
  $('#season').textContent = `${SEASON_NAME[curSeason()]} · ${String(hours).padStart(2, '0')}h${String(mins).padStart(2, '0')}${S.buffs.length ? ' · ' + S.buffs.map(b => BUFF_NAME[b.id]).join(', ') : ''}`;
  drawSun();
  if (selected) renderInfo(true);
  if (!$('#drawer').hidden && ['quetes', 'commerce', 'villageois', 'travail'].includes(drawerName)) renderDrawer(true);
}
function drawSun() {
  const c = $('#sun'), g = c.getContext('2d'), f = dayFrac(); g.clearRect(0, 0, 68, 68);
  g.save(); g.translate(34, 34);
  g.fillStyle = '#1b2440'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
  g.fillStyle = '#7fb0d8'; g.beginPath(); g.arc(0, 0, 30, Math.PI, 0); g.fill();
  g.fillStyle = '#5b7a3a'; g.fillRect(-30, 0, 60, 2);
  const a = (f - 0.25) * Math.PI * 2 - Math.PI; // midi en haut
  const sx = Math.cos(a) * 21, sy = Math.sin(a) * 21;
  g.fillStyle = '#ffd36a'; g.beginPath(); g.arc(sx, sy, 6, 0, 7); g.fill();
  g.fillStyle = '#e8ecf5'; g.beginPath(); g.arc(-sx, -sy, 5, 0, 7); g.fill(); g.fillStyle = '#1b2440'; g.beginPath(); g.arc(-sx + 2, -sy - 1, 4, 0, 7); g.fill();
  g.strokeStyle = '#9c7a3c'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 31, 0, 7); g.stroke();
  g.restore();
}
let buildTab = 'habitat';
function renderBuild() {
  if (!S) return;
  const tabs = $('#tabs');
  tabs.innerHTML = CATS.map(([id, n]) => `<button data-tab="${id}" class="${buildTab === id ? 'on' : ''}">${n}</button>`).join('') +
    `<div class="tools"><button data-tool="select" class="${tool && tool.type === 'select' ? 'on' : ''}" title="Encadrer des habitants en glissant (ou Maj + glisser à tout moment), puis clic droit pour les envoyer quelque part (X)">Sélection</button><button data-tool="move" class="${tool && tool.type === 'move' ? 'on' : ''}" title="Déplacer un bâtiment déjà posé, gratuitement (M)">Déplacer</button><button data-tool="cut" class="${tool && tool.type === 'cut' ? 'on' : ''}" title="Couper des arbres (+4 bois)">Abattre</button><button data-tool="demolish" class="${tool && tool.type === 'demolish' ? 'on' : ''}" title="Démolir (rembourse la moitié)">Démolir</button></div>`;
  tabs.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { buildTab = b.dataset.tab; renderBuild(); });
  tabs.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setTool(tool && tool.type === b.dataset.tool ? null : { type: b.dataset.tool }));
  const cards = $('#cards'); cards.innerHTML = '';
  for (const [id, b] of Object.entries(B)) {
    if (b.cat !== buildTab) continue; if (b.quest && !S.unlocked[id]) continue;
    const un = isUnlocked(id), el = document.createElement('button');
    el.className = 'card' + (un ? '' : ' locked') + (tool && tool.id === id ? ' on' : '');
    const costHtml = Object.entries(b.cost).map(([r, v]) => `<span class="${S.res[r] < v ? 'no' : ''}">${v} ${RES_NAME[r].toLowerCase()}</span>`).join(' · ') || 'gratuit';
    el.innerHTML = `<canvas width="224" height="108"></canvas><b>${b.name}</b><span class="cost">${un ? costHtml : 'Palier ' + TIERS[b.tier].name}</span>`;
    el.title = b.desc + (b.housing ? ` Logement ${b.housing}.` : '') + (b.workers ? ` Ouvriers ${b.workers}.` : '');
    el.onclick = () => { if (!un) { toast(`${b.name} se débloque au palier ${TIERS[b.tier].name}.`); return; } setTool(tool && tool.id === id ? null : { type: 'build', id, rot: buildRot }); if (tool && canRot(id) && !S.flags.hintRot) { S.flags.hintRot = true; toast('Touche <b>R</b> : tourner le bâtiment avant de le poser.', 'gold'); } };
    el.onmouseenter = () => showCardTip(el, id); el.onmouseleave = () => $('#tip').hidden = true;
    cards.appendChild(el); drawCardIcon(el.querySelector('canvas'), id);
  }
}
function showCardTip(el, id) {
  const b = B[id], tip = $('#tip'), r = el.getBoundingClientRect(); const lines = [`<b>${esc(b.name)}</b>`, esc(b.desc)];
  if (b.prod) lines.push('Produit : ' + Object.entries(b.prod).map(([k, v]) => `${v} ${RES_NAME[k].toLowerCase()}/jour`).join(', '));
  if (b.cons) lines.push('Consomme : ' + Object.entries(b.cons).map(([k, v]) => `${v} ${RES_NAME[k].toLowerCase()}/jour`).join(', '));
  if (b.workers) lines.push(`Ouvriers : ${b.workers}`); if (b.housing) lines.push(`Logement : ${b.housing}`); if (b.bonheur) lines.push(`Bonheur +${b.bonheur}`); if (b.defense) lines.push(`Défense +${b.defense}`);
  tip.innerHTML = lines.join('<br>'); tip.hidden = false; tip.style.left = Math.min(window.innerWidth - 270, r.left) + 'px'; tip.style.top = (r.top - tip.offsetHeight - 8) + 'px';
}
function drawCardIcon(c, id) {
  const g = c.getContext('2d'), b = B[id];
  if (b.road) { g.translate(112, 30); poly(g, [P(0, 0, 0), P(1.4, 0, 0), P(1.4, 1.4, 0), P(0, 1.4, 0)], '#b08d5e'); return; }
  const sp = getBuildingSprite(id, false, S ? curSeason() : 'ete');
  const k = { 1: 1.7, 2: 1.05, 3: 0.72 }[b.size];
  g.drawImage(sp.c, 112 - sp.ox * k, 102 - (sp.oy + b.size * HH * 2) * k, sp.w * k, sp.h * k);
}
function setTool(t) { tool = t; dragLine = null; boxSel = null; if (t && t.type !== 'select') sel = new Set(); if (t) { selected = null; renderInfo(); } renderBuild(); $('#tip').hidden = true; }
function renderInfo(soft) {
  const el = $('#info'); const bd = selected && bById.get(selected); if (!bd) { if (sel.size) return renderSelInfo(soft); el.hidden = true; return; }
  const b = B[bd.t]; const st = b.workers ? bd.staff / b.workers : 1;
  const rows = [];
  if (b.housing) { const n = S.pop.filter(v => v._home === bd.id); rows.push(['Habitants', `${n.length}/${b.housing}`]); }
  if (b.workers) rows.push(['Ouvriers', `${bd.staff}/${b.workers} <button class="mini" data-ij="-">−</button><button class="mini" data-ij="+">+</button>`]);
  if (b.prod) { const nf = nearFactor(bd); for (const [k, v] of Object.entries(b.prod)) rows.push([RES_NAME[k], `${(v * st * nf * (b.season ? b.season[curSeason()] : 1)).toFixed(1)}/jour`]); if (b.near) rows.push(['Rendement du terrain', Math.round(nf * 100) + ' %']); }
  if (b.cons) for (const [k, v] of Object.entries(b.cons)) rows.push(['Consomme ' + RES_NAME[k].toLowerCase(), `${(v * st).toFixed(1)}/jour`]);
  if (b.bonheur) rows.push(['Bonheur', '+' + b.bonheur]); if (b.defense) rows.push(['Défense', '+' + Math.round(b.defense * (b.wallT ? 1 : st))]);
  if (b.storage) rows.push(['Stockage', '+' + b.storage]);
  const residents = b.housing ? S.pop.filter(v => v._home === bd.id && v.char).map(v => CHAR[v.char] ? CHAR[v.char].name : v.name) : [];
  const html = `<h2>${esc(b.name)}</h2><p>${esc(b.desc)}</p>${rows.map(([a, c]) => `<div class="stat"><span>${a}</span><b>${c}</b></div>`).join('')}${residents.length ? `<p>Ici vivent : ${residents.map(esc).join(', ')}</p>` : ''}${bd.t === 'manoir' ? `<p>Défense totale de la ville : <b>${derived.defense}</b></p><div class="row" style="margin-top:8px"><button class="btn" id="i-move">Déplacer</button><button class="btn ghost" id="i-rot" title="Tourner (R)">Tourner</button><button class="btn ghost" id="i-close">Fermer</button></div>` : `<div class="row" style="margin-top:8px"><button class="btn" id="i-move">Déplacer</button><button class="btn ghost" id="i-rot" title="Tourner (R)">Tourner</button><button class="btn ghost" id="i-demo">Démolir</button><button class="btn ghost" id="i-close">Fermer</button></div>`}`;
  if (soft && el.dataset.h === html) return; el.dataset.h = html; el.innerHTML = html; el.hidden = false;
  el.querySelectorAll('[data-ij]').forEach(x => x.onclick = () => setJob(bd.t, x.dataset.ij === '+' ? 1 : -1));
  const rt = $('#i-rot'); if (rt) { if (!canRot(bd.t)) rt.remove(); else rt.onclick = () => rotateBuilding(bd); }
  const mv = $('#i-move'); if (mv) mv.onclick = () => { if (bd.fire || S.raidPending) { toast('Impossible pour l\'instant.', 'bad'); return; } setTool({ type: 'move', bd, once: true }); tool.rot = bd.rot ? 1 : 0; toast('Cliquez sur le nouvel emplacement, <b>R</b> pour tourner. Clic droit pour annuler.'); };
  const d = $('#i-demo'); if (d) d.onclick = () => { removeBuilding(bd, true); toast(`${b.name} démoli.`); };
  const c = $('#i-close'); if (c) c.onclick = () => { selected = null; renderInfo(); };
}
let drawerName = null;
function toggleDrawer(n) { if (drawerName === n && !$('#drawer').hidden) return closeDrawer(); drawerName = n; renderDrawer(); $('#drawer').hidden = false; if (n === 'succes') { newAch = 0; refreshBadges(); } sfx('click'); }
function closeDrawer() { $('#drawer').hidden = true; drawerName = null; }
function renderDrawer(soft) {
  const el = $('#drawer'); if (!drawerName) return; let h = '';
  const head = t => `<h2>${t}<button class="x" data-close aria-label="Fermer">×</button></h2>`;
  if (drawerName === 'quetes') {
    const act = CONTENT.quests.filter(q => S.quests[q.id] && !S.quests[q.id].done), done = CONTENT.quests.filter(q => S.quests[q.id] && S.quests[q.id].done);
    h = head('Quêtes') + (act.length ? act.map(q => { const p = questProgress(q); const g = CHAR[q.giver]; return `<div class="item"><h3>${esc(q.title)}</h3><p>${esc(q.desc)}</p><p class="tag">${esc(goalText(q))} · ${Math.min(p.cur, p.need)}/${p.need}${g ? ' · ' + esc(g.name) : ''}</p><div class="bar"><i style="width:${Math.min(100, p.cur / p.need * 100)}%"></i></div>${p.ok ? `<div class="row" style="margin-top:6px"><button class="btn" data-turn="${q.id}">Remettre</button></div>` : ''}</div>`; }).join('') : '<p class="item">Aucune quête en cours. Parlez aux villageois qui portent un « ! ».</p>')
      + `<div class="item"><span class="tag">Prochain palier</span><p>${TIERS[S.tier + 1] ? `${TIERS[S.tier + 1].name} : ${S.pop.length}/${TIERS[S.tier + 1].need.pop} habitants${TIERS[S.tier + 1].need.building ? `, ${B[TIERS[S.tier + 1].need.building].name.toLowerCase()} ${countB(TIERS[S.tier + 1].need.building) ? '✓' : '(à construire)'}` : ''}` : 'Val-Clair est une Cité. Le monde entier connaît votre nom.'}</p></div>`
      + (done.length ? `<div class="item"><span class="tag">Accomplies (${done.length})</span><p>${done.map(q => esc(q.title)).join(' · ')}</p></div>` : '');
  } else if (drawerName === 'villageois') {
    const present = CONTENT.characters.filter(c => S.chars[c.id]);
    h = head('Villageois') + `<p style="color:var(--ink-dim);margin:0 0 6px">${S.pop.length} habitants. Les personnages marqués ont quelque chose à vous dire.</p>` + present.map(c => { const m = charMarker(c.id); return `<div class="item row" style="justify-content:space-between"><div><h3>${esc(c.name)} ${m ? `<span class="tag">${m === '?' ? 'quête accomplie' : 'veut vous parler'}</span>` : ''}</h3><p>${esc(c.role)}</p></div><button class="btn ${m ? '' : 'ghost'}" data-talk="${c.id}">Parler</button></div>`; }).join('');
    const notYet = CONTENT.characters.length - present.length; if (notYet > 0) h += `<p class="item" style="color:var(--ink-dim)">${notYet} autre${notYet > 1 ? 's' : ''} personnage${notYet > 1 ? 's' : ''} viendr${notYet > 1 ? 'ont' : 'a'} quand Val-Clair grandira.</p>`;
  } else if (drawerName === 'commerce') {
    const hasM = countB('marche');
    h = head('Commerce') + (!hasM ? `<p class="item">Construisez un <b>Marché</b> (palier Village) pour commercer avec vos voisins. Leurs caravanes viendront jusqu'à lui.</p>` : `<p style="color:var(--ink-dim);margin:0 0 4px">Lots de 10 (2 pour les cristaux). Plus la relation est bonne, meilleurs sont les prix. À 70, le voisin devient votre allié et envoie des renforts (+10 défense).</p>`);
    for (const [id, nb] of Object.entries(NEIGHBORS)) {
      const rel = S.relations[id];
      h += `<div class="item"><h3 style="color:${nb.color}">${nb.name} <small style="color:var(--ink-dim);font-family:var(--font-body);font-size:13px">${nb.people}</small></h3><p>${nb.desc}</p><p class="tag">Relation ${Math.round(rel)}/100${rel >= 70 ? ' · Allié' : ''}</p><div class="bar"><i style="width:${rel}%;background:${nb.color}"></i></div>`;
      if (hasM) {
        for (const r of Object.keys(nb.sells)) h += `<div class="trade-row"><span>Acheter ${lotSize(r)} ${RES_NAME[r].toLowerCase()}</span><span>${priceBuy(id, r)} or</span><button class="btn" data-buy="${id}:${r}" ${S.res.or < priceBuy(id, r) ? 'disabled' : ''}>Acheter</button></div>`;
        for (const r of Object.keys(nb.buys)) h += `<div class="trade-row"><span>Vendre ${lotSize(r)} ${RES_NAME[r].toLowerCase()}</span><span>${priceSell(id, r)} or</span><button class="btn" data-sell="${id}:${r}" ${S.res[r] < lotSize(r) ? 'disabled' : ''}>Vendre</button></div>`;
        h += `<div class="row" style="margin-top:4px"><button class="btn ghost" data-gift="${id}">Offrir un présent (40 or)</button></div>`;
      }
      h += '</div>';
    }
  } else if (drawerName === 'succes') {
    const got = ACH.filter(a => S.ach[a[0]]).length;
    h = head(`Succès · ${got}/${ACH.length}`) + ACH.map(([id, n, d, , secret]) => { const g = S.ach[id]; return `<div class="ach ${g ? 'got' : 'lock'}"><span class="medal">${g ? '★' : '?'}</span><div><b>${secret && !g ? '???' : esc(n)}</b><small>${secret && !g ? 'Un succès secret…' : esc(d)}${g ? ` · jour ${g}` : ''}</small></div></div>`; }).join('');
  } else if (drawerName === 'travail') {
    const slots = jobSlots(), kids = S.pop.filter(isChild).length, free = derived.unemployed || 0;
    const row = (t, desc) => { const n = S.jobs[t] || 0, mx = slots[t]; return `<div class="item job"><div><h3>${esc(jobName(t))}</h3><p>${desc}</p></div><div class="jc"><button data-job="-${t}" ${n ? '' : 'disabled'} aria-label="Retirer">−</button><b class="${n < mx && t !== EXPLO ? 'low' : ''}">${n}/${mx}</b><button data-job="+${t}" ${n < mx && free ? '' : 'disabled'} aria-label="Ajouter">+</button></div></div>`; };
    const types = Object.keys(slots).filter(t => t !== EXPLO).sort((a, b) => prio({ t: a, id: 0 }) - prio({ t: b, id: 0 }));
    h = head('Travail') + `<p class="jobsum"><b>${free}</b> villageois libre${free > 1 ? 's' : ''} · ${S.pop.filter(v => v.job).length} au travail · ${kids} enfant${kids > 1 ? 's' : ''}</p><p style="color:var(--ink-dim);font-size:14px;margin:4px 0 8px">Un villageois sans tâche ne produit rien. À vous de décider qui fait quoi. Les enfants ne travaillent pas.</p>`
      + (slots[EXPLO] ? row(EXPLO, fogLeft() ? 'Dissipe les nuages là où vous l\'envoyez : sélectionnez-le, puis clic droit sur la carte.' : 'Toute la vallée est explorée.') + explorers().map((e, k) => `<div class="item row" style="justify-content:space-between;padding:6px 0 6px 14px"><span><b>${esc(e.v.name)}</b> · ${esc(e.orders && e.orders.length ? 'en route' : 'attend une destination')}</span><button class="btn ghost" data-ex="${k}">Voir</button></div>`).join('') + (explorers().length ? '<p style="color:var(--ink-dim);font-size:13.5px;margin:2px 0 6px 14px">Touche <b>E</b> : passer d\'un explorateur au suivant. Un fanion jaune signale celui qui attend, bleu celui qui marche.</p>' : '') : '')
      + types.map(t => { const b = B[t]; return row(t, b.prod ? 'Produit : ' + Object.keys(b.prod).map(k => RES_NAME[k].toLowerCase()).join(', ') : b.soldiers ? 'Défense de la ville' : b.bonheur ? 'Bonheur des habitants' : esc(b.desc)); }).join('')
      + (types.length ? '' : '<p>Aucun atelier pour l\'instant.</p>')
      + `<div class="row" style="margin-top:10px"><button class="btn ghost" id="j-auto">Répartir automatiquement</button><button class="btn ghost" id="j-none">Tout libérer</button></div>`;
  } else if (drawerName === 'chronique') {
    h = head('Chronique de Val-Clair') + (S.log.length ? S.log.slice().reverse().map(l => `<div class="chron"><b>Jour ${l.d}</b> — ${esc(l.t)}</div>`).join('') : '<p>Rien encore. L\'histoire commence.</p>');
  } else if (drawerName === 'options') {
    h = head('Options') + `<div class="item"><h3>Son</h3><div class="row" style="margin-top:6px"><button class="btn ${audioOn ? '' : 'ghost'}" id="o-sfx">Effets ${audioOn ? 'activés' : 'coupés'}</button><button class="btn ${musicOn ? '' : 'ghost'}" id="o-music">Musique ${musicOn ? 'activée' : 'coupée'}</button></div></div>
      <div class="item"><h3>Sauvegarde</h3><p>La partie est sauvegardée automatiquement dans ce navigateur chaque jour et toutes les 20 secondes.</p><div class="row"><button class="btn" id="o-save">Sauvegarder maintenant</button></div></div>
      <div class="item"><h3>Menu principal</h3><p>La partie est enregistrée (emplacement ${slot}) avant de quitter.</p><div class="row"><button class="btn ghost" id="o-new">Retour au menu principal</button></div></div>
      <div class="item"><h3>Commandes</h3><p>Glisser ou ZQSD/flèches : vue · Molette : zoom · Espace : pause · 1/2/3 : vitesse · Q quêtes · V villageois · C commerce · H chronique · M : déplacer un bâtiment · X : sélection · clic droit : envoyer les habitants sélectionnés · Échap : annuler. Les murs, palissades et chemins se tracent en glissant.</p></div>`;
  }
  if (soft && el.dataset.h === h) return; el.dataset.h = h;
  const sc = el.scrollTop; el.innerHTML = h; el.scrollTop = sc;
  el.querySelectorAll('[data-close]').forEach(b => b.onclick = closeDrawer);
  el.querySelectorAll('[data-turn]').forEach(b => b.onclick = () => { const q = CONTENT.quests.find(q => q.id === b.dataset.turn); openQuestTurnIn(q); renderDrawer(); });
  el.querySelectorAll('[data-talk]').forEach(b => b.onclick = () => { const id = b.dataset.talk; const v = S.pop.find(p => p.char === id); const e = villagers.find(e => e.v === v) || { v }; if (e.x != null) { const [X, Y] = iso(e.x, e.y); cam.x = X; cam.y = Y; } talkTo(e); });
  el.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const [n, r] = b.dataset.buy.split(':'); trade(n, r, true); });
  el.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => { const [n, r] = b.dataset.sell.split(':'); trade(n, r, false); });
  el.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => gift(b.dataset.gift));
  el.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { const e = explorers()[+b.dataset.ex]; closeDrawer(); focusExplorer(e); });
  el.querySelectorAll('[data-job]').forEach(b => b.onclick = () => setJob(b.dataset.job.slice(1), b.dataset.job[0] === '+' ? 1 : -1));
  if (el.querySelector('#j-auto')) el.querySelector('#j-auto').onclick = () => { autoJobs(); recompute(); renderDrawer(); renderTop(); refreshBadges(); toast('Villageois répartis : la nourriture d\'abord.'); };
  if (el.querySelector('#j-none')) el.querySelector('#j-none').onclick = () => { S.jobs = {}; recompute(); renderDrawer(); renderTop(); refreshBadges(); };
  const o = id => el.querySelector(id);
  if (o('#o-sfx')) o('#o-sfx').onclick = () => { audioOn = !audioOn; initAudio(); savePrefs(); renderDrawer(); };
  if (o('#o-music')) o('#o-music').onclick = () => { musicOn = !musicOn; initAudio(); savePrefs(); renderDrawer(); };
  if (o('#o-save')) o('#o-save').onclick = () => { save(); toast('Partie sauvegardée.'); };
  if (o('#o-new')) o('#o-new').onclick = toMenu;
}
function refreshBadges() {
  if (!S) return;
  const qReady = CONTENT.quests.filter(q => S.quests[q.id] && !S.quests[q.id].done && questProgress(q).ok).length;
  const bq = $('#b-quetes'); bq.hidden = !qReady; bq.textContent = qReady;
  const talk = CONTENT.characters.filter(c => S.chars[c.id] && charMarker(c.id)).length;
  const bv = $('#b-villageois'); bv.hidden = !talk; bv.textContent = talk;
  const bt = $('#b-travail'); if (bt) { const n = derived.unemployed || 0, need = S.buildings.some(bd => B[bd.t].workers && bd.staff < B[bd.t].workers); bt.hidden = !(n && need); bt.textContent = n; }
  const ba = $('#b-succes'); ba.hidden = !newAch; ba.textContent = newAch;
}
document.querySelectorAll('#side [data-p]').forEach(b => b.onclick = () => toggleDrawer(b.dataset.p));
$('#b-menu').onclick = toMenu;
document.querySelectorAll('#speed button').forEach(b => b.onclick = () => { S.speed = +b.dataset.s; if (S.speed) S.lastSpeed = S.speed; syncSpeed(); initAudio(); });
function syncSpeed() { document.querySelectorAll('#speed button').forEach(b => b.classList.toggle('on', +b.dataset.s === S.speed)); }
function toast(html, kind) {
  const t = document.createElement('div'); t.className = 'toast panel ' + (kind || ''); t.innerHTML = html; $('#toasts').appendChild(t);
  while ($('#toasts').children.length > 4) $('#toasts').firstChild.remove();
  setTimeout(() => { t.style.transition = 'opacity .5s'; t.style.opacity = 0; setTimeout(() => t.remove(), 500); }, kind === 'gold' ? 5200 : 3800);
}
let modalQueue = [];
function openModal(html, bind) {
  if (modalOpen) { modalQueue.push([html, bind]); return; }
  modalOpen = true; const m = $('#modal'); m.innerHTML = html; $('#modal-back').hidden = false; bind && bind(m);
  const f = m.querySelector('button'); f && setTimeout(() => f.focus(), 0);
}
function closeModal() { modalOpen = false; $('#modal-back').hidden = true; save(); if (modalQueue.length) { const [h, b] = modalQueue.shift(); setTimeout(() => openModal(h, b), 200); } }
function addLog(t) { S.log.push({ d: S.day, t }); if (S.log.length > 120) S.log.shift(); }

/* ------------------------- audio ------------------------- */
let AC = null, audioOn = true, musicOn = false, musicTimer = null;
function initAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
  if (AC.state === 'suspended') AC.resume();
  if (musicOn && !musicTimer) startMusic(); if (!musicOn && musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
function tone(freq, dur, type = 'triangle', vol = 0.08, when = 0, slide) {
  if (!AC || !audioOn) return; const t = AC.currentTime + when; const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.1, when = 0, freq = 800) {
  if (!AC || !audioOn) return; const t = AC.currentTime + when; const b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; const g = AC.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(AC.destination); s.start(t);
}
function sfx(k) {
  if (!AC || !audioOn) return;
  switch (k) {
    case 'click': tone(660, 0.06, 'triangle', 0.04); break;
    case 'build': noise(0.18, 0.25, 0, 300); tone(140, 0.15, 'sine', 0.12); break;
    case 'chop': noise(0.08, 0.3, 0, 1500); noise(0.08, 0.2, 0.12, 1300); break;
    case 'coin': tone(1320, 0.08, 'square', 0.03); tone(1760, 0.12, 'square', 0.03, 0.07); break;
    case 'quest': [523, 659, 784].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.09)); break;
    case 'fanfare': [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'sawtooth', 0.035, i * 0.11)); break;
    case 'ach': [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, i * 0.07)); break;
    case 'event': tone(294, 0.5, 'triangle', 0.06); tone(440, 0.6, 'triangle', 0.05, 0.12); break;
    case 'alarm': for (let i = 0; i < 4; i++) tone(880, 0.18, 'square', 0.04, i * 0.3); break;
    case 'clash': noise(0.05, 0.2, 0, 3000); tone(1800, 0.05, 'square', 0.02); break;
    case 'meow': tone(700, 0.25, 'sawtooth', 0.04, 0, 1100); tone(1100, 0.2, 'sawtooth', 0.03, 0.2, 600); break;
    case 'dusk': tone(220, 1.2, 'sine', 0.04); tone(330, 1.2, 'sine', 0.03, 0.3); break;
  }
}
function startMusic() {
  const scale = [293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33]; // ré dorien
  let step = 0; const prog = [0, 0, 3, 3, 4, 4, 2, 0];
  musicTimer = setInterval(() => {
    if (!AC || !musicOn) return; const bar = Math.floor(step / 8) % prog.length, root = prog[bar];
    const audio = audioOn; audioOn = true;
    if (step % 8 === 0) { tone(scale[root] / 2, 2.4, 'sine', 0.035); tone(scale[(root + 4) % 8] / 2, 2.4, 'sine', 0.02); }
    if (Math.random() < 0.7) { const n = scale[(root + [0, 2, 4, 7, 5][Math.floor(Math.random() * 5)]) % 8] * (Math.random() < 0.3 ? 2 : 1); tone(n, 0.6, 'triangle', isNight() ? 0.02 : 0.03); }
    audioOn = audio; step++;
  }, 330);
}

/* ------------------------- sauvegarde ------------------------- */
function serialize() { const s = Object.assign({}, S); s.savedAt = Date.now(); s.seenS = encodeSeen(); s.pop = S.pop.map(({ id, name, f, char, look, job }) => ({ id, name, f, char, look, job })); return JSON.stringify(s); }
const SLOTS = [1, 2, 3], slotKey = n => 'valclair-slot-' + n, PREF_KEY = 'valclair-prefs';
let slot = 1;
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
function save() { if (!S || S.demo) return; lsSet(slotKey(slot), serialize()); }
function load(n) { try { const raw = lsGet(slotKey(n)); if (!raw) return null; const s = JSON.parse(raw); if (!s || s.v !== 1) return null; return s; } catch (e) { return null; } }
function savePrefs() { lsSet(PREF_KEY, JSON.stringify({ audioOn, musicOn, slot })); }
(function migrate() { // ancienne sauvegarde unique → emplacement 1
  const old = lsGet(SAVE_KEY); if (old && !lsGet(slotKey(1))) { if (lsSet(slotKey(1), old)) lsDel(SAVE_KEY); }
  try { const p = JSON.parse(lsGet(PREF_KEY) || '{}'); if (p.audioOn === false) audioOn = false; if (p.musicOn) musicOn = true; if (SLOTS.includes(p.slot)) slot = p.slot; } catch (e) { }
})();
setInterval(() => { if (S && !S.over) save(); }, 20000);
setInterval(() => { if (S && !S.demo && !modalOpen && !dialogOpen && S.speed) updateCat(0.1 * S.speed); }, 100);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: S && !S.demo ? serialize() : null, slot }));

/* ------------------------- démarrage ------------------------- */
function resetWorld() { sel = new Set(); boxSel = null; bById = new Map(); villagers = []; effects = []; raiders = []; soldiers = []; carts = []; dragon = null; cat = null; selected = null; tool = null; dragLine = null; modalQueue.length = 0; }
function boot(state, fresh) {
  S = state; S.raidPending = null; if (!S.sitesDone) S.sitesDone = {};
  setMapSize(S.mapV >= 2 ? (S.mapN || 84) : 56);
  genMap(); resetWorld();
  for (const st of (S.extraSites || [])) { sites.push(st); siteAt.set(st.y * N + st.x, st); }
  vis = null; visT = 0;
  fogQuiet = true; seen = S.fog ? (S.seenS ? decodeSeen(S.seenS) : new Uint8Array(N * N)) : null; fogDirty = true;
  const c = N / 2 - 1;
  if (fresh) {
    place('manoir', c, c, true);
    place('maison', c - 2, c + 3, true); place('maison', c, c + 3, true); place('maison', c + 3, c + 1, true);
    place('ferme', c - 4, c - 1, true);
    for (let k = 0; k < 6; k++) place('chemin', c + 1, c + 2 + k, true);
    for (let k = 0; k < 8; k++) S.pop.push({ id: S.nextVid++, name: pick(k % 2 ? RUM.noms.femmes : RUM.noms.hommes), f: !!(k % 2), char: null, look: (Math.random() * 2e5 | 0) * 5 + (k === 7 ? 0 : 1 + (Math.random() * 4 | 0)) });
    S.buildings.forEach(b => b.staff = 0); S.jobs = { ferme: 3 };
    addLog(`${S.lord} prend possession du hameau de Val-Clair.`);
  } else {
    for (const bd of S.buildings) indexBuilding(bd);
  }
  if (seen && !S.seenS) for (const bd of S.buildings) reveal(bd.x + 1, bd.y + 1, bd.t === 'manoir' ? 12 : 7);
  fogQuiet = false;
  worldFlags(); recompute(); initBeasts();
  for (const v of S.pop) spawnEntity(v, false);
  const m = manor(); const [X, Y] = iso(m.x + 1, m.y + 2); cam.x = X; cam.y = Y; cam.z = 1.25;
  renderTop(); renderBuild(); renderInfo(); syncSpeed(); refreshBadges();
  checkArrivals();
  $('#title').hidden = true; document.body.classList.remove('in-menu');
  savePrefs(); save();
  if (fresh) setTimeout(() => { if (S === state) toast('Astuce : dans <b>Travail</b> (T), donnez un métier à vos villageois. Nommez un <b>explorateur</b> pour dissiper les nuages.', 'gold'); }, 9000);
  if (fresh) { const sc = sceneFor('intendant'); if (sc) setTimeout(() => { if (S === state) openScene(sc); }, 600); }
}
function startDemo() { // village animé derrière le menu
  S = newState('Aldéric'); S.demo = true; S.fog = false; S.jobs = null; seen = null; S.seed = 20261111; S.mapN = 84; setMapSize(84); genMap(); resetWorld();
  const c = N / 2 - 1; place('manoir', c, c, true); place('maison', c - 2, c + 3, true); place('maison', c, c + 3, true); place('maison', c + 3, c + 1, true); place('ferme', c - 4, c - 1, true); place('puits', c + 3, c + 4, true); place('taverne', c - 3, c + 5, true);
  for (let k = 0; k < 6; k++) place('chemin', c + 1, c + 2 + k, true);
  for (let k = 0; k < 9; k++) S.pop.push({ id: k + 1, name: 'x', f: k % 2, look: k * 977 + 5 }); recompute(); S.pop.forEach(v => spawnEntity(v)); initBeasts();
  const [X, Y] = iso(c + 1, c + 3); cam.x = X; cam.y = Y; cam.z = 1.35; S.time = 0.36; S.speed = 2;
  renderTop(); renderBuild(); renderInfo();
}
function toMenu() {
  save(); closeDrawer(); if (dialogOpen) { dialogOpen = false; $('#dialog').hidden = true; } if (modalOpen) { modalOpen = false; $('#modal-back').hidden = true; }
  $('#toasts').innerHTML = ''; $('#tip').hidden = true;
  startDemo(); $('#title').hidden = false; document.body.classList.add('in-menu'); titleScreen('main');
}
const DIFFS = [['paisible', 'Paisible', 'Plus de ressources au départ, attaques affaiblies.'], ['normal', 'Normal', 'L\'expérience prévue.'], ['rude', 'Rude', 'Départ maigre, pillards plus nombreux.']];
const TIER_NAME = t => (TIERS[t] || TIERS[1]).name;
let menuDraft = { name: 'Aldéric', diff: 'normal', mapN: 104, slot: 1 };
function titleScreen(screen) {
  screen = screen || 'main';
  const box = $('#title-actions'), saves = SLOTS.map(load), any = saves.some(Boolean);
  const latest = saves.map((s, i) => s && { s, n: i + 1 }).filter(Boolean).sort((a, b) => (b.s.savedAt || 0) - (a.s.savedAt || 0) || (b.n === slot) - (a.n === slot))[0];
  const sub = $('#title .sub'), help = $('#title .help'); sub.hidden = screen !== 'main'; help.hidden = true;
  const back = `<button class="mbtn ghost" data-go="main">← Retour</button>`;
  const slotLine = (s, n) => s ? `<b>${esc(s.lord)}</b><span>${TIER_NAME(s.tier)} · jour ${s.day} · ${s.pop.length} habitants${s.diff && s.diff !== 'normal' ? ' · ' + DIFFS.find(d => d[0] === s.diff)[1].toLowerCase() : ''}</span>` : `<b>Emplacement ${n}</b><span>Vide</span>`;
  let h = '';
  if (screen === 'main') {
    h = `<div class="menu">${latest ? `<button class="mbtn primary" data-play="${latest.n}">Continuer<small>${esc(latest.s.lord)} · ${TIER_NAME(latest.s.tier)}, jour ${latest.s.day}</small></button>` : ''}
      <button class="mbtn ${latest ? '' : 'primary'}" data-go="new">Nouvelle partie</button>
      ${any ? `<button class="mbtn" data-go="load">Charger une partie</button>` : ''}
      <button class="mbtn" data-go="how">Comment jouer</button>
      <button class="mbtn" data-go="options">Options</button></div>`;
  } else if (screen === 'new') {
    if ((!menuDraft.pick && saves[menuDraft.slot - 1]) || !SLOTS.includes(menuDraft.slot)) { const free = saves.findIndex(s => !s); if (free >= 0) menuDraft.slot = free + 1; }
    h = `<h2 class="mtitle">Nouvelle partie</h2><div class="form">
      <label for="t-name">Nom de votre seigneur</label><input id="t-name" maxlength="24" value="${esc(menuDraft.name)}" autocomplete="off">
      <label>Difficulté</label><div class="seg">${DIFFS.map(([id, n, d]) => `<button data-diff="${id}" class="${menuDraft.diff === id ? 'on' : ''}" title="${esc(d)}">${n}</button>`).join('')}</div>
      <p class="hint">${esc(DIFFS.find(d => d[0] === menuDraft.diff)[2])}</p>
      <label>Taille de la vallée</label><div class="seg">${[[84, 'Vallée'], [104, 'Grande vallée'], [124, 'Vaste contrée']].map(([n, t]) => `<button data-map="${n}" class="${menuDraft.mapN === n ? 'on' : ''}">${t}</button>`).join('')}</div>
      <label>Emplacement de sauvegarde</label><div class="slots">${saves.map((s, i) => `<button data-slot="${i + 1}" class="slot ${menuDraft.slot === i + 1 ? 'on' : ''}">${slotLine(s, i + 1)}</button>`).join('')}</div>
      ${saves[menuDraft.slot - 1] ? `<p class="hint warn">Cet emplacement contient déjà une partie : elle sera remplacée.</p>` : ''}
      </div><div class="menu row2">${back}<button class="mbtn primary" id="t-start">Commencer</button></div>`;
  } else if (screen === 'load') {
    h = `<h2 class="mtitle">Charger une partie</h2><div class="slots">${saves.map((s, i) => `<div class="slot ${s ? '' : 'empty'}">${slotLine(s, i + 1)}${s ? `<div class="acts"><button class="mbtn primary sm" data-play="${i + 1}">Jouer</button><button class="mbtn ghost sm" data-del="${i + 1}">Effacer</button></div>` : ''}</div>`).join('')}</div><div class="menu">${back}</div>`;
  } else if (screen === 'options') {
    h = `<h2 class="mtitle">Options</h2><div class="form"><label>Son</label><div class="seg"><button id="m-sfx" class="${audioOn ? 'on' : ''}">Effets ${audioOn ? 'activés' : 'coupés'}</button><button id="m-music" class="${musicOn ? 'on' : ''}">Musique ${musicOn ? 'activée' : 'coupée'}</button></div>
      <p class="hint">Les parties sont enregistrées dans ce navigateur, sur trois emplacements, automatiquement chaque jour de jeu et toutes les 20 secondes.</p></div><div class="menu">${back}</div>`;
  } else if (screen === 'how') {
    h = `<h2 class="mtitle">Comment jouer</h2><div class="how">
      <p><b>But.</b> Faites grandir le hameau jusqu'au rang de Cité : logez vos gens, nourrissez-les, gardez-les heureux, défendez-les.</p>
      <p><b>Construire.</b> Choisissez un bâtiment en bas, cliquez sur la carte. Chemins, palissades et murs se tracent en glissant. La touche <b>R</b> tourne le bâtiment avant de le poser. <b>Déplacer</b> (touche M) reprend un bâtiment déjà posé, sans frais, et permet aussi de le tourner.</p>
      <p><b>Villageois.</b> Cliquez sur eux pour parler. Un « ! » signale une histoire ou une quête, un « ? » une quête à rendre.</p>
      <p><b>Diriger.</b> Cliquez sur un habitant pour le sélectionner, Maj + glisser (ou l'outil Sélection, touche X) pour en encadrer plusieurs, puis clic droit pour les envoyer quelque part. Ils y restent jusqu'à « Reprendre la routine ». Un explorateur accepte plusieurs points (Maj + clic droit) puis repart explorer seul.</p>
      <p><b>Explorer.</b> Les lieux marqués d'une étoile ✦ cachent des trouvailles. Un chemin posé sur l'eau devient un pont.</p>
      <p><b>Commandes.</b> Glisser ou ZQSD/flèches : vue · Molette : zoom · Espace : pause · 1/2/3 : vitesse · Clic droit ou Échap : annuler · Q, V, C, H, O : panneaux.</p></div><div class="menu">${back}</div>`;
  }
  box.innerHTML = h;
  const q = (s, f) => box.querySelectorAll(s).forEach(f);
  q('[data-go]', b => b.onclick = () => { sfxSafe(); if (b.dataset.go === 'new') menuDraft.pick = false; titleScreen(b.dataset.go); });
  q('[data-play]', b => b.onclick = () => { const n = +b.dataset.play, s = load(n); if (!s) return titleScreen('main'); initAudio(); slot = n; boot(s, false); });
  q('[data-del]', b => b.onclick = () => { if (b.dataset.sure) { lsDel(slotKey(+b.dataset.del)); titleScreen(SLOTS.map(load).some(Boolean) ? 'load' : 'main'); } else { b.dataset.sure = 1; b.textContent = 'Vraiment ?'; b.classList.add('danger'); } });
  const keep = () => { const n = $('#t-name'); if (n) menuDraft.name = n.value; };
  q('[data-diff]', b => b.onclick = () => { keep(); menuDraft.diff = b.dataset.diff; titleScreen('new'); });
  q('[data-map]', b => b.onclick = () => { keep(); menuDraft.mapN = +b.dataset.map; titleScreen('new'); });
  q('[data-slot]', b => b.onclick = () => { keep(); menuDraft.slot = +b.dataset.slot; menuDraft.pick = true; titleScreen('new'); });
  const st = $('#t-start'); if (st) { st.onclick = () => { keep(); initAudio(); const n = (menuDraft.name || 'Aldéric').trim().slice(0, 24) || 'Aldéric'; slot = menuDraft.slot; boot(newState(n, { diff: menuDraft.diff, mapN: menuDraft.mapN }), true); }; const inp = $('#t-name'); inp.onkeydown = e => { if (e.key === 'Enter') st.click(); }; }
  const ms = $('#m-sfx'); if (ms) ms.onclick = () => { audioOn = !audioOn; initAudio(); savePrefs(); titleScreen('options'); };
  const mm = $('#m-music'); if (mm) mm.onclick = () => { musicOn = !musicOn; initAudio(); savePrefs(); titleScreen('options'); };
}
function sfxSafe() { try { initAudio(); sfx('click'); } catch (e) { } }
resize();
const hotData = window.claude && window.claude.hot && window.claude.hot.data;
requestAnimationFrame(frame);
if (hotData && hotData.save) { try { if (SLOTS.includes(hotData.slot)) slot = hotData.slot; boot(JSON.parse(hotData.save), false); } catch (e) { toMenu(); } } else { startDemo(); document.body.classList.add('in-menu'); titleScreen('main'); }
window.__VC = { get S() { return S; }, cam, applyEffects, get villagers() { return villagers; }, B, startRaid, maybeEvent, checkTier, place, tick, canPlace, trade, get modal() { return modalOpen || dialogOpen; }, closeModal, endDialog, get derived() { return derived; }, get rates() { return rates; }, moveBuilding, toMenu, get N() { return N; }, get sites() { return sites; }, exploreSite, get tiles() { return tiles; }, setTool, reachable, w2s, get slot() { return slot; }, get hamlets() { return hamlets; }, get vis() { return vis; }, get sel() { return sel; }, setSel, orderMove, rotateBuilding, get tool() { return tool; }, get quality() { return quality; }, nextExplorer, get exArrows() { return exArrows; }, townRadius, updateVillagers, set quality(v) { quality = v; resize(); }, get dens() { return dens; }, get wolves() { return wolves; }, get deer() { return deer; }, nightWorld, openDen, openHamlet, setJob, reveal, get seen() { return seen; }, get hgt() { return hgt; }, fogLeft, recompute };
})();
