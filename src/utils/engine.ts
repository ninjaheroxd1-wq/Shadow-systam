import type { Language, Quest, ShadowState, CalendarEvent } from '../types/shadow';

export interface ScheduleConflict {
  id: string;
  date: string;
  aTitle: string;
  aTime: string;
  bTitle: string;
  bTime: string;
}

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function detectScheduleConflicts(
  quests: Quest[],
  events: CalendarEvent[],
  targetDate?: string
): ScheduleConflict[] {
  interface Slot {
    id: string;
    title: string;
    date: string;
    start: number;
    end: number;
    label: string;
  }

  const slots: Slot[] = [];
  for (const q of quests) {
    if (q.status !== 'active' || !q.startTime || !q.endTime) continue;
    if (targetDate && q.dueDate !== targetDate) continue;
    slots.push({
      id: `q_${q.id}`,
      title: q.title,
      date: q.dueDate,
      start: toMinutes(q.startTime),
      end: toMinutes(q.endTime),
      label: `${q.startTime}–${q.endTime}`,
    });
  }
  for (const ev of events) {
    if (targetDate && ev.date !== targetDate) continue;
    slots.push({
      id: `e_${ev.id}`,
      title: ev.title,
      date: ev.date,
      start: toMinutes(ev.startTime),
      end: toMinutes(ev.endTime),
      label: `${ev.startTime}–${ev.endTime}`,
    });
  }

  const conflicts: ScheduleConflict[] = [];
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const a = slots[i];
      const b = slots[j];
      if (a.date !== b.date) continue;
      if (a.title === b.title && a.start === b.start) continue;
      if (a.start < b.end && b.start < a.end) {
        conflicts.push({
          id: `${a.id}_${b.id}`,
          date: a.date,
          aTitle: a.title,
          aTime: a.label,
          bTitle: b.title,
          bTime: b.label,
        });
      }
    }
  }
  return conflicts;
}

export interface PerformanceReport {
  overallScore: number; // 0-100
  qualityAvg: number;
  completionRate: number;
  focusMinutesTotal: number;
  delayedCount: number;
  activeCount: number;
  improved: string;
  stalled: string;
  newAchievements: string;
  needsAttention: string;
  capability: string;
  recommendations: string[];
}

