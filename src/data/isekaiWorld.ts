import { SHADOW_ART } from './assets';
import { EXTRA_ANIME_ALLIES } from './expansionData';
import { ISEKAI_CITIES_32 } from './cities32';
import type {
  AnimeAlly,
  AnimeEntry,
  BiText,
  DailyChallenge,
  GachaItem,
  IsekaiCity,
  Season,
  SeasonMode,
} from '../types/shadow';

export const INITIAL_ISEKAI_CITIES: IsekaiCity[] = ISEKAI_CITIES_32;

export interface SeasonMeta {
  id: Season;
  emoji: string;
  name: BiText;
  monthsLabel: BiText;
  mood: BiText;
  perk: BiText;
  color: string;
  xpBonusPct: number;
  goldBonusPct: number;
}

export const YEAR_SEASONS: Record<Season, SeasonMeta> = {
  winter: {
    id: 'winter',
    emoji: '❄️',
    name: { ar: 'فصل الشتاء', en: 'Winter Season' },
    monthsLabel: { ar: 'ديسمبر · يناير · فبراير', en: 'Dec · Jan · Feb' },
    mood: { ar: 'ليالٍ باردة ومثالية للتركيز العميق والتخطيط الهادئ', en: 'Crisp nights built for deep focus & quiet planning' },
    perk: { ar: '+15% خبرة في التركيز والمهام المسائية', en: '+15% Focus & evening quest XP' },
    color: '#60a5fa',
    xpBonusPct: 15,
    goldBonusPct: 5,
  },
  spring: {
    id: 'spring',
    emoji: '🌸',
    name: { ar: 'فصل الربيع', en: 'Spring Season' },
    monthsLabel: { ar: 'مارس · أبريل · مايو', en: 'Mar · Apr · May' },
    mood: { ar: 'بدايات جديدة، طاقة متجددة، ونمو سريع للمتابعين', en: 'Fresh starts, calm energy & rapid follower growth' },
    perk: { ar: '+10% خبرة و +10% ذهب ومتابعين أسرع', en: '+10% XP, +10% Gold & faster followers' },
    color: '#34d399',
    xpBonusPct: 10,
    goldBonusPct: 10,
  },
  summer: {
    id: 'summer',
    emoji: '☀️',
    name: { ar: 'فصل الصيف', en: 'Summer Season' },
    mood: { ar: 'حماس مضاعف، سهرات جيمينج، ومضاعفة جولات التمرين', en: 'Peak energy, late-night raids & workout boosts' },
    monthsLabel: { ar: 'يونيو · يوليو · أغسطس', en: 'Jun · Jul · Aug' },
    perk: { ar: '+15% ذهب ومكافأة إضافية لجولات التمرين', en: '+15% Gold & workout round bonus' },
    color: '#f59e0b',
    xpBonusPct: 10,
    goldBonusPct: 15,
  },
  autumn: {
    id: 'autumn',
    emoji: '🍂',
    name: { ar: 'فصل الخريف', en: 'Autumn Season' },
    monthsLabel: { ar: 'سبتمبر · أكتوبر · نوفمبر', en: 'Sep · Oct · Nov' },
    mood: { ar: 'انطلاقة مواسم الأنمي الجديدة وبناء الإنجازات الكبرى', en: 'New anime season & strategic momentum' },
    perk: { ar: '+12% قوة ضربات البوس وخبرة الأنمي', en: '+12% Boss damage & Otaku milestone XP' },
    color: '#f97316',
    xpBonusPct: 12,
    goldBonusPct: 12,
  },
};

export function resolveSeasonByDate(mode: SeasonMode, date = new Date()): Season {
  if (mode !== 'auto') return mode;
  const m = date.getMonth() + 1; // 1..12
  if (m === 12 || m <= 2) return 'winter';
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  return 'autumn';
}

// 32 distinct Isekai cities are exported at the top from ./cities32

