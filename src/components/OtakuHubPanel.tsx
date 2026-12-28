import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Flame,
  Gift,
  MessageSquare,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Tv,
  X,
  Zap,
} from 'lucide-react';
import {
  ANIME_ALLIES,
  GACHA_POOL,
  YEAR_SEASONS,
  getAllyAdvice,
} from '../data/isekaiWorld';
import {
  getAllyBondMultiplier,
  getAllyDepthProfile,
  getBondXpForNextRank,
  getDefaultBondState,
} from '../data/allyDepth';
import { ALL_ARTWORK_FILES, IMG, SHADOW_ART } from '../data/assets';
import { getRankTier } from '../data/rpg';
import { UI, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import type { AllyDialogueChoice, AnimeEntry, GachaPullRecord, ItemRarity } from '../types/shadow';

const RARITY_COLORS: Record<ItemRarity, string> = {
  common: '#94a3b8',
  rare: '#38bdf8',
  epic: '#a855f7',
  legendary: '#f59e0b',
  mythic: '#f0abfc',
};

const cardCls = (shape: string) =>
  `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    shape === 'sharp' ? 'rounded-sm' : shape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

/* -------------------- 1. ACTIVE ANIME ALLIES ROSTER (20 LEGENDS + BOND + DIALOGUE + ULTIMATE COMBO) -------------------- */
export const AlliesRosterPanel: React.FC = () => {
  const {
    state,
    effectiveSeason,
    selectActiveAlly,
    damageBoss,
    answerAllyDialogue,
    fireAllyUltimateCombo,
  } = useShadow();
  const lang = state.settings.language;
  const activeAlly = ANIME_ALLIES.find((a) => a.id === state.activeAllyId) || ANIME_ALLIES[0];
  const depth = useMemo(() => getAllyDepthProfile(activeAlly), [activeAlly]);
  const bond = state.allyBonds?.[activeAlly.id] || getDefaultBondState(activeAlly.id);
  const bondNextXp = getBondXpForNextRank(bond.rank);
  const bondPct = bond.rank >= 10 ? 100 : Math.min(100, Math.round((bond.xp / Math.max(1, bondNextXp)) * 100));
  const bondMult = getAllyBondMultiplier(bond.rank);
  const scaledStrike = Math.round(activeAlly.strikePower * bondMult);
  const comboCharge = Math.max(0, Math.min(100, state.allyComboGauge?.charge || 0));
  const comboReady = comboCharge >= 100;

  const activeBoss = state.bosses.find((b) => b.id === state.activeBossId) || state.bosses[0];
  const seasonMeta = YEAR_SEASONS[effectiveSeason];
  const advice = getAllyAdvice(activeAlly, effectiveSeason);
  const cCls = cardCls(state.settings.cardShape);

  const [search, setSearch] = useState('');
  const [autoAttack, setAutoAttack] = useState(false);
  const intervalSec = activeAlly.autoStrikeIntervalSec || 4;
  const [countdown, setCountdown] = useState(intervalSec);
  const [lastStrikeText, setLastStrikeText] = useState('');
  const [ultimateBanner, setUltimateBanner] = useState('');
  const [currentNodeId, setCurrentNodeId] = useState<string>(depth.rootNodeId);
  const [dialogueReply, setDialogueReply] = useState<string>('');
  const [branchFinished, setBranchFinished] = useState(false);

  React.useEffect(() => {
    setCountdown(intervalSec);
    setCurrentNodeId(depth.rootNodeId);
    setDialogueReply('');
    setBranchFinished(false);
  }, [activeAlly.id, depth.rootNodeId, intervalSec]);

  React.useEffect(() => {
    if (!autoAttack || activeBoss.defeated) return;
    const t = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          const skill = activeAlly.skillName?.[lang] || activeAlly.name[lang];
          damageBoss(scaledStrike, skill);
          setLastStrikeText(`${skill} · -${scaledStrike} HP!`);
          window.setTimeout(() => setLastStrikeText(''), 1600);
          return intervalSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [autoAttack, activeBoss.defeated, activeAlly, damageBoss, intervalSec, lang, scaledStrike]);

  const currentNode = depth.nodes[currentNodeId] || depth.nodes[depth.rootNodeId];

  const handleChoice = (choice: AllyDialogueChoice) => {
    answerAllyDialogue(activeAlly.id, choice);
    setDialogueReply(choice.reply[lang]);
    if (choice.nextNodeId && depth.nodes[choice.nextNodeId]) {
      setCurrentNodeId(choice.nextNodeId);
      setBranchFinished(false);
    } else {
      setBranchFinished(true);
    }
  };

  const handleFireUltimate = () => {
    const res = fireAllyUltimateCombo(depth.ultimateName[lang], depth.ultimateBaseDamage);
    if (!res.ok) return;
    setUltimateBanner(`${depth.ultimateName[lang]} · -${fmtNum(res.damage, lang)} HP!`);
    window.setTimeout(() => setUltimateBanner(''), 2200);
  };

  const filteredAllies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ANIME_ALLIES;
    return ANIME_ALLIES.filter((a) =>
      `${a.name.ar} ${a.name.en} ${a.series} ${a.role.ar} ${a.role.en}`.toLowerCase().includes(q)
    );
  }, [search]);

  const bossPct = Math.round((activeBoss.hp / Math.max(1, activeBoss.maxHp)) * 100);
  const seasonMult = 1 + seasonMeta.xpBonusPct / 100;
  const estUltimateDmg = Math.round((depth.ultimateBaseDamage + state.profile.level * 3) * bondMult * seasonMult);

  return (
    <div className="space-y-5">
      {/* Highlighted Active Ally Companion + Bond + Ultimate Combo Arena */}
      <section
        className={`${cCls} overflow-hidden relative`}
        style={{ borderColor: `${activeAlly.accentColor}66` }}
      >
        <div className="grid sm:grid-cols-5">
          <div className="sm:col-span-2 relative min-h-[240px]">
            <img
              src={activeAlly.imageUrl}
              alt={activeAlly.name[lang]}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-l from-[var(--shadow-surface)] via-black/15 to-transparent" />
            <div
              className="absolute top-3 start-3 text-xs font-semibold bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg"
              style={{ color: activeAlly.accentColor }}
            >
              {activeAlly.moon} {lang === 'ar' ? `الرابطة ${bond.rank}/10 · ×${bondMult}` : `Bond ${bond.rank}/10 · ×${bondMult}`}
            </div>
            {(ultimateBanner || lastStrikeText) && (
              <div
                className="absolute bottom-3 start-3 end-3 px-3 py-2 rounded-xl bg-black/85 text-xs font-bold text-center border transition-transform duration-200"
                style={{
                  borderColor: ultimateBanner ? depth.ultimateColor : activeAlly.accentColor,
                  color: ultimateBanner ? depth.ultimateColor : '#f2cf66',
                }}
              >
                {ultimateBanner ? `💥 ${ultimateBanner}` : `⚔️ ${lastStrikeText}`}
              </div>
            )}
          </div>

          <div className="sm:col-span-3 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs text-[var(--shadow-muted)]">
                {activeAlly.series} · {activeAlly.role[lang]} · {lang === 'ar' ? `محادثات: ${bond.conversationsDone}` : `Talks: ${bond.conversationsDone}`}
              </div>
              <h3 className="text-2xl font-display font-bold" style={{ color: activeAlly.accentColor }}>
                {activeAlly.name[lang]}
              </h3>

              {/* Bond Progress Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-[var(--shadow-muted)]">
                    {lang === 'ar' ? `رتبة الرابطة ${bond.rank}/10` : `Bond Rank ${bond.rank}/10`} · {depth.bondPerkByRank[lang]}
                  </span>
                  <span className="font-semibold" style={{ color: activeAlly.accentColor }}>
                    {bond.rank >= 10 ? 'MAX' : `${bond.xp}/${bondNextXp}`}
                  </span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${bondPct}%`, backgroundColor: activeAlly.accentColor }}
                  />
                </div>
              </div>

              <div className="text-[11px] font-semibold pt-1" style={{ color: seasonMeta.color }}>
                {seasonMeta.emoji} {lang === 'ar' ? `نصيحة ${seasonMeta.name.ar}` : `${seasonMeta.name.en} Advice`}
              </div>
              <p className="text-sm leading-relaxed text-[var(--shadow-text)]/90 bg-white/[0.03] rounded-xl px-3.5 py-2.5 border border-[var(--shadow-border)]">
                “{advice[lang]}”
              </p>
            </div>

            {/* Combo Meter + Ultimate Combo Burst + Boss Auto-Attack */}
            <div className="space-y-3 pt-3 border-t border-[var(--shadow-border)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-bold flex items-center gap-1.5" style={{ color: comboReady ? depth.ultimateColor : 'var(--shadow-text)' }}>
                    <Zap className="w-3.5 h-3.5" style={{ color: depth.ultimateColor }} />
                    <span>
                      {lang === 'ar'
                        ? `شريط الكومبو · ${depth.ultimateName.ar}`
                        : `Combo Gauge · ${depth.ultimateName.en}`}
                    </span>
                  </span>
                  <span className="font-bold" style={{ color: comboReady ? depth.ultimateColor : 'var(--shadow-muted)' }}>
                    {comboCharge}%
                  </span>
                </div>
                <div className="h-2.5 bg-black/55 rounded-full overflow-hidden border border-white/10">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${comboCharge}%`,
                      background: comboReady
                        ? `linear-gradient(90deg, ${depth.ultimateColor}, #f59e0b)`
                        : depth.ultimateColor,
                    }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--shadow-muted)]">
                  <span>{depth.ultimateTagline[lang]}</span>
                  <span className="tabular-nums">~{fmtNum(estUltimateDmg, lang)} DMG</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="font-semibold truncate" style={{ color: activeBoss.accentColor }}>
                  {activeBoss.moonEmoji} {activeBoss.name[lang]}: {activeBoss.defeated ? (lang === 'ar' ? 'مهزوم ✓' : 'DEFEATED ✓') : `${fmtNum(activeBoss.hp, lang)} / ${fmtNum(activeBoss.maxHp, lang)} HP`}
                </span>
                <span className="text-[var(--shadow-muted)]">
                  {activeAlly.skillName?.[lang] || activeAlly.perkLabel[lang]}
                </span>
              </div>
              <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-white/10">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${bossPct}%`, backgroundColor: activeBoss.defeated ? '#2ea87e' : activeBoss.accentColor }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleFireUltimate}
                  disabled={!comboReady || activeBoss.defeated}
                  className="min-h-[44px] flex-1 min-w-[175px] px-4 rounded-xl text-xs font-bold text-black transition-transform active:scale-95 disabled:opacity-35 disabled:bg-white/10 disabled:text-white/60"
                  style={
                    comboReady && !activeBoss.defeated
                      ? { background: `linear-gradient(135deg, ${depth.ultimateColor}, #f59e0b)` }
                      : undefined
                  }
                >
                  💥 {comboReady
                    ? lang === 'ar'
                      ? `أطلق الكومبو: ${depth.ultimateName.ar}`
                      : `Fire ${depth.ultimateName.en}`
                    : lang === 'ar'
                    ? `اشحن الكومبو (${comboCharge}%)`
                    : `Charge Combo (${comboCharge}%)`}
                </button>
                <button
                  onClick={() => setAutoAttack((v) => !v)}
                  disabled={activeBoss.defeated}
                  className="min-h-[44px] px-4 rounded-xl text-xs font-bold text-white transition-all disabled:opacity-40"
                  style={{ backgroundColor: autoAttack ? '#d94662' : activeAlly.accentColor }}
                >
                  {autoAttack
                    ? lang === 'ar'
                      ? `إيقاف (${countdown}ث)`
                      : `Stop (${countdown}s)`
                    : lang === 'ar'
                    ? `تلقائي (${intervalSec}ث)`
                    : `Auto (${intervalSec}s)`}
                </button>
                <button
                  onClick={() => {
                    const skill = activeAlly.skillName?.[lang] || activeAlly.name[lang];
                    damageBoss(scaledStrike, skill);
                    setLastStrikeText(`${skill} · -${scaledStrike} HP!`);
                    window.setTimeout(() => setLastStrikeText(''), 1500);
                  }}
                  disabled={activeBoss.defeated}
                  className="min-h-[44px] px-3.5 rounded-xl border border-[var(--shadow-border)] text-xs font-semibold hover:bg-white/5 disabled:opacity-40 tabular-nums"
                >
                  {lang === 'ar' ? `ضربة (-${scaledStrike})` : `Hit (-${scaledStrike})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Branching Multi-Turn Dialogue Tree Panel */}
      <section className={`${cCls} p-4 sm:p-5 space-y-3`} style={{ borderColor: `${activeAlly.accentColor}44` }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold" style={{ color: activeAlly.accentColor }}>
            <MessageSquare className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? `حوار تفاعلي مع ${activeAlly.name.ar}`
                : `Branching Dialogue · ${activeAlly.name.en}`}
            </span>
          </div>
          {branchFinished && (
            <button
              onClick={() => {
                setCurrentNodeId(depth.rootNodeId);
                setDialogueReply('');
                setBranchFinished(false);
              }}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[var(--shadow-border)] text-[11px] font-semibold hover:bg-white/5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'جولة حوار جديدة' : 'New Conversation'}</span>
            </button>
          )}
        </div>

        {dialogueReply && (
          <div className="p-3 rounded-xl bg-white/[0.04] border border-[var(--shadow-border)] text-sm text-[var(--shadow-text)]">
            <span className="font-bold me-1.5" style={{ color: activeAlly.accentColor }}>
              {activeAlly.name[lang]}:
            </span>
            “{dialogueReply}”
          </div>
        )}

        {!branchFinished && currentNode && (
          <div className="space-y-2.5">
            <p className="text-sm font-medium leading-relaxed">
              {currentNode.prompt[lang]}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {currentNode.choices.map((ch) => {
                const toneColor =
                  ch.tone === 'tactical' ? '#818cf8' : ch.tone === 'hype' ? '#f59e0b' : '#34d399';
                return (
                  <button
                    key={ch.id}
                    onClick={() => handleChoice(ch)}
                    className="min-h-[48px] text-start p-3 rounded-xl border border-[var(--shadow-border)] bg-black/20 hover:bg-white/[0.06] transition-colors flex flex-col justify-between gap-1.5"
                    style={{ borderColor: `${toneColor}44` }}
                  >
                    <span className="text-xs font-semibold leading-snug">{ch.label[lang]}</span>
                    <span className="text-[10px] tabular-nums" style={{ color: toneColor }}>
                      +{ch.bondXp} {lang === 'ar' ? 'رابطة' : 'Bond'} · +{ch.comboGain}% {lang === 'ar' ? 'كومبو' : 'Combo'}
                      {ch.goldGain ? ` · +${ch.goldGain}g` : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {branchFinished && (
          <p className="text-xs text-[var(--shadow-muted)]">
            {lang === 'ar'
              ? `انتهت هذه الجولة بنجاح · إجمالي الضربات الأسطورية المفعلة: ${state.allyComboGauge?.totalUltimatesFired || 0}`
              : `Conversation complete · Ultimates fired: ${state.allyComboGauge?.totalUltimatesFired || 0}`}
          </p>
        )}
      </section>

      {/* Search Bar for 20 Anime Legends */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold tabular-nums">
          {lang === 'ar' ? `جميع الحلفاء الأسطوريين (${ANIME_ALLIES.length})` : `All Anime Allies (${ANIME_ALLIES.length})`}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'ابحث باسم الشخصية أو الأنمي...' : 'Filter by ally or anime...'}
          className="min-h-[44px] w-full sm:w-64 px-3 text-xs bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-xl"
        />
      </div>

      {/* Choose 1 Active Ally from all 20 Legends */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {filteredAllies.map((ally) => {
          const active = ally.id === activeAlly.id;
          const allyBond = state.allyBonds?.[ally.id]?.rank || 1;
          return (
            <button
              key={ally.id}
              onClick={() => selectActiveAlly(ally.id)}
              className={`${cCls} overflow-hidden text-start transition-all ${active ? 'scale-[1.01]' : 'opacity-85 hover:opacity-100'}`}
              style={active ? { borderColor: ally.accentColor, boxShadow: `0 0 0 1px ${ally.accentColor}` } : undefined}
            >
              <div className="relative h-32">
                <img
                  src={ally.imageUrl}
                  alt={ally.name[lang]}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/25 to-transparent" />
                <span className="absolute top-2 end-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/70 text-white tabular-nums">
                  {ally.moon} R{allyBond}
                </span>
                {active && (
                  <span className="absolute top-2 start-2 w-6 h-6 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: ally.accentColor }}>
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
              <div className="p-3 space-y-1">
                <div className="text-xs font-bold truncate" style={active ? { color: ally.accentColor } : undefined}>
                  {ally.name[lang]}
                </div>
                <div className="text-[10px] text-[var(--shadow-muted)] truncate tabular-nums">
                  +{Math.round(ally.strikePower * getAllyBondMultiplier(allyBond))} HP · {ally.autoStrikeIntervalSec || 4}s · {ally.series}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 2. GOLD GACHA SUMMONS -------------------- */
export const GachaSummonPanel: React.FC = () => {
  const { state, performGachaPull, updateProfile, showToast } = useShadow();
  const lang = state.settings.language;
  const [revealPulls, setRevealPulls] = useState<GachaPullRecord[] | null>(null);
  const cCls = cardCls(state.settings.cardShape);

  const handlePull = (count: 1 | 5) => {
    const res = performGachaPull(count);
    if (!res.ok) {
      showToast(res.message);
      return;
    }
    setRevealPulls(res.pulls);
  };

  const applyFrame = (frame?: 'obsidian' | 'gold' | 'crimson' | 'violet' | 'cyan') => {
    if (!frame) return;
    updateProfile({ frameStyle: frame });
    showToast(lang === 'ar' ? `تم تفعيل إطار ${frame}` : `Equipped ${frame} frame`);
  };

  const pityLeft = Math.max(1, 10 - state.gachaPity);

  return (
    <div className="space-y-5">
      <section
        className={`${cCls} p-5 relative overflow-hidden`}
        style={{
          backgroundImage: 'radial-gradient(ellipse 75% 90% at 85% 0%, rgba(212,168,75,0.2), transparent 68%)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[#d4a84b] font-semibold">
              {lang === 'ar' ? 'بوابة الاستدعاء بالذهب فقط' : 'In-Game Gold Summon Gate'}
            </div>
            <h3 className="text-2xl font-display font-bold">
              {lang === 'ar' ? 'غاتشا الأوتاكو' : 'Shadow Gold Gacha'}
            </h3>
            <p className="text-xs text-[var(--shadow-muted)] tabular-nums">
              {lang === 'ar'
                ? `رصيدك: ${fmtNum(state.profile.gold, lang)} ذهب · ضمان نادر+ خلال ${pityLeft} سحب · إجمالي السحبات: ${state.totalGachaPulls}`
                : `Balance: ${fmtNum(state.profile.gold, lang)} gold · Rare+ pity in ${pityLeft} · Total pulls: ${state.totalGachaPulls}`}
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              onClick={() => handlePull(1)}
              className="px-4 py-2.5 rounded-xl border border-[#d4a84b]/60 text-xs font-bold text-[#f2cf66] hover:bg-[#d4a84b]/15 active:scale-95 transition-transform"
            >
              <Sparkles className="w-3.5 h-3.5 inline me-1" />
              {lang === 'ar' ? 'سحب ×1 (100)' : 'Pull ×1 (100g)'}
            </button>
            <button
              onClick={() => handlePull(5)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4a84b] to-[#f97316] text-black text-xs font-bold hover:opacity-90 active:scale-95 transition-transform"
            >
              <Gift className="w-3.5 h-3.5 inline me-1" />
              {lang === 'ar' ? 'سحب ×5 (450)' : 'Pull ×5 (450g)'}
            </button>
          </div>
        </div>
      </section>

      {/* Cosmetic Unlockables Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold">
            {lang === 'ar' ? 'مقتنيات الغاتشا والإطارات' : 'Summon Pool & Cosmetics'}
          </span>
          <span className="text-[var(--shadow-muted)] tabular-nums">
            {state.unlockedCosmetics.length} / {GACHA_POOL.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {GACHA_POOL.map((item) => {
            const owned = state.unlockedCosmetics.includes(item.id);
            const rColor = RARITY_COLORS[item.rarity];
            return (
              <div
                key={item.id}
                className={`${cCls} overflow-hidden flex flex-col ${owned ? '' : 'opacity-65'}`}
                style={{ borderColor: `${rColor}55` }}
              >
                <div className="relative h-24">
                  <img src={item.imageUrl} alt={item.name[lang]} loading="lazy" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/25 to-transparent" />
                  <span className="absolute top-1.5 start-1.5 text-[10px] font-bold uppercase tracking-wide" style={{ color: rColor }}>
                    {UI.rarity[item.rarity][lang]}
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold truncate">{item.name[lang]}</div>
                    <div className="text-[10px] text-[var(--shadow-muted)] line-clamp-2 mt-0.5">{item.description[lang]}</div>
                  </div>
                  {owned && item.frameStyle && (
                    <button
                      onClick={() => applyFrame(item.frameStyle)}
                      className="w-full py-1.5 text-[11px] font-semibold rounded-lg border border-white/20 hover:bg-white/10"
                    >
                      {lang === 'ar' ? 'تفعيل الإطار' : 'Equip Frame'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Reveal Modal */}
      {revealPulls && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`${cCls} w-full max-w-2xl p-5 space-y-4 border-[#d4a84b]/60 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-display font-bold text-[#f2cf66]">
                {lang === 'ar' ? 'نتيجة الاستدعاء!' : 'Summon Results!'}
              </h4>
              <button onClick={() => setRevealPulls(null)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className={`grid gap-3 ${revealPulls.length === 1 ? 'grid-cols-1 max-w-xs mx-auto' : 'grid-cols-2 sm:grid-cols-5'}`}>
              {revealPulls.map((p) => {
                const rc = RARITY_COLORS[p.rarity];
                return (
                  <div
                    key={p.id}
                    className="rounded-xl overflow-hidden border-2 bg-black/40 text-center"
                    style={{ borderColor: rc, boxShadow: `0 0 18px ${rc}44` }}
                  >
                    <img src={p.imageUrl} alt={p.name[lang]} className="w-full h-28 object-cover" />
                    <div className="p-2 space-y-0.5">
                      <div className="text-[10px] font-bold uppercase" style={{ color: rc }}>
                        {UI.rarity[p.rarity][lang]}
                      </div>
                      <div className="text-[11px] font-bold leading-tight">{p.name[lang]}</div>
                      {p.isDuplicate && (
                        <div className="text-[10px] text-amber-300">+35g {lang === 'ar' ? 'مكرر' : 'dupe'}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-2 pt-1">
              <button
                onClick={() => setRevealPulls(null)}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-[var(--shadow-accent)] text-white"
              >
                {lang === 'ar' ? 'حفظ والعودة' : 'Collect'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------- 3. ANIME & SEASONAL WATCHLIST TRACKER -------------------- */
export const AnimeWatchlistPanel: React.FC = () => {
  const { state, addAnimeEntry, incrementAnimeEpisode, updateAnimeEntry, deleteAnimeEntry } = useShadow();
  const lang = state.settings.language;
  const cCls = cardCls(state.settings.cardShape);

  const [filter, setFilter] = useState<'all' | AnimeEntry['status']>('all');
  const [title, setTitle] = useState('');
  const [episodesTotal, setEpisodesTotal] = useState(12);
  const [seasonTag, setSeasonTag] = useState('Winter');
  const [rating, setRating] = useState(9);
  const [adding, setAdding] = useState(false);

  const list = useMemo(
    () => state.animeWatchlist.filter((a) => (filter === 'all' ? true : a.status === filter)),
    [state.animeWatchlist, filter]
  );

  const completedCount = state.animeWatchlist.filter((a) => a.status === 'completed').length;
  const totalEpisodes = state.animeWatchlist.reduce((s, a) => s + a.episodesWatched, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const hidden = new Set(state.settings.hiddenGalleryUrls || []);
    const candidates = ALL_ARTWORK_FILES.map((f) => IMG(f)).filter((u) => !hidden.has(u));
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    addAnimeEntry({
      title: title.trim(),
      episodesWatched: 0,
      episodesTotal: Math.max(1, Number(episodesTotal) || 12),
      seasonTag,
      rating,
      status: 'watching',
      imageUrl: pick || SHADOW_ART.rimuruSky,
    });
    setTitle('');
    setAdding(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[var(--shadow-muted)] tabular-nums flex items-center gap-2">
          <Tv className="w-4 h-4 text-[var(--shadow-accent)]" />
          <span>
            {lang === 'ar'
              ? `${completedCount} مكتمل · ${totalEpisodes} حلقة مشاهَدة · إنهاء أنمي = +120 XP`
              : `${completedCount} completed · ${totalEpisodes} eps watched · Finish = +120 XP`}
          </span>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[var(--shadow-accent)] text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'إضافة أنمي' : 'Add Anime'}</span>
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className={`${cCls} p-4 grid sm:grid-cols-5 gap-2.5`}>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={lang === 'ar' ? 'اسم الأنمي...' : 'Anime title...'}
            className="sm:col-span-2 px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          />
          <input
            type="number"
            min={1}
            max={2000}
            value={episodesTotal}
            onChange={(e) => setEpisodesTotal(Number(e.target.value))}
            placeholder="Episodes"
            className="px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          />
          <select
            value={seasonTag}
            onChange={(e) => setSeasonTag(e.target.value)}
            className="px-2.5 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg"
          >
            <option value="Winter">Winter</option>
            <option value="Spring">Spring</option>
            <option value="Summer">Summer</option>
            <option value="Fall">Fall</option>
          </select>
          <button type="submit" className="px-3 py-2 text-xs font-bold bg-[var(--shadow-accent)] text-white rounded-lg">
            {UI.save[lang]}
          </button>
          <label className="sm:col-span-5 flex items-center gap-2 text-xs text-[var(--shadow-muted)]">
            <Star className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === 'ar' ? `التقييم: ${rating}/10` : `Rating: ${rating}/10`}</span>
            <input type="range" min={1} max={10} value={rating} onChange={(e) => setRating(Number(e.target.value))} />
          </label>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {([
          { id: 'all', l: lang === 'ar' ? 'الكل' : 'All' },
          { id: 'watching', l: lang === 'ar' ? 'أتابعه الآن' : 'Watching' },
          { id: 'completed', l: lang === 'ar' ? 'مكتمل' : 'Completed' },
          { id: 'planned', l: lang === 'ar' ? 'لاحقاً' : 'Planned' },
        ] as const).map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`shrink-0 px-3 py-1.5 text-xs rounded-lg border ${
              filter === f.id
                ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold'
                : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
            }`}
          >
            {f.l}
          </button>
        ))}
      </div>

      {/* Entries */}
      <div className="grid sm:grid-cols-2 gap-3">
        {list.map((a) => {
          const pct = Math.min(100, Math.round((a.episodesWatched / Math.max(1, a.episodesTotal)) * 100));
          return (
            <div key={a.id} className={`${cCls} p-3 flex gap-3`}>
              <img src={a.imageUrl} alt={a.title} loading="lazy" className="w-20 h-24 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold truncate">{a.title}</div>
                    <button onClick={() => deleteAnimeEntry(a.id)} className="text-[var(--shadow-muted)] hover:text-rose-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] text-[var(--shadow-muted)] mt-0.5 tabular-nums">
                    {a.seasonTag} · ★ {a.rating}/10 · {a.episodesWatched}/{a.episodesTotal} ep
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-[var(--shadow-accent)] transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <select
                    value={a.status}
                    onChange={(e) => updateAnimeEntry(a.id, { status: e.target.value as AnimeEntry['status'] })}
                    className="px-2 py-1 text-[11px] bg-black/25 border border-[var(--shadow-border)] rounded-md"
                  >
                    <option value="watching">{lang === 'ar' ? 'أتابعه' : 'Watching'}</option>
                    <option value="completed">{lang === 'ar' ? 'مكتمل' : 'Completed'}</option>
                    <option value="planned">{lang === 'ar' ? 'لاحقاً' : 'Planned'}</option>
                  </select>
                  {a.episodesWatched < a.episodesTotal && (
                    <button
                      onClick={() => incrementAnimeEpisode(a.id)}
                      className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-[var(--shadow-accent-soft)] text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent)] hover:text-white"
                    >
                      +1 {lang === 'ar' ? 'حلقة' : 'Ep'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------- 4. DAILY CHALLENGES, WEEKLY HYPE & SHAREABLE GAMER CARD -------------------- */
export const ChallengesAndCardPanel: React.FC = () => {
  const { state, effectiveSeason, claimDailyChallenge, showToast } = useShadow();
  const lang = state.settings.language;
  const cCls = cardCls(state.settings.cardShape);

  const activeTier = getRankTier(state.profile.level, state.profile.streakDays);
  const activeAlly = ANIME_ALLIES.find((a) => a.id === state.activeAllyId) || ANIME_ALLIES[0];
  const activeCity = state.isekaiCities.find((c) => c.id === state.activeCityId) || state.isekaiCities[0];
  const seasonMeta = YEAR_SEASONS[effectiveSeason];
  const bossesDefeated = state.bosses.filter((b) => b.defeated).length;
  const animeCompleted = state.animeWatchlist.filter((a) => a.status === 'completed').length;
  const completedQuests = state.quests.filter((q) => q.status === 'completed').length;
  const totalFollowers = state.isekaiCities.reduce((s, c) => s + c.followers, 0);

  // Weekly hype metrics
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const focusWeekMin = state.focusSessions
    .filter((f) => new Date(f.completedAt).getTime() >= weekAgo)
    .reduce((s, f) => s + f.minutes, 0);
  const hypeScore = Math.min(100, 35 + state.profile.streakDays * 5 + completedQuests * 4 + bossesDefeated * 6);

  const handleCopySummary = async () => {
    const text = `⚔️ ${state.profile.username} | ${activeTier.emoji} ${activeTier.name[lang]} (#${activeTier.tier}/50)\n` +
      `Lv.${state.profile.level} · 🔥 ${state.profile.streakDays}d streak · ${seasonMeta.emoji} ${seasonMeta.name[lang]}\n` +
      `🏙️ ${activeCity.name[lang]} (${fmtNum(activeCity.followers, lang)} followers)\n` +
      `🤝 ${activeAlly.name[lang]} · 👹 ${bossesDefeated}/5 Bosses · 📺 ${animeCompleted} Anime Done`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(lang === 'ar' ? 'تم نسخ ملخص الجيمر!' : 'Gamer summary copied!');
    } catch {
      showToast(lang === 'ar' ? 'تعذّر النسخ التلقائي' : 'Copy unavailable');
    }
  };

  const handleDownloadCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 1080, 600);
    bg.addColorStop(0, '#0a0a16');
    bg.addColorStop(0.55, '#171329');
    bg.addColorStop(1, '#0d1829');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 600);

    // Ambient rank glow
    const glow = ctx.createRadialGradient(220, 260, 40, 220, 260, 380);
    glow.addColorStop(0, `${activeTier.color}44`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 600);

    // Outer frame
    ctx.strokeStyle = activeTier.color;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 1032, 552);

    // Load avatar cleanly if available
    const loadImage = (url: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });

    const avatar = await loadImage(state.profile.avatarUrl);
    if (avatar) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(64, 88, 220, 220, 28);
      ctx.clip();
      ctx.drawImage(avatar, 64, 88, 220, 220);
      ctx.restore();
      ctx.strokeStyle = activeTier.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(64, 88, 220, 220, 28);
      ctx.stroke();
    }

    // Text styling
    ctx.fillStyle = activeTier.color;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`#${activeTier.tier}/50 · ${activeTier.name.en}`, 330, 128);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(state.profile.username, 330, 198);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '24px sans-serif';
    ctx.fillText(`Lv.${state.profile.level}  ·  ${state.profile.streakDays}d Streak  ·  ${seasonMeta.name.en}`, 330, 246);
    ctx.fillText(`City: ${activeCity.name.en}`, 330, 288);
    ctx.fillText(`Active Ally: ${activeAlly.name.en}`, 330, 326);

    // Stat tiles row
    const stats = [
      { l: 'BOSSES', v: `${bossesDefeated}/5` },
      { l: 'FOLLOWERS', v: totalFollowers.toLocaleString() },
      { l: 'DUNGEON', v: `F${state.dungeonFloor}` },
      { l: 'ANIME DONE', v: `${animeCompleted}` },
    ];
    stats.forEach((st, idx) => {
      const x = 64 + idx * 244;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, 386, 220, 124, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(st.l, x + 22, 428);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(st.v, x + 22, 482);
    });

    // Footer
    ctx.fillStyle = '#9893ad';
    ctx.font = '20px sans-serif';
    ctx.fillText('SHADOW SYSTEM  ·  ISEKAI RPG LIFE-OS', 64, 548);
    ctx.fillText(state.profile.uniqueId, 860, 548);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `shadow-gamer-card-lv${state.profile.level}.png`;
    a.click();
    showToast(lang === 'ar' ? 'تم تحميل بطاقة الجيمر PNG!' : 'Gamer Card PNG downloaded!');
  };

  return (
    <div className="space-y-6">
      {/* Daily Challenges */}
      <section className={`${cCls} p-4 sm:p-5 space-y-3`}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span>{lang === 'ar' ? 'تحديات اليوم (تتجدد يومياً)' : 'Daily Challenges'}</span>
          </h3>
          <span className="text-xs text-[var(--shadow-muted)] tabular-nums">{state.dailyChallengeDate}</span>
        </div>
        <div className="divide-y divide-[var(--shadow-border)]">
          {state.dailyChallenges.map((ch) => {
            const done = ch.progress >= ch.target;
            const pct = Math.min(100, Math.round((ch.progress / Math.max(1, ch.target)) * 100));
            return (
              <div key={ch.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[200px] space-y-1.5">
                  <div className="text-xs font-semibold flex justify-between gap-2">
                    <span>{ch.title[lang]}</span>
                    <span className="tabular-nums text-[var(--shadow-muted)]">
                      {ch.progress}/{ch.target}
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: ch.claimed ? '#2ea87e' : done ? '#d4a84b' : 'var(--shadow-accent)' }}
                    />
                  </div>
                  <div className="text-[11px] text-[var(--shadow-muted)] tabular-nums">
                    +{ch.rewardXp} XP · +{ch.rewardGold} {UI.gold[lang]}
                    {ch.rewardShards > 0 ? ` · +${ch.rewardShards} Shard` : ''}
                  </div>
                </div>
                {ch.claimed ? (
                  <span className="text-xs font-semibold text-emerald-400">✓ {lang === 'ar' ? 'تم الاستلام' : 'Claimed'}</span>
                ) : (
                  <button
                    disabled={!done}
                    onClick={() => claimDailyChallenge(ch.id)}
                    className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[#d4a84b] text-black disabled:opacity-35 hover:opacity-90"
                  >
                    {lang === 'ar' ? 'استلام' : 'Claim'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Hype Summary */}
      <section
        className={`${cCls} p-4 sm:p-5 space-y-3`}
        style={{ backgroundImage: `radial-gradient(ellipse 75% 100% at 15% 0%, ${seasonMeta.color}22, transparent 70%)` }}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold" style={{ color: seasonMeta.color }}>
              {seasonMeta.emoji} {seasonMeta.name[lang]} · {seasonMeta.monthsLabel[lang]}
            </div>
            <h3 className="text-base font-bold mt-0.5">
              {lang === 'ar' ? 'ملخص الحماس الأسبوعي' : 'Weekly Hype Summary'}
            </h3>
          </div>
          <div className="text-2xl font-display font-bold tabular-nums" style={{ color: activeTier.color }}>
            {hypeScore}%
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
            <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'التركيز هذا الأسبوع' : 'Week Focus'}</div>
            <div className="text-lg font-bold tabular-nums mt-0.5">{fmtNum(focusWeekMin, lang)}m</div>
          </div>
          <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
            <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'جولات التمرين' : 'Workout Rounds'}</div>
            <div className="text-lg font-bold tabular-nums mt-0.5">{state.workoutRoundsDone}</div>
          </div>
          <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
            <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'متابعو المدن' : 'City Followers'}</div>
            <div className="text-lg font-bold tabular-nums mt-0.5">{fmtNum(totalFollowers, lang)}</div>
          </div>
          <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
            <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'سلسلة الأيام' : 'Active Streak'}</div>
            <div className="text-lg font-bold tabular-nums mt-0.5">🔥 {state.profile.streakDays}d</div>
          </div>
        </div>
      </section>

      {/* Shareable Gamer Card Preview + Download PNG */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold">{lang === 'ar' ? 'بطاقة الجيمر القابلة للمشاركة' : 'Shareable Gamer Card'}</h3>
          <div className="flex gap-2">
            <button
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[var(--shadow-border)] hover:bg-white/5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'نسخ الملخص' : 'Copy'}</span>
            </button>
            <button
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[var(--shadow-accent)] text-white hover:opacity-90"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تحميل صورة PNG' : 'Download PNG'}</span>
            </button>
          </div>
        </div>

        <div
          className="rounded-2xl p-5 sm:p-6 border-2 relative overflow-hidden"
          style={{
            borderColor: activeTier.color,
            backgroundImage: `linear-gradient(135deg, #0b0b18 0%, #17122b 55%, #0d1a2c 100%)`,
          }}
        >
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <img
              src={state.profile.avatarUrl}
              alt={state.profile.username}
              className="w-24 h-24 rounded-2xl object-cover border-2 shrink-0"
              style={{ borderColor: activeTier.color }}
            />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="text-xs font-bold" style={{ color: activeTier.color }}>
                {activeTier.emoji} {activeTier.name[lang]} · #{activeTier.tier}/50
              </div>
              <div className="text-2xl font-display font-bold text-white truncate">{state.profile.username}</div>
              <div className="text-xs text-white/75 tabular-nums">
                Lv.{state.profile.level} · {activeCity.name[lang]} · {activeAlly.name[lang]} · {seasonMeta.emoji} {seasonMeta.name[lang]}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 text-xs tabular-nums">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-white/60 text-[10px]">{lang === 'ar' ? 'البوسات' : 'BOSSES'}</div>
              <div className="text-base font-bold text-white">{bossesDefeated}/5</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-white/60 text-[10px]">{lang === 'ar' ? 'المتابعون' : 'FOLLOWERS'}</div>
              <div className="text-base font-bold text-white">{fmtNum(totalFollowers, lang)}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-white/60 text-[10px]">{lang === 'ar' ? 'طابق الدانجن' : 'DUNGEON'}</div>
              <div className="text-base font-bold text-white">F{state.dungeonFloor}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-white/60 text-[10px]">{lang === 'ar' ? 'أنميات مكتملة' : 'ANIME DONE'}</div>
              <div className="text-base font-bold text-white">{animeCompleted}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
