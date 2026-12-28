import { ALL_ARTWORK_FILES, IMG, SHADOW_ART } from './assets';
import type { BiText } from '../types/shadow';

export interface RankTier50 {
  tier: number; // 1..50
  name: BiText;
  color: string;
  minLevel: number;
  emoji: string;
}

const GROUP_BASES: { ar: string; en: string; colors: string[]; emojis: string[] }[] = [
  { ar: 'برونز', en: 'Bronze', colors: ['#8c5a3c', '#a36b45', '#bd7e52'], emojis: ['🥉', '🥉', '🥉'] },
  { ar: 'حديد', en: 'Iron', colors: ['#64748b', '#7b8aa1', '#94a3b8'], emojis: ['⚙️', '⚙️', '⚙️'] },
  { ar: 'فضة', en: 'Silver', colors: ['#9ca3af', '#c0c8d4', '#e2e8f0'], emojis: ['🥈', '🥈', '🥈'] },
  { ar: 'ذهب', en: 'Gold', colors: ['#b4832c', '#d4a84b', '#f2cf66'], emojis: ['🥇', '🥇', '🥇'] },
  { ar: 'بلاتينيوم', en: 'Platinum', colors: ['#2b9ea8', '#3fc3cf', '#7de6ef'], emojis: ['💠', '💠', '💠'] },
  { ar: 'زمرد', en: 'Emerald', colors: ['#1b875e', '#2ea87e', '#4fd4a4'], emojis: ['❇️', '❇️', '❇️'] },
  { ar: 'ياقوت أزرق', en: 'Sapphire', colors: ['#1d4ed8', '#3b82f6', '#76a9fa'], emojis: ['🔷', '🔷', '🔷'] },
  { ar: 'جمشت', en: 'Amethyst', colors: ['#6d28d9', '#8b5cf6', '#b794f4'], emojis: ['🔮', '🔮', '🔮'] },
  { ar: 'ياقوت قرمزي', en: 'Ruby', colors: ['#9f1239', '#d94662', '#f4728c'], emojis: ['♦️', '♦️', '♦️'] },
  { ar: 'سماوي', en: 'Celestial', colors: ['#0284c7', '#38bdf8', '#93e1ff'], emojis: ['✨', '✨', '✨'] },
  { ar: 'شمس الفجر', en: 'Dawnfire', colors: ['#c2410c', '#f97316', '#fdba74'], emojis: ['🌅', '🌅', '🌅'] },
  { ar: 'قمر الدم', en: 'Bloodmoon', colors: ['#7f1d1d', '#dc2626', '#fb7185'], emojis: ['🌕', '🌖', '🌗'] },
  { ar: 'أوبسيديان', en: 'Obsidian', colors: ['#4c1d95', '#7c3aed', '#c084fc'], emojis: ['🌘', '🌑', '🌘'] },
  { ar: 'فارس الكسوف', en: 'Eclipse Knight', colors: ['#312e81', '#6366f1', '#a5b4fc'], emojis: ['🌓', '🌔', '🌕'] },
  { ar: 'إمبراطور إيسكاي', en: 'Isekai Emperor', colors: ['#854d0e', '#eab308', '#fef08a'], emojis: ['👑', '👑', '👑'] },
  { ar: 'سيد الأبعاد', en: 'Dimension Lord', colors: ['#0f766e', '#14b8a6', '#5eead4'], emojis: ['🌌', '🌌', '🌌'] },
];

export const RANK_TIERS_50: RankTier50[] = (() => {
  const list: RankTier50[] = [];
  let tier = 1;
  const numeralsAr = ['1', '2', '3'];
  const numeralsEn = ['I', 'II', 'III'];

  for (const g of GROUP_BASES) {
    for (let i = 0; i < 3; i++) {
      const minLevel = tier === 1 ? 1 : Math.round(((tier - 1) / 49) ** 1.35 * 364) + 1;
      list.push({
        tier,
        name: { ar: `${g.ar} ${numeralsAr[i]}`, en: `${g.en} ${numeralsEn[i]}` },
        color: g.colors[i],
        minLevel,
        emoji: g.emojis[i],
      });
      tier += 1;
    }
  }
  // Tiers 49 & 50: Ascended & Full-Year Metahuman (Lv.320 → Lv.365+)
  list.push({
    tier: 49,
    name: { ar: 'شبه إله الأبعاد', en: 'Transcendent Sovereign' },
    color: '#e879f9',
    minLevel: 320,
    emoji: '🌠',
  });
  list.push({
    tier: 50,
    name: { ar: 'متخطي البشر (365+)', en: 'Metahuman Beyond 365' },
    color: '#ffffff',
    minLevel: 365,
    emoji: '♾️',
  });
  return list;
})();

