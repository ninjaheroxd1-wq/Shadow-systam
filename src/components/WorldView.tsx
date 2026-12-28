import React, { useMemo, useState } from 'react';
import { Compass, Lock, MapPin, MessageCircle, Search, Users } from 'lucide-react';
import { SHADOW_ART } from '../data/assets';
import { CITY_TIERS } from '../data/cities32';
import { YEAR_SEASONS } from '../data/isekaiWorld';
import { getLevelCurveBracket } from '../data/rpg';
import { UI, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import { playTone } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import type { IsekaiCityTier } from '../types/shadow';
import { CityTourModal } from './CityTourModal';

export const WorldView: React.FC = () => {
  const {
    state,
    effectiveSeason,
    visitRegion,
    chooseDialogue,
    updateSettings,
    showToast,
  } = useShadow();
  const lang = state.settings.language;

  const [selectedCityId, setSelectedCityId] = useState(state.activeCityId || state.isekaiCities[0].id);
  const [tierFilter, setTierFilter] = useState<'all' | IsekaiCityTier>('all');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedRegionId, setSelectedRegionId] = useState(state.regions[0].id);
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [dialogueReply, setDialogueReply] = useState<string>('');
  const [tourCityId, setTourCityId] = useState<string | null>(null);

  const seasonMeta = YEAR_SEASONS[effectiveSeason];
  const levelBracket = getLevelCurveBracket(state.profile.level);
  const selectedCity = state.isekaiCities.find((c) => c.id === selectedCityId) || state.isekaiCities[0];
  const cityUnlocked = state.profile.level >= selectedCity.requiredLevel;
  const totalFollowers = state.isekaiCities.reduce((s, c) => s + c.followers, 0);
  const unlockedCitiesCount = state.isekaiCities.filter((c) => state.profile.level >= c.requiredLevel).length;

  const visibleCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    return state.isekaiCities.filter((c) => {
      if (tierFilter !== 'all' && c.tier !== tierFilter) return false;
      if (!q) return true;
      return `${c.name.ar} ${c.name.en} ${c.characterRef.ar} ${c.characterRef.en} ${c.regionLabel.ar} ${c.regionLabel.en}`
        .toLowerCase()
        .includes(q);
    });
  }, [cityQuery, state.isekaiCities, tierFilter]);

  const completedQuests = state.quests.filter((q) => q.status === 'completed').length;
  const region = state.regions.find((r) => r.id === selectedRegionId) || state.regions[0];
  const isUnlocked = state.profile.level >= region.requiredLevel && completedQuests >= region.requiredQuests;
  const regionNpcs = state.npcs.filter((n) => n.regionId === region.id);
  const activeNpc = state.npcs.find((n) => n.id === activeNpcId) || null;

  const handleVisit = () => {
    if (!isUnlocked) return;
    visitRegion(region.id);
    showToast(
      lang === 'ar' ? `دخلت ${region.name.ar}` : `Entered ${region.name.en}`,
      lang === 'ar' ? '+30 XP · +20 ذهب · خامة جديدة' : '+30 XP · +20 Gold · +1 Ore'
    );
  };

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-6">
      {/* 4 Seasons by Date + 32 Isekai Cities + Total Followers */}
      <section
        className={`${cardCls} p-4 sm:p-5 space-y-3`}
        style={{
          borderColor: `${seasonMeta.color}55`,
          backgroundImage: `radial-gradient(ellipse 75% 95% at 15% 0%, ${seasonMeta.color}22, transparent 70%)`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold tabular-nums" style={{ color: seasonMeta.color }}>
              {seasonMeta.emoji} {seasonMeta.name[lang]} · {seasonMeta.monthsLabel[lang]} · {levelBracket.label[lang]} ({levelBracket.multiplierLabel})
            </div>
            <h2 className="text-lg sm:text-xl font-display font-bold mt-0.5">
              {lang === 'ar'
                ? `${state.isekaiCities.length} مدينة إيسكاي عبر Lv.1–365+`
                : `${state.isekaiCities.length} Isekai Cities · Lv.1–365+`}
            </h2>
            <p className="text-xs text-[var(--shadow-muted)] mt-0.5 tabular-nums">
              {seasonMeta.perk[lang]} · {lang === 'ar' ? `مفتوح ${unlockedCitiesCount} / ${state.isekaiCities.length}` : `Unlocked ${unlockedCitiesCount} / ${state.isekaiCities.length}`}
            </p>
          </div>
          <div className="text-end">
            <div className="text-[11px] text-[var(--shadow-muted)] flex items-center justify-end gap-1">
              <Users className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'إجمالي المتابعين' : 'Total Followers'}</span>
            </div>
            <div className="text-xl font-display font-bold tabular-nums" style={{ color: seasonMeta.color }}>
              {fmtNum(totalFollowers, lang)}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'auto' as const, label: lang === 'ar' ? '📅 تلقائي بالتاريخ' : '📅 Auto by Date' },
            { id: 'winter' as const, label: lang === 'ar' ? '❄️ شتاء' : '❄️ Winter' },
            { id: 'spring' as const, label: lang === 'ar' ? '🌸 ربيع' : '🌸 Spring' },
            { id: 'summer' as const, label: lang === 'ar' ? '☀️ صيف' : '☀️ Summer' },
            { id: 'autumn' as const, label: lang === 'ar' ? '🍂 خريف' : '🍂 Autumn' },
          ]).map((s) => (
            <button
              key={s.id}
              onClick={() => {
                updateSettings({ seasonMode: s.id });
                playTone('seasonShift', state.settings.soundEnabled);
                triggerHaptic('soft', state.settings.hapticsEnabled);
              }}
              className={`min-h-[38px] px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                state.settings.seasonMode === s.id
                  ? 'border-white/40 bg-white/15 font-semibold text-white'
                  : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* Selected Isekai City Showcase */}
      <section className={`${cardCls} overflow-hidden`}>
        <div className="grid md:grid-cols-5">
          <div className="md:col-span-2 relative min-h-[220px] bg-black/50">
            <img
              src={selectedCity.imageUrl}
              alt={selectedCity.name[lang]}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover object-center ${cityUnlocked ? 'opacity-90' : 'grayscale opacity-40'}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-transparent to-black/25" />
            <div className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md text-[11px] font-semibold text-white tabular-nums">
              {selectedCity.characterRef[lang]} · Lv.{selectedCity.requiredLevel}+
            </div>
          </div>
          <div className="md:col-span-3 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-semibold" style={{ color: selectedCity.accentColor }}>
                {selectedCity.regionLabel[lang]} · {selectedCity.weatherBySeason[effectiveSeason][lang]}
              </div>
              <h3 className="text-2xl font-display font-bold mt-1">{selectedCity.name[lang]}</h3>
              <p className="text-sm text-[var(--shadow-muted)] mt-2 leading-relaxed">{selectedCity.description[lang]}</p>
              <div className="text-xs mt-3 flex flex-wrap gap-x-4 gap-y-1 tabular-nums text-[var(--shadow-text)]/85">
                <span>👥 {fmtNum(selectedCity.followers, lang)} {lang === 'ar' ? 'متابع' : 'followers'}</span>
                <span>✨ {selectedCity.seasonalPerk[lang]}</span>
                <span>🖼️ {selectedCity.tourImages?.length || 4} {lang === 'ar' ? 'مشاهد جولة' : 'tour scenes'}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--shadow-border)]">
              <div className="flex flex-wrap items-center gap-2">
                {cityUnlocked ? (
                  <button
                    onClick={() => setTourCityId(selectedCity.id)}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 text-xs font-bold rounded-xl text-white hover:opacity-90"
                    style={{ backgroundColor: selectedCity.accentColor }}
                  >
                    <Compass className="w-4 h-4" />
                    <span>
                      {state.activeCityId === selectedCity.id
                        ? lang === 'ar' ? 'جولة داخل المدينة (+35 متابع)' : 'Tour City Again (+35 Followers)'
                        : lang === 'ar' ? 'دخول واستكشاف المدينة (+35)' : 'Enter City Tour (+35 Followers)'}
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={() => setTourCityId(selectedCity.id)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 text-xs font-semibold rounded-xl border border-amber-400/50 text-amber-300 hover:bg-amber-500/10"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'ar' ? `معاينة البوابة (تُفتح Lv.${selectedCity.requiredLevel})` : `Preview Gate (Lv.${selectedCity.requiredLevel})`}
                    </span>
                  </button>
                )}
              </div>
              <span className="text-[11px] text-[var(--shadow-muted)] tabular-nums">
                {lang === 'ar' ? `الزيارات: ${selectedCity.visits} · Lv.${state.profile.level}/365+` : `Visits: ${selectedCity.visits} · Lv.${state.profile.level}/365+`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tier Filter Tabs + City Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setTierFilter('all')}
            className={`shrink-0 min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
              tierFilter === 'all'
                ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] text-white'
                : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
            }`}
          >
            {lang === 'ar' ? `الكل (${state.isekaiCities.length})` : `All (${state.isekaiCities.length})`}
          </button>
          {CITY_TIERS.map((tier) => {
            const count = state.isekaiCities.filter((c) => c.tier === tier.id).length;
            const active = tierFilter === tier.id;
            return (
              <button
                key={tier.id}
                onClick={() => setTierFilter(tier.id)}
                className={`shrink-0 min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors tabular-nums ${
                  active ? 'text-white bg-white/10' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)] hover:text-white'
                }`}
                style={active ? { borderColor: tier.color, color: tier.color } : undefined}
              >
                {tier.label[lang]} ({count}) · {tier.range}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-[var(--shadow-muted)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            value={cityQuery}
            onChange={(e) => setCityQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'ابحث عن مدينة أو شخصية...' : 'Search city or character...'}
            className="min-h-[44px] w-full ps-9 pe-3 text-xs bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-xl"
          />
        </div>
      </div>

      {/* 32 Cities Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {visibleCities.map((c) => {
          const unlocked = state.profile.level >= c.requiredLevel;
          const active = c.id === state.activeCityId;
          const selected = c.id === selectedCity.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCityId(c.id)}
              className={`${cardCls} overflow-hidden text-start transition-all ${selected ? 'scale-[1.01]' : 'opacity-90 hover:opacity-100'}`}
              style={selected ? { borderColor: c.accentColor, boxShadow: `0 0 0 1px ${c.accentColor}` } : undefined}
            >
              <div className="relative h-28 bg-black/50">
                <img
                  src={c.imageUrl}
                  alt={c.name[lang]}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${unlocked ? '' : 'grayscale opacity-45'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/25 to-transparent" />
                {!unlocked && <Lock className="w-3.5 h-3.5 text-white/80 absolute top-2 end-2" />}
                {active && (
                  <span className="absolute top-2 start-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/75" style={{ color: c.accentColor }}>
                    {lang === 'ar' ? 'نشطة' : 'ACTIVE'}
                  </span>
                )}
              </div>
              <div className="p-2.5 space-y-0.5">
                <div className="text-xs font-bold truncate">{c.name[lang]}</div>
                <div className="text-[10px] text-[var(--shadow-muted)] truncate tabular-nums">
                  {c.characterRef[lang]} · Lv.{c.requiredLevel} · {fmtNum(c.followers, lang)}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Existing Interactive Open World Lore Map */}
      <section className={`${cardCls} overflow-hidden`}>
        <div className="relative aspect-[16/9] min-h-[300px] max-h-[480px] bg-[#06060d] overflow-hidden">
          <img
            src={SHADOW_ART.midnightKeep}
            alt="Shadow Realm Map"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(8,8,14,0.88)_100%)]" />

          {/* Connecting Lore Routes */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            <line x1="48" y1="52" x2="22" y2="34" stroke="rgba(124,92,255,0.45)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
            <line x1="48" y1="52" x2="74" y2="66" stroke="rgba(124,92,255,0.45)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
            <line x1="48" y1="52" x2="34" y2="74" stroke="rgba(212,168,75,0.45)" strokeWidth="0.35" />
            <line x1="48" y1="52" x2="68" y2="26" stroke="rgba(124,92,255,0.45)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
            <line x1="68" y1="26" x2="84" y2="44" stroke="rgba(217,70,98,0.45)" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
            <line x1="34" y1="74" x2="15" y2="66" stroke="rgba(148,138,194,0.3)" strokeWidth="0.35" strokeDasharray="1 1.5" />
          </svg>

          {/* Clickable Region Nodes */}
          {state.regions.map((r) => {
            const unlocked = state.profile.level >= r.requiredLevel && completedQuests >= r.requiredQuests;
            const selected = r.id === region.id;
            return (
              <button
                key={r.id}
                onClick={() => {
                  setSelectedRegionId(r.id);
                  setActiveNpcId(null);
                  setDialogueReply('');
                }}
                style={{ left: `${r.x}%`, top: `${r.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center gap-1 focus:outline-none"
              >
                <span
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 transition-transform ${
                    selected
                      ? 'scale-115 border-[#d4a84b] bg-[var(--shadow-accent)] text-white shadow-lg shadow-[var(--shadow-accent)]/40'
                      : unlocked
                      ? 'border-white/40 bg-black/75 text-white hover:scale-110'
                      : 'border-white/15 bg-black/80 text-white/40'
                  }`}
                >
                  {unlocked ? <MapPin className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </span>
                <span className="text-[10px] sm:text-[11px] font-medium text-white bg-black/70 px-1.5 py-0.5 rounded whitespace-nowrap">
                  {r.name[lang]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Region Panel */}
        <div className="grid md:grid-cols-5 border-t border-[var(--shadow-border)]">
          <div className="md:col-span-2 relative min-h-[190px]">
            <img src={region.imageUrl} alt={region.name[lang]} className={`w-full h-full object-cover ${isUnlocked ? 'opacity-80' : 'grayscale opacity-35'}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-transparent to-transparent" />
          </div>
          <div className="md:col-span-3 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs text-[#d4a84b] capitalize">
                {region.type} · {UI.rarity[region.rarity][lang]} · {lang === 'ar' ? `الزيارات: ${region.visits}` : `Visits: ${region.visits}`}
              </div>
              <h3 className="text-2xl font-display font-bold mt-1">{region.name[lang]}</h3>
              <p className="text-sm text-[var(--shadow-muted)] mt-2 leading-relaxed">{region.description[lang]}</p>
              <div className="text-xs text-[var(--shadow-muted)] mt-3">
                {lang === 'ar' ? 'المكافآت المحتملة:' : 'Region loot:'} {region.loot.join(' · ')}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--shadow-border)]">
              {isUnlocked ? (
                <button
                  onClick={handleVisit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white hover:opacity-90"
                >
                  <Compass className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'استكشاف المنطقة (+30 XP)' : 'Explore Region (+30 XP)'}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                  <Lock className="w-3.5 h-3.5" />
                  {lang === 'ar'
                    ? `يتطلب مستوى ${region.requiredLevel} و ${region.requiredQuests} مهام مكتملة`
                    : `Requires Lv.${region.requiredLevel} and ${region.requiredQuests} completed quests`}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* NPCs & Dialogue System */}
      <section className="space-y-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-[var(--shadow-accent)]" />
          <span>{lang === 'ar' ? 'الشخصيات والحوارات التفاعلية' : 'Characters & Dialogue Trees'}</span>
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {(regionNpcs.length ? regionNpcs : state.npcs).map((npc) => (
            <button
              key={npc.id}
              onClick={() => {
                setActiveNpcId(npc.id);
                setDialogueReply(npc.greeting[lang]);
              }}
              className={`${cardCls} overflow-hidden text-start hover:border-[var(--shadow-accent)] transition-colors ${activeNpcId === npc.id ? 'border-[var(--shadow-accent)]' : ''}`}
            >
              <div className="relative h-40">
                <img src={npc.avatarUrl} alt={npc.name[lang]} className="w-full h-full object-cover object-top opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] to-transparent" />
              </div>
              <div className="p-4">
                <div className="text-xs text-[#d4a84b]">
                  {npc.role[lang]} · {lang === 'ar' ? `العلاقة ${npc.relationship}%` : `Bond ${npc.relationship}%`}
                </div>
                <div className="font-bold text-sm mt-0.5">{npc.name[lang]}</div>
                <p className="text-xs text-[var(--shadow-muted)] mt-1 line-clamp-2">{npc.story[lang]}</p>
              </div>
            </button>
          ))}
        </div>

        {activeNpc && (
          <div className={`${cardCls} p-5 space-y-4 border-[var(--shadow-accent)]/50`}>
            <div className="flex items-start gap-4">
              <img src={activeNpc.avatarUrl} alt={activeNpc.name[lang]} className="w-16 h-16 rounded-xl object-cover object-top shrink-0" />
              <div>
                <div className="text-sm font-bold">{activeNpc.name[lang]}</div>
                <p className="text-sm text-[var(--shadow-text)]/90 mt-1 leading-relaxed">
                  “{dialogueReply || activeNpc.greeting[lang]}”
                </p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {activeNpc.choices.map((ch) => (
                <button
                  key={ch.id}
                  onClick={() => {
                    const res = chooseDialogue(activeNpc.id, ch.id);
                    setDialogueReply(res.reply);
                  }}
                  className="text-start px-3.5 py-2.5 text-xs rounded-lg border border-[var(--shadow-border)] hover:border-[var(--shadow-accent)] hover:bg-[var(--shadow-accent-soft)] transition-colors"
                >
                  {ch.label[lang]}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {tourCityId && (() => {
        const tc = state.isekaiCities.find((c) => c.id === tourCityId);
        if (!tc) return null;
        return (
          <CityTourModal
            city={tc}
            unlocked={state.profile.level >= tc.requiredLevel}
            onClose={() => setTourCityId(null)}
          />
        );
      })()}
    </div>
  );
};
