import type { Language, NavSection } from '../types/shadow';

export const NAV_LABELS: Record<NavSection, { ar: string; en: string }> = {
  dashboard: { ar: 'الرئيسية', en: 'Dashboard' },
  rpg: { ar: 'عالم RPG والبوسات', en: 'RPG & Bosses' },
  quests: { ar: 'المهام', en: 'Quests' },
  planner: { ar: 'المخطط والتقويم', en: 'Planner & Calendar' },
  projects: { ar: 'المشاريع', en: 'Projects' },
  focus: { ar: 'وضع التركيز', en: 'Focus Mode' },
  world: { ar: 'خريطة العالم', en: 'World Map' },
  story: { ar: 'القصة والنقابة', en: 'Story & Guild' },
  character: { ar: 'العتاد والمهارات', en: 'Gear & Skills' },
  knowledge: { ar: 'المعرفة', en: 'Knowledge' },
  analytics: { ar: 'التحليلات والأرشيف', en: 'Analytics & Archive' },
  ai: { ar: 'المساعد الذكي', en: 'AI Assistant' },
  studio: { ar: 'مختبر الذكاء', en: 'AI Studio' },
  game: { ar: 'برج الظل', en: 'Shadow Dungeon' },
  gallery: { ar: 'معرض الصور', en: 'Art Gallery' },
  settings: { ar: 'الإعدادات والسجل', en: 'Settings & QA' },
};

export function pickText(bi: { ar: string; en: string }, lang: Language): string {
  return lang === 'ar' ? bi.ar : bi.en;
}

export function fmtNum(n: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US').format(n);
}

export function fmtDate(iso: string, lang: Language): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

export function fmtTime(iso: string, lang: Language): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export const RANK_BY_LEVEL = (level: number, lang: Language): string => {
  if (level >= 40) return lang === 'ar' ? 'حاكم الظل' : 'Shadow Monarch';
  if (level >= 28) return lang === 'ar' ? 'سيد الاستراتيجية' : 'Grand Strategist';
  if (level >= 18) return lang === 'ar' ? 'فارس الكسوف' : 'Eclipse Knight';
  if (level >= 10) return lang === 'ar' ? 'صياد الظلال' : 'Shadow Hunter';
  if (level >= 5) return lang === 'ar' ? 'المتعلم المتقدم' : 'Adept Seeker';
  return lang === 'ar' ? 'مبتدئ الظل' : 'Initiate';
};

export const UI = {
  appName: { ar: 'نظام الظل', en: 'SHADOW SYSTEM' },
  searchPlaceholder: {
    ar: 'ابحث في المهام، المشاريع، العالم، الملاحظات، الأرشيف...',
    en: 'Search quests, projects, world, notes, archive...',
  },
  quickAdd: { ar: 'إضافة سريعة', en: 'Quick Add' },
  offlineBadge: { ar: 'وضع عدم الاتصال', en: 'Offline Mode' },
  installApp: { ar: 'تثبيت للأندرويد', en: 'Install App' },
  save: { ar: 'حفظ', en: 'Save' },
  cancel: { ar: 'إلغاء', en: 'Cancel' },
  delete: { ar: 'حذف', en: 'Delete' },
  edit: { ar: 'تعديل', en: 'Edit' },
  complete: { ar: 'إكمال', en: 'Complete' },
  completed: { ar: 'مكتملة', en: 'Completed' },
  active: { ar: 'نشطة', en: 'Active' },
  delayed: { ar: 'مؤجلة', en: 'Delayed' },
  paused: { ar: 'متوقفة', en: 'Paused' },
  all: { ar: 'الكل', en: 'All' },
  exportCsv: { ar: 'تصدير CSV', en: 'Export CSV' },
  printReport: { ar: 'طباعة / PDF', en: 'Print / PDF' },
  level: { ar: 'المستوى', en: 'Level' },
  xp: { ar: 'الخبرة', en: 'XP' },
  gold: { ar: 'الذهب', en: 'Gold' },
  streak: { ar: 'سلسلة الانتظام', en: 'Streak' },
  restDay: { ar: 'يوم راحة', en: 'Rest Day' },
  days: { ar: 'يوم', en: 'days' },
  minutes: { ar: 'دقيقة', en: 'min' },
  noResults: { ar: 'لا توجد نتائج مطابقة', en: 'No matching results' },
  priority: {
    low: { ar: 'منخفضة', en: 'Low' },
    medium: { ar: 'متوسطة', en: 'Medium' },
    high: { ar: 'عالية', en: 'High' },
    critical: { ar: 'حرجة', en: 'Critical' },
  },
  category: {
    study: { ar: 'دراسة', en: 'Study' },
    training: { ar: 'تدريب', en: 'Training' },
    project: { ar: 'مشروع', en: 'Project' },
    discipline: { ar: 'انضباط', en: 'Discipline' },
    creativity: { ar: 'إبداع', en: 'Creativity' },
    personal: { ar: 'شخصي', en: 'Personal' },
    exploration: { ar: 'استكشاف', en: 'Exploration' },
  },
  rarity: {
    common: { ar: 'عادي', en: 'Common' },
    rare: { ar: 'نادر', en: 'Rare' },
    epic: { ar: 'ملحمي', en: 'Epic' },
    legendary: { ar: 'أسطوري', en: 'Legendary' },
    mythic: { ar: 'خرافي', en: 'Mythic' },
  },
};
