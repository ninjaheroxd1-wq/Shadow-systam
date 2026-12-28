import React, { useState } from 'react';
import { Brain, Loader2, Power, Send, Trash2 } from 'lucide-react';
import { useShadow } from '../store/ShadowContext';
import { detectScheduleConflicts } from '../utils/engine';
import type { AiMode } from '../types/shadow';

export const AiAssistantView: React.FC = () => {
  const { state, addAiMessage, clearAiMessages, addAiMemory, deleteAiMemory, updateSettings } = useShadow();
  const lang = state.settings.language;

  const [input, setInput] = useState('');
  const [memoryDraft, setMemoryDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const buildContextSnapshot = () => {
    const conflicts = detectScheduleConflicts(state.quests, state.calendarEvents);
    const active = state.quests.filter((q) => q.status === 'active').map((q) => `- [${q.priority}] ${q.title} (${q.dueDate} ${q.startTime || ''})`).join('\n');
    const delayed = state.quests.filter((q) => q.delayCount > 0 || q.status === 'delayed').map((q) => `- ${q.title} (delayed ${q.delayCount}x)`).join('\n');
    const mem = state.aiMemory.map((m) => `- ${m.fact}`).join('\n');
    return `Profile: ${state.profile.username}, Level ${state.profile.level}, Rank ${state.profile.rank}, Streak ${state.profile.streakDays}d\nAI Memory:\n${mem}\nActive Quests:\n${active || 'None'}\nDelayed Quests:\n${delayed || 'None'}\nSchedule Conflicts: ${conflicts.length}`;
  };

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || !state.settings.aiEnabled) return;
    setError('');
    setInput('');
    addAiMessage({ role: 'user', content: clean, mode: state.settings.aiMode });
    setLoading(true);
    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          mode: state.settings.aiMode,
          language: lang,
          context: buildContextSnapshot(),
          history: state.aiMessages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'AI request failed');
      addAiMessage({ role: 'assistant', content: data.text || '(empty response)', mode: state.settings.aiMode });
    } catch (err: any) {
      setError(err?.message || 'Could not reach AI service.');
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts =
    lang === 'ar'
      ? [
          'حلل جدول مهامي واكشف أي تعارضات أو ضغط زائد.',
          'راجع المهام المؤجلة واقترح خطوات صغيرة لتجاوزها.',
          'قسّم مهارة تعلم البرمجة المتقدمة إلى خطة 4 أسابيع.',
          'قدم لي تقريراً أسبوعياً مختصراً عن أدائي ونصائح التحسين.',
        ]
      : [
          'Analyze my quest schedule and flag conflicts or overload.',
          'Review my delayed quests and break them into tiny steps.',
          'Split mastering a complex skill into a 4-week roadmap.',
          'Give me a concise weekly performance review and next steps.',
        ];

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="grid lg:grid-cols-3 gap-5">
      {/* Main Chat Column */}
      <section className={`${cardCls} lg:col-span-2 flex flex-col h-[calc(100dvh-190px)] min-h-[500px] overflow-hidden`}>
        <div className="px-4 py-3 border-b border-[var(--shadow-border)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {(['basic', 'advanced', 'strategic'] as AiMode[]).map((m) => (
              <button
                key={m}
                onClick={() => updateSettings({ aiMode: m })}
                className={`px-2.5 py-1 text-xs rounded-lg border capitalize ${
                  state.settings.aiMode === m
                    ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold'
                    : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
                }`}
              >
                {lang === 'ar' ? (m === 'basic' ? 'أساسي' : m === 'advanced' ? 'متقدم' : 'استراتيجي') : m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => updateSettings({ aiEnabled: !state.settings.aiEnabled })}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border ${
                state.settings.aiEnabled
                  ? 'border-emerald-500/40 text-emerald-400'
                  : 'border-rose-500/40 text-rose-400'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{state.settings.aiEnabled ? (lang === 'ar' ? 'نشط' : 'On') : lang === 'ar' ? 'معطل' : 'Off'}</span>
            </button>
            <button onClick={clearAiMessages} className="p-1.5 text-[var(--shadow-muted)] hover:text-rose-400" title="Clear chat">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {state.aiMessages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-[var(--shadow-accent)] text-white'
                    : 'bg-black/30 border border-[var(--shadow-border)] text-[var(--shadow-text)]'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[var(--shadow-muted)]">
              <Loader2 className="w-4 h-4 animate-spin text-[var(--shadow-accent)]" />
              <span>{lang === 'ar' ? 'جارٍ التحليل والتخطيط...' : 'Thinking...'}</span>
            </div>
          )}
          {error && (
            <div className="p-3 text-xs rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300">
              {error}
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2 border-t border-[var(--shadow-border)] flex gap-2 overflow-x-auto">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              onClick={() => sendPrompt(qp)}
              disabled={loading || !state.settings.aiEnabled}
              className="shrink-0 px-3 py-1.5 text-[11px] border border-[var(--shadow-border)] rounded-lg text-[var(--shadow-muted)] hover:text-white hover:border-[var(--shadow-accent)] disabled:opacity-40"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-3 border-t border-[var(--shadow-border)] flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!state.settings.aiEnabled || loading}
            placeholder={
              state.settings.aiEnabled
                ? lang === 'ar'
                  ? 'اسأل المساعد الشخصي عن أهدافك، جدولك، أو مشاريعك...'
                  : 'Ask your personal assistant about goals, schedule, or skills...'
                : lang === 'ar'
                ? 'تم تعطيل المساعد الذكي يدوياً'
                : 'AI assistant is manually disabled'
            }
            className="flex-1 px-3.5 py-2.5 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-xl focus:outline-none focus:border-[var(--shadow-accent)] disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!state.settings.aiEnabled || loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-[var(--shadow-accent)] text-white disabled:opacity-40"
            aria-label="Send"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </section>

      {/* Editable AI Memory Panel */}
      <aside className={`${cardCls} p-4 space-y-4 h-fit`}>
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-[var(--shadow-accent)]" />
          <h3 className="text-sm font-bold">{lang === 'ar' ? 'ذاكرة المساعد القابلة للتعديل' : 'Editable AI Memory'}</h3>
        </div>
        <p className="text-xs text-[var(--shadow-muted)] leading-relaxed">
          {lang === 'ar'
            ? 'أضف أو احذف الحقائق التي يعتمد عليها المساعد في التخطيط الشخصي.'
            : 'Control every persistent fact your assistant uses when planning.'}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!memoryDraft.trim()) return;
            addAiMemory(memoryDraft.trim());
            setMemoryDraft('');
          }}
          className="flex gap-1.5"
        >
          <input
            value={memoryDraft}
            onChange={(e) => setMemoryDraft(e.target.value)}
            placeholder={lang === 'ar' ? 'أضف تفضيلاً أو هدفاً...' : 'Add preference or goal...'}
            className="flex-1 px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          />
          <button type="submit" className="px-3 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">
            +
          </button>
        </form>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {state.aiMemory.map((m) => (
            <div key={m.id} className="p-2.5 rounded-lg bg-black/20 border border-[var(--shadow-border)] flex items-start justify-between gap-2 text-xs">
              <span className="leading-relaxed">{m.fact}</span>
              <button onClick={() => deleteAiMemory(m.id)} className="text-[var(--shadow-muted)] hover:text-rose-400 shrink-0">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};