export function buildPerformanceReport(state: ShadowState, lang: Language): PerformanceReport {
  const completed = state.quests.filter((q) => q.status === 'completed');
  const delayed = state.quests.filter((q) => q.status === 'delayed' || q.delayCount > 0);
  const active = state.quests.filter((q) => q.status === 'active');
  const total = Math.max(1, state.quests.length);

  const weightedCompleted = completed.reduce((acc, q) => acc + q.qualityScore * q.difficulty, 0);
  const weightedTotal = Math.max(
    1,
    state.quests.reduce((acc, q) => acc + Math.max(5, q.qualityScore) * q.difficulty, 0)
  );
  const completionRate = Math.round((completed.length / total) * 100);
  const qualityAvg = completed.length
    ? Math.round((completed.reduce((s, q) => s + q.qualityScore, 0) / completed.length) * 10) / 10
    : 0;
  const focusMinutesTotal = state.focusSessions.reduce((s, f) => s + f.minutes, 0);
  const unlockedCount = state.achievements.filter((a) => Boolean(a.unlockedAt)).length;
  const conflicts = detectScheduleConflicts(state.quests, state.calendarEvents);

  const overallScore = Math.min(
    100,
    Math.round(
      (weightedCompleted / weightedTotal) * 45 +
        Math.min(25, state.profile.streakDays * 3) +
        Math.min(20, focusMinutesTotal / 8) +
        Math.max(0, 10 - delayed.length * 2)
    )
  );

  if (lang === 'ar') {
    const recs: string[] = [];
    if (conflicts.length > 0) recs.push(`أعد جدولة ${conflicts.length} تعارض زمني لتخفيف الضغط الصباحي.`);
    if (delayed.length > 0) recs.push(`قسّم "${delayed[0].title}" إلى خطوة صغيرة مدتها 20 دقيقة.`);
    if (focusMinutesTotal < 120) recs.push('أضف جلستي تركيز عميق هذا الأسبوع لرفع ثبات الأداء.');
    if (recs.length === 0) recs.push('استمر على نفس الإيقاع المتوازن وخصص يوم راحة لحماية طاقتك.');

    return {
      overallScore,
      qualityAvg,
      completionRate,
      focusMinutesTotal,
      delayedCount: delayed.length,
      activeCount: active.length,
      improved:
        state.profile.streakDays >= 4
          ? `سلسلة انتظام مستقرة (${state.profile.streakDays} أيام) مع متوسط جودة مهام ${qualityAvg || 0}/10.`
          : `أنجزت ${completed.length} مهام ذات أولوية مع تراكم ${focusMinutesTotal} دقيقة تركيز.`,
      stalled:
        delayed.length > 0
          ? `توجد ${delayed.length} مهمة متكررة التأجيل قد تسبب تشتتاً ذهنياً.`
          : 'لا توجد نقاط تعثر حرجة حالياً — التوازن مستقر.',
      newAchievements: `تم فتح ${unlockedCount} من أصل ${state.achievements.length} إنجازاً دون فقدان أي تقدم قديم.`,
      needsAttention:
        conflicts.length > 0
          ? `${conflicts.length} تعارضات زمنية مكتشفة في الجدول اليومي.`
          : active.length > 5
          ? 'ازدحام في المهام النشطة؛ يُنصح بتحديد 3 أولويات فقط اليوم.'
          : 'مراجعة مواعيد المشاريع النشطة وتحديث مراحل الإنجاز.',
      capability: `أعلى قدرة حالية لديك هي المعرفة (${state.profile.stats.knowledge}) والتخطيط (${state.profile.stats.planning}).`,
      recommendations: recs,
    };
  }

  const recs: string[] = [];
  if (conflicts.length > 0) recs.push(`Resolve ${conflicts.length} overlapping schedule conflict(s) to reduce friction.`);
  if (delayed.length > 0) recs.push(`Split "${delayed[0].title}" into one 20-minute starter step.`);
  if (focusMinutesTotal < 120) recs.push('Add two deep-focus blocks this week to build cadence.');
  if (recs.length === 0) recs.push('Maintain this balanced rhythm and protect at least one rest day.');

  return {
    overallScore,
    qualityAvg,
    completionRate,
    focusMinutesTotal,
    delayedCount: delayed.length,
    activeCount: active.length,
    improved:
      state.profile.streakDays >= 4
        ? `Consistent ${state.profile.streakDays}-day streak with ${qualityAvg || 0}/10 average quest quality.`
        : `Completed ${completed.length} meaningful quests with ${focusMinutesTotal} logged focus minutes.`,
    stalled:
      delayed.length > 0
        ? `${delayed.length} quest(s) have repeated delays and need scoping down.`
        : 'No major bottlenecks detected — momentum is steady.',
    newAchievements: `${unlockedCount} of ${state.achievements.length} achievements unlocked; all past progress preserved.`,
    needsAttention:
      conflicts.length > 0
        ? `${conflicts.length} overlapping time conflict(s) detected on your schedule.`
        : active.length > 5
        ? 'Active quest list is crowded; pick 3 top priorities for today.'
        : 'Review active project milestones and keep deadlines realistic.',
    capability: `Strongest attributes: Knowledge (${state.profile.stats.knowledge}) and Planning (${state.profile.stats.planning}).`,
    recommendations: recs,
  };
}

export async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 16);
  }
  // Fallback deterministic hash for insecure dev contexts
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function exportAnalyticsCsv(state: ShadowState) {
  const header = ['ID', 'Title', 'Category', 'Priority', 'Status', 'Difficulty', 'QualityScore', 'XP', 'DueDate', 'CompletedAt'];
  const rows = state.quests.map((q) => [
    q.id,
    `"${q.title.replace(/"/g, '""')}"`,
    q.category,
    q.priority,
    q.status,
    q.difficulty,
    q.qualityScore,
    q.xpReward,
    q.dueDate,
    q.completedAt ?? '',
  ]);
  const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `shadow-system-quests-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