// 10 Active Anime Allies (the 9 icons + Sung Jin-Woo bonus!)
export const ANIME_ALLIES: AnimeAlly[] = [
  {
    id: 'ally_rimuru',
    name: { ar: 'ريمورو تيمبست', en: 'Rimuru Tempest' },
    series: 'That Time I Got Reincarnated as a Slime',
    role: { ar: 'حاكم العاصفة · متوازن وداعم', en: 'Tempest Ruler · Balanced Support' },
    imageUrl: SHADOW_ART.rimuruSword,
    moon: '🌕',
    accentColor: '#38bdf8',
    strikePower: 22,
    bonusStat: 'planning',
    bonusValue: 8,
    perkLabel: { ar: 'ضربة مساندة 22 HP + تخطيط +8', en: '22 HP Follow-up + Planning +8' },
    advicePool: [
      { ar: 'ابنِ يومك بهدوء كما نبني تيمبست: خطوة صغيرة متقنة تصنع إمبراطورية.', en: 'Build your day like Tempest: steady, thoughtful steps beat rushed chaos.' },
      { ar: 'لا تقلق من صعوبة المهمة؛ حلّلها لخطوات صغيرة وابدأ بأسهلها.', en: 'Break down the big quest into bite-sized pieces and clear the first one now.' },
      { ar: 'الراحة جزء من الاستراتيجية — خذ نفساً عميقاً ثم نعود للهجوم!', en: 'Recovery is part of ruling well. Rest properly, then we strike again.' },
    ],
  },
  {
    id: 'ally_ayano',
    name: { ar: 'كيوتاكا أيانوكوجي', en: 'Kiyotaka Ayanokoji' },
    series: 'Classroom of the Elite',
    role: { ar: 'مخطط الصمت · تركيز حاد', en: 'Quiet Strategist · Cold Focus' },
    imageUrl: SHADOW_ART.chessKing,
    moon: '🌉',
    accentColor: '#818cf8',
    strikePower: 26,
    bonusStat: 'focus',
    bonusValue: 10,
    perkLabel: { ar: 'ضربة دقيقة 26 HP + تركيز +10', en: '26 HP Precision Hit + Focus +10' },
    advicePool: [
      { ar: 'النتائج لا تكذب. أزل المشتتات قبل أن تبدأ ساعة الكمبيوتر.', en: 'Results are all that matter. Remove distractions before starting your 60m block.' },
      { ar: 'لا تحتاج لإبهار أحد؛ اعمل بصمت ودع ترتيبك يتكلم عنك.', en: 'You need no applause. Progress silently and let your rank speak.' },
      { ar: 'كل مهمة تؤجلها اليوم تصبح قطعة شطرنج في يد خصمك غداً.', en: 'Every delayed task hands your opponent tempo tomorrow.' },
    ],
  },
  {
    id: 'ally_lloyd',
    name: { ar: 'لويد فرونتيرا', en: 'Lloyd Frontera' },
    series: 'The Greatest Estate Developer',
    role: { ar: 'مهندس الثروة · مضاعفة الذهب', en: 'Estate Architect · Gold Master' },
    imageUrl: SHADOW_ART.merchantSmirk,
    moon: '🌇',
    accentColor: '#eab308',
    strikePower: 20,
    bonusStat: 'resources',
    bonusValue: 12,
    perkLabel: { ar: 'ضربة 20 HP + موارد +12 وذهب إضافي', en: '20 HP Hit + Resources +12 & Extra Gold' },
    advicePool: [
      { ar: 'استثمر ساعة اليوم بذكاء لتحصل على ذهبٍ وغاتشا مضاعفة الليلة!', en: 'Invest one solid hour today for double the gold and gacha glory tonight!' },
      { ar: 'لا يوجد شيء مجاني، لكن كل مهمة تنجزها تبني لك قصراً أقوى!', en: 'Nothing comes free, so make every completed quest pay you in power!' },
      { ar: 'أنجز المهام عالية العائد أولاً — هذه قاعدة التجارة الذهبية.', en: 'Tackle the highest-ROI quest first. Classic developer economics!' },
    ],
  },
  {
    id: 'ally_frieren',
    name: { ar: 'فريرين', en: 'Frieren' },
    series: 'Frieren: Beyond Journey’s End',
    role: { ar: 'حارسة الزمن · حكمة الاستمرارية', en: 'Time Mage · Consistency Lore' },
    imageUrl: SHADOW_ART.alchemistGrove,
    moon: '🌖',
    accentColor: '#34d399',
    strikePower: 24,
    bonusStat: 'knowledge',
    bonusValue: 10,
    perkLabel: { ar: 'ضربة سحرية 24 HP + معرفة +10', en: '24 HP Magic Hit + Knowledge +10' },
    advicePool: [
      { ar: 'الوقت يمضي بسرعة؛ التعلّم القليل كل يوم يصنع فرقاً لعشر سنوات.', en: 'Time moves swiftly. A little study each day echoes across years.' },
      { ar: 'حتى الرحلات الطويلة تستمتع بها عندما تلاحظ اللحظات الصغيرة.', en: 'Even the longest journey shines when you cherish each small milestone.' },
      { ar: 'لا بأس لو تأخرت خطوة — المهم أن نواصل السير نحو الشمال.', en: 'It is fine to pause a day; what matters is resuming the road.' },
    ],
  },
  {
    id: 'ally_senku',
    name: { ar: 'سينكو إيشيغامي', en: 'Senku Ishigami' },
    series: 'Dr. STONE',
    role: { ar: 'مهندس العلم · مضاعفة الكفاءة', en: 'Science Builder · Efficiency' },
    imageUrl: SHADOW_ART.senkuMath,
    moon: '🌅',
    accentColor: '#f59e0b',
    strikePower: 25,
    bonusStat: 'knowledge',
    bonusValue: 12,
    perkLabel: { ar: 'ضربة 25 HP + معرفة +12', en: '25 HP Hit + Knowledge +12' },
    advicePool: [
      { ar: 'بنسبة عشرة مليارات بالمئة: المهام المتراكمة تُحل بخطوة عملية واحدة!', en: 'Ten billion percent: real problems yield to one measurable experiment!' },
      { ar: 'سجّل تقدّمك بالأرقام؛ البيانات هي الوقود الحقيقي للتطور.', en: 'Track your stats. Numbers turn motivation into science.' },
      { ar: '60 دقيقة تركيز و20 دقيقة راحة — هذا هو التوازن الأمثل لعقلك!', en: '60m focus, 20m recovery — peak cognitive thermodynamics!' },
    ],
  },
  {
    id: 'ally_klein',
    name: { ar: 'كلاين موريتي (الأحمق)', en: 'Klein Moretti (The Fool)' },
    series: 'Lord of the Mysteries',
    role: { ar: 'سيد الغموض · حظ الغاتشا', en: 'The Fool · Fortune & Insight' },
    imageUrl: SHADOW_ART.theFoolBw,
    moon: '🌘',
    accentColor: '#a78bfa',
    strikePower: 27,
    bonusStat: 'creativity',
    bonusValue: 10,
    perkLabel: { ar: 'ضربة 27 HP + إبداع +10', en: '27 HP Hit + Creativity +10' },
    advicePool: [
      { ar: 'احترم التفاصيل الصغيرة؛ فهي دائماً تخفي مفتاح الفوز الكبير.', en: 'Respect the subtle clues; they always hide the decisive turning point.' },
      { ar: 'الثقة الهادئة تصنع المعجزات… واليوم يبدو أن الحظ يبتسم لك.', en: 'Calm poise wins hidden battles… and fate favors your next pull.' },
      { ar: 'لا تكشف كل أوراقك دفعة واحدة؛ أنجز خطتك بهدوء وذكاء.', en: 'Keep your trump card quiet until the exact right turn.' },
    ],
  },
  {
    id: 'ally_hollow',
    name: { ar: 'هولو نايت (الوعاء)', en: 'Hollow Vessel' },
    series: 'Hollow Knight',
    role: { ar: 'فارس السكون · صلابة لا تُكسر', en: 'Abyss Knight · Unyielding Grit' },
    imageUrl: SHADOW_ART.sanctuaryBench,
    moon: '🌗',
    accentColor: '#60a5fa',
    strikePower: 28,
    bonusStat: 'discipline',
    bonusValue: 11,
    perkLabel: { ar: 'ضربة 28 HP + انضباط +11', en: '28 HP Nail Hit + Discipline +11' },
    advicePool: [
      { ar: 'استرح على المقعد قليلاً… ثم انهض وامسح الطابق التالي بصمت.', en: 'Rest at the bench briefly… then rise and conquer the next floor.' },
      { ar: 'السقوط ليس نهاية الرحلة؛ المحاولة الهادئة هي ما يفتح البوابة.', en: 'Falling is never the end. Steady rhythm breaks every boss.' },
      { ar: 'تنفّس ببطء، ثبّت نظرك، واضرب الضربة المتقنة فقط.', en: 'Breathe slow, hold steady, and land the clean strike.' },
    ],
  },
  {
    id: 'ally_goku',
    name: { ar: 'سون غوكو (الغريزة)', en: 'Son Goku (Ultra Instinct)' },
    series: 'Dragon Ball Super',
    role: { ar: 'كاسر الحدود · قوة التمرين', en: 'Limit Breaker · Combat Boost' },
    imageUrl: SHADOW_ART.dontQuit,
    moon: '🔥',
    accentColor: '#f97316',
    strikePower: 34,
    bonusStat: 'discipline',
    bonusValue: 12,
    perkLabel: { ar: 'أقوى ضربة 34 HP + انضباط +12', en: '34 HP Heavy Strike + Discipline +12' },
    advicePool: [
      { ar: 'لا تستسلم! كل جولة 1د + 2ث راحة ترفع مستواك خطوة فوق حدودك!', en: 'Never quit! Every 1m workout round pushes you past yesterday’s limit!' },
      { ar: 'الخصم الأقوى اليوم هو نفسك بالأمس — يلا نهزمه الحين!', en: 'Your toughest rival is yesterday’s you. Let’s break that ceiling!' },
      { ar: 'استمتع بالتحدي نفسه! القتال الحلو هو اللي يخليك تستمر.', en: 'Enjoy the climb itself — excitement fuels endless consistency!' },
    ],
  },
  {
    id: 'ally_cid',
    name: { ar: 'سيد كاجينو (شادو)', en: 'Cid Kagenou (Shadow)' },
    series: 'The Eminence in Shadow',
    role: { ar: 'وريث الظل · ضربة حاسمة', en: 'Shadow Heir · Critical Burst' },
    imageUrl: SHADOW_ART.throne,
    moon: '🌑',
    accentColor: '#d94662',
    strikePower: 32,
    bonusStat: 'exploration',
    bonusValue: 10,
    perkLabel: { ar: 'ضربة 32 HP + استكشاف +10', en: '32 HP Burst + Exploration +10' },
    advicePool: [
      { ar: 'لا تهتم بالضجيج — التزم بتدريبك في الخفاء حتى لحظة الإطلاق.', en: 'Ignore the noise. Train in the shadows until your moment arrives.' },
      { ar: 'العظمة الحقيقية أن تحوّل روتينك اليومي إلى عرض لا يُنسى.', en: 'True mastery turns everyday discipline into an unforgettable arc.' },
      { ar: 'التزم بالنظام الذكي، فستكون أنت الزعيم الأسطوري في النهاية.', en: 'Stay sharp and execute — you are the main character of this world.' },
    ],
  },
  {
    id: 'ally_jinwoo',
    name: { ar: 'سونغ جين-وو (+1)', en: 'Sung Jin-Woo (+1)' },
    series: 'Solo Leveling',
    role: { ar: 'ملك الظلال · صياد الرتبة S', en: 'Shadow Monarch · S-Rank Hunter' },
    imageUrl: SHADOW_ART.redEyeCloak,
    moon: '🟣',
    accentColor: '#a855f7',
    strikePower: 36,
    bonusStat: 'focus',
    bonusValue: 12,
    perkLabel: { ar: 'ضربة أسطورية 36 HP + تركيز +12', en: '36 HP Arise Strike + Focus +12' },
    advicePool: [
      { ar: 'إنهض! المهمة اليومية التي يهرب منها الجميع هي التي تصنع الرتبة S.', en: 'Arise! The daily quest everyone skips is what builds an S-Rank hunter.' },
      { ar: 'كل يوم تنجز فيه 1% زيادة، يبتعد مستواك عن البقية بأشواط.', en: 'Every extra 1% today puts miles between you and your old level.' },
      { ar: 'لا تقاتل وحيداً بعد اليوم — أنا والبوسات في انتظار ضربة الحسم!', en: 'You never grind alone anymore. Strike hard and clear the gate!' },
    ],
    skillName: { ar: 'انهض! جيش الظلال', en: 'Arise: Shadow Army' },
    autoStrikeIntervalSec: 4,
  },
  ...EXTRA_ANIME_ALLIES,
];

