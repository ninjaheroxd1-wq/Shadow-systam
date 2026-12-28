import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar as CalIcon, Plus, Trash2, Wand2 } from 'lucide-react';
import { UI } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import { detectScheduleConflicts } from '../utils/engine';
import type { CalendarEvent } from '../types/shadow';

export const PlannerView: React.FC = () => {
  const { state, autoPlanToday, addCalendarEvent, deleteCalendarEvent } = useShadow();
  const lang = state.settings.language;

  const [mode, setMode] = useState<'daily' | 'weekly' | 'agenda'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [showAdd, setShowAdd] = useState(false);

  const [evTitle, setEvTitle] = useState('');
  const [evStart, setEvStart] = useState('13:00');
  const [evEnd, setEvEnd] = useState('14:00');
  const [evType, setEvType] = useState<CalendarEvent['type']>('study');

  const conflicts = useMemo(
    () => detectScheduleConflicts(state.quests, state.calendarEvents, mode === 'daily' ? selectedDate : undefined),
    [state.quests, state.calendarEvents, mode, selectedDate]
  );

  const dayItems = useMemo(() => {
    const items: { id: string; title: string; date: string; start: string; end: string; kind: string; deletable?: boolean }[] = [];
    for (const q of state.quests) {
      if (q.status === 'active' && q.dueDate === selectedDate) {
        items.push({
          id: q.id,
          title: q.title,
          date: q.dueDate,
          start: q.startTime || '—',
          end: q.endTime || '—',
          kind: UI.category[q.category][lang],
        });
      }
    }
    for (const ev of state.calendarEvents) {
      if (ev.date === selectedDate) {
        items.push({
          id: ev.id,
          title: ev.title,
          date: ev.date,
          start: ev.startTime,
          end: ev.endTime,
          kind: ev.type,
          deletable: true,
        });
      }
    }
    return items.sort((a, b) => a.start.localeCompare(b.start));
  }, [state.quests, state.calendarEvents, selectedDate, lang]);

  const weekDays = useMemo(() => {
    const base = new Date(selectedDate + 'T00:00:00');
    const out: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      out.push(d.toISOString().slice(0, 10));
    }
    return out;
  }, [selectedDate]);

  const usedMinutesToday = useMemo(() => {
    return state.quests
      .filter((q) => q.status === 'active' && q.dueDate === selectedDate)
      .reduce((s, q) => s + (q.durationMinutes || 30), 0);
  }, [state.quests, selectedDate]);

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    addCalendarEvent({
      title: evTitle.trim(),
      date: selectedDate,
      startTime: evStart,
      endTime: evEnd,
      type: evType,
      reminder: true,
    });
    setEvTitle('');
    setShowAdd(false);
  };

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['daily', 'weekly', 'agenda'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3 py-1.5 text-xs rounded-lg border ${
                mode === m
                  ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold'
                  : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
              }`}
            >
              {m === 'daily' ? (lang === 'ar' ? 'يومي' : 'Daily') : m === 'weekly' ? (lang === 'ar' ? 'أسبوعي' : 'Weekly') : lang === 'ar' ? 'الأجندة' : 'Agenda'}
            </button>
          ))}
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => autoPlanToday()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[var(--shadow-accent)]/50 text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent-soft)]"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تخطيط اليوم تلقائياً' : 'Smart Day Plan'}</span>
          </button>
          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'موعد' : 'Event'}</span>
          </button>
        </div>
      </div>

      {/* Add Event Form */}
      {showAdd && (
        <form onSubmit={handleAddEvent} className={`${cardCls} p-4 grid sm:grid-cols-5 gap-2`}>
          <input
            required
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            placeholder={lang === 'ar' ? 'عنوان الموعد' : 'Event title'}
            className="sm:col-span-2 px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          />
          <input type="time" value={evStart} onChange={(e) => setEvStart(e.target.value)} className="px-2.5 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          <input type="time" value={evEnd} onChange={(e) => setEvEnd(e.target.value)} className="px-2.5 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          <div className="flex gap-2">
            <select value={evType} onChange={(e) => setEvType(e.target.value as any)} className="flex-1 px-2 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg">
              <option value="fixed">{lang === 'ar' ? 'ثابت' : 'Fixed'}</option>
              <option value="study">{lang === 'ar' ? 'دراسة' : 'Study'}</option>
              <option value="project">{lang === 'ar' ? 'مشروع' : 'Project'}</option>
              <option value="personal">{lang === 'ar' ? 'شخصي' : 'Personal'}</option>
              <option value="rest">{lang === 'ar' ? 'راحة' : 'Rest'}</option>
            </select>
            <button type="submit" className="px-3 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">
              {UI.save[lang]}
            </button>
          </div>
        </form>
      )}

      {/* Overload & Unused Time Strip */}
      <div className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3 text-xs`}>
        <div className="flex items-center gap-2">
          <CalIcon className="w-4 h-4 text-[var(--shadow-accent)]" />
          <span>
            {lang === 'ar' ? 'الوقت المخطط:' : 'Planned:'}{' '}
            <strong className="font-mono-num">{Math.round((usedMinutesToday / 60) * 10) / 10}h</strong> ·{' '}
            {lang === 'ar' ? 'الوقت المتاح:' : 'Free buffer:'}{' '}
            <strong className="font-mono-num">{Math.max(0, Math.round(((480 - usedMinutesToday) / 60) * 10) / 10)}h</strong>
          </span>
        </div>
        <div className={usedMinutesToday > 360 ? 'text-amber-400 font-medium' : 'text-emerald-400'}>
          {usedMinutesToday > 360
            ? lang === 'ar' ? 'يوم مزدحم — فكر في تخفيف الضغط' : 'Busy day — consider rebalancing'
            : lang === 'ar' ? 'توازن مريح' : 'Healthy load'}
        </div>
      </div>

      {/* Conflicts */}
      {conflicts.length > 0 && (
        <div className={`${cardCls} p-4 border-amber-500/40 bg-amber-500/10 space-y-1.5`}>
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <AlertTriangle className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تعارضات زمنية مكتشفة' : 'Detected Schedule Overlaps'}</span>
          </div>
          {conflicts.map((c) => (
            <div key={c.id} className="text-xs text-amber-100/80 tabular-nums">
              {c.date} · {c.aTitle} ({c.aTime}) × {c.bTitle} ({c.bTime})
            </div>
          ))}
        </div>
      )}

      {/* Daily View */}
      {mode === 'daily' && (
        <div className={`${cardCls} divide-y divide-[var(--shadow-border)]`}>
          {dayItems.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--shadow-muted)]">
              {lang === 'ar' ? 'لا توجد مواعيد أو مهام مجدولة لهذا اليوم.' : 'No scheduled quests or events on this day.'}
            </div>
          ) : (
            dayItems.map((it) => (
              <div key={it.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{it.title}</div>
                  <div className="text-xs text-[var(--shadow-muted)] mt-0.5 tabular-nums">
                    {it.start} – {it.end} · {it.kind}
                  </div>
                </div>
                {it.deletable && (
                  <button
                    onClick={() => deleteCalendarEvent(it.id)}
                    className="p-1.5 text-[var(--shadow-muted)] hover:text-rose-400"
                    aria-label="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Weekly View */}
      {mode === 'weekly' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const count =
              state.quests.filter((q) => q.dueDate === day && q.status === 'active').length +
              state.calendarEvents.filter((ev) => ev.date === day).length;
            return (
              <button
                key={day}
                onClick={() => { setSelectedDate(day); setMode('daily'); }}
                className={`${cardCls} p-3 text-start hover:border-[var(--shadow-accent)] ${day === selectedDate ? 'border-[var(--shadow-accent)]' : ''}`}
              >
                <div className="text-xs font-mono-num text-[var(--shadow-muted)]">{day.slice(5)}</div>
                <div className="text-lg font-bold font-mono-num mt-1">{count}</div>
                <div className="text-[11px] text-[var(--shadow-muted)]">
                  {count >= 4 ? (lang === 'ar' ? 'يوم مزدحم' : 'Busy') : lang === 'ar' ? 'يوم خفيف' : 'Light'}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Agenda View */}
      {mode === 'agenda' && (
        <div className={`${cardCls} divide-y divide-[var(--shadow-border)]`}>
          {[...state.calendarEvents]
            .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
            .map((ev) => (
              <div key={ev.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">{ev.title}</div>
                  <div className="text-xs text-[var(--shadow-muted)] mt-0.5 tabular-nums">
                    {ev.date} · {ev.startTime}–{ev.endTime} · {ev.type}
                  </div>
                </div>
                <button onClick={() => deleteCalendarEvent(ev.id)} className="p-1.5 text-[var(--shadow-muted)] hover:text-rose-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
