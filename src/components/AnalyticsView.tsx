import React, { useMemo, useState } from 'react';
import { Award, Download, Printer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { UI, fmtDate, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import { exportAnalyticsCsv } from '../utils/engine';

export const AnalyticsView: React.FC = () => {
  const { state } = useShadow();
  const lang = state.settings.language;

  const [tab, setTab] = useState<'charts' | 'achievements' | 'archive'>('charts');
  const [archiveFilter, setArchiveFilter] = useState('all');

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of state.quests) {
      counts.set(q.category, (counts.get(q.category) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([cat, count]) => ({
      name: UI.category[cat as keyof typeof UI.category]?.[lang] || cat,
      count,
    }));
  }, [state.quests, lang]);

  const statsData = useMemo(
    () => [
      { name: lang === 'ar' ? 'التركيز' : 'Focus', value: state.profile.stats.focus },
      { name: lang === 'ar' ? 'المعرفة' : 'Knowledge', value: state.profile.stats.knowledge },
      { name: lang === 'ar' ? 'الانضباط' : 'Discipline', value: state.profile.stats.discipline },
      { name: lang === 'ar' ? 'التخطيط' : 'Planning', value: state.profile.stats.planning },
      { name: lang === 'ar' ? 'الإبداع' : 'Creativity', value: state.profile.stats.creativity },
      { name: lang === 'ar' ? 'الاستكشاف' : 'Explore', value: state.profile.stats.exploration },
    ],
    [state.profile.stats, lang]
  );

  const unlockedCount = state.achievements.filter((a) => Boolean(a.unlockedAt)).length;
  const achPct = Math.round((unlockedCount / Math.max(1, state.achievements.length)) * 100);

  const filteredArchive = useMemo(() => {
    if (archiveFilter === 'all') return state.archive;
    return state.archive.filter((a) => a.type === archiveFilter);
  }, [state.archive, archiveFilter]);

  const COLORS = ['#7c5cff', '#d4a84b', '#2ea87e', '#38bdf8', '#d94662', '#a78bfa'];
  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex gap-2">
          {([
            { id: 'charts', label: lang === 'ar' ? 'الرسوم والتحليلات' : 'Charts' },
            { id: 'achievements', label: `${lang === 'ar' ? 'الإنجازات' : 'Achievements'} (${achPct}%)` },
            { id: 'archive', label: lang === 'ar' ? 'الأرشيف الزمني' : 'Timeline Archive' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs rounded-lg border ${
                tab === t.id
                  ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold'
                  : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => exportAnalyticsCsv(state)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[var(--shadow-border)] rounded-lg hover:bg-white/5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{UI.exportCsv[lang]}</span>
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-[var(--shadow-border)] rounded-lg hover:bg-white/5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{UI.printReport[lang]}</span>
          </button>
        </div>
      </div>

      {tab === 'charts' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className={`${cardCls} p-5`}>
            <h3 className="text-sm font-semibold mb-4">
              {lang === 'ar' ? 'توزيع المهام حسب التصنيف' : 'Quests by Category'}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#9893ad" fontSize={11} />
                  <YAxis stroke="#9893ad" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#161625',
                      border: '1px solid rgba(148,138,194,0.3)',
                      borderRadius: 10,
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {categoryData.map((_entry, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${cardCls} p-5`}>
            <h3 className="text-sm font-semibold mb-4">
              {lang === 'ar' ? 'تطور القدرات الأساسية' : 'Core Attributes Overview'}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#9893ad" fontSize={11} />
                  <YAxis stroke="#9893ad" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#161625',
                      border: '1px solid rgba(148,138,194,0.3)',
                      borderRadius: 10,
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="value" fill="#7c5cff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'achievements' && (
        <div className="space-y-4">
          <div className={`${cardCls} p-4 flex items-center justify-between gap-4`}>
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-[#d4a84b]" />
              <div>
                <div className="text-sm font-semibold">
                  {lang === 'ar' ? 'أرشيف الإنجازات الدائم' : 'Permanent Achievements Archive'}
                </div>
                <div className="text-xs text-[var(--shadow-muted)]">
                  {unlockedCount} / {state.achievements.length} ({achPct}%)
                </div>
              </div>
            </div>
            <div className="w-40 h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-[#d4a84b]" style={{ width: `${achPct}%` }} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.achievements.map((a) => {
              const unlocked = Boolean(a.unlockedAt);
              return (
                <article key={a.id} className={`${cardCls} overflow-hidden ${unlocked ? 'border-[#d4a84b]/45' : 'opacity-75'}`}>
                  <div className="relative h-32 overflow-hidden">
                    <img src={a.imageUrl} alt={a.title[lang]} className={`w-full h-full object-cover ${unlocked ? 'opacity-70' : 'grayscale opacity-35'}`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] to-transparent" />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] text-[#d4a84b] capitalize">
                      {UI.rarity[a.rarity][lang]} · +{fmtNum(a.rewardXp, lang)} XP
                    </div>
                    <h4 className="font-bold text-sm">{a.title[lang]}</h4>
                    <p className="text-xs text-[var(--shadow-muted)]">{a.description[lang]}</p>
                    <div className="pt-2 text-[11px] text-[var(--shadow-muted)] tabular-nums">
                      {unlocked && a.unlockedAt
                        ? `${lang === 'ar' ? 'مفتوح في:' : 'Unlocked:'} ${fmtDate(a.unlockedAt, lang)}`
                        : `${a.progress} / ${a.target}`}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'archive' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {['all', 'quest_completed', 'achievement', 'level_up', 'world', 'story', 'craft', 'quest_delayed'].map((f) => (
              <button
                key={f}
                onClick={() => setArchiveFilter(f)}
                className={`px-2.5 py-1 text-xs rounded-lg border ${
                  archiveFilter === f
                    ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)]'
                    : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
                }`}
              >
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
          <div className={`${cardCls} divide-y divide-[var(--shadow-border)]`}>
            {filteredArchive.length === 0 ? (
              <div className="py-10 text-center text-sm text-[var(--shadow-muted)]">{UI.noResults[lang]}</div>
            ) : (
              filteredArchive.map((ar) => (
                <div key={ar.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-sm truncate">{ar.title}</div>
                    <div className="text-[var(--shadow-muted)] mt-0.5">
                      {ar.type.replace('_', ' ')} · {fmtDate(ar.timestamp, lang)}
                    </div>
                  </div>
                  {ar.xpDelta && (
                    <span className="font-mono-num text-[var(--shadow-accent)] shrink-0">+{ar.xpDelta} XP</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