export const GACHA_POOL: GachaItem[] = [
  // Common
  { id: 'gc_shards_s', name: { ar: 'كيس شظايا الظل (×2)', en: 'Shadow Shards (×2)' }, type: 'shards', rarity: 'common', description: { ar: 'خامات تصنيع لورشة الظل.', en: 'Crafting materials for the forge.' }, imageUrl: SHADOW_ART.senkuCraft, accentColor: '#94a3b8', shardAmount: 2 },
  { id: 'gc_gold_s', name: { ar: 'صرة ذهب رحالة (+60)', en: 'Traveler Gold (+60)' }, type: 'gold_pouch', rarity: 'common', description: { ar: 'تعويض ذهبي صغير لرحلتك.', en: 'A small gold pouch refund.' }, imageUrl: SHADOW_ART.potionMug, accentColor: '#cbd5e1', goldAmount: 60 },
  { id: 'gc_badge_dawn', name: { ar: 'شارة الفجر الصاعد', en: 'Dawn Spark Badge' }, type: 'badge', rarity: 'common', description: { ar: 'شارة تزيينية لأول خطوات الإنجاز.', en: 'Collectible starter flair.' }, imageUrl: SHADOW_ART.boxerRise, accentColor: '#94a3b8' },
  // Rare
  { id: 'gc_frame_cyan', name: { ar: 'إطار السيان الفائق', en: 'Azure Pulse Frame' }, type: 'frame', rarity: 'rare', description: { ar: 'يفتح لون إطار سماوي متوهج للهوية.', en: 'Unlocks glowing cyan profile frame.' }, imageUrl: SHADOW_ART.cyanPier, accentColor: '#38bdf8', frameStyle: 'cyan' },
  { id: 'gc_title_night', name: { ar: 'لقب: مخطط منتصف الليل', en: 'Title: Midnight Strategist' }, type: 'title', rarity: 'rare', description: { ar: 'لقب نادر لمحاربي الليل والتركيز.', en: 'Rare title for late-night grinders.' }, imageUrl: SHADOW_ART.moonlitShore, accentColor: '#60a5fa' },
  { id: 'gc_shards_m', name: { ar: 'صندوق شظايا لامع (×5)', en: 'Refined Shards (×5)' }, type: 'shards', rarity: 'rare', description: { ar: 'كمية ممتازة للتصنيع السريع.', en: 'Great bundle for quick crafting.' }, imageUrl: SHADOW_ART.alchemistGrove, accentColor: '#38bdf8', shardAmount: 5 },
  // Epic
  { id: 'gc_frame_gold', name: { ar: 'إطار الذهب الملكي', en: 'Royal Gold Frame' }, type: 'frame', rarity: 'epic', description: { ar: 'إطار ذهبي فاخر لبطاقة الجيمر والملف.', en: 'Luxurious gold frame for your card.' }, imageUrl: SHADOW_ART.kingCrown, accentColor: '#eab308', frameStyle: 'gold' },
  { id: 'gc_title_isekai', name: { ar: 'لقب: رحالة مدن الإيسكاي العشرة', en: 'Title: Ten-City Isekai Wanderer' }, type: 'title', rarity: 'epic', description: { ar: 'لقب خاص لجامعي مدن الشخصيات العشرة.', en: 'Special title for Isekai city explorers.' }, imageUrl: SHADOW_ART.capitalCity, accentColor: '#a855f7' },
  { id: 'gc_gold_l', name: { ar: 'كنز التاجر (+220 ذهب)', en: 'Merchant Hoard (+220 Gold)' }, type: 'gold_pouch', rarity: 'epic', description: { ar: 'صفقة على طريقة لويد فرونتيرا!', en: 'A Lloyd Frontera tier payoff!' }, imageUrl: SHADOW_ART.merchantLaugh, accentColor: '#c084fc', goldAmount: 220 },
  // Legendary
  { id: 'gc_frame_crimson', name: { ar: 'إطار الكسوف القرمزي', en: 'Crimson Eclipse Frame' }, type: 'frame', rarity: 'legendary', description: { ar: 'إطار أسطوري مستوحى من مبارزة القمر الأحمر.', en: 'Legendary Blood Moon duel frame.' }, imageUrl: SHADOW_ART.bloodMoonDuel, accentColor: '#f43f5e', frameStyle: 'crimson' },
  { id: 'gc_badge_tempest', name: { ar: 'ختم حاكم العاصفة', en: 'Tempest Sovereign Seal' }, type: 'badge', rarity: 'legendary', description: { ar: 'قطعة أوتاكو أسطورية تزين أرشيفك.', en: 'Legendary collectible emblem.' }, imageUrl: SHADOW_ART.rimuruSky, accentColor: '#f59e0b' },
  // Mythic
  { id: 'gc_title_metahuman', name: { ar: 'لقب: أسطورة ما وراء الحدود', en: 'Title: Beyond All Limits' }, type: 'title', rarity: 'mythic', description: { ar: 'أندر جوائز الغاتشا — للمتواصلين الحقيقيين!', en: 'Rarest mythic summon in Shadow System!' }, imageUrl: SHADOW_ART.rimuruDarkWings, accentColor: '#f0abfc' },
];