export function getRankTier(level: number, streakDays: number): RankTier50 {
  // Momentum adds a small streak edge while spanning cleanly up to Lv.365+!
  const effectiveLevel = level + Math.floor(streakDays / 7);
  let matched = RANK_TIERS_50[0];
  for (const t of RANK_TIERS_50) {
    if (effectiveLevel >= t.minLevel) matched = t;
    else break;
  }
  return matched;
}

export interface RpgBossSeed {
  id: string;
  name: BiText;
  title: BiText;
  characterRef: string;
  imageUrl: string;
  maxHp: number;
  hp: number;
  levelReq: number;
  accentColor: string;
  moonEmoji: string;
  defeated: boolean;
  rewardXp: number;
  rewardGold: number;
  questHint: BiText;
}

export const INITIAL_BOSSES: RpgBossSeed[] = [
  {
    id: 'b_procrastination',
    name: { ar: 'حارس البوابة الأولى', en: 'First Gate Warden' },
    title: { ar: 'غوكو الغريزة — اختبار الاستمرارية', en: 'Limit Breaker Trial' },
    characterRef: 'Goku UI',
    imageUrl: SHADOW_ART.dontQuit,
    maxHp: 120,
    hp: 120,
    levelReq: 1,
    accentColor: '#f97316',
    moonEmoji: '🌅',
    defeated: false,
    rewardXp: 220,
    rewardGold: 130,
    questHint: { ar: 'أكمل مهمتين أو تمرين 1د+2ث لإضعافه.', en: 'Clear 2 quests or run workout sets to break his guard.' },
  },
  {
    id: 'b_strategist',
    name: { ar: 'ملك الرقعة الصامت', en: 'Silent Board King' },
    title: { ar: 'أيانوكوجي — اختبار التركيز والتخطيط', en: 'Ayanokoji Mind Trial' },
    characterRef: 'Ayanokoji',
    imageUrl: SHADOW_ART.chessKnight,
    maxHp: 220,
    hp: 220,
    levelReq: 3,
    accentColor: '#38bdf8',
    moonEmoji: '🌉',
    defeated: false,
    rewardXp: 320,
    rewardGold: 200,
    questHint: { ar: 'استخدم مؤقت الكمبيوتر (60د) أو أنجز مهام الدراسة.', en: 'Run the 60m PC timer or finish study quests.' },
  },
  {
    id: 'b_greed',
    name: { ar: 'مهندس النقابة الماكر', en: 'Guild Architect' },
    title: { ar: 'لويد فرونتيرا — اختبار المشاريع والموارد', en: 'Lloyd Frontera Trial' },
    characterRef: 'Lloyd Frontera',
    imageUrl: SHADOW_ART.merchantSmirk,
    maxHp: 340,
    hp: 340,
    levelReq: 5,
    accentColor: '#d4a84b',
    moonEmoji: '🌇',
    defeated: false,
    rewardXp: 460,
    rewardGold: 320,
    questHint: { ar: 'أنجز مراحل مشاريع أو مهام عالية الأولوية.', en: 'Complete project milestones or high-priority quests.' },
  },
  {
    id: 'b_tempest',
    name: { ar: 'سيد العاصفة السماوية', en: 'Tempest Sovereign' },
    title: { ar: 'ريمورو تيمبست — اختبار الإتقان المتكامل', en: 'Rimuru Tempest Trial' },
    characterRef: 'Rimuru Tempest',
    imageUrl: SHADOW_ART.rimuruSword,
    maxHp: 500,
    hp: 500,
    levelReq: 8,
    accentColor: '#14b8a6',
    moonEmoji: '🌕',
    defeated: false,
    rewardXp: 650,
    rewardGold: 450,
    questHint: { ar: 'امزج بين التركيز والتمرين والمهام اليومية لكسر درعه.', en: 'Combine focus, workout, and daily quests to pierce his shield.' },
  },
  {
    id: 'b_bloodmoon',
    name: { ar: 'زعيم الكسوف القرمزي', en: 'Crimson Eclipse Lord' },
    title: { ar: 'المبارزة النهائية — بوس العالم العادي', en: 'Final Normal Boss' },
    characterRef: 'Blood Moon Duel',
    imageUrl: SHADOW_ART.bloodMoonDuel,
    maxHp: 750,
    hp: 750,
    levelReq: 10,
    accentColor: '#d94662',
    moonEmoji: '🌑',
    defeated: false,
    rewardXp: 1000,
    rewardGold: 700,
    questHint: { ar: 'بوس التتويج: اهزمه عبر إتمام المهام اليومية والدانجن.', en: 'Apex normal boss: defeat him with quests and dungeon clears.' },
  },
];

export interface IsekaiCharacter {
  id: string;
  name: string;
  role: BiText;
  series: string;
  imageUrl: string;
  moon: string;
  accent: string;
}

