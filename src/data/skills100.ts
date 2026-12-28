import type { BiText, ProfileStats, SkillNode100 } from '../types/shadow';

interface BranchDef {
  id: string;
  name: BiText;
  statKey: keyof ProfileStats;
  accentColor: string;
  titlesAr: string[];
  titlesEn: string[];
}

const BRANCHES: BranchDef[] = [
  {
    id: 'focus',
    name: { ar: 'التركيز الحاد', en: 'Sharp Focus' },
    statKey: 'focus',
    accentColor: '#38bdf8',
    titlesAr: ['بداية السكون', 'إغلاق الضجيج', 'نظرة القناص', 'بلوك الساعة', 'عزل المشتتات', 'غرفة أيانوكوجي', 'نبض التدفق', 'ثبات الفولاذ', 'عين البصيرة', 'التركيز الأبدي'],
    titlesEn: ['Quiet Spark', 'Noise Mute', 'Sniper Gaze', 'Hour Lock', 'Zero Drift', 'White Room', 'Flow Pulse', 'Steel Mind', 'Clear Sight', 'Infinite Focus'],
  },
  {
    id: 'knowledge',
    name: { ar: 'المعرفة والعلم', en: 'Knowledge & Science' },
    statKey: 'knowledge',
    accentColor: '#f59e0b',
    titlesAr: ['فضول البداية', 'ملخص ذكي', 'خريطة سينكو', 'تحليل عميق', 'ذاكرة صلبة', 'سرعة الفهم', 'برهان رياضي', 'موسوعة حية', 'عقل المخترع', 'حكمة فريرين'],
    titlesEn: ['First Spark', 'Smart Notes', 'Senku Map', 'Deep Logic', 'Iron Recall', 'Fast Grasp', 'Proof Craft', 'Living Codex', 'Inventor Mind', 'Frieren Lore'],
  },
  {
    id: 'discipline',
    name: { ar: 'الانضباط والقوة', en: 'Discipline & Grit' },
    statKey: 'discipline',
    accentColor: '#f97316',
    titlesAr: ['دقيقة واحدة', 'إيقاع ثابت', 'كسر الكسل', 'جولة التمرين', 'صمود المطر', 'غضب المقاتل', 'إرادة غوكو', 'عزيمة غتس', 'جسد النخبة', 'متخطي الحدود'],
    titlesEn: ['One Minute', 'Steady Beat', 'Break Sloth', 'Loop Reps', 'Rain Grit', 'Fighter Will', 'Goku Drive', 'Guts Resolve', 'Elite Form', 'Limit Breaker'],
  },
  {
    id: 'planning',
    name: { ar: 'التخطيط والاستراتيجية', en: 'Strategy & Plans' },
    statKey: 'planning',
    accentColor: '#818cf8',
    titlesAr: ['أول خطة', 'ترتيب الأولوية', 'تفكيك الأرك', 'بصيرة الرقعة', 'توقع التعارض', 'مسار الملك', 'نظام ليلووش', 'توازن الأسبوع', 'مهندس الزمن', 'سيد الشطرنج'],
    titlesEn: ['First Plan', 'Priority Cut', 'Arc Split', 'Board Read', 'Anti-Clash', 'King Path', 'Zero Strategy', 'Week Balance', 'Time Mason', 'Grandmaster'],
  },
  {
    id: 'creativity',
    name: { ar: 'الإبداع والخيال', en: 'Creativity & Art' },
    statKey: 'creativity',
    accentColor: '#e879f9',
    titlesAr: ['شرارة فكرة', 'قصة يومية', 'بناء عالم', 'ذوق الأنمي', 'إيقاع التصميم', 'بصمة خاصة', 'سحر الألوان', 'مخيلة حرة', 'صانع التحف', 'إلهام أسطوري'],
    titlesEn: ['Idea Ember', 'Daily Story', 'World Seed', 'Anime Eye', 'Design Flow', 'True Stamp', 'Color Magic', 'Free Muse', 'Craft Legend', 'Mythic Muse'],
  },
  {
    id: 'exploration',
    name: { ar: 'الاستكشاف والمدن', en: 'Isekai Exploration' },
    statKey: 'exploration',
    accentColor: '#34d399',
    titlesAr: ['خطوة البوابة', 'رحالة الفجر', 'دليل تيمبست', 'صياد الآثار', 'كشف السحب', 'حليف العوالم', 'بوابة الرتبة S', 'سفير المدن', 'فاتح الفصول', 'ملك الخريطة'],
    titlesEn: ['Gate Step', 'Dawn Nomad', 'Tempest Guide', 'Relic Seeker', 'Cloud Break', 'Realm Ally', 'S-Rank Gate', 'City Envoy', 'Season Lord', 'Atlas King'],
  },
  {
    id: 'resources',
    name: { ar: 'الذهب والموارد', en: 'Wealth & Crafting' },
    statKey: 'resources',
    accentColor: '#eab308',
    titlesAr: ['حفظ الذهب', 'صفقة ذكية', 'ورشة الشظايا', 'مضاعف لويد', 'حظ الغاتشا', 'كنز الأسبوع', 'خزينة التاجر', 'صياغة نادرة', 'اقتصاد الظل', 'إمبراطورية الثروة'],
    titlesEn: ['Gold Keep', 'Smart Deal', 'Shard Forge', 'Lloyd Edge', 'Gacha Luck', 'Week Vault', 'Trader Chest', 'Rare Craft', 'Shadow Econ', 'Empire Wealth'],
  },
  {
    id: 'combat',
    name: { ar: 'القتال والبوسات', en: 'Boss Combat' },
    statKey: 'focus',
    accentColor: '#d94662',
    titlesAr: ['ضربة البداية', 'سيف التناغم', 'هجوم الحليف', 'كسر الدرع', 'ضربة حرجة', 'وميض الظل', 'صرخة النهوض', 'قاهر الزعماء', 'سيد الدانجن', 'مبيد الكسوف'],
    titlesEn: ['First Slash', 'Sync Blade', 'Ally Assist', 'Guard Break', 'Crit Strike', 'Shadow Blink', 'Arise Roar', 'Boss Slayer', 'Tower Lord', 'Eclipse Bane'],
  },
  {
    id: 'otaku',
    name: { ar: 'روح الأوتاكو والجيمر', en: 'Otaku & Gamer Spirit' },
    statKey: 'creativity',
    accentColor: '#a855f7',
    titlesAr: ['مشاهد جديد', 'ناقد المواسم', 'جامع الألقاب', 'عاشق القصة', 'روح الكومبو', 'تذكرة الأسطوري', 'متابع السحر', 'مؤرشف الأساطير', 'رمز المجتمع', 'أسطورة الأوتاكو'],
    titlesEn: ['New Viewer', 'Season Critic', 'Title Keeper', 'Lore Lover', 'Combo Soul', 'Mythic Ticket', 'Magic Watch', 'Legend Scribe', 'Guild Icon', 'Otaku Apex'],
  },
  {
    id: 'recovery',
    name: { ar: 'التوازن والاستشفاء', en: 'Recovery & Anti-Burnout' },
    statKey: 'discipline',
    accentColor: '#2ea87e',
    titlesAr: ['تنفس هادئ', 'نوم متوازن', 'بطاقة الإعفاء', 'يوم الخفة', 'وقاية الإرهاق', 'هدوء المقعد', 'جاهزية كاملة', 'ثبات نفسي', 'طاقة متجددة', 'سلامة الأبطال'],
    titlesEn: ['Calm Breath', 'Deep Sleep', 'Grace Card', 'Lite Reset', 'Burnout Shield', 'Bench Peace', 'Peak Ready', 'Steady Spirit', 'Fresh Energy', 'Hero Balance'],
  },
];

