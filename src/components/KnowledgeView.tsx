import React, { useState } from 'react';
import { Plus, Star, Trash2 } from 'lucide-react';
import { UI } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';

export const KnowledgeView: React.FC = () => {
  const { state, addNote, updateNote, deleteNote } = useShadow();
  const lang = state.settings.language;

  const [tab, setTab] = useState<'notes' | 'graph'>('notes');
  const [selectedId, setSelectedId] = useState<string>(state.notes[0]?.id || '');
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [linkedQuestId, setLinkedQuestId] = useState('');

  const activeNote = state.notes.find((n) => n.id === selectedId) || state.notes[0] || null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addNote({
      notebookId: state.notebooks[0]?.id || 'nb1',
      title: title.trim(),
      content: content.trim(),
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean),
      favorite: false,
      linkedQuestIds: linkedQuestId ? [linkedQuestId] : [],
    });
    setTitle('');
    setContent('');
    setTags('');
    setLinkedQuestId('');
    setShowNew(false);
  };

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('notes')}
            className={`px-3.5 py-1.5 text-xs rounded-lg border ${tab === 'notes' ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'}`}
          >
            {lang === 'ar' ? 'دفاتر المعرفة' : 'Notebooks'}
          </button>
          <button
            onClick={() => setTab('graph')}
            className={`px-3.5 py-1.5 text-xs rounded-lg border ${tab === 'graph' ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'}`}
          >
            {lang === 'ar' ? 'خريطة العلاقات المعرفية' : 'Knowledge Graph'}
          </button>
        </div>
        <button
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'ملاحظة جديدة' : 'New Note'}</span>
        </button>
      </div>

      {showNew && (
        <form onSubmit={handleAdd} className={`${cardCls} p-4 space-y-2.5`}>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder={lang === 'ar' ? 'عنوان الصفحة' : 'Note title'} className="w-full px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          <textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} placeholder={lang === 'ar' ? 'المحتوى المعرفي...' : 'Note content...'} className="w-full px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          <div className="grid sm:grid-cols-2 gap-2 text-xs">
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder={lang === 'ar' ? 'وسوم مفصولة بفاصلة' : 'Tags (comma separated)'} className="px-3 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
            <select value={linkedQuestId} onChange={(e) => setLinkedQuestId(e.target.value)} className="px-3 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg">
              <option value="">{lang === 'ar' ? 'ربط بمهمة (اختياري)' : 'Link to quest (optional)'}</option>
              {state.quests.map((q) => (
                <option key={q.id} value={q.id}>{q.title}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">{UI.save[lang]}</button>
          </div>
        </form>
      )}

      {tab === 'notes' && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className={`${cardCls} divide-y divide-[var(--shadow-border)] max-h-[520px] overflow-y-auto`}>
            {state.notes.map((n) => (
              <button
                key={n.id}
                onClick={() => setSelectedId(n.id)}
                className={`w-full text-start p-4 hover:bg-white/5 ${activeNote?.id === n.id ? 'bg-[var(--shadow-accent-soft)]' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold truncate">{n.title}</span>
                  {n.favorite && <Star className="w-3.5 h-3.5 text-[#d4a84b] fill-[#d4a84b] shrink-0" />}
                </div>
                <div className="text-xs text-[var(--shadow-muted)] mt-1 truncate">
                  {n.tags.join(' · ') || n.updatedAt.slice(0, 10)}
                </div>
              </button>
            ))}
          </div>

          <div className={`${cardCls} p-5 lg:col-span-2`}>
            {activeNote ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <input
                    value={activeNote.title}
                    onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                    className="flex-1 text-xl font-bold bg-transparent border-b border-transparent focus:border-[var(--shadow-accent)] focus:outline-none"
                  />
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => updateNote(activeNote.id, { favorite: !activeNote.favorite })}
                      className="p-2 rounded-lg border border-[var(--shadow-border)] hover:bg-white/5"
                    >
                      <Star className={`w-4 h-4 ${activeNote.favorite ? 'text-[#d4a84b] fill-[#d4a84b]' : 'text-[var(--shadow-muted)]'}`} />
                    </button>
                    <button
                      onClick={() => deleteNote(activeNote.id)}
                      className="p-2 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={10}
                  value={activeNote.content}
                  onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                  className="w-full p-3 text-sm leading-relaxed bg-black/20 border border-[var(--shadow-border)] rounded-xl focus:outline-none focus:border-[var(--shadow-accent)]"
                />
                {activeNote.linkedQuestIds.length > 0 && (
                  <div className="text-xs text-[var(--shadow-muted)]">
                    {lang === 'ar' ? 'مرتبطة بمهام:' : 'Linked quests:'}{' '}
                    {activeNote.linkedQuestIds
                      .map((qid) => state.quests.find((q) => q.id === qid)?.title)
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-[var(--shadow-muted)]">{UI.noResults[lang]}</div>
            )}
          </div>
        </div>
      )}

      {tab === 'graph' && (
        <div className={`${cardCls} p-4`}>
          <svg viewBox="0 0 800 380" className="w-full h-[360px] bg-[#07070d] rounded-xl border border-[var(--shadow-border)]">
            {/* Links */}
            {state.notes.map((n, ni) => {
              const nx = 160;
              const ny = 70 + ni * 90;
              return n.linkedQuestIds.map((qid) => {
                const qi = state.quests.findIndex((q) => q.id === qid);
                if (qi < 0) return null;
                const qx = 460;
                const qy = 50 + (qi % 5) * 65;
                return (
                  <line
                    key={`${n.id}_${qid}`}
                    x1={nx}
                    y1={ny}
                    x2={qx}
                    y2={qy}
                    stroke="#7c5cff"
                    strokeWidth="2"
                    strokeOpacity="0.65"
                  />
                );
              });
            })}
            {/* Project links */}
            {state.quests.slice(0, 5).map((q, qi) => {
              const pi = state.projects.findIndex((p) => p.id === q.projectId);
              if (pi < 0) return null;
              return (
                <line
                  key={`pq_${q.id}`}
                  x1={460}
                  y1={50 + qi * 65}
                  x2={690}
                  y2={120 + pi * 120}
                  stroke="#d4a84b"
                  strokeWidth="1.5"
                  strokeOpacity="0.55"
                />
              );
            })}

            {/* Notes column */}
            {state.notes.slice(0, 4).map((n, i) => (
              <g key={n.id} transform={`translate(160, ${70 + i * 90})`}>
                <circle r="18" fill="#7c5cff" fillOpacity="0.25" stroke="#7c5cff" strokeWidth="2" />
                <text x="0" y="34" textAnchor="middle" fill="#ebe9f2" fontSize="11">
                  {n.title.slice(0, 22)}
                </text>
              </g>
            ))}

            {/* Quests column */}
            {state.quests.slice(0, 5).map((q, i) => (
              <g key={q.id} transform={`translate(460, ${50 + i * 65})`}>
                <circle r="14" fill="#2ea87e" fillOpacity="0.22" stroke="#2ea87e" strokeWidth="2" />
                <text x="0" y="28" textAnchor="middle" fill="#cfc9df" fontSize="10">
                  {q.title.slice(0, 22)}
                </text>
              </g>
            ))}

            {/* Projects column */}
            {state.projects.slice(0, 3).map((p, i) => (
              <g key={p.id} transform={`translate(690, ${120 + i * 120})`}>
                <rect x="-20" y="-14" width="40" height="28" rx="6" fill="#d4a84b" fillOpacity="0.2" stroke="#d4a84b" strokeWidth="2" />
                <text x="0" y="30" textAnchor="middle" fill="#f3d88e" fontSize="11">
                  {p.title.slice(0, 20)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
};
