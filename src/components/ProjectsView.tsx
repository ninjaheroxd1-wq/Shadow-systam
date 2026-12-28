import React, { useState } from 'react';
import { Archive, CheckSquare, Pause, Play, Plus, Square } from 'lucide-react';
import { ALL_ARTWORK_FILES, IMG } from '../data/assets';
import { UI } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';

export const ProjectsView: React.FC = () => {
  const { state, addProject, toggleMilestone, addMilestone, setProjectStatus } = useShadow();
  const lang = state.settings.language;

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [deadline, setDeadline] = useState('');
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const cover = IMG(ALL_ARTWORK_FILES[state.projects.length % ALL_ARTWORK_FILES.length]);
    addProject({
      title: title.trim(),
      description: desc.trim(),
      deadline: deadline || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      coverUrl: cover,
    });
    setTitle('');
    setDesc('');
    setShowAdd(false);
  };

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[var(--shadow-muted)]">
          {lang === 'ar' ? 'إدارة المشاريع والمراحل مع سجل تغييرات محفوظ دون فقدان البيانات.' : 'Track milestones, deadlines, pause/archive safely, and review project logs.'}
        </p>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'مشروع جديد' : 'New Project'}</span>
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className={`${cardCls} p-4 space-y-2.5`}>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={lang === 'ar' ? 'اسم المشروع' : 'Project title'} className="w-full px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder={lang === 'ar' ? 'وصف موجز' : 'Brief description'} className="w-full px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          <div className="flex flex-wrap gap-2 justify-between">
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
            <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">{UI.save[lang]}</button>
          </div>
        </form>
      )}

      <div className="grid lg:grid-cols-2 gap-5">
        {state.projects.map((p) => {
          const done = p.milestones.filter((m) => m.done).length;
          const pct = p.milestones.length ? Math.round((done / p.milestones.length) * 100) : 0;
          return (
            <article key={p.id} className={`${cardCls} overflow-hidden flex flex-col`}>
              <div className="relative h-36 overflow-hidden">
                <img src={p.coverUrl} alt={p.title} className="w-full h-full object-cover opacity-55" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-[var(--shadow-surface)]/40 to-transparent" />
                <div className="absolute bottom-3 inset-x-4 flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[#d4a84b] capitalize">
                      {p.status} · {p.deadline}
                    </div>
                    <h3 className="text-lg font-bold text-white">{p.title}</h3>
                  </div>
                  <span className="text-sm font-mono-num font-bold text-white">{pct}%</span>
                </div>
              </div>

              <div className="p-4 space-y-4 flex-1">
                <p className="text-xs text-[var(--shadow-muted)] leading-relaxed">{p.description}</p>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-[var(--shadow-accent)] transition-all" style={{ width: `${pct}%` }} />
                </div>

                {/* Milestones */}
                <div className="space-y-1.5">
                  {p.milestones.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => toggleMilestone(p.id, m.id)}
                      className="w-full flex items-center gap-2.5 text-start text-xs py-1.5 hover:text-white"
                    >
                      {m.done ? (
                        <CheckSquare className="w-4 h-4 text-[var(--shadow-accent)] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[var(--shadow-muted)] shrink-0" />
                      )}
                      <span className={m.done ? 'line-through text-[var(--shadow-muted)]' : ''}>{m.title}</span>
                    </button>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = (milestoneInputs[p.id] || '').trim();
                      if (!val) return;
                      addMilestone(p.id, val);
                      setMilestoneInputs((prev) => ({ ...prev, [p.id]: '' }));
                    }}
                    className="flex gap-1.5 pt-1"
                  >
                    <input
                      value={milestoneInputs[p.id] || ''}
                      onChange={(e) => setMilestoneInputs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      placeholder={lang === 'ar' ? 'إضافة مرحلة...' : 'Add milestone...'}
                      className="flex-1 px-2.5 py-1.5 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg"
                    />
                    <button type="submit" className="px-3 py-1.5 text-xs border border-[var(--shadow-border)] rounded-lg hover:bg-white/5">+</button>
                  </form>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-[var(--shadow-border)] flex flex-wrap gap-2 text-xs">
                  {p.status !== 'completed' && (
                    <button onClick={() => setProjectStatus(p.id, 'completed')} className="px-3 py-1.5 rounded-lg bg-[var(--shadow-accent-soft)] text-[var(--shadow-accent)] font-medium">
                      {lang === 'ar' ? 'إتمام المشروع' : 'Complete'}
                    </button>
                  )}
                  <button
                    onClick={() => setProjectStatus(p.id, p.status === 'paused' ? 'active' : 'paused')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--shadow-border)]"
                  >
                    {p.status === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{p.status === 'paused' ? (lang === 'ar' ? 'استئناف' : 'Resume') : lang === 'ar' ? 'إيقاف مؤقت' : 'Pause'}</span>
                  </button>
                  <button
                    onClick={() => setProjectStatus(p.id, 'archived')}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-muted)]"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'أرشفة' : 'Archive'}</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