export const ISEKAI_SPOTLIGHTS: IsekaiCharacter[] = [
  { id: 'ch_rimuru', name: 'Rimuru Tempest', role: { ar: 'حاكم العاصفة', en: 'Tempest Ruler' }, series: 'Slime Isekai', imageUrl: SHADOW_ART.rimuruSky, moon: '🌕', accent: '#38bdf8' },
  { id: 'ch_ayano', name: 'Ayanokoji', role: { ar: 'مخطط الصمت', en: 'Quiet Strategist' }, series: 'Mind Room', imageUrl: SHADOW_ART.chessKing, moon: '🌉', accent: '#818cf8' },
  { id: 'ch_lloyd', name: 'Lloyd Frontera', role: { ar: 'تاجر العجائب', en: 'Deal Architect' }, series: 'Estate Builder', imageUrl: SHADOW_ART.merchantLaugh, moon: '🌇', accent: '#eab308' },
  { id: 'ch_frieren', name: 'Frieren', role: { ar: 'حارسة الزمن', en: 'Time Mage' }, series: 'Journey Lore', imageUrl: SHADOW_ART.alchemistGrove, moon: '🌖', accent: '#34d399' },
  { id: 'ch_senku', name: 'Senku Ishigami', role: { ar: 'مهندس العلم', en: 'Science Builder' }, series: 'Stone World', imageUrl: SHADOW_ART.senkuMath, moon: '🌅', accent: '#f59e0b' },
  { id: 'ch_klein', name: 'Klein (The Fool)', role: { ar: 'سيد الغموض', en: 'The Fool' }, series: 'Mysteries', imageUrl: SHADOW_ART.theFoolBw, moon: '🌘', accent: '#a78bfa' },
  { id: 'ch_knight', name: 'Hollow Vessel', role: { ar: 'حارس السكون', en: 'Abyss Knight' }, series: 'Hallownest', imageUrl: SHADOW_ART.sanctuaryBench, moon: '🌗', accent: '#60a5fa' },
  { id: 'ch_cid', name: 'Cid Kagenou', role: { ar: 'وريث الظل', en: 'Shadow Heir' }, series: 'Eminence', imageUrl: SHADOW_ART.throne, moon: '🌑', accent: '#d94662' },
];

export interface MoonCollection {
  id: string;
  emoji: string;
  title: BiText;
  subtitle: BiText;
  color: string;
  images: string[];
}

export const MOON_COLLECTIONS: MoonCollection[] = [
  {
    id: 'mc_dawn',
    emoji: '🌅',
    title: { ar: 'بداية الفجر والحماس', en: 'Dawn Rise' },
    subtitle: { ar: 'طاقة الصباح، القتال، وعدم التوقف', en: 'Morning fuel & unbroken resolve' },
    color: '#f97316',
    images: [SHADOW_ART.boxerRise, SHADOW_ART.dontStop, SHADOW_ART.dontQuit, SHADOW_ART.peaceField, SHADOW_ART.sunlitGrass, SHADOW_ART.emeraldShrine],
  },
  {
    id: 'mc_day',
    emoji: '🌇',
    title: { ar: 'آفاق إيسكاي والمدن', en: 'Isekai Realms' },
    subtitle: { ar: 'مدن خيالية، قلاع طائرة، ومغامرات جديدة', en: 'Fantasy cities & floating spires' },
    color: '#eab308',
    images: [SHADOW_ART.capitalCity, SHADOW_ART.skyTower, SHADOW_ART.redFlowerCastle, SHADOW_ART.citadel, SHADOW_ART.azureRift, SHADOW_ART.twinValley],
  },
  {
    id: 'mc_dusk',
    emoji: '🌆',
    title: { ar: 'غسق التخطيط والذكاء', en: 'Dusk Strategy' },
    subtitle: { ar: 'أيانوكوجي، سينكو، ولويد — بناء الإمبراطورية', en: 'Strategy, science & resource mastery' },
    color: '#a855f7',
    images: [SHADOW_ART.chessKnight, SHADOW_ART.chessSilence, SHADOW_ART.senkuMath, SHADOW_ART.senkuCraft, SHADOW_ART.merchantSmirk, SHADOW_ART.studyLamp],
  },
  {
    id: 'mc_night',
    emoji: '🌉',
    title: { ar: 'جسور الليل والسكون', en: 'Night Bridges' },
    subtitle: { ar: 'تركيز عميق وملاذات هادئة وسط الظلام', en: 'Deep night focus & sanctuaries' },
    color: '#38bdf8',
    images: [SHADOW_ART.sanctuaryBench, SHADOW_ART.moonlitShore, SHADOW_ART.midnightKeep, SHADOW_ART.rimuruMirror, SHADOW_ART.alchemistGrove, SHADOW_ART.relicShrine],
  },
  {
    id: 'mc_full',
    emoji: '🌕🌖🌗',
    title: { ar: 'أطوار البدر والقوة', en: 'Full Moon Power' },
    subtitle: { ar: 'ريمورو، غوكو، والملوك — صعود الرتب', en: 'Ascension & peak battles' },
    color: '#d4a84b',
    images: [SHADOW_ART.rimuruSword, SHADOW_ART.rimuruSky, SHADOW_ART.bloodMoonDuel, SHADOW_ART.kingCrown, SHADOW_ART.dragonCliff, SHADOW_ART.iWin],
  },
  {
    id: 'mc_new',
    emoji: '🌘🌑🌒🌓🌔',
    title: { ar: 'كسوف الفراغ والأسرار', en: 'Eclipse & Void' },
    subtitle: { ar: 'أقوى الزعماء، كلاين، وأعماق الدانجن', en: 'Void lore & dungeon apex' },
    color: '#d94662',
    images: [SHADOW_ART.blackHoleVoid, SHADOW_ART.eclipseBonfire, SHADOW_ART.theFoolMoon, SHADOW_ART.rimuruVortex, SHADOW_ART.throne, SHADOW_ART.abyssWater],
  },
];