export const INITIAL_ANIME_WATCHLIST: AnimeEntry[] = [
  {
    id: 'an_frieren',
    title: 'Frieren: Beyond Journey’s End',
    episodesWatched: 14,
    episodesTotal: 28,
    seasonTag: 'Fall / Winter',
    rating: 10,
    status: 'watching',
    imageUrl: SHADOW_ART.alchemistGrove,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'an_slime',
    title: 'That Time I Got Reincarnated as a Slime',
    episodesWatched: 24,
    episodesTotal: 24,
    seasonTag: 'Spring',
    rating: 9,
    status: 'completed',
    imageUrl: SHADOW_ART.rimuruSky,
    rewardClaimed: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'an_solo',
    title: 'Solo Leveling',
    episodesWatched: 8,
    episodesTotal: 12,
    seasonTag: 'Winter',
    rating: 10,
    status: 'watching',
    imageUrl: SHADOW_ART.redEyeCloak,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'an_drstone',
    title: 'Dr. STONE',
    episodesWatched: 0,
    episodesTotal: 24,
    seasonTag: 'Summer',
    rating: 8,
    status: 'planned',
    imageUrl: SHADOW_ART.senkuMath,
    updatedAt: new Date().toISOString(),
  },
];

export function createDailyChallenges(): DailyChallenge[] {
  return [
    {
      id: 'dc_quests',
      title: { ar: 'أنجز مهمتين حقيقيتين اليوم', en: 'Complete 2 real quests today' },
      target: 2,
      progress: 0,
      rewardXp: 110,
      rewardGold: 90,
      rewardShards: 1,
      claimed: false,
      kind: 'quests',
    },
    {
      id: 'dc_boss',
      title: { ar: 'وجّه 3 ضربات للبوس النشط', en: 'Land 3 strikes on the active boss' },
      target: 3,
      progress: 0,
      rewardXp: 85,
      rewardGold: 75,
      rewardShards: 1,
      claimed: false,
      kind: 'boss_hit',
    },
    {
      id: 'dc_workout',
      title: { ar: 'أكمل جولة تمرين (1د + 2ث) أو جلسة تركيز', en: 'Finish 1 workout round or focus session' },
      target: 1,
      progress: 0,
      rewardXp: 95,
      rewardGold: 80,
      rewardShards: 1,
      claimed: false,
      kind: 'workout',
    },
    {
      id: 'dc_anime',
      title: { ar: 'سجّل مشاهدة حلقة أنمي واحدة', en: 'Log 1 watched anime episode' },
      target: 1,
      progress: 0,
      rewardXp: 50,
      rewardGold: 60,
      rewardShards: 0,
      claimed: false,
      kind: 'anime',
    },
  ];
}

export function getAllyAdvice(ally: AnimeAlly, season?: Season, daySeed = new Date().getDate()): BiText {
  if (season) {
    const seasonal = ally.adviceBySeason?.[season];
    if (seasonal && seasonal.length > 0) {
      return seasonal[daySeed % seasonal.length];
    }
  }
  return ally.advicePool[daySeed % ally.advicePool.length];
}
