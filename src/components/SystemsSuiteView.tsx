import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Feather,
  Flame,
  Lock,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Unlock,
  Wrench,
  Zap,
} from 'lucide-react';
import { ASCENSION_MILESTONES_365, MAINTENANCE_TEMPLATES } from '../data/expansionData';
import { ALL_ARTWORK_FILES, IMG } from '../data/assets';
import { UI, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import type { ArcEntry } from '../types/shadow';

const cardCls = (shape: string) =>
  `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    shape === 'sharp' ? 'rounded-sm' : shape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

/* -------------------- EXPORTED REUSABLE 100-NODE SHADOW SKILL TREE -------------------- */
export const ShadowTree100Panel: React.FC = () => {
  const { state, upgradeShadowTree100 } = useShadow();
  const lang = state.settings.language;
  const cCls = cardCls(state.settings.cardShape);

  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const tree = state.shadowTree100 || [];

  const branches = useMemo(() => {
    const map = new Map<string, { id: string; name: { ar: string; en: string }; color: string; unlocked: number; total: number }>();
    for (const node of tree) {
      const existing = map.get(node.branchId);
      if (existing) {
        existing.total += 1;
        if (node.level > 0) existing.unlocked += 1;
      } else {
        map.set(node.branchId, {
          id: node.branchId,
          name: node.branchName,
          color: node.accentColor,
          unlocked: node.level > 0 ? 1 : 0,
          total: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [tree]);

  const unlockedTotal = tree.filter((n) => n.level > 0).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tree.filter((n) => {
      if (branchFilter !== 'all' && n.branchId !== branchFilter) return false;
      if (q && !`${n.name.ar} ${n.name.en} ${n.branchName.ar} ${n.branchName.en}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tree, branchFilter, search]);

  return (
    <div className="space-y-4">
      <div className={`${cCls} p-4 flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <div className="text-xs font-semibold text-[#d4a84b]">
            {lang === 'ar' ? 'شجرة الظل العملاقة · 10 فروع × 10 مستويات' : '100-Node Shadow Tree · 10 Branches × 10 Tiers'}
          </div>
          <h3 className="text-lg font-display font-bold mt-0.5 tabular-nums">
            {lang === 'ar' ? `المهارات المفتوحة: ${unlockedTotal} / ${tree.length}` : `Unlocked: ${unlockedTotal} / ${tree.length}`}
          </h3>
        </div>
        <div className="text-sm font-bold text-[#d4a84b] tabular-nums">
          {lang === 'ar' ? `نقاط المهارة: ${state.profile.skillPoints}` : `Skill Points: ${state.profile.skillPoints}`}
        </div>
      </div>

      {/* Search & Branch Filter */}
      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث في 100 مهارة...' : 'Search 100 skills...'}
          className="flex-1 min-w-[200px] min-h-[44px] px-3 text-xs bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-xl"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setBranchFilter('all')}
          className={`shrink-0 px-3 py-1.5 text-xs rounded-lg border ${
            branchFilter === 'all'
              ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] text-white font-semibold'
              : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
          }`}
        >
          {lang === 'ar' ? `الكل (${tree.length})` : `All (${tree.length})`}
        </button>
        {branches.map((b) => (
          <button
            key={b.id}
            onClick={() => setBranchFilter(b.id)}
            className={`shrink-0 px-3 py-1.5 text-xs rounded-lg border tabular-nums ${
              branchFilter === b.id ? 'text-white font-semibold' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
            }`}
            style={branchFilter === b.id ? { borderColor: b.color, backgroundColor: `${b.color}25` } : undefined}
          >
            {b.name[lang]} · {b.unlocked}/{b.total}
          </button>
        ))}
      </div>

      {/* 100 Skill Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map((node) => {
          const levelMet = state.profile.level >= node.requiredLevel;
          const prevMet = !node.requiresId || (tree.find((x) => x.id === node.requiresId)?.level || 0) >= 1;
          const maxed = node.level >= node.maxLevel;
          const canUpgrade = !maxed && levelMet && prevMet && state.profile.skillPoints >= node.costPoints;
          return (
            <div
              key={node.id}
              className={`${cCls} p-3.5 flex flex-col justify-between gap-2.5 transition-opacity ${
                node.level > 0 ? '' : levelMet && prevMet ? 'opacity-90' : 'opacity-55'
              }`}
              style={node.level > 0 ? { borderColor: `${node.accentColor}77` } : undefined}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="font-semibold" style={{ color: node.accentColor }}>
                    {node.branchName[lang]} · T{node.tier}
                  </span>
                  <span className="text-[var(--shadow-muted)]">
                    {node.level}/{node.maxLevel}
                  </span>
                </div>
                <div className="text-sm font-bold mt-1">{node.name[lang]}</div>
                <p className="text-[11px] text-[var(--shadow-muted)] mt-0.5 leading-snug">{node.effect[lang]}</p>
                <div className="text-[10px] text-[var(--shadow-muted)] mt-1.5 tabular-nums">
                  {lang === 'ar' ? `المتطلب: Lv.${node.requiredLevel} · التكلفة: ${node.costPoints} SP` : `Req: Lv.${node.requiredLevel} · Cost: ${node.costPoints} SP`}
                </div>
              </div>
              <button
                onClick={() => upgradeShadowTree100(node.id)}
                disabled={!canUpgrade}
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-lg transition-colors disabled:opacity-35"
                style={
                  canUpgrade
                    ? { backgroundColor: node.accentColor, color: '#0b0b12' }
                    : { border: '1px solid var(--shadow-border)', color: 'var(--shadow-muted)' }
                }
              >
                {maxed ? (
                  <span>{lang === 'ar' ? '✓ مكتملة' : '✓ Maxed'}</span>
                ) : !levelMet ? (
                  <>
                    <Lock className="w-3 h-3" />
                    <span>Lv.{node.requiredLevel}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    <span>{lang === 'ar' ? `ترقية (-${node.costPoints} SP)` : `Upgrade (-${node.costPoints} SP)`}</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- MAIN SYSTEMS SUITE VIEW -------------------- */
type SuiteTab = 'debt_buffs' | 'arcs' | 'lock_side' | 'tree100' | 'ascension';

export const SystemsSuiteView: React.FC = () => {
  const {
    state,
    xpModifierSummary,
    useMonthlyForgiveness,
    toggleBuff,
    completeQuest,
    addMaintenanceQuest,
    addArc,
    completeArc,
    deleteArc,
    startRewardWindow,
    lockRewardNow,
    toggleLiteMode,
    undoLastQuestAction,
  } = useShadow();
  const lang = state.settings.language;
  const cCls = cardCls(state.settings.cardShape);

  const [tab, setTab] = useState<SuiteTab>('debt_buffs');

  // Arc form state
  const [arcTitle, setArcTitle] = useState('');
  const [arcTheme, setArcTheme] = useState<ArcEntry['theme']>('build');
  const [arcDecision, setArcDecision] = useState('');
  const [showArcForm, setShowArcForm] = useState(false);

  // Live Reward Lock Countdown
  const [nowMs, setNowMs] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const activeUntilMs = state.rewardLock.activeUntil ? new Date(state.rewardLock.activeUntil).getTime() : 0;
  const remainingSec = Math.max(0, Math.floor((activeUntilMs - nowMs) / 1000));
  const rewardOpen = remainingSec > 0;

  useEffect(() => {
    if (state.rewardLock.activeUntil && activeUntilMs <= nowMs) {
      lockRewardNow();
    }
  }, [activeUntilMs, lockRewardNow, nowMs, state.rewardLock.activeUntil]);

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  const handleAddArc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!arcTitle.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const end = new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10);
    const pick = IMG(ALL_ARTWORK_FILES[Math.floor(Math.random() * ALL_ARTWORK_FILES.length)]);
    addArc({
      title: arcTitle.trim(),
      theme: arcTheme,
      startDate: today,
      endDate: end,
      keyDecision: arcDecision.trim() || (lang === 'ar' ? 'الالتزام الهادئ يومياً' : 'Steady daily execution'),
      coverUrl: pick,
    });
    setArcTitle('');
    setArcDecision('');
    setShowArcForm(false);
  };

  const progressTo365 = Math.min(100, Math.round((state.profile.level / 365) * 100));

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {([
          { id: 'debt_buffs', label: lang === 'ar' ? '⚖️ الديون والعتاد' : '⚖️ Debt & Buffs' },
          { id: 'arcs', label: lang === 'ar' ? '📖 سجل الأرك' : '📖 Arc Log' },
          { id: 'lock_side', label: lang === 'ar' ? '🔒 قفل التشتيت والصيانة' : '🔒 Lock & Maintenance' },
          { id: 'tree100', label: lang === 'ar' ? '🌳 شجرة 100 مهارة' : '🌳 100 Skill Tree' },
          { id: 'ascension', label: lang === 'ar' ? '👑 مسار Lv.365+' : '👑 Lv.365+ Roadmap' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 min-h-[42px] px-3.5 text-xs font-semibold rounded-xl border transition-colors ${
              tab === t.id
                ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] text-white'
                : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. DEBT & FORGIVENESS + BUFFS + LITE MODE + UNDO */}
      {tab === 'debt_buffs' && (
        <div className="space-y-5">
          {/* Net XP Modifier Banner */}
          <section className={`${cCls} p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4`}>
            <div className="space-y-1">
              <div className="text-xs text-[var(--shadow-muted)]">
                {lang === 'ar' ? 'معدّل الخبرة الصافي الآن' : 'Net Active XP Modifier'}
              </div>
              <div
                className={`text-3xl font-display font-bold tabular-nums ${
                  xpModifierSummary.netPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {xpModifierSummary.netPct >= 0 ? `+${xpModifierSummary.netPct}%` : `${xpModifierSummary.netPct}%`} XP
              </div>
              <div className="text-xs text-[var(--shadow-muted)] tabular-nums">
                {lang === 'ar'
                  ? `البيئة +${xpModifierSummary.envBonus}% · التعافي +${xpModifierSummary.recBonus}% · الديون -${xpModifierSummary.debtPenalty}%`
                  : `Env +${xpModifierSummary.envBonus}% · Recovery +${xpModifierSummary.recBonus}% · Debt -${xpModifierSummary.debtPenalty}%`}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {state.lastUndo && (
                <button
                  onClick={undoLastQuestAction}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-sky-400/45 text-sky-300 text-xs font-semibold hover:bg-sky-500/15"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'تراجع سريع' : 'Quick Undo'}</span>
                </button>
              )}
              <button
                onClick={() => toggleLiteMode(3)}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-xl text-xs font-bold border transition-colors ${
                  xpModifierSummary.isLite
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-[var(--shadow-border)] text-[var(--shadow-text)] hover:bg-white/5'
                }`}
              >
                <Feather className="w-4 h-4" />
                <span>
                  {xpModifierSummary.isLite
                    ? lang === 'ar' ? 'الوضع الخفيف نشط (إيقاف)' : 'Lite Mode On (End)'
                    : lang === 'ar' ? 'تفعيل الوضع الخفيف 3 أيام' : '3-Day Lite Mode'}
                </span>
              </button>
            </div>
          </section>

          {/* Modifiers / Buffs Tree */}
          <section className="grid sm:grid-cols-2 gap-3">
            {state.buffs.map((b) => {
              const active = b.active && new Date(b.expiresAt).getTime() > nowMs;
              return (
                <div
                  key={b.id}
                  className={`${cCls} p-4 flex flex-col justify-between gap-3 ${active ? 'border-emerald-400/55' : ''}`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5" />
                        <span>+{b.xpBonusPct}% XP</span>
                      </span>
                      <span className="text-[11px] text-[var(--shadow-muted)]">
                        {active ? (lang === 'ar' ? 'نشط الآن' : 'ACTIVE') : lang === 'ar' ? 'خامل' : 'OFF'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold mt-1.5">{b.name[lang]}</h4>
                    <p className="text-xs text-[var(--shadow-muted)] mt-1 leading-relaxed">{b.description[lang]}</p>
                  </div>
                  <button
                    onClick={() => toggleBuff(b.id)}
                    className={`min-h-[42px] text-xs font-bold rounded-xl transition-colors ${
                      active
                        ? 'border border-emerald-400/45 text-emerald-300 hover:bg-emerald-500/10'
                        : 'bg-[var(--shadow-accent)] text-white hover:opacity-90'
                    }`}
                  >
                    {active ? (lang === 'ar' ? 'إيقاف البف' : 'Deactivate') : lang === 'ar' ? 'تفعيل البف' : 'Activate Buff'}
                  </button>
                </div>
              );
            })}
          </section>

          {/* Debt Debuffs + Monthly Forgiveness Card */}
          <section className={`${cCls} p-4 sm:p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>{lang === 'ar' ? 'الديون المؤجلة (Debuffs)' : 'Active Quest Debts (Debuffs)'}</span>
                </h3>
                <p className="text-xs text-[var(--shadow-muted)] mt-0.5">
                  {lang === 'ar'
                    ? 'تأجيل المهام العالية/الحرجة يضيف خصم -12% XP مؤقت (بحد أقصى -35%) حتى تنجزها.'
                    : 'Delaying high/critical quests adds a temporary -12% XP debuff (capped -35%) until cleared.'}
                </p>
              </div>
              <button
                onClick={useMonthlyForgiveness}
                disabled={state.monthlyForgivenessLeft <= 0}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 rounded-xl border border-[#d4a84b]/60 text-[#f2cf66] text-xs font-bold hover:bg-[#d4a84b]/15 disabled:opacity-35"
              >
                <Shield className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? `بطاقة الإعفاء الشهرية (${state.monthlyForgivenessLeft}/2)`
                    : `Forgiveness Card (${state.monthlyForgivenessLeft}/2)`}
                </span>
              </button>
            </div>

            {state.debuffs.length === 0 ? (
              <div className="py-5 text-center text-xs text-emerald-400">
                ✓ {lang === 'ar' ? 'سجلك نظيف — لا توجد ديون أو خصومات حالياً!' : 'Clean slate — zero active debt debuffs!'}
              </div>
            ) : (
              <div className="divide-y divide-[var(--shadow-border)]">
                {state.debuffs.map((d) => (
                  <div key={d.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold">{d.questTitle}</div>
                      <div className="text-xs text-rose-400 tabular-nums">-{d.xpPenaltyPct}% XP {lang === 'ar' ? 'حتى الإنجاز' : 'until completed'}</div>
                    </div>
                    <button
                      onClick={() => completeQuest(d.questId)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:opacity-90"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'أنجزها وأزل الدين' : 'Complete & Clear'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. ARC LOG (STORY ARCS) */}
      {tab === 'arcs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--shadow-accent)]" />
              <span>{lang === 'ar' ? 'سجل الأرك (فصول سنتك)' : 'Story Arc Log'}</span>
            </h3>
            <button
              onClick={() => setShowArcForm((v) => !v)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[var(--shadow-accent)] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'بدء أرك جديد' : 'New Arc'}</span>
            </button>
          </div>

          {showArcForm && (
            <form onSubmit={handleAddArc} className={`${cCls} p-4 grid sm:grid-cols-4 gap-2.5`}>
              <input
                required
                value={arcTitle}
                onChange={(e) => setArcTitle(e.target.value)}
                placeholder={lang === 'ar' ? 'مثال: أرك الاختبارات النهائية' : 'e.g. Final Exams Arc'}
                className="sm:col-span-2 min-h-[42px] px-3 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-xl"
              />
              <select
                value={arcTheme}
                onChange={(e) => setArcTheme(e.target.value as ArcEntry['theme'])}
                className="min-h-[42px] px-3 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-xl"
              >
                <option value="build">{lang === 'ar' ? 'بناء ومشاريع' : 'Build'}</option>
                <option value="exams">{lang === 'ar' ? 'اختبارات ومذاكرة' : 'Exams'}</option>
                <option value="fitness">{lang === 'ar' ? 'لياقة وتمرين' : 'Fitness'}</option>
                <option value="otaku">{lang === 'ar' ? 'أنمي وإبداع' : 'Otaku'}</option>
                <option value="mastery">{lang === 'ar' ? 'إتقان شامل' : 'Mastery'}</option>
              </select>
              <button type="submit" className="min-h-[42px] rounded-xl bg-[var(--shadow-accent)] text-white text-xs font-bold">
                {UI.save[lang]}
              </button>
              <input
                value={arcDecision}
                onChange={(e) => setArcDecision(e.target.value)}
                placeholder={lang === 'ar' ? 'أهم قرار أو قاعدة لهذا الأرك...' : 'Key decision or anchor rule...'}
                className="sm:col-span-4 min-h-[42px] px-3 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-xl"
              />
            </form>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.arcs.map((arc) => (
              <article
                key={arc.id}
                className={`${cCls} overflow-hidden flex flex-col ${arc.status === 'active' ? 'border-[var(--shadow-accent)]' : ''}`}
              >
                <div className="relative h-32">
                  <img src={arc.coverUrl} alt={arc.title} className="w-full h-full object-cover opacity-70" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/30 to-transparent" />
                  <span className="absolute top-2.5 start-2.5 text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 text-white uppercase">
                    {arc.status === 'active' ? (lang === 'ar' ? 'الأرك النشط' : 'ACTIVE ARC') : arc.status === 'completed' ? (lang === 'ar' ? 'مكتمل' : 'DONE') : (lang === 'ar' ? 'مخطط' : 'PLANNED')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-[var(--shadow-muted)] tabular-nums">
                      {arc.startDate} → {arc.endDate}
                    </div>
                    <h4 className="text-base font-bold mt-0.5">{arc.title}</h4>
                    <p className="text-xs text-[var(--shadow-muted)] mt-1.5 leading-relaxed">
                      “{arc.keyDecision}”
                    </p>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs tabular-nums">
                      <div className="p-2 rounded-lg bg-black/25">
                        <div className="text-[10px] text-[var(--shadow-muted)]">{lang === 'ar' ? 'ساعات' : 'Hrs'}</div>
                        <div className="font-bold">{arc.hoursInvested}</div>
                      </div>
                      <div className="p-2 rounded-lg bg-black/25">
                        <div className="text-[10px] text-[var(--shadow-muted)]">{lang === 'ar' ? 'سلسلة' : 'Streak'}</div>
                        <div className="font-bold">{arc.bestStreak}d</div>
                      </div>
                      <div className="p-2 rounded-lg bg-black/25">
                        <div className="text-[10px] text-[var(--shadow-muted)]">{lang === 'ar' ? 'مهام' : 'Quests'}</div>
                        <div className="font-bold">{arc.questsCleared}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--shadow-border)]">
                    {arc.status !== 'completed' ? (
                      <button
                        onClick={() => completeArc(arc.id)}
                        className="flex-1 min-h-[40px] text-xs font-bold rounded-xl bg-emerald-600/90 text-white hover:opacity-90"
                      >
                        {lang === 'ar' ? 'إنهاء الأرك (+220 XP)' : 'Complete Arc (+220 XP)'}
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-400 font-semibold">✓ {lang === 'ar' ? 'لقطة إنجاز محفوظة' : 'Snapshot saved'}</span>
                    )}
                    <button
                      onClick={() => deleteArc(arc.id)}
                      className="p-2 rounded-lg text-[var(--shadow-muted)] hover:text-rose-400"
                      aria-label="Delete arc"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 3. XP-GATED REWARD LOCK + MAINTENANCE & ICEBREAKER QUESTS */}
      {tab === 'lock_side' && (
        <div className="space-y-5">
          {/* Reward Lock Card */}
          <section className={`${cCls} p-5 space-y-4 ${rewardOpen ? 'border-sky-400/60' : 'border-rose-500/35'}`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: rewardOpen ? '#38bdf8' : '#fb7185' }}>
                  {rewardOpen ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  <span>
                    {rewardOpen
                      ? lang === 'ar' ? 'نافذة المكافأة مفتوحة الآن' : 'Reward Window Unlocked'
                      : lang === 'ar' ? 'قفل التشتيت مفعّل' : 'Distraction Lock Active'}
                  </span>
                </div>
                <h3 className="text-2xl font-display font-bold tabular-nums">
                  {rewardOpen ? `${mm}:${ss}` : `${state.rewardLock.unlockedMinutes} ${lang === 'ar' ? 'دقيقة متاحة' : 'min banked'}`}
                </h3>
                <p className="text-xs text-[var(--shadow-muted)]">
                  {lang === 'ar'
                    ? 'كل جلسة تركيز طويلة تفتح دقائق مكافأة للأنمي أو الألعاب، وعند انتهاء الوقت يُقفل تلقائياً.'
                    : 'Long focus blocks earn banked reward minutes that auto-lock when the timer hits 00:00.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {rewardOpen ? (
                  <button
                    onClick={lockRewardNow}
                    className="min-h-[44px] px-4 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    {lang === 'ar' ? 'إغلاق القفل الآن' : 'Lock Now'}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => startRewardWindow(15)}
                      disabled={state.rewardLock.unlockedMinutes < 5}
                      className="min-h-[44px] px-4 rounded-xl bg-sky-600 text-white text-xs font-bold disabled:opacity-35"
                    >
                      {lang === 'ar' ? 'فتح 15 دقيقة' : 'Start 15m'}
                    </button>
                    <button
                      onClick={() => startRewardWindow(25)}
                      disabled={state.rewardLock.unlockedMinutes < 5}
                      className="min-h-[44px] px-4 rounded-xl border border-sky-400/50 text-sky-300 text-xs font-bold disabled:opacity-35"
                    >
                      {lang === 'ar' ? 'فتح 25 دقيقة' : 'Start 25m'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Maintenance & 10-Min Icebreaker Side Quests */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#d4a84b]" />
              <span>{lang === 'ar' ? 'مهام الاستكشاف، الصيانة، وكسر الجمود' : 'Maintenance & 10-Min Icebreaker Quests'}</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {MAINTENANCE_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className={`${cCls} p-4 flex flex-col justify-between gap-3`}>
                  <div>
                    <div className="text-[11px] font-bold text-[#d4a84b] tabular-nums">
                      {tpl.kind === 'icebreaker' ? '⚡ ' : '🛠️ '}
                      {tpl.durationMinutes}m · +{tpl.xpReward} XP · +{tpl.goldReward} {UI.gold[lang]}
                    </div>
                    <h4 className="text-sm font-bold mt-1">{tpl.title[lang]}</h4>
                    <p className="text-xs text-[var(--shadow-muted)] mt-1">{tpl.description[lang]}</p>
                  </div>
                  <button
                    onClick={() => addMaintenanceQuest(tpl.id)}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-xl bg-[var(--shadow-accent-soft)] text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent)] hover:text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'إضافة إلى مهامي' : 'Add to Quests'}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 4. 100-NODE SHADOW SKILL TREE */}
      {tab === 'tree100' && <ShadowTree100Panel />}

      {/* 5. 365+ ASCENSION MILESTONES ROADMAP */}
      {tab === 'ascension' && (
        <div className="space-y-4">
          <section className={`${cCls} p-5 space-y-3`}>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#d4a84b]">
                  {lang === 'ar' ? 'خريطة الصعود الممتدة لما بعد اللفل 365' : 'Extended Progression Beyond Lv.365'}
                </div>
                <h3 className="text-2xl font-display font-bold tabular-nums">
                  Lv.{fmtNum(state.profile.level, lang)} / 365+
                </h3>
              </div>
              <div className="text-sm font-bold text-[#d4a84b] tabular-nums">{progressTo365}%</div>
            </div>
            <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#7c5cff] via-[#d4a84b] to-[#f0abfc] transition-all"
                style={{ width: `${progressTo365}%` }}
              />
            </div>
          </section>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ASCENSION_MILESTONES_365.map((m) => {
              const reached = state.profile.level >= m.level;
              return (
                <div
                  key={m.level}
                  className={`${cCls} p-3.5 space-y-1 ${reached ? '' : 'opacity-55'}`}
                  style={{ borderColor: reached ? `${m.color}88` : undefined }}
                >
                  <div className="flex items-center justify-between text-xs font-bold tabular-nums" style={{ color: m.color }}>
                    <span>Lv.{m.level}</span>
                    {reached && <Flame className="w-3.5 h-3.5" />}
                  </div>
                  <div className="text-sm font-bold">{m.title[lang]}</div>
                  <div className="text-[11px] text-[var(--shadow-muted)] leading-snug">{m.reward[lang]}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