// Exponential Hard Leveling Curve (Lv.1 -> Lv.365+) with bracket jumps at 10, 25, 50, 100, 200, 300, 365
export function getXpForNextLevel(level: number): number {
  const lv = Math.max(1, Math.floor(level));
  const base = 180 + Math.pow(lv, 1.88) * 28;
  let bracketMult = 1;
  if (lv >= 365) bracketMult = 4.2;
  else if (lv >= 300) bracketMult = 3.1;
  else if (lv >= 200) bracketMult = 2.35;
  else if (lv >= 100) bracketMult = 1.85;
  else if (lv >= 50) bracketMult = 1.45;
  else if (lv >= 25) bracketMult = 1.22;
  else if (lv >= 10) bracketMult = 1.1;
  return Math.round((base * bracketMult) / 10) * 10;
}

export function getLevelCurveBracket(level: number): {
  label: BiText;
  color: string;
  multiplierLabel: string;
} {
  if (level >= 365) return { label: { ar: 'أسطوري (365+)', en: 'Mythic (365+)' }, color: '#f0abfc', multiplierLabel: '×4.2' };
  if (level >= 300) return { label: { ar: 'ملك الظلال', en: 'Monarch' }, color: '#d94662', multiplierLabel: '×3.1' };
  if (level >= 200) return { label: { ar: 'كاسر الحدود', en: 'Limit Breaker' }, color: '#f97316', multiplierLabel: '×2.35' };
  if (level >= 100) return { label: { ar: 'نخبة المائة', en: 'Century Elite' }, color: '#a78bfa', multiplierLabel: '×1.85' };
  if (level >= 50) return { label: { ar: 'متصاعد صعب', en: 'Hard Ascent' }, color: '#f59e0b', multiplierLabel: '×1.45' };
  if (level >= 25) return { label: { ar: 'مغامر متقدم', en: 'Veteran' }, color: '#34d399', multiplierLabel: '×1.22' };
  if (level >= 10) return { label: { ar: 'تحدٍ متوسط', en: 'Steepening' }, color: '#38bdf8', multiplierLabel: '×1.10' };
  return { label: { ar: 'بداية سريعة', en: 'Spark' }, color: '#94a3b8', multiplierLabel: '×1.00' };
}

// Deterministic helper so dungeon floors showcase ALL 117 local images across climbs
export function getDungeonFloorArt(floor: number): string {
  const priorityPool = [
    SHADOW_ART.bloodMoonDuel,
    SHADOW_ART.skyTower,
    SHADOW_ART.citadel,
    SHADOW_ART.eclipseBonfire,
    SHADOW_ART.soulCinder,
    SHADOW_ART.dragonCliff,
    SHADOW_ART.blackHoleVoid,
    SHADOW_ART.midnightKeep,
    SHADOW_ART.mossyCavern,
    SHADOW_ART.abyssWater,
    SHADOW_ART.voidArchway,
    SHADOW_ART.hollowAbyssDepth,
    SHADOW_ART.phantomSpire,
    SHADOW_ART.obsidianSanctum,
    SHADOW_ART.emberVault,
    SHADOW_ART.eclipseSanctuary,
    SHADOW_ART.crimsonLantern,
    SHADOW_ART.stormPeakArena,
    SHADOW_ART.eternalPortal,
    SHADOW_ART.sapphireRuin,
  ];
  const fullPool = [...priorityPool, ...ALL_ARTWORK_FILES.map(IMG)];
  return fullPool[(Math.max(1, floor) - 1) % fullPool.length];
}
