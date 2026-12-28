import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Dumbbell,
  Edit3,
  Heart,
  Monitor,
  Swords,
} from 'lucide-react';
import { ALL_ARTWORK_FILES, IMG } from '../data/assets';
import {
  ISEKAI_SPOTLIGHTS,
  MOON_COLLECTIONS,
  getRankTier,
} from '../data/rpg';
import {
  ANIME_ALLIES,
  YEAR_SEASONS,
  getAllyAdvice,
} from '../data/isekaiWorld';
import { UI, fmtDate, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import { playTone } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import { buildPerformanceReport, detectScheduleConflicts } from '../utils/engine';

const SKY_LABELS = {
  dawn: { emoji: '🌅', ar: 'فجر الحماس', en: 'Dawn Rise' },
  day: { emoji: '🌇', ar: 'نهار الإنجاز', en: 'Daylight' },
  sunset: { emoji: '🌆', ar: 'غسق التخطيط', en: 'Sunset' },
  night: { emoji: '🌉', ar: 'ليل السكون', en: 'Night' },
};

export const DashboardView: React.FC = () => {
  const {
    state,
    effectiveTimeOfDay,
    effectiveSeason,
    setActiveNav,
    completeQuest,
    updateProfile,
    updateSettings,
    useRestDay,
    damageBoss,
    xpModifierSummary,
    undoLastQuestAction,
    toggleLiteMode,
    showToast,
  } = useShadow();
  const lang = state.settings.language;
  const { profile } = state;

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(profile.username);

  const report = useMemo(() => buildPerformanceReport(state, lang), [state, lang]);
  const conflicts = useMemo(
    () => detectScheduleConflicts(state.quests, state.calendarEvents),
    [state.quests, state.calendarEvents]
  );

  const activeTier = getRankTier(profile.level, profile.streakDays);
  const activeBoss = state.bosses.find((b) => b.id === state.activeBossId) || state.bosses[0];
  const activeAlly = ANIME_ALLIES.find((a) => a.id === state.activeAllyId) || ANIME_ALLIES[0];
  const activeCity = state.isekaiCities.find((c) => c.id === state.activeCityId) || state.isekaiCities[0];
  const seasonMeta = YEAR_SEASONS[effectiveSeason];
  const allyAdvice = getAllyAdvice(activeAlly, effectiveSeason);
  const activeArc = (state.arcs || []).find((a) => a.status === 'active');
  const defeatedBosses = state.bosses.filter((b) => b.defeated).length;
  const activeQuests = state.quests
    .filter((q) => q.status === 'active')
    .slice(0, xpModifierSummary.isLite ? 3 : 4);
  const xpPct = Math.min(100, Math.round((profile.xp / Math.max(1, profile.xpToNext)) * 100));
  const bossPct = Math.round((activeBoss.hp / Math.max(1, activeBoss.maxHp)) * 100);
  const sky = SKY_LABELS[effectiveTimeOfDay];

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  const saveProfile = () => {
    if (nameInput.trim()) updateProfile({ username: nameInput.trim() });
    setEditingProfile(false);
  };

  return (
    <div className="space-y-5">
      {/* Dynamic Time-of-Day + 50-Rank Anime Hero Card */}
      <section
        className={`${cardCls} overflow-hidden relative`}
        style={{ borderColor: `${activeTier.color}55` }}
      >
        <div className="relative h-56 sm:h-64 overflow-hidden">
          <img
            src={profile.bannerUrl}
            alt="Hero artwork"
            className="w-full h-full object-cover object-center opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-[var(--shadow-surface)]/45 to-black/25" />

          {/* Mobile + Desktop Time-of-Day Sky Switcher */}
          <div className="absolute top-3 start-3 flex items-center gap-1 bg-black/55 backdrop-blur-md border border-white/15 rounded-xl px-2 py-1 text-xs">
            <span>{sky.emoji}</span>
            <span className="text-white font-medium hidden sm:inline">{sky[lang]}</span>
            <span className="text-white/30 mx-0.5">|</span>
            {([
              { id: 'auto' as const, l: '🕒' },
              { id: 'dawn' as const, l: '🌅' },
              { id: 'day' as const, l: '🌇' },
              { id: 'sunset' as const, l: '🌆' },
              { id: 'night' as const, l: '🌉' },
            ]).map((tm) => (
              <button
                key={tm.id}
                onClick={() => updateSettings({ timeOfDayMode: tm.id })}
                className={`w-6 h-6 rounded-md text-[11px] flex items-center justify-center ${
                  state.settings.timeOfDayMode === tm.id ? 'bg-white/25' : 'opacity-65 hover:opacity-100'
                }`}
              >
                {tm.l}
              </button>
            ))}
          </div>

          <button
            onClick={() => setEditingProfile((v) => !v)}
            className="absolute top-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-black/55 backdrop-blur-md border border-white/15 rounded-xl text-white hover:bg-black/75"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'تعديل' : 'Edit'}</span>
          </button>

          <div className="absolute bottom-4 inset-x-4 sm:inset-x-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex items-end gap-3.5 min-w-0">
              <img
                src={profile.avatarUrl}
                alt={profile.username}
                className="w-18 h-18 sm:w-24 sm:h-24 rounded-2xl object-cover shadow-xl shrink-0 bg-black border-2"
                style={{ borderColor: activeTier.color }}
              />
              <div className="min-w-0 pb-0.5">
                <div className="text-xs font-bold truncate" style={{ color: activeTier.color }}>
                  {activeTier.emoji} {activeTier.name[lang]} · #{activeTier.tier}/50
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-white truncate">
                  {profile.username}
                </h2>
                <div className="text-xs text-white/80 tabular-nums">
                  Lv.{fmtNum(profile.level, lang)} · {fmtNum(profile.gold, lang)} {UI.gold[lang]} · 🔥 {profile.streakDays}d
                </div>
              </div>
            </div>

            <div className="w-full sm:w-60 shrink-0">
              <div className="flex justify-between text-[11px] text-white/80 mb-1 tabular-nums">
                <span>{UI.xp[lang]}</span>
                <span>
                  {fmtNum(profile.xp, lang)} / {fmtNum(profile.xpToNext, lang)} ({xpPct}%)
                </span>
              </div>
              <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full transition-all duration-500"
                  style={{ width: `${xpPct}%`, backgroundColor: activeTier.color }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Profile Customizer */}
        {editingProfile && (
          <div className="p-4 border-t border-[var(--shadow-border)] bg-[var(--shadow-elevated)] space-y-3">
            <div className="flex gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="flex-1 px-3 py-2 text-sm bg-black/25 border border-[var(--shadow-border)] rounded-lg"
              />
              <button onClick={saveProfile} className="px-4 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">
                {UI.save[lang]}
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {ALL_ARTWORK_FILES.slice(0, 20).map((f) => {
                const url = IMG(f);
                return (
                  <button
                    key={f}
                    onClick={() => updateProfile({ avatarUrl: url })}
                    className={`shrink-0 rounded-lg overflow-hidden border-2 ${profile.avatarUrl === url ? 'border-[var(--shadow-accent)]' : 'border-transparent'}`}
                  >
                    <img src={url} alt="" className="w-11 h-11 object-cover" />
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--shadow-muted)]">
              <span>{fmtDate(profile.createdAt, lang)}</span>
              <button
                onClick={useRestDay}
                disabled={profile.restDaysRemaining <= 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-400 disabled:opacity-40"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? `يوم راحة (${profile.restDaysRemaining})` : `Rest Day (${profile.restDaysRemaining})`}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Instant Dual Timer Strip (Computer 60/20 + Workout 1m/2s) */}
      <section className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setActiveNav('focus')}
          className={`${cardCls} p-3.5 flex items-center gap-3 text-start hover:border-sky-400 transition-colors`}
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
            <Monitor className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{lang === 'ar' ? 'كمبيوتر 60د / 20د' : 'PC 60m / 20m'}</div>
            <div className="text-[11px] text-[var(--shadow-muted)] truncate">{lang === 'ar' ? 'ساعة عمل ثم راحة' : 'Auto 20m break'}</div>
          </div>
        </button>

        <button
          onClick={() => setActiveNav('focus')}
          className={`${cardCls} p-3.5 flex items-center gap-3 text-start hover:border-orange-400 transition-colors`}
        >
          <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-300 flex items-center justify-center shrink-0">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{lang === 'ar' ? 'تمرين 1د / 2ث' : 'Workout 1m / 2s'}</div>
            <div className="text-[11px] text-[var(--shadow-muted)] truncate">{state.workoutRoundsDone} {lang === 'ar' ? 'جولة مكتملة' : 'rounds'}</div>
          </div>
        </button>
      </section>

      {/* Instant Lite Mode / XP Modifiers / Active Arc / Quick Undo Strip */}
      <section className={`${cardCls} px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          <span className={`font-bold ${xpModifierSummary.netPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {xpModifierSummary.netPct >= 0 ? `+${xpModifierSummary.netPct}%` : `${xpModifierSummary.netPct}%`} XP
          </span>
          {activeArc && (
            <button onClick={() => setActiveNav('rpg')} className="text-[var(--shadow-muted)] hover:text-white">
              · 📖 {activeArc.title} ({activeArc.hoursInvested}h)
            </button>
          )}
          {xpModifierSummary.isLite && (
            <span className="text-emerald-300 font-semibold">
              · 🌿 {lang === 'ar' ? 'الوضع الخفيف (3 مهام أساسية)' : 'Lite Mode (3 core quests)'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {state.lastUndo && (
            <button
              onClick={undoLastQuestAction}
              className="px-2.5 py-1.5 rounded-lg border border-sky-400/40 text-sky-300 font-semibold hover:bg-sky-500/15"
            >
              ↩ {lang === 'ar' ? 'تراجع' : 'Undo'}
            </button>
          )}
          <button
            onClick={() => toggleLiteMode(3)}
            className="px-2.5 py-1.5 rounded-lg border border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white"
          >
            {xpModifierSummary.isLite ? (lang === 'ar' ? 'إنهاء الخفيف' : 'Exit Lite') : lang === 'ar' ? 'وضع خفيف 3أ' : 'Lite 3d'}
          </button>
        </div>
      </section>

      {/* Date Season + Active Isekai City + Active Anime Ally Companion */}
      <section className="grid md:grid-cols-2 gap-3">
        <button
          onClick={() => setActiveNav('rpg')}
          className={`${cardCls} p-3.5 flex items-center gap-3 text-start hover:border-white/30 transition-colors`}
          style={{ borderColor: `${activeAlly.accentColor}55` }}
        >
          <img
            src={activeAlly.imageUrl}
            alt={activeAlly.name[lang]}
            className="w-14 h-14 rounded-xl object-cover object-top shrink-0 border"
            style={{ borderColor: activeAlly.accentColor }}
          />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold truncate" style={{ color: activeAlly.accentColor }}>
              {activeAlly.moon} {activeAlly.name[lang]} · +{activeAlly.strikePower} HP
            </div>
            <p className="text-xs text-[var(--shadow-text)]/90 line-clamp-2 mt-0.5 leading-snug">
              “{allyAdvice[lang]}”
            </p>
          </div>
        </button>

        <div
          className={`${cardCls} p-3.5 flex flex-col justify-between gap-2`}
          style={{ borderColor: `${seasonMeta.color}55` }}
        >
          <div className="flex items-center justify-between gap-2">
            <button onClick={() => setActiveNav('world')} className="min-w-0 text-start">
              <div className="text-[11px] font-semibold truncate" style={{ color: seasonMeta.color }}>
                {seasonMeta.emoji} {seasonMeta.name[lang]} · {activeCity.weatherBySeason[effectiveSeason][lang]}
              </div>
              <div className="text-xs font-bold truncate mt-0.5">
                {activeCity.name[lang]} · {fmtNum(activeCity.followers, lang)} {lang === 'ar' ? 'متابع' : 'followers'}
              </div>
            </button>
            <div className="flex items-center gap-0.5 shrink-0">
              {([
                { id: 'auto' as const, l: '📅' },
                { id: 'winter' as const, l: '❄️' },
                { id: 'spring' as const, l: '🌸' },
                { id: 'summer' as const, l: '☀️' },
                { id: 'autumn' as const, l: '🍂' },
              ]).map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    updateSettings({ seasonMode: s.id });
                    playTone('seasonShift', state.settings.soundEnabled);
                    triggerHaptic('soft', state.settings.hapticsEnabled);
                  }}
                  className={`w-7 h-7 rounded-md text-xs flex items-center justify-center ${
                    state.settings.seasonMode === s.id ? 'bg-white/20' : 'opacity-55 hover:opacity-100'
                  }`}
                  title={s.id}
                >
                  {s.l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Boss Raid + Dungeon Progress Banner */}
      <section
        className={`${cardCls} overflow-hidden relative`}
        style={{ borderColor: `${activeBoss.accentColor}66` }}
      >
        <div className="relative h-44 sm:h-48 overflow-hidden">
          <img src={activeBoss.imageUrl} alt={activeBoss.name[lang]} className="w-full h-full object-cover object-top opacity-65" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
          <div className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-black/65 text-[11px] font-semibold text-white">
            {activeBoss.moonEmoji} {defeatedBosses}/5 {lang === 'ar' ? 'بوسات' : 'Bosses'} · {lang === 'ar' ? `دانجن طابق ${state.dungeonFloor}` : `Dungeon F${state.dungeonFloor}`}
          </div>
          <div className="absolute bottom-3 inset-x-4 space-y-2">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold truncate" style={{ color: activeBoss.accentColor }}>
                  {activeBoss.characterRef} · +{activeBoss.rewardXp} XP
                </div>
                <h3 className="text-lg sm:text-xl font-display font-bold text-white truncate">{activeBoss.name[lang]}</h3>
              </div>
              <div className="flex gap-2 shrink-0">
                {!activeBoss.defeated && (
                  <button
                    onClick={() => damageBoss(25, 'Quick raid')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg text-white active:scale-95"
                    style={{ backgroundColor: activeBoss.accentColor }}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>-25 HP</span>
                  </button>
                )}
                <button
                  onClick={() => setActiveNav('rpg')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/15 text-white hover:bg-white/25"
                >
                  {lang === 'ar' ? 'دخول الساحة' : 'Open RPG'}
                </button>
              </div>
            </div>
            <div className="h-2.5 bg-black/60 rounded-full overflow-hidden border border-white/15">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${bossPct}%`, backgroundColor: activeBoss.defeated ? '#2ea87e' : activeBoss.accentColor }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Conflict Notice */}
      {conflicts.length > 0 && (
        <div className={`${cardCls} p-3.5 border-amber-500/35 bg-amber-500/10 flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-2 text-xs text-amber-200 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span className="truncate">{conflicts[0].aTitle} × {conflicts[0].bTitle}</span>
          </div>
          <button onClick={() => setActiveNav('planner')} className="text-xs font-semibold text-amber-300 shrink-0 underline">
            {lang === 'ar' ? 'إصلاح' : 'Fix'}
          </button>
        </div>
      )}

      {/* Diverse Isekai Anime Legends Carousel (NOT just Shadow!) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">{lang === 'ar' ? 'أبطال الأنمي وإيسكاي' : 'Isekai & Anime Legends'}</h3>
          <button onClick={() => setActiveNav('gallery')} className="text-xs text-[var(--shadow-accent)] hover:underline">
            {lang === 'ar' ? `كل الصور (${ALL_ARTWORK_FILES.length})` : `All Art (${ALL_ARTWORK_FILES.length})`}
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
          {ISEKAI_SPOTLIGHTS.map((ch) => (
            <button
              key={ch.id}
              onClick={() => {
                updateProfile({ avatarUrl: ch.imageUrl });
                showToast(lang === 'ar' ? `أفاتار جديد: ${ch.name}` : `Avatar: ${ch.name}`);
              }}
              className={`snap-start shrink-0 w-32 sm:w-36 ${cardCls} overflow-hidden text-start hover:border-white/40 transition-colors`}
            >
              <div className="relative h-32">
                <img src={ch.imageUrl} alt={ch.name} loading="lazy" className="w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <span className="absolute top-1.5 end-1.5 text-sm">{ch.moon}</span>
                <div className="absolute bottom-2 inset-x-2">
                  <div className="text-[11px] font-bold text-white truncate">{ch.name}</div>
                  <div className="text-[10px] truncate" style={{ color: ch.accent }}>{ch.role[lang]}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Today's Quests + Compact Motivation Feed */}
      <div className="grid lg:grid-cols-2 gap-5">
        <section className={`${cardCls} p-4 sm:p-5`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm">{lang === 'ar' ? 'مهام اليوم (تضرب البوس!)' : "Today's Quests (Strike Boss!)"}</h3>
            <button onClick={() => setActiveNav('quests')} className="text-xs text-[var(--shadow-accent)] inline-flex items-center gap-0.5">
              <span>{UI.all[lang]}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[var(--shadow-border)]">
            {activeQuests.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--shadow-muted)]">
                {lang === 'ar' ? 'أنجزت كل مهامك النشطة!' : 'All active quests cleared!'}
              </p>
            ) : (
              activeQuests.map((q) => (
                <div key={q.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{q.title}</div>
                    <div className="text-[11px] text-[var(--shadow-muted)] tabular-nums">
                      -{Math.max(25, q.difficulty * 22)} HP · +{q.xpReward} XP
                    </div>
                  </div>
                  <button
                    onClick={() => completeQuest(q.id)}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--shadow-accent-soft)] text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent)] hover:text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{UI.complete[lang]}</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Moon-Phase Visual Collections Strip */}
        <section className={`${cardCls} p-4 sm:p-5 space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm">{lang === 'ar' ? 'مجموعات السماء والقمر' : 'Sky & Moon Collections'}</h3>
            <span className="text-xs font-mono-num" style={{ color: activeTier.color }}>{report.overallScore}/100</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {MOON_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                onClick={() => setActiveNav('rpg')}
                className="relative h-24 rounded-xl overflow-hidden border border-[var(--shadow-border)] hover:border-white/40 text-start"
              >
                <img src={col.images[0]} alt={col.title[lang]} loading="lazy" className="w-full h-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-2 inset-x-2">
                  <div className="text-xs">{col.emoji}</div>
                  <div className="text-[11px] font-bold text-white truncate">{col.title[lang]}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
