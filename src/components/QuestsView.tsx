import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { UI, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import type { Priority, QuestCategory, QuestStatus } from '../types/shadow';

export const QuestsView: React.FC = () => {
  const {
    state,
    addQuest,
    completeQuest,
    delayQuest,
    cancelQuest,
    restoreQuest,
    deleteQuest,
    addMaintenanceQuest,
    undoLastQuestAction,
    showToast,
  } = useShadow();
  const lang = state.settings.language;

  const [filterStatus, setFilterStatus] = useState<'all' | QuestStatus>('active');
  const [filterCategory, setFilterCategory] = useState<'all' | QuestCategory>('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  // Add form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<QuestCategory>('study');
  const [priority, setPriority] = useState<Priority>('medium');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);

  // AI Decision API (gemini-decision-2) scoring
  const [scoringId, setScoringId] = useState<string | null>(null);
  const [aiScores, setAiScores] = useState<Record<string, { urgency: string; score: number }>>({});

  const filtered = useMemo(() => {
    return state.quests.filter((q) => {
      if (filterStatus !== 'all' && q.status !== filterStatus) return false;
      if (filterCategory !== 'all' && q.category !== filterCategory) return false;
      if (search.trim() && !`${q.title} ${q.description}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [state.quests, filterStatus, filterCategory, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addQuest({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      difficulty,
      dueDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      durationMinutes,
      xpReward: difficulty * 35,
      goldReward: difficulty * 16,
      qualityScore: Math.min(10, difficulty + 4),
    });
    setTitle('');
    setDescription('');
    setStartTime('');
    setEndTime('');
    setShowAdd(false);
  };

  const evaluateWithDecisionAi = async (q: (typeof state.quests)[number]) => {
    setScoringId(q.id);
    try {
      const resp = await fetch('/api/ai/decide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `Task: ${q.title}\nDescription: ${q.description}\nCategory: ${q.category}\nPriority: ${q.priority}\nDifficulty: ${q.difficulty}/5\nDelays: ${q.delayCount}\nDue: ${q.dueDate}`,
          decisions: [
            {
              name: 'urgency',
              type: 'choice',
              instructions: 'Classify how urgently the user should tackle this task.',
              options: ['do_now', 'schedule_today', 'defer_safely', 'split_smaller'],
            },
            {
              name: 'leverage_score',
              type: 'score',
              instructions: 'Rate the long-term personal impact of completing this task from 1 to 10.',
              min: 1,
              max: 10,
            },
          ],
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Decision failed');
      const d = data.result?.decisions ?? data.result ?? {};
      const urgency = d?.urgency?.choice ?? d?.urgency?.value ?? JSON.stringify(d?.urgency ?? 'evaluated');
      const score = Number(d?.leverage_score?.score ?? d?.leverage_score?.value ?? q.qualityScore);
      setAiScores((prev) => ({ ...prev, [q.id]: { urgency: String(urgency), score } }));
    } catch (err: any) {
      showToast(lang === 'ar' ? 'تعذّر التقييم الذكي' : 'Scoring failed', err?.message);
    } finally {
      setScoringId(null);
    }
  };

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['active', 'completed', 'delayed', 'cancelled', 'all'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                filterStatus === st
                  ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] text-[var(--shadow-text)] font-semibold'
                  : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
              }`}
            >
              {st === 'all' ? UI.all[lang] : st === 'cancelled' ? (lang === 'ar' ? 'ملغاة' : 'Cancelled') : UI[st][lang]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.lastUndo && (
            <button
              onClick={undoLastQuestAction}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-sky-400/45 text-sky-300 hover:bg-sky-500/15"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تراجع' : 'Undo'}</span>
            </button>
          )}
          <button
            onClick={() => addMaintenanceQuest('mt_calendar')}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--shadow-border)] hover:bg-white/5"
          >
            🛠️ {lang === 'ar' ? 'صيانة' : 'Maintain'}
          </button>
          <button
            onClick={() => addMaintenanceQuest('mt_icebreaker')}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-amber-400/40 text-amber-300 hover:bg-amber-500/10"
          >
            ⚡ {lang === 'ar' ? 'كسر جمود 10د' : '10m Icebreaker'}
          </button>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            <span>{lang === 'ar' ? 'مهمة جديدة' : 'New Quest'}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Row */}
      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'بحث في المهام...' : 'Filter quests...'}
          className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg focus:outline-none focus:border-[var(--shadow-accent)]"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value as any)}
          className="px-3 py-2 text-sm bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg"
        >
          <option value="all">{lang === 'ar' ? 'كل التصنيفات' : 'All Categories'}</option>
          {(Object.keys(UI.category) as QuestCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {UI.category[cat][lang]}
            </option>
          ))}
        </select>
      </div>

      {/* Add Quest Form */}
      {showAdd && (
        <form onSubmit={handleSubmit} className={`${cardCls} p-4 space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{lang === 'ar' ? 'إنشاء مهمة جديدة' : 'Create Quest'}</h3>
            <button type="button" onClick={() => setShowAdd(false)} className="text-[var(--shadow-muted)] hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'ar' ? 'عنوان المهمة' : 'Quest title'}
            className="w-full px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={lang === 'ar' ? 'وصف أو خطوات (اختياري)' : 'Description or steps (optional)'}
            className="w-full px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <select value={category} onChange={(e) => setCategory(e.target.value as QuestCategory)} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg">
              {(Object.keys(UI.category) as QuestCategory[]).map((c) => (
                <option key={c} value={c}>{UI.category[c][lang]}</option>
              ))}
            </select>
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg">
              {(Object.keys(UI.priority) as Priority[]).map((p) => (
                <option key={p} value={p}>{UI.priority[p][lang]}</option>
              ))}
            </select>
            <select value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value) as any)} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg">
              {[1, 2, 3, 4, 5].map((d) => (
                <option key={d} value={d}>{lang === 'ar' ? `صعوبة ${d}` : `Diff ${d}`}</option>
              ))}
            </select>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
            <input type="number" min={10} max={240} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} placeholder="min" className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="px-3 py-2 text-xs border border-[var(--shadow-border)] rounded-lg">
              {UI.cancel[lang]}
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">
              {UI.save[lang]}
            </button>
          </div>
        </form>
      )}

      {/* Quest List */}
      <div className={`${cardCls} divide-y divide-[var(--shadow-border)]`}>
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--shadow-muted)]">{UI.noResults[lang]}</div>
        ) : (
          filtered.map((q) => {
            const ai = aiScores[q.id];
            return (
              <div key={q.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className={`text-sm font-semibold ${q.status === 'completed' ? 'line-through text-[var(--shadow-muted)]' : ''}`}>
                    {q.title}
                  </div>
                  {q.description && (
                    <p className="text-xs text-[var(--shadow-muted)] mt-0.5 line-clamp-2">{q.description}</p>
                  )}
                  <div className="text-xs text-[var(--shadow-muted)] mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span>{UI.category[q.category][lang]}</span>
                    <span>·</span>
                    <span className={q.priority === 'critical' ? 'text-rose-400 font-medium' : q.priority === 'high' ? 'text-amber-400' : ''}>
                      {UI.priority[q.priority][lang]}
                    </span>
                    <span>·</span>
                    <span>+{fmtNum(q.xpReward, lang)} XP</span>
                    <span>·</span>
                    <span>{q.dueDate}</span>
                    {q.startTime && <span>· {q.startTime}–{q.endTime}</span>}
                    {q.delayCount > 0 && (
                      <span className="text-amber-400">
                        · {lang === 'ar' ? `أُجلت ${q.delayCount}` : `Delayed ${q.delayCount}×`}
                      </span>
                    )}
                    {ai && (
                      <span className="text-[var(--shadow-accent)] font-medium">
                        · AI: {ai.urgency} ({ai.score}/10)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {state.settings.aiEnabled && q.status === 'active' && (
                    <button
                      onClick={() => evaluateWithDecisionAi(q)}
                      disabled={scoringId === q.id}
                      className="p-2 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent-soft)]"
                      title={lang === 'ar' ? 'تقييم الأولوية بالذكاء (Decision-2)' : 'Score priority with AI'}
                    >
                      {scoringId === q.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    </button>
                  )}
                  {q.status !== 'completed' ? (
                    <>
                      <button
                        onClick={() => completeQuest(q.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white hover:opacity-90"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{UI.complete[lang]}</span>
                      </button>
                      <button
                        onClick={() => delayQuest(q.id)}
                        className="p-2 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-amber-300"
                        title={lang === 'ar' ? 'تأجيل للغد بدون عقوبة' : 'Delay gently to tomorrow'}
                      >
                        <Clock className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => restoreQuest(q.id)}
                      className="p-2 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white"
                      title={lang === 'ar' ? 'إعادة تفعيل' : 'Reopen'}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => (q.status === 'cancelled' ? deleteQuest(q.id) : cancelQuest(q.id))}
                    className="p-2 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-rose-400"
                    title={q.status === 'cancelled' ? UI.delete[lang] : UI.cancel[lang]}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
