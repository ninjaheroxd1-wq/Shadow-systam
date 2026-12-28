import React, { useState } from 'react';
import { Flame, RotateCcw, Shield, Sparkles, Swords, Trophy } from 'lucide-react';
import {
  ISEKAI_SPOTLIGHTS,
  MOON_COLLECTIONS,
  RANK_TIERS_50,
  getDungeonFloorArt,
  getLevelCurveBracket,
  getRankTier,
} from '../data/rpg';
import { ANIME_ALLIES } from '../data/isekaiWorld';
import { UI, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import {
  AlliesRosterPanel,
  AnimeWatchlistPanel,
  ChallengesAndCardPanel,
  GachaSummonPanel,
} from './OtakuHubPanel';
import { SystemsSuiteView } from './SystemsSuiteView';

type RpgTab = 'bosses' | 'allies' | 'systems' | 'gacha' | 'anime' | 'challenges' | 'dungeon' | 'ranks' | 'collections';

export const RpgHubView: React.FC = () => {
  const {
    state,
    selectActiveBoss,
    damageBoss,
    reviveBoss,
    clearDungeonFloor,
    completeQuest,
    updateProfile,
    showToast,
  } = useShadow();
  const lang = state.settings.language;

  const [tab, setTab] = useState<RpgTab>('bosses');
  const [selectedMoonId, setSelectedMoonId] = useState(MOON_COLLECTIONS[0].id);

  // Interactive level-scaled Dungeon encounter
  const floor = state.dungeonFloor;
  const maxFloorHp = 80 + floor * 45;
  const [floorHp, setFloorHp] = useState<number>(maxFloorHp);
  const [lastHitText, setLastHitText] = useState<string>('');

  const activeTier = getRankTier(state.profile.level, state.profile.streakDays);
  const levelBracket = getLevelCurveBracket(state.profile.level);
  const comboCharge = Math.max(0, Math.min(100, state.allyComboGauge?.charge || 0));
  const nextTier = RANK_TIERS_50[Math.min(49, activeTier.tier)];
  const activeBoss = state.bosses.find((b) => b.id === state.activeBossId) || state.bosses[0];
  const activeAlly = ANIME_ALLIES.find((a) => a.id === state.activeAllyId) || ANIME_ALLIES[0];
  const defeatedCount = state.bosses.filter((b) => b.defeated).length;
  const activeQuests = state.quests.filter((q) => q.status === 'active').slice(0, 3);
  const equippedPower = state.inventory.filter((i) => i.equipped).reduce((s, i) => s + i.power, 0);
  const tapDamage = Math.max(
    18,
    Math.round(14 + state.profile.level * 4 + equippedPower * 0.25 + activeAlly.strikePower * 0.35)
  );

  const strikeDungeon = () => {
    const crit = Math.random() > 0.72;
    const dmg = crit ? Math.round(tapDamage * 1.7) : tapDamage;
    const next = Math.max(0, floorHp - dmg);
    setLastHitText(crit ? `CRIT -${dmg}!` : `-${dmg}`);
    window.setTimeout(() => setLastHitText(''), 550);
    if (next <= 0) {
      clearDungeonFloor(floor);
      const nextMax = 80 + (floor + 1) * 45;
      setFloorHp(nextMax);
    } else {
      setFloorHp(next);
    }
  };

  const selectedMoon = MOON_COLLECTIONS.find((c) => c.id === selectedMoonId) || MOON_COLLECTIONS[0];
  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-6">
      {/* 50-Rank Hero Banner */}
      <section
        className={`${cardCls} p-4 sm:p-5 relative overflow-hidden`}
        style={{
          borderColor: `${activeTier.color}66`,
          backgroundImage: `radial-gradient(ellipse 80% 100% at 15% 0%, ${activeTier.color}28, transparent 70%)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold shadow-lg shrink-0 border-2"
              style={{
                borderColor: activeTier.color,
                backgroundColor: `${activeTier.color}22`,
              }}
            >
              {activeTier.emoji}
            </div>
            <div>
              <div className="text-[11px] text-[var(--shadow-muted)] tabular-nums">
                {lang === 'ar'
                  ? `رتبة ${activeTier.tier}/50 · Lv.${state.profile.level} · ${levelBracket.label.ar} (${levelBracket.multiplierLabel})`
                  : `Tier ${activeTier.tier}/50 · Lv.${state.profile.level} · ${levelBracket.label.en} (${levelBracket.multiplierLabel})`}
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-bold" style={{ color: activeTier.color }}>
                {activeTier.name[lang]}
              </h2>
              <div className="text-xs text-[var(--shadow-muted)] mt-0.5 tabular-nums">
                {lang === 'ar'
                  ? `البوسات: ${defeatedCount}/5 · الطابق: ${floor} · قوة الضربة: ${tapDamage} · الكومبو: ${comboCharge}%`
                  : `Bosses: ${defeatedCount}/5 · Floor: ${floor} · ATK: ${tapDamage} · Combo: ${comboCharge}%`}
              </div>
            </div>
          </div>

          <div className="text-end text-xs">
            <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'اللون القادم' : 'Next Rank'}</div>
            <div className="font-semibold" style={{ color: nextTier.color }}>
              {nextTier.emoji} {nextTier.name[lang]}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {([
          { id: 'bosses', label: lang === 'ar' ? '⚔️ البوسات الخمسة' : '⚔️ 5 Bosses' },
          { id: 'allies', label: lang === 'ar' ? `🤝 الحليف النشط (${ANIME_ALLIES.length})` : `🤝 Allies (${ANIME_ALLIES.length})` },
          { id: 'systems', label: lang === 'ar' ? '🛡️ الأنظمة والـ 100 مهارة' : '🛡️ Systems & 100 Tree' },
          { id: 'gacha', label: lang === 'ar' ? '✨ غاتشا الذهب' : '✨ Gacha' },
          { id: 'anime', label: lang === 'ar' ? '📺 قائمة الأنمي' : '📺 Watchlist' },
          { id: 'challenges', label: lang === 'ar' ? '🃏 التحديات وبطاقتي' : '🃏 Challenges & Card' },
          { id: 'dungeon', label: lang === 'ar' ? '🏰 الدانجن' : '🏰 Dungeon' },
          { id: 'ranks', label: lang === 'ar' ? '🎨 50 رتبة' : '🎨 50 Ranks' },
          { id: 'collections', label: lang === 'ar' ? '🌅 مجموعات الأنمي' : '🌅 Collections' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
              tab === t.id
                ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] text-white'
                : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'allies' && <AlliesRosterPanel />}
      {tab === 'systems' && <SystemsSuiteView />}
      {tab === 'gacha' && <GachaSummonPanel />}
      {tab === 'anime' && <AnimeWatchlistPanel />}
      {tab === 'challenges' && <ChallengesAndCardPanel />}

      {/* 1. FIVE NORMAL QUEST-DRIVEN BOSSES */}
      {tab === 'bosses' && (
        <div className="space-y-5">
          {/* Active Boss Battle Card */}
          <section
            className={`${cardCls} overflow-hidden relative`}
            style={{ borderColor: `${activeBoss.accentColor}66` }}
          >
            <div className="relative h-56 sm:h-64 overflow-hidden">
              <img src={activeBoss.imageUrl} alt={activeBoss.name[lang]} className={`w-full h-full object-cover object-top ${activeBoss.defeated ? 'grayscale opacity-35' : 'opacity-75'}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-[var(--shadow-surface)]/45 to-transparent" />
              <div className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md text-xs text-white font-semibold">
                {activeBoss.moonEmoji} {activeBoss.characterRef} · Lv.{activeBoss.levelReq}+
              </div>
              <div className="absolute bottom-4 inset-x-4 sm:inset-x-6 space-y-2">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold" style={{ color: activeBoss.accentColor }}>
                      {activeBoss.title[lang]}
                    </div>
                    <h3 className="text-2xl font-display font-bold text-white">{activeBoss.name[lang]}</h3>
                  </div>
                  <div className="font-mono-num text-sm font-bold text-white">
                    {activeBoss.defeated
                      ? lang === 'ar' ? '✓ مهزوم' : '✓ DEFEATED'
                      : `${fmtNum(activeBoss.hp, lang)} / ${fmtNum(activeBoss.maxHp, lang)} HP`}
                  </div>
                </div>
                <div className="h-3 bg-black/60 rounded-full overflow-hidden border border-white/15">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.round((activeBoss.hp / activeBoss.maxHp) * 100)}%`,
                      backgroundColor: activeBoss.accentColor,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[var(--shadow-muted)]">{activeBoss.questHint[lang]}</p>
                <div className="flex gap-2">
                  {activeBoss.defeated ? (
                    <button
                      onClick={() => reviveBoss(activeBoss.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-white/25 hover:bg-white/5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'إعادة التحدي' : 'Rematch'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => damageBoss(tapDamage, 'Direct strike')}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold rounded-xl text-white hover:opacity-90 active:scale-95 transition-transform"
                      style={{ backgroundColor: activeBoss.accentColor }}
                    >
                      <Swords className="w-4 h-4" />
                      <span>{lang === 'ar' ? `ضربة (-${tapDamage} HP)` : `Strike (-${tapDamage} HP)`}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Linked Active Quests that deal HUGE damage to this boss */}
              <div className="pt-3 border-t border-[var(--shadow-border)] space-y-2">
                <div className="text-xs font-semibold text-[#d4a84b]">
                  {lang === 'ar' ? 'أنهِ إحدى مهامك لتوجيه ضربة قاضية للبوس:' : 'Complete a real quest to deal massive boss damage:'}
                </div>
                {activeQuests.length === 0 ? (
                  <div className="text-xs text-[var(--shadow-muted)]">
                    {lang === 'ar' ? 'لا توجد مهام نشطة الآن — استخدم زر الضربة أو أضف مهمة جديدة!' : 'No active quests right now — strike directly or add a quest!'}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-3 gap-2">
                    {activeQuests.map((q) => (
                      <button
                        key={q.id}
                        onClick={() => completeQuest(q.id)}
                        className="p-3 text-start rounded-xl bg-black/25 border border-[var(--shadow-border)] hover:border-[var(--shadow-accent)] transition-colors"
                      >
                        <div className="text-xs font-semibold truncate">{q.title}</div>
                        <div className="text-[11px] text-[#d4a84b] mt-1 tabular-nums">
                          -{Math.max(25, q.difficulty * 22)} HP · +{q.xpReward} XP
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* All 5 Normal Bosses Selector Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {state.bosses.map((b) => {
              const selected = b.id === activeBoss.id;
              const pct = Math.round((b.hp / b.maxHp) * 100);
              return (
                <button
                  key={b.id}
                  onClick={() => selectActiveBoss(b.id)}
                  className={`${cardCls} overflow-hidden text-start transition-all ${selected ? 'ring-2' : 'opacity-85 hover:opacity-100'}`}
                  style={selected ? { borderColor: b.accentColor, boxShadow: `0 0 0 1px ${b.accentColor}` } : undefined}
                >
                  <div className="relative h-28 overflow-hidden">
                    <img src={b.imageUrl} alt={b.name[lang]} className={`w-full h-full object-cover object-top ${b.defeated ? 'grayscale opacity-40' : 'opacity-80'}`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] to-transparent" />
                    <span className="absolute top-2 end-2 text-base">{b.moonEmoji}</span>
                  </div>
                  <div className="p-3 space-y-1.5">
                    <div className="text-[11px] font-semibold truncate" style={{ color: b.accentColor }}>
                      {b.characterRef} · +{b.rewardXp} XP
                    </div>
                    <div className="text-xs font-bold truncate">{b.name[lang]}</div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full" style={{ width: `${pct}%`, backgroundColor: b.defeated ? '#2ea87e' : b.accentColor }} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Diverse Isekai Anime Cast Showcase (NOT only Shadow!) */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d4a84b]" />
              <span>{lang === 'ar' ? 'أبطال عوالم إيسكاي والأنمي' : 'Isekai & Anime Legends'}</span>
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
              {ISEKAI_SPOTLIGHTS.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => {
                    updateProfile({ avatarUrl: ch.imageUrl });
                    showToast(lang === 'ar' ? `تم اختيار أفاتار ${ch.name}` : `Avatar set to ${ch.name}`);
                  }}
                  className={`snap-start shrink-0 w-36 ${cardCls} overflow-hidden text-start hover:border-white/40 transition-colors`}
                >
                  <div className="relative h-32">
                    <img src={ch.imageUrl} alt={ch.name} className="w-full h-full object-cover object-top" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                    <span className="absolute top-1.5 end-1.5 text-sm">{ch.moon}</span>
                    <div className="absolute bottom-2 inset-x-2">
                      <div className="text-xs font-bold text-white truncate">{ch.name}</div>
                      <div className="text-[10px] truncate" style={{ color: ch.accent }}>{ch.role[lang]}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 2. LEVEL-SCALED DUNGEON TOWER */}
      {tab === 'dungeon' && (
        <section className={`${cardCls} overflow-hidden`}>
          <div className="relative h-72 sm:h-80 overflow-hidden flex items-end p-5">
            <img src={getDungeonFloorArt(floor)} alt={`Floor ${floor}`} className="absolute inset-0 w-full h-full object-cover opacity-55" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/45 to-black/30" />

            {lastHitText && (
              <div className="absolute top-1/3 left-1/2 -translate-x-1/2 font-display text-4xl font-bold text-[#f2cf66] drop-shadow-2xl pointer-events-none">
                {lastHitText}
              </div>
            )}

            <div className="relative z-10 w-full space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-[#d4a84b] font-semibold">
                    {lang === 'ar' ? `دانجن متوازن مع مستواك (Lv.${state.profile.level})` : `Scaled to your level (Lv.${state.profile.level})`}
                  </div>
                  <h3 className="text-3xl font-display font-bold text-white">
                    {lang === 'ar' ? `الطابق ${floor}` : `Floor ${floor}`}
                  </h3>
                </div>
                <div className="text-sm font-mono-num font-bold text-white">
                  {floorHp} / {maxFloorHp} HP
                </div>
              </div>
              <div className="h-3 bg-black/60 rounded-full overflow-hidden border border-white/15">
                <div
                  className="h-full bg-gradient-to-r from-[#d94662] to-[#f97316] transition-all duration-150"
                  style={{ width: `${Math.round((floorHp / maxFloorHp) * 100)}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  onClick={strikeDungeon}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[var(--shadow-accent)] text-white text-sm font-bold hover:opacity-90 active:scale-95 transition-transform"
                >
                  <Swords className="w-5 h-5" />
                  <span>{lang === 'ar' ? `هاجم حارس الطابق (-${tapDamage})` : `Attack Guardian (-${tapDamage})`}</span>
                </button>
                <div className="text-xs text-white/80 tabular-nums">
                  {lang === 'ar' ? 'المكافأة:' : 'Clear loot:'} +{70 + floor * 18} XP · +{40 + floor * 12} {UI.gold[lang]} · +1 Shard
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. ALL 50 RANK COLORS LADDER */}
      {tab === 'ranks' && (
        <section className={`${cardCls} p-4 sm:p-5 space-y-4`}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#d4a84b]" />
              <span>{lang === 'ar' ? 'سُلّم الـ 50 لون: من برونز 1 إلى متخطي البشر' : '50 Rank Colors: Bronze I → Metahuman'}</span>
            </h3>
            <span className="text-xs text-[var(--shadow-muted)] tabular-nums">
              {activeTier.tier} / 50
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {RANK_TIERS_50.map((t) => {
              const reached = activeTier.tier >= t.tier;
              const current = activeTier.tier === t.tier;
              return (
                <div
                  key={t.tier}
                  className={`p-3 rounded-xl border transition-all ${current ? 'ring-2 scale-[1.02]' : reached ? 'opacity-95' : 'opacity-45'}`}
                  style={{
                    borderColor: `${t.color}88`,
                    backgroundColor: `${t.color}18`,
                  }}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-num" style={{ color: t.color }}>#{t.tier}</span>
                    <span>{t.emoji}</span>
                  </div>
                  <div className="text-xs font-bold mt-1 truncate" style={{ color: t.color }}>
                    {t.name[lang]}
                  </div>
                  <div className="text-[10px] text-[var(--shadow-muted)] mt-0.5 tabular-nums">
                    Lv.{t.minLevel} {current ? '· NOW' : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. MOON-PHASE & SKY ANIME COLLECTIONS */}
      {tab === 'collections' && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {MOON_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                onClick={() => setSelectedMoonId(col.id)}
                className={`shrink-0 px-3.5 py-2 text-xs rounded-xl border transition-colors ${
                  selectedMoonId === col.id ? 'text-white font-semibold' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
                }`}
                style={selectedMoonId === col.id ? { borderColor: col.color, backgroundColor: `${col.color}25` } : undefined}
              >
                {col.emoji} {col.title[lang]}
              </button>
            ))}
          </div>

          <section className={`${cardCls} p-4 sm:p-5 space-y-4`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold" style={{ color: selectedMoon.color }}>
                  {selectedMoon.emoji} {selectedMoon.title[lang]}
                </h3>
                <p className="text-xs text-[var(--shadow-muted)]">{selectedMoon.subtitle[lang]}</p>
              </div>
              <Flame className="w-5 h-5" style={{ color: selectedMoon.color }} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {selectedMoon.images.map((url) => (
                <button
                  key={url}
                  onClick={() => {
                    updateProfile({ bannerUrl: url });
                    showToast(lang === 'ar' ? 'تم تعيين الصورة كغلاف رئيسي!' : 'Banner artwork updated!');
                  }}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-[var(--shadow-border)] hover:border-white/50"
                >
                  <img src={url} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 to-transparent text-[10px] text-white/90 text-start opacity-0 group-hover:opacity-100 transition-opacity">
                    <Shield className="w-3 h-3 inline me-1" />
                    {lang === 'ar' ? 'استخدام كغلاف' : 'Use as Banner'}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
