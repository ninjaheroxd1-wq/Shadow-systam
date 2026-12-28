import { SHADOW_ART } from './assets';
import type { AnimeAlly, ArcEntry, BiText, Season } from '../types/shadow';

// 10 EXTRA Iconic Anime Allies (making 20 TOTAL Active Allies!)
export const EXTRA_ANIME_ALLIES: AnimeAlly[] = [
  {
    id: 'ally_gojo',
    name: { ar: 'ساتورو غوجو', en: 'Satoru Gojo' },
    series: 'Jujutsu Kaisen',
    role: { ar: 'الأقوى · مضاعفة الضربة الحاسمة', en: 'The Honored One · Limitless' },
    imageUrl: SHADOW_ART.nahIdWin,
    moon: '💠',
    accentColor: '#38bdf8',
    skillName: { ar: 'الفراغ الأرجواني', en: 'Hollow Purple' },
    strikePower: 38,
    autoStrikeIntervalSec: 5,
    bonusStat: 'focus',
    bonusValue: 14,
    perkLabel: { ar: 'ضربة 38 HP + تركيز +14', en: '38 HP Purple + Focus +14' },
    advicePool: [
      { ar: 'لا تقلق… أنت ستفوز! فقط أطفئ المشتتات الآن.', en: 'Nah, you’d win. Just mute the noise and lock in.' },
      { ar: 'ارفع مستواك بهدوء — حتى السماء لا تحدّ من يلتزم يومياً.', en: 'Keep leveling up — consistency breaks every ceiling.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'ليالي الشتاء الصافية مثالية لجلسة تركيز بلا نهاية!', en: 'Crisp winter nights are perfect for an Infinite Focus block!' }],
      spring: [{ ar: 'بداية الربيع يعني وقت كسر رقمك القياسي الجديد!', en: 'Spring refresh means it is time for a new personal record!' }],
      summer: [{ ar: 'الصيف حار؟ خلّ همتك أبرد وأقوى أمام البوس.', en: 'Hot summer? Stay cool and shred the active boss.' }],
      autumn: [{ ar: 'خريف الأرك الجديد — اختر هدفك الرئيسي ولا تتردد.', en: 'Autumn arc start — pick your main quest and crush it.' }],
    },
  },
  {
    id: 'ally_levi',
    name: { ar: 'ليفاي أكرمان', en: 'Levi Ackerman' },
    series: 'Attack on Titan',
    role: { ar: 'قائد الاستطلاع · صيانة النظام', en: 'Scout Captain · Zero Clutter' },
    imageUrl: SHADOW_ART.focusSword,
    moon: '⚔️',
    accentColor: '#94a3b8',
    skillName: { ar: 'إعصار النصال', en: 'Spinning Slash' },
    strikePower: 31,
    autoStrikeIntervalSec: 4,
    bonusStat: 'discipline',
    bonusValue: 13,
    perkLabel: { ar: 'ضربة سريعة 31 HP + انضباط +13', en: '31 HP Swift Slash + Discipline +13' },
    advicePool: [
      { ar: 'نظّف فوضى مهامك أولاً… ثم اضرب بلا تردد.', en: 'Clean up the clutter first, then strike with zero hesitation.' },
      { ar: 'اختر القرار الذي تندم عليه أقل، وأنجزه اليوم.', en: 'Make the choice you will regret least and execute today.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'برد الشتاء ليس عذراً للبقاء في السرير — قم للمهمة الأولى.', en: 'Winter cold is no excuse. Clear quest one right now.' }],
      spring: [{ ar: 'صيانة سريعة لجدولك كل ربيع توفر عليك عشرات الساعات.', en: 'Tidy your schedule and reclaim hours of energy.' }],
      summer: [{ ar: 'انضباط هادئ وسط الحر هو ما يفرّق النخبة عن البقية.', en: 'Quiet discipline separates the squad from the rest.' }],
      autumn: [{ ar: 'رتّب أرك الخريف بدقة قبل أن يزدحم تقويمك.', en: 'Map out your autumn arc before deadlines ambush you.' }],
    },
  },
  {
    id: 'ally_luffy',
    name: { ar: 'مونكي دي لوفي', en: 'Monkey D. Luffy' },
    series: 'One Piece',
    role: { ar: 'ملك القراصنة · حماس لا يتوقف', en: 'Pirate King · Pure Momentum' },
    imageUrl: SHADOW_ART.iWin,
    moon: '☀️',
    accentColor: '#f59e0b',
    skillName: { ar: 'لكمة الجير الخامس', en: 'Gear 5 Rush' },
    strikePower: 33,
    autoStrikeIntervalSec: 4,
    bonusStat: 'exploration',
    bonusValue: 14,
    perkLabel: { ar: 'ضربة 33 HP + استكشاف +14', en: '33 HP Rush + Exploration +14' },
    advicePool: [
      { ar: 'لا تستمع لمن يقول مستحيل — نحن نبحر نحو اللفل 365!', en: 'Forget "impossible" — we are sailing straight to Lv.365!' },
      { ar: 'أنجز المهمة وخذ استراحتك واستمتع بالأنمي!', en: 'Knock out the quest, feast, and enjoy your anime!' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'شتاء دافئ مع الأصدقاء وجلسة إنجاز قوية!', en: 'Great adventure feels warm even in winter!' }],
      spring: [{ ar: 'ارفع الأشرعة! مغامرات الربيع بدأت للتو.', en: 'Raise the sails! Spring quests are calling!' }],
      summer: [{ ar: 'الصيف موسم الحرية — اكسر بوساتك بابتسامة!', en: 'Summer freedom! Smash those bosses with a grin!' }],
      autumn: [{ ar: 'كنز الأرك القادم بانتظارك في الأفق!', en: 'The next arc treasure is waiting ahead!' }],
    },
  },
  {
    id: 'ally_zoro',
    name: { ar: 'رورونوا زورو', en: 'Roronoa Zoro' },
    series: 'One Piece',
    role: { ar: 'سياف الثلاثة سيوف · قوة التمرين', en: 'Three-Sword Style · Heavy Grit' },
    imageUrl: SHADOW_ART.againFighter,
    moon: '🗡️',
    accentColor: '#2ea87e',
    skillName: { ar: 'أونيغيري الظل', en: 'Onigiri Slash' },
    strikePower: 35,
    autoStrikeIntervalSec: 5,
    bonusStat: 'discipline',
    bonusValue: 15,
    perkLabel: { ar: 'ضربة ثقيلة 35 HP + انضباط +15', en: '35 HP Slash + Discipline +15' },
    advicePool: [
      { ar: 'تريد أن تصبح الأقوى؟ لا تفوّت جولة تمرين اليوم.', en: 'Want to reach the top? Never skip today’s reps.' },
      { ar: 'الجروح في الظهر عار؛ واجه المهمة المؤجلة مباشرة!', en: 'Face the overdue quest head-on — zero backing down.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'أثقل التمارين في الشتاء تصنع صيفاً لا يُقهر.', en: 'Winter steel builds an unstoppable year.' }],
      spring: [{ ar: 'اشحذ سيفك: ثبات 10 دقائق يومياً يصنع العجائب.', en: 'Sharpen your blade with steady daily sets.' }],
      summer: [{ ar: 'تصبّب عرقاً واستمر — هذا معنى التدريب الحقيقي.', en: 'Push through the heat and keep swinging.' }],
      autumn: [{ ar: 'لا تضع طريقك! راجع أهداف الأرك الآن.', en: 'Stay on the right path — check your arc goals.' }],
    },
  },
  {
    id: 'ally_naruto',
    name: { ar: 'أوزوماكي ناروتو', en: 'Naruto Uzumaki' },
    series: 'Naruto Shippuden',
    role: { ar: 'الهوكاجي · عدم الاستسلام', en: 'Hokage · Unbroken Streak' },
    imageUrl: SHADOW_ART.boxerRise,
    moon: '🦊',
    accentColor: '#fb923c',
    skillName: { ar: 'راسين شوريكين', en: 'Rasenshuriken' },
    strikePower: 30,
    autoStrikeIntervalSec: 4,
    bonusStat: 'discipline',
    bonusValue: 12,
    perkLabel: { ar: 'ضربة 30 HP + حماية السلسلة', en: '30 HP Blast + Streak Grit' },
    advicePool: [
      { ar: 'لا أتراجع عن كلامي أبداً — هذه طريقتي في النينجا!', en: 'I never go back on my word — that is my nindo!' },
      { ar: 'حتى يوم واحد متعب يعدّ خطوة إذا أنجزت فيه 10 دقائق فقط.', en: 'Even a tired day counts when you clear a 10-min starter!' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'تذكّر هدفك الكبير كلما برد الجو وبدأ الكسل.', en: 'Remember your dream whenever winter fatigue creeps in.' }],
      spring: [{ ar: 'مهمة صغيرة الآن تفتح سلسلة انتصارات جديدة!', en: 'One small clear sparks a whole winning streak!' }],
      summer: [{ ar: 'طاقة عالية جداً اليوم — اضرب البوس بمهمتين!', en: 'High chakra today! Double-strike the boss!' }],
      autumn: [{ ar: 'راجع ما تعلمته هذا العام وافخر بتقدمك.', en: 'Look how far you climbed this year — keep going!' }],
    },
  },
  {
    id: 'ally_lelouch',
    name: { ar: 'ليلوش في بريطانيا', en: 'Lelouch vi Britannia' },
    series: 'Code Geass',
    role: { ar: 'قائد الفرسان · عبقري الخطط', en: 'Zero · Mastermind' },
    imageUrl: SHADOW_ART.chessSilence,
    moon: '♟️',
    accentColor: '#d94662',
    skillName: { ar: 'أمر الجياس', en: 'Geass Command' },
    strikePower: 29,
    autoStrikeIntervalSec: 5,
    bonusStat: 'planning',
    bonusValue: 15,
    perkLabel: { ar: 'ضربة 29 HP + تخطيط +15', en: '29 HP Command + Planning +15' },
    advicePool: [
      { ar: 'إذا لم يتحرك الملك، فلن تتبعه البيادق. ابدأ أنت الآن.', en: 'If the king does not move, none will follow. Start now.' },
      { ar: 'رتّب أرك الشهر بدقة، واجعل كل مهمة تخدم الهدف الأكبر.', en: 'Align every daily quest to your active Story Arc.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'الخطط الهادئة في الشتاء تحسم معارك السنة كاملة.', en: 'Quiet winter plans win the entire year.' }],
      spring: [{ ar: 'انقل قطعك مبكراً هذا الربيع لتسبق المواعيد.', en: 'Advance your pieces early this spring.' }],
      summer: [{ ar: 'تحكم بوقتك بعد كل جلسة تركيز عبر قفل التشتيت.', en: 'Guard your afternoon with the XP Reward Lock.' }],
      autumn: [{ ar: 'أغلق الديون المؤجلة اليوم ولا تترك ثغرة.', en: 'Clear delayed debts before the arc closes.' }],
    },
  },
  {
    id: 'ally_killua',
    name: { ar: 'كيلوا زولديك', en: 'Killua Zoldyck' },
    series: 'Hunter x Hunter',
    role: { ar: 'سرعة البرق · كسر الجمود', en: 'Godspeed · Quick Start' },
    imageUrl: SHADOW_ART.kaitoBlue,
    moon: '⚡',
    accentColor: '#60a5fa',
    skillName: { ar: 'سرعة الإله', en: 'Godspeed Blitz' },
    strikePower: 31,
    autoStrikeIntervalSec: 3,
    bonusStat: 'focus',
    bonusValue: 11,
    perkLabel: { ar: 'هجوم تلقائي سريع كل 3 ثوانٍ!', en: 'Fastest 3s auto-strike cadence!' },
    advicePool: [
      { ar: 'لا تفكر زيادة! اضغط مهمة الـ 10 دقائق وابدأ بالبرق.', en: 'Quit overthinking! Trigger a 10m icebreaker quest now.' },
      { ar: 'خفة الحركة أهم من الضغط المستمر — خذ راحة ذكية.', en: 'Agility beats burnout. Rest smart when needed.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'سرعة عالية وتركيز بارد مثل البرق في ليل الشتاء.', en: 'Lightning focus on a cold winter night.' }],
      spring: [{ ar: 'جدد طاقتك بسرعة وابدأ أركاً ممتعاً.', en: 'Recharge fast and jump into a fresh arc.' }],
      summer: [{ ar: 'شوط سريع ثم مكافأة قصيرة — لا تضيّع يومك.', en: 'Quick sprint, clean break, zero wasted hours.' }],
      autumn: [{ ar: 'امسح المهام الخفيفة بسرعة لتتفرغ للزعماء.', en: 'Speed-clear side quests before tackling bosses.' }],
    },
  },
  {
    id: 'ally_tanjiro',
    name: { ar: 'كامادو تانجيرو', en: 'Tanjiro Kamado' },
    series: 'Demon Slayer',
    role: { ar: 'نَفَس الشمس · توازن وتعافي', en: 'Sun Breathing · Steady Heart' },
    imageUrl: SHADOW_ART.eclipseBonfire,
    moon: '🌊',
    accentColor: '#2dd4bf',
    skillName: { ar: 'رقصة إله النار', en: 'Hinokami Kagura' },
    strikePower: 28,
    autoStrikeIntervalSec: 4,
    bonusStat: 'resources',
    bonusValue: 10,
    perkLabel: { ar: 'ضربة 28 HP + دعم التعافي', en: '28 HP Flame + Recovery Synergy' },
    advicePool: [
      { ar: 'ركز على تنفسك — خطوة تلو خطوة تصل للقمة مهما طالت.', en: 'Steady your breath — one step after another conquers all.' },
      { ar: 'ارفق بنفسك عند التعب؛ بطاقة الإعفاء تحمي استمراريتك.', en: 'Be kind when exhausted; use a grace card instead of quitting.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'حافظ على دفء همتك بتمرين خفيف كل صباح.', en: 'Keep the ember warm with morning movement.' }],
      spring: [{ ar: 'اشكر نفسك على كل إنجاز صغير اليوم.', en: 'Appreciate every small victory today.' }],
      summer: [{ ar: 'اشرب ماءً وخُذ استراحة تعافٍ بين الجلسات.', en: 'Hydrate and keep your recovery buff active.' }],
      autumn: [{ ar: 'تنفس بعمق وواصل السير بثقة هادئة.', en: 'Breathe deep and keep steady autumn rhythm.' }],
    },
  },
  {
    id: 'ally_guts',
    name: { ar: 'غتس (السياف الأسود)', en: 'Guts (Black Swordsman)' },
    series: 'Berserk',
    role: { ar: 'إرادة الحديد · قاهر الكسوف', en: 'Struggler · Boss Destroyer' },
    imageUrl: SHADOW_ART.killTheBoy,
    moon: '🌑',
    accentColor: '#e11d48',
    skillName: { ar: 'ضربة قاتل التنانين', en: 'Dragonslayer Cleave' },
    strikePower: 40,
    autoStrikeIntervalSec: 6,
    bonusStat: 'discipline',
    bonusValue: 16,
    perkLabel: { ar: 'أعلى ضربة 40 HP + انضباط +16', en: '40 HP Heavy Cleave + Discipline +16' },
    advicePool: [
      { ar: 'مهما اشتدت الظروف، استمر في المشي إلى الأمام.', en: 'No matter how heavy the day, keep struggling forward.' },
      { ar: 'كل يوم تنهض فيه رغم التعب هو انتصار حقيقي.', en: 'Every day you show up tired is a victory earned in iron.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'في أقسى ليالي الشتاء تُصقل الإرادة الحقيقية.', en: 'True iron is forged in the coldest nights.' }],
      spring: [{ ar: 'حتى السياف يستحق هدوء الربيع بعد معركة طويلة.', en: 'Even the struggler earns peace under spring skies.' }],
      summer: [{ ar: 'واجه المهمة الثقيلة مباشرة وتخلّص من عبئها.', en: 'Cleave through the heaviest task first.' }],
      autumn: [{ ar: 'تقدّم خطوة للأمام واترك الأعذار خلفك.', en: 'Leave excuses behind and step into the fog.' }],
    },
  },
  {
    id: 'ally_thorfinn',
    name: { ar: 'ثورفين', en: 'Thorfinn' },
    series: 'Vinland Saga',
    role: { ar: 'باحث السلام · بدون احتراق نفسي', en: 'True Warrior · Anti-Burnout' },
    imageUrl: SHADOW_ART.peaceField,
    moon: '🌾',
    accentColor: '#10b981',
    skillName: { ar: 'إرادة المحارب الحق', en: 'Vinland Peace' },
    strikePower: 26,
    autoStrikeIntervalSec: 5,
    bonusStat: 'creativity',
    bonusValue: 12,
    perkLabel: { ar: 'ضربة 26 HP + حماية من الاحتراق', en: '26 HP Strike + Burnout Shield' },
    advicePool: [
      { ar: 'المحارب الحقيقي لا يحتاج للقسوة على نفسه كي ينجح.', en: 'A true warrior never needs to crush himself to grow.' },
      { ar: 'إذا شعرت بثقل النظام، فعّل Lite Mode لثلاثة أيام وتنفس.', en: 'Feeling weighed down? Flip on 3-day Lite Mode and breathe.' },
    ],
    adviceBySeason: {
      winter: [{ ar: 'تعلّم الصبر والهدوء كما تنتظر الأرض ربيعها.', en: 'Patience in winter prepares a flourishing harvest.' }],
      spring: [{ ar: 'ازرع عادة بسيطة واحدة اليوم ودعها تنمو بسلام.', en: 'Plant one simple habit and let it grow steadily.' }],
      summer: [{ ar: 'العمل بصفاء ذهن يتفوق دائماً على العجلة والتوتر.', en: 'Calm clarity always beats frantic hustle.' }],
      autumn: [{ ar: 'سامح نفسك على التقصير وابدأ صفحة جديدة الآن.', en: 'Forgive past slips and start the new page clean.' }],
    },
  },
];

// Immersive 4-scene City Tour visual data for every one of the 10 Isekai Cities
export interface CityTourSlide {
  stage: BiText;
  caption: BiText;
  imageUrl: string;
}

export function getCityTourSlides(
  cityId: string,
  cityName: BiText,
  characterName: BiText,
  season: Season,
  customImages?: [string, string, string, string]
): CityTourSlide[] {
  const seasonLabel: Record<Season, BiText> = {
    winter: { ar: 'أجواء شتوية باردة', en: 'Winter breeze' },
    spring: { ar: 'أزهار الربيع المتفتحة', en: 'Spring blossoms' },
    summer: { ar: 'شمس الصيف المشرقة', en: 'Golden summer' },
    autumn: { ar: 'غسق الخريف الدافئ', en: 'Warm autumn dusk' },
  };

  const galleryMap: Record<string, string[]> = {
    ik_rimuru: [SHADOW_ART.rimuruSky, SHADOW_ART.capitalCity, SHADOW_ART.rimuruSword, SHADOW_ART.rimuruMirror],
    ik_ayano: [SHADOW_ART.chessKnight, SHADOW_ART.chessSilence, SHADOW_ART.studyLamp, SHADOW_ART.chessKing],
    ik_lloyd: [SHADOW_ART.merchantLaugh, SHADOW_ART.citadel, SHADOW_ART.merchantSmirk, SHADOW_ART.merchantWinter],
    ik_frieren: [SHADOW_ART.alchemistGrove, SHADOW_ART.peaceField, SHADOW_ART.poppyRest, SHADOW_ART.emeraldShrine],
    ik_senku: [SHADOW_ART.senkuMath, SHADOW_ART.skyTower, SHADOW_ART.senkuCraft, SHADOW_ART.mikuMath],
    ik_klein: [SHADOW_ART.theFoolMoon, SHADOW_ART.midnightKeep, SHADOW_ART.theFoolBw, SHADOW_ART.clownQuote],
    ik_hollow: [SHADOW_ART.sanctuaryBench, SHADOW_ART.mossyCavern, SHADOW_ART.abyssWater, SHADOW_ART.relicShrine],
    ik_goku: [SHADOW_ART.dragonCliff, SHADOW_ART.dontQuit, SHADOW_ART.gokuStruggle, SHADOW_ART.pushupRain],
    ik_cid: [SHADOW_ART.throne, SHADOW_ART.redEyeCloak, SHADOW_ART.blackRose, SHADOW_ART.purpleHalo],
    ik_jinwoo: [SHADOW_ART.bloodMoonDuel, SHADOW_ART.azureRift, SHADOW_ART.blackHoleVoid, SHADOW_ART.whiteCloak],
  };

  const imgs = customImages || galleryMap[cityId] || [SHADOW_ART.capitalCity, SHADOW_ART.skyTower, SHADOW_ART.sanctuaryBench, SHADOW_ART.rimuruSky];

  return [
    {
      stage: { ar: '1 · الوصول إلى البوابة', en: '1 · Gate Arrival' },
      caption: {
        ar: `تفتح أمامك بوابة ${cityName.ar} وسط ${seasonLabel[season].ar}. السكان يراقبون تقدمك ويهتفون بوصولك!`,
        en: `The grand gate of ${cityName.en} opens beneath ${seasonLabel[season].en}. Citizens gather to welcome your arrival.`,
      },
      imageUrl: imgs[0],
    },
    {
      stage: { ar: '2 · قلب المدينة والمعالم', en: '2 · City Landmarks' },
      caption: {
        ar: `تجول بين أبراج وشوارع ${cityName.ar}، كل مهمة أنجزتها تضيف نوراً ومتابعين جدد لهذه المدينة.`,
        en: `Walk the skyline of ${cityName.en}. Every quest you complete brightens its streets and draws new followers.`,
      },
      imageUrl: imgs[1],
    },
    {
      stage: { ar: '3 · لقاء البطل المحلي', en: '3 · Character Encounter' },
      caption: {
        ar: `يستقبلك ${characterName.ar} شخصياً ويبارك لك زيارتك: "تقدّمك يصنع أسطورة هذه المدينة!"`,
        en: `${characterName.en} greets you in person: "Your steady climb fuels the legend of our city!"`,
      },
      imageUrl: imgs[2],
    },
    {
      stage: { ar: '4 · ختم الجواز والغنائم', en: '4 · Travel Stamp & Loot' },
      caption: {
        ar: `تم ختم جواز سفرك داخل ${cityName.ar}! حصلت على +35 متابعاً، خبرة، وذهب لرحلتك القادمة.`,
        en: `Passport stamped in ${cityName.en}! You earned +35 followers, XP, and gold for the road ahead.`,
      },
      imageUrl: imgs[3],
    },
  ];
}

export const INITIAL_ARCS: ArcEntry[] = [
  {
    id: 'arc_build',
    title: 'أرك البناء والانطلاقة',
    theme: 'build',
    startDate: new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    status: 'active',
    hoursInvested: 18,
    bestStreak: 6,
    keyDecision: 'توحيد المهام مع مؤقت الكمبيوتر (60/20) وتمرين 1د+2ث يومياً.',
    coverUrl: SHADOW_ART.skyTower,
    questsCleared: 9,
  },
  {
    id: 'arc_fitness',
    title: 'أرك اللياقة والصمود',
    theme: 'fitness',
    startDate: new Date(Date.now() + 31 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    status: 'planned',
    hoursInvested: 0,
    bestStreak: 0,
    keyDecision: 'زيادة جولات التمرين بالتدريج مع يوم استشفاء أسبوعي.',
    coverUrl: SHADOW_ART.dontQuit,
    questsCleared: 0,
  },
  {
    id: 'arc_exams',
    title: 'أرك الإتقان والاختبارات',
    theme: 'exams',
    startDate: new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() - 15 * 86400000).toISOString().slice(0, 10),
    status: 'completed',
    hoursInvested: 42,
    bestStreak: 11,
    keyDecision: 'التركيز على الملخصات القصيرة قبل المذاكرة العميقة.',
    coverUrl: SHADOW_ART.chessKnight,
    questsCleared: 24,
  },
];

export const MAINTENANCE_TEMPLATES: {
  id: string;
  kind: 'maintenance' | 'icebreaker';
  title: BiText;
  description: BiText;
  durationMinutes: number;
  xpReward: number;
  goldReward: number;
}[] = [
  {
    id: 'mt_calendar',
    kind: 'maintenance',
    title: { ar: 'صيانة النظام: مراجعة التقويم وترتيب اليوم', en: 'System Maintenance: Review calendar & plan' },
    description: { ar: 'راجع مواعيدك وأولوياتك ليبقى جدولك واضحاً وخالياً من الضغط.', en: 'Check upcoming events and align priorities cleanly.' },
    durationMinutes: 15,
    xpReward: 35,
    goldReward: 25,
  },
  {
    id: 'mt_files',
    kind: 'maintenance',
    title: { ar: 'صيانة النظام: ترتيب الملفات أو الملاحظات', en: 'System Maintenance: Tidy files & notes' },
    description: { ar: 'امسح المشتتات ونظّم سطح المكتب أو دفتر المعرفة.', en: 'Clear digital clutter across your desktop or vault.' },
    durationMinutes: 15,
    xpReward: 35,
    goldReward: 25,
  },
  {
    id: 'mt_prototype',
    kind: 'maintenance',
    title: { ar: 'صيانة النظام: تحديث مشروع أو نموذج أولي', en: 'System Maintenance: Polish app prototype' },
    description: { ar: 'تحسين صغير ومباشر يمنحك إحساساً ملموساً بالتقدم.', en: 'Ship one tiny improvement to keep momentum alive.' },
    durationMinutes: 20,
    xpReward: 40,
    goldReward: 30,
  },
  {
    id: 'mt_icebreaker',
    kind: 'icebreaker',
    title: { ar: 'كسر الجمود (10 دقائق فقط لمهمة مؤجلة!)', en: '10-Min Icebreaker (Start overdue task!)' },
    description: { ar: 'لا تحتاج لإنهائها كاملة — فقط اكسر حاجز البداية لعشر دقائق.', en: 'Zero pressure to finish — just break resistance for 10 minutes.' },
    durationMinutes: 10,
    xpReward: 45,
    goldReward: 20,
  },
];

export const ASCENSION_MILESTONES_365: { level: number; title: BiText; reward: BiText; color: string }[] = [
  { level: 1, title: { ar: 'بداية الرحلة', en: 'First Gate' }, reward: { ar: 'فتح مدينتي ريمورو وأيانوكوجي', en: 'Rimuru & Ayanokoji Cities' }, color: '#94a3b8' },
  { level: 10, title: { ar: 'صياد النطاق الأول', en: 'Rising Hunter' }, reward: { ar: 'فتح إقطاعية لويد فرونتيرا', en: 'Lloyd Estate Unlocked' }, color: '#38bdf8' },
  { level: 25, title: { ar: 'رحالة العوالم', en: 'Realm Traveler' }, reward: { ar: 'فتح ملاذ فريرين ومستوى البرونز المتقدم', en: 'Frieren Sanctuary' }, color: '#34d399' },
  { level: 50, title: { ar: 'مهندس الحضارة', en: 'Civilization Mason' }, reward: { ar: 'فتح مملكة سينكو العلمية', en: 'Senku Science Kingdom' }, color: '#f59e0b' },
  { level: 90, title: { ar: 'فارس الضباب', en: 'Mist Knight' }, reward: { ar: 'فتح قصر كلاين فوق الضباب', en: 'Klein Fog Palace' }, color: '#a78bfa' },
  { level: 140, title: { ar: 'بطل الأعماق', en: 'Abyss Champion' }, reward: { ar: 'فتح هالونست + عتاد التير 8', en: 'Hallownest + Tier 8 Tree' }, color: '#60a5fa' },
  { level: 200, title: { ar: 'كاسر الحدود', en: 'Limit Breaker' }, reward: { ar: 'فتح جبل غوكو وحديقة الظل', en: 'Goku Arena & Shadow Garden' }, color: '#f97316' },
  { level: 300, title: { ar: 'ملك الظلال', en: 'Shadow Monarch' }, reward: { ar: 'فتح بوابة سونغ جين-وو الأسطورية', en: 'Jin-Woo S-Rank Gate' }, color: '#d94662' },
  { level: 365, title: { ar: 'سيد العام الكامل (365)', en: 'Full-Year Ascendant (365)' }, reward: { ar: 'تاج الاستمرارية الأبدي · 365 يوماً/لفلاً!', en: 'Crown of 365 Mastery!' }, color: '#fef08a' },
  { level: 500, title: { ar: 'خالد الأبعاد (ما وراء 365)', en: 'Beyond 365 Immortal' }, reward: { ar: 'أعلى هالة إيسكاي بلا سقف!', en: 'Endless Prestige Aura!' }, color: '#f0abfc' },
];
