import React, { useMemo, useState } from 'react';
import { Loader2, Search, Sparkles, X } from 'lucide-react';
import { useShadow } from '../store/ShadowContext';
import type { NavSection } from '../types/shadow';

interface Hit {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  nav: NavSection;
  score?: number;
}

export const GlobalSearchModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, setActiveNav, addRecentSearch } = useShadow();
  const lang = state.settings.language;
  const [query, setQuery] = useState('');
  const [semanticHits, setSemanticHits] = useState<Hit[] | null>(null);
  const [loadingSemantic, setLoadingSemantic] = useState(false);
  const [semanticError, setSemanticError] = useState('');

  const corpus = useMemo<Hit[]>(() => {
    const out: Hit[] = [];
    for (const q of state.quests) {
      out.push({ id: `q_${q.id}`, type: lang === 'ar' ? 'مهمة' : 'Quest', title: q.title, subtitle: q.description || q.category, nav: 'quests' });
    }
    for (const p of state.projects) {
      out.push({ id: `p_${p.id}`, type: lang === 'ar' ? 'مشروع' : 'Project', title: p.title, subtitle: p.description, nav: 'projects' });
    }
    for (const r of state.regions) {
      out.push({ id: `r_${r.id}`, type: lang === 'ar' ? 'منطقة' : 'Region', title: r.name[lang], subtitle: r.description[lang], nav: 'world' });
    }
    for (const n of state.npcs) {
      out.push({ id: `npc_${n.id}`, type: 'NPC', title: n.name[lang], subtitle: n.role[lang], nav: 'world' });
    }
    for (const note of state.notes) {
      out.push({ id: `note_${note.id}`, type: lang === 'ar' ? 'ملاحظة' : 'Note', title: note.title, subtitle: note.content, nav: 'knowledge' });
    }
    for (const it of state.inventory) {
      out.push({ id: `it_${it.id}`, type: lang === 'ar' ? 'عتاد' : 'Item', title: it.name[lang], subtitle: it.description[lang], nav: 'character' });
    }
    for (const a of state.achievements) {
      out.push({ id: `ach_${a.id}`, type: lang === 'ar' ? 'إنجاز' : 'Achievement', title: a.title[lang], subtitle: a.description[lang], nav: 'analytics' });
    }
    for (const ar of state.archive.slice(0, 20)) {
      out.push({ id: `ar_${ar.id}`, type: lang === 'ar' ? 'أرشيف' : 'Archive', title: ar.title, subtitle: ar.detail || ar.timestamp.slice(0, 10), nav: 'analytics' });
    }
    return out;
  }, [state, lang]);

  const localHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return corpus.slice(0, 8);
    return corpus
      .filter((h) => `${h.title} ${h.subtitle} ${h.type}`.toLowerCase().includes(q))
      .slice(0, 15);
  }, [corpus, query]);

  const runSemanticSearch = async () => {
    if (!query.trim()) return;
    setLoadingSemantic(true);
    setSemanticError('');
    try {
      const resp = await fetch('/api/ai/embed-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query.trim(),
          items: corpus.slice(0, 35).map((h) => ({ id: h.id, type: h.type, title: h.title, text: h.subtitle })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Semantic search failed');
      const byId = new Map<string, Hit>(corpus.map((h) => [h.id, h]));
      const ranked: Hit[] = (data.matches || [])
        .map((m: any) => {
          const orig = byId.get(m.id);
          return orig ? { ...orig, score: m.score } : null;
        })
        .filter((x: Hit | null): x is Hit => x !== null);
      setSemanticHits(ranked);
      addRecentSearch(query.trim());
    } catch (err: any) {
      setSemanticError(err?.message || 'Search error');
    } finally {
      setLoadingSemantic(false);
    }
  };

  const hits = semanticHits ?? localHits;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-14 px-3 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-[var(--shadow-surface)] border border-[var(--shadow-border-strong)] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--shadow-border)]">
          <Search className="w-4 h-4 text-[var(--shadow-muted)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSemanticHits(null);
            }}
            placeholder={lang === 'ar' ? 'ابحث في كامل نظام الظل...' : 'Search across Shadow System...'}
            className="flex-1 bg-transparent text-sm focus:outline-none"
          />
          <button
            onClick={runSemanticSearch}
            disabled={loadingSemantic || !query.trim() || !state.settings.aiEnabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--shadow-accent-soft)] text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent)]/25 disabled:opacity-40"
            title="Semantic match (gemini-embedding-2)"
          >
            {loadingSemantic ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{lang === 'ar' ? 'بحث دلالي' : 'Semantic'}</span>
          </button>
          <button onClick={onClose} className="p-1 text-[var(--shadow-muted)] hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {semanticError && (
          <div className="px-4 py-2 text-xs text-rose-400 border-b border-[var(--shadow-border)] bg-rose-500/10">
            {semanticError}
          </div>
        )}

        {!query && state.settings.recentSearches.length > 0 && (
          <div className="px-4 py-2 border-b border-[var(--shadow-border)] flex flex-wrap items-center gap-2 text-xs text-[var(--shadow-muted)]">
            <span>{lang === 'ar' ? 'الأخيرة:' : 'Recent:'}</span>
            {state.settings.recentSearches.map((s) => (
              <button
                key={s}
                onClick={() => setQuery(s)}
                className="hover:text-[var(--shadow-text)] underline decoration-dotted"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--shadow-border)]">
          {hits.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--shadow-muted)]">
              {lang === 'ar' ? 'لا توجد نتائج مطابقة' : 'No matching results'}
            </div>
          ) : (
            hits.map((h) => (
              <button
                key={h.id}
                onClick={() => {
                  addRecentSearch(query || h.title);
                  setActiveNav(h.nav);
                  onClose();
                }}
                className="w-full text-start px-4 py-3 hover:bg-white/5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{h.title}</div>
                  <div className="text-xs text-[var(--shadow-muted)] truncate mt-0.5">
                    {h.type} · {h.subtitle}
                  </div>
                </div>
                {typeof h.score === 'number' && (
                  <span className="text-xs font-mono-num text-[var(--shadow-accent)] shrink-0">
                    {Math.round(h.score * 100)}%
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