// Required levels stretched smoothly from Lv.1 all the way up to Lv.365!
const TIER_REQ_LEVELS = [1, 3, 7, 15, 30, 55, 90, 140, 220, 320];

export const INITIAL_SHADOW_TREE_100: SkillNode100[] = BRANCHES.flatMap((b) =>
  b.titlesAr.map((titleAr, i) => {
    const tier = i + 1;
    const reqLevel = TIER_REQ_LEVELS[i];
    const id = `sk100_${b.id}_${tier}`;
    return {
      id,
      branchId: b.id,
      branchName: b.name,
      tier,
      name: { ar: titleAr, en: b.titlesEn[i] },
      effect: {
        ar: `+${2 + tier} ${b.statKey} · +${tier}% كفاءة فرع ${b.name.ar}`,
        en: `+${2 + tier} ${b.statKey} · +${tier}% ${b.name.en} mastery`,
      },
      statKey: b.statKey,
      bonusValue: 2 + tier,
      xpBonusPct: tier >= 5 ? 2 : 1,
      costPoints: tier >= 8 ? 2 : 1,
      level: tier === 1 && (b.id === 'focus' || b.id === 'recovery') ? 1 : 0,
      maxLevel: 3,
      requiredLevel: reqLevel,
      requiresId: tier > 1 ? `sk100_${b.id}_${tier - 1}` : undefined,
      accentColor: b.accentColor,
    };
  })
);
