import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/seed';
import { INITIAL_BOSSES, getRankTier, getXpForNextLevel } from '../data/rpg';
import {
  ANIME_ALLIES,
  GACHA_POOL,
  INITIAL_ANIME_WATCHLIST,
  INITIAL_ISEKAI_CITIES,
  YEAR_SEASONS,
  createDailyChallenges,
  resolveSeasonByDate,
} from '../data/isekaiWorld';
import {
  getAllyBondMultiplier,
  getBondXpForNextRank,
  getDefaultBondState,
} from '../data/allyDepth';
import { INITIAL_ARCS, MAINTENANCE_TEMPLATES } from '../data/expansionData';
import { INITIAL_SHADOW_TREE_100 } from '../data/skills100';
import { RANK_BY_LEVEL } from '../i18n/translations';
import { playTone } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import { sha256Hex } from '../utils/engine';
import type {
  ActiveBuff,
  AiMemoryItem,
  AiMessage,
  AllyBondState,
  AllyDialogueChoice,
  AnimeEntry,
  AppSettings,
  ArcEntry,
  CalendarEvent,
  CancelledSpecEntry,
  DailyChallenge,
  DebtDebuff,
  GachaItem,
  GachaPullRecord,
  GalleryCategory,
  ItemRarity,
  NavSection,
  NotePage,
  Project,
  Quest,
  QuestCategory,
  Season,
  ShadowState,
  UndoSnapshot,
  UserProfile,
} from '../types/shadow';

const STORAGE_KEY = 'shadow_system_state_v2';

const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

function isQuietNow(settings: AppSettings): boolean {
  if (settings.dndMode) return true;
  if (!settings.quietHoursEnabled) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = settings.quietStart.split(':').map(Number);
  const [eh, em] = settings.quietEnd.split(':').map(Number);
  const s = (sh || 0) * 60 + (sm || 0);
  const e = (eh || 0) * 60 + (em || 0);
  if (s <= e) return cur >= s && cur <= e;
  return cur >= s || cur <= e;
}

function applyXpAndCascade(
  prev: ShadowState,
  xpGain: number,
  goldGain: number,
  statBoost?: { key: keyof ShadowState['profile']['stats']; amount: number },
  archiveEntry?: { type: ShadowState['archive'][number]['type']; title: string; detail?: string }
): ShadowState {
  const lang = prev.settings.language;
  let { level, xp, xpToNext, gold, skillPoints } = prev.profile;
  xp += xpGain;
  gold += goldGain;
  const archive = [...prev.archive];
  const notifications = [...prev.notifications];
  let leveledUp = false;

  while (xp >= xpToNext) {
    xp -= xpToNext;
    level += 1;
    xpToNext = getXpForNextLevel(level);
    skillPoints += 1;
    leveledUp = true;
    archive.unshift({
      id: uid('ar'),
      type: 'level_up',
      title: lang === 'ar' ? `الترقية إلى المستوى ${level}` : `Reached Level ${level}`,
      timestamp: new Date().toISOString(),
    });
    notifications.unshift({
      id: uid('nt'),
      title: lang === 'ar' ? `مستوى جديد: ${level}` : `Level Up: ${level}`,
      body: lang === 'ar' ? 'حصلت على نقطة مهارة إضافية.' : 'You earned +1 Skill Point.',
      type: 'xp',
      timestamp: new Date().toISOString(),
      read: false,
    });
  }

  const nextStats = { ...prev.profile.stats };
  if (statBoost) {
    nextStats[statBoost.key] = Math.min(999, nextStats[statBoost.key] + statBoost.amount);
  }

  if (archiveEntry) {
    archive.unshift({
      id: uid('ar'),
      type: archiveEntry.type,
      title: archiveEntry.title,
      detail: archiveEntry.detail,
      timestamp: new Date().toISOString(),
      xpDelta: xpGain > 0 ? xpGain : undefined,
    });
  }

  const completedQuestsCount = prev.quests.filter((q) => q.status === 'completed').length;
  const focusCount = prev.focusSessions.length;

  // Check achievements
  const achievements = prev.achievements.map((a) => {
    let progress = a.progress;
    if (a.id === 'ach_first' || a.id === 'ach_quests10') progress = completedQuestsCount;
    if (a.id === 'ach_focus3') progress = focusCount;
    if (a.id === 'ach_explorer') progress = prev.profile.worldEntries;
    if (a.id === 'ach_streak7') progress = prev.profile.streakDays;

    if (!a.unlockedAt && progress >= a.target) {
      gold += a.rewardGold;
      xp += a.rewardXp;
      archive.unshift({
        id: uid('ar'),
        type: 'achievement',
        title:
          lang === 'ar'
            ? `فتح إنجاز: ${a.title.ar}`
            : `Achievement unlocked: ${a.title.en}`,
        timestamp: new Date().toISOString(),
        xpDelta: a.rewardXp,
      });
      notifications.unshift({
        id: uid('nt'),
        title: lang === 'ar' ? 'إنجاز جديد' : 'Achievement Unlocked',
        body: lang === 'ar' ? a.title.ar : a.title.en,
        type: 'achievement',
        timestamp: new Date().toISOString(),
        read: false,
      });
      return { ...a, progress, unlockedAt: new Date().toISOString() };
    }
    return { ...a, progress };
  });

  // Check titles
  const hasCompletedProject = prev.projects.some((p) => p.status === 'completed');
  const titles = prev.titles.map((t) => {
    if (t.unlocked) return t;
    if (t.id === 't_shadow_hunter' && completedQuestsCount >= 3) return { ...t, unlocked: true };
    if (t.id === 't_strategist' && level >= 10) return { ...t, unlocked: true };
    if (t.id === 't_discipline' && prev.profile.streakDays >= 14) return { ...t, unlocked: true };
    if (t.id === 't_architect' && hasCompletedProject) return { ...t, unlocked: true };
    return t;
  });

  if (leveledUp) {
    playTone('levelup', prev.settings.soundEnabled);
    triggerHaptic('victory', prev.settings.hapticsEnabled);
  }

  return {
    ...prev,
    profile: {
      ...prev.profile,
      level,
      xp,
      xpToNext,
      gold,
      skillPoints,
      rank: RANK_BY_LEVEL(level, lang),
      stats: nextStats,
      lastActiveAt: new Date().toISOString(),
    },
    achievements,
    titles,
    archive: archive.slice(0, 180),
    notifications: notifications.slice(0, 40),
  };
}

interface ToastMessage {
  id: string;
  title: string;
  body?: string;
}

interface ShadowContextValue {
  state: ShadowState;
  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (title: string, body?: string) => void;
  // Quests
  addQuest: (q: Omit<Quest, 'id' | 'createdAt' | 'delayCount' | 'status'>) => void;
  completeQuest: (id: string) => void;
  delayQuest: (id: string) => void;
  cancelQuest: (id: string) => void;
  restoreQuest: (id: string) => void;
  deleteQuest: (id: string) => void;
  updateQuest: (id: string, patch: Partial<Quest>) => void;
  autoPlanToday: () => number;
  // Profile & Settings
  updateProfile: (patch: Partial<UserProfile>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  useRestDay: () => void;
  // Projects
  addProject: (p: Pick<Project, 'title' | 'description' | 'deadline' | 'coverUrl'>) => void;
  toggleMilestone: (projectId: string, milestoneId: string) => void;
  addMilestone: (projectId: string, title: string) => void;
  setProjectStatus: (projectId: string, status: Project['status']) => void;
  // Calendar
  addCalendarEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  deleteCalendarEvent: (id: string) => void;
  // Focus
  logFocusSession: (minutes: number, questId?: string, questTitle?: string) => void;
  // World, NPCs, Story, Events, Guild
  visitRegion: (regionId: string) => void;
  chooseDialogue: (npcId: string, choiceId: string) => { ok: boolean; reply: string };
  readStoryScene: (sceneId: string) => void;
  claimWorldEvent: (eventId: string) => void;
  toggleGuildJoin: () => void;
  // Inventory, Crafting, Skills
  toggleEquipItem: (itemId: string) => void;
  craftRecipe: (recipeId: string) => { ok: boolean; message: string };
  upgradeSkill: (skillId: string) => void;
  // Knowledge
  addNote: (note: Omit<NotePage, 'id' | 'updatedAt'>) => void;
  updateNote: (id: string, patch: Partial<NotePage>) => void;
  deleteNote: (id: string) => void;
  // AI
  addAiMessage: (msg: Omit<AiMessage, 'id' | 'timestamp'>) => void;
  clearAiMessages: () => void;
  addAiMemory: (fact: string) => void;
  deleteAiMemory: (id: string) => void;
  updateAiMemory: (id: string, fact: string) => void;
  // Notifications & Searches & Specs & Flags
  markAllNotificationsRead: () => void;
  addRecentSearch: (q: string) => void;
  togglePinnedGallery: (url: string) => void;
  setGalleryTag: (url: string, tag: GalleryCategory) => void;
  toggleHideGalleryUrl: (url: string) => void;
  addCancelledSpec: (entry: Omit<CancelledSpecEntry, 'id' | 'loggedAt'>) => void;
  toggleFeatureFlag: (id: string) => void;
  // Game, RPG Bosses, Seasons, Isekai Cities, Active Ally, Gacha, Watchlist & Daily Challenges
  effectiveTimeOfDay: 'dawn' | 'day' | 'sunset' | 'night';
  effectiveSeason: Season;
  recordGameRun: (score: number, floorsCleared: number) => void;
  selectActiveBoss: (bossId: string) => void;
  damageBoss: (amount: number, sourceLabel?: string) => void;
  reviveBoss: (bossId: string) => void;
  clearDungeonFloor: (floorNum: number) => void;
  recordWorkoutRound: () => void;
  selectActiveAlly: (allyId: string) => void;
  answerAllyDialogue: (
    allyId: string,
    choice: AllyDialogueChoice
  ) => { bondRankedUp: boolean; newRank: number; comboNow: number };
  fireAllyUltimateCombo: (
    ultimateName: string,
    ultimateBaseDamage: number
  ) => { ok: boolean; damage: number; bossDefeated: boolean };
  visitIsekaiCity: (cityId: string) => void;
  performGachaPull: (count: 1 | 5) => { ok: boolean; message: string; pulls: GachaPullRecord[] };
  addAnimeEntry: (entry: Omit<AnimeEntry, 'id' | 'updatedAt'>) => void;
  updateAnimeEntry: (id: string, patch: Partial<AnimeEntry>) => void;
  incrementAnimeEpisode: (id: string) => void;
  deleteAnimeEntry: (id: string) => void;
  claimDailyChallenge: (id: string) => void;
  // Expansion Systems: Debt/Forgiveness, Buffs, Arcs, Reward Lock, Maintenance, Lite Mode, Undo, 100-Node Tree
  xpModifierSummary: { netPct: number; envBonus: number; recBonus: number; debtPenalty: number; isLite: boolean };
  useMonthlyForgiveness: () => void;
  toggleBuff: (id: 'env_focus' | 'recovery_ready') => void;
  addMaintenanceQuest: (templateId: string) => void;
  addArc: (arc: Omit<ArcEntry, 'id' | 'hoursInvested' | 'bestStreak' | 'questsCleared' | 'status'>) => void;
  completeArc: (arcId: string) => void;
  deleteArc: (arcId: string) => void;
  startRewardWindow: (minutes: number) => void;
  lockRewardNow: () => void;
  toggleLiteMode: (days?: number) => void;
  undoLastQuestAction: () => void;
  upgradeShadowTree100: (nodeId: string) => void;
  // Backup & Reset & QA
  exportBackupJson: () => Promise<void>;
  importBackupJson: (raw: string) => Promise<{ ok: boolean; message: string }>;
  resetAllData: () => void;
  runSelfDiagnostics: () => { name: string; pass: boolean; detail: string }[];
}

const ShadowContext = createContext<ShadowContextValue | null>(null);

function resolveTimeOfDay(mode: AppSettings['timeOfDayMode']): 'dawn' | 'day' | 'sunset' | 'night' {
  if (mode !== 'auto') return mode;
  const h = new Date().getHours();
  if (h >= 4 && h < 8) return 'dawn';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'sunset';
  return 'night';
}

function bumpDaily(challenges: DailyChallenge[], kind: DailyChallenge['kind'], amount = 1): DailyChallenge[] {
  return challenges.map((c) => (c.kind === kind && !c.claimed ? { ...c, progress: Math.min(c.target, c.progress + amount) } : c));
}

function rollGachaRarity(pity: number): ItemRarity {
  if (pity >= 9) {
    // Guaranteed rare+ on 10th pull
    const r = Math.random();
    if (r < 0.05) return 'mythic';
    if (r < 0.2) return 'legendary';
    if (r < 0.5) return 'epic';
    return 'rare';
  }
  const r = Math.random();
  if (r < 0.025) return 'mythic';
  if (r < 0.095) return 'legendary';
  if (r < 0.245) return 'epic';
  if (r < 0.545) return 'rare';
  return 'common';
}

function getCurrentMonthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

function isLiteModeActive(state: Pick<ShadowState, 'liteModeUntil'>): boolean {
  if (!state.liteModeUntil) return false;
  return new Date(state.liteModeUntil).getTime() > Date.now();
}

function computeXpModifier(state: Pick<ShadowState, 'buffs' | 'debuffs' | 'liteModeUntil'>) {
  const now = Date.now();
  const isLite = isLiteModeActive(state);
  const envBuff = (state.buffs || []).find((b) => b.id === 'env_focus');
  const recBuff = (state.buffs || []).find((b) => b.id === 'recovery_ready');
  const envBonus = envBuff && envBuff.active && new Date(envBuff.expiresAt).getTime() > now ? envBuff.xpBonusPct : 0;
  const recBonus = recBuff && recBuff.active && new Date(recBuff.expiresAt).getTime() > now ? recBuff.xpBonusPct : 0;
  const rawDebt = (state.debuffs || []).reduce((sum, d) => sum + d.xpPenaltyPct, 0);
  // Anti-burnout: suspend debt penalty while Lite Mode is active
  const debtPenalty = isLite ? 0 : Math.min(35, rawDebt);
  const netPct = envBonus + recBonus - debtPenalty;
  return { netPct, envBonus, recBonus, debtPenalty, isLite };
}

function loadState(): ShadowState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<ShadowState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) return INITIAL_STATE;
    const today = new Date().toISOString().slice(0, 10);
    const curMonth = getCurrentMonthKey();
    const mergedOrder = parsed.settings?.sectionOrder?.includes('rpg')
      ? parsed.settings.sectionOrder
      : INITIAL_STATE.settings.sectionOrder;
    const hasDaily = parsed.dailyChallengeDate === today && Array.isArray(parsed.dailyChallenges) && parsed.dailyChallenges.length > 0;
    const isSameMonth = parsed.monthlyForgivenessMonth === curMonth;
    const savedCitiesMap = new Map(
      Array.isArray(parsed.isekaiCities) ? parsed.isekaiCities.map((c) => [c.id, c]) : []
    );
    const mergedCities = INITIAL_ISEKAI_CITIES.map((city) => {
      const prev = savedCitiesMap.get(city.id);
      if (!prev) return city;
      return {
        ...city,
        visits: typeof prev.visits === 'number' ? prev.visits : city.visits,
        followers: typeof prev.followers === 'number' ? Math.max(city.baseFollowers, prev.followers) : city.followers,
      };
    });
    const safeLevel = Math.max(1, Number(parsed.profile.level) || 1);
    return {
      ...INITIAL_STATE,
      ...parsed,
      bosses: Array.isArray(parsed.bosses) && parsed.bosses.length >= 5 ? parsed.bosses : INITIAL_BOSSES,
      activeBossId: parsed.activeBossId || INITIAL_BOSSES[0].id,
      dungeonFloor: typeof parsed.dungeonFloor === 'number' ? parsed.dungeonFloor : 1,
      workoutRoundsDone: typeof parsed.workoutRoundsDone === 'number' ? parsed.workoutRoundsDone : 0,
      isekaiCities: mergedCities,
      activeCityId:
        parsed.activeCityId && mergedCities.some((c) => c.id === parsed.activeCityId)
          ? parsed.activeCityId
          : mergedCities[0].id,
      activeAllyId:
        parsed.activeAllyId && ANIME_ALLIES.some((a) => a.id === parsed.activeAllyId)
          ? parsed.activeAllyId
          : ANIME_ALLIES[0].id,
      allyBonds: parsed.allyBonds && typeof parsed.allyBonds === 'object' ? parsed.allyBonds : {},
      allyComboGauge:
        parsed.allyComboGauge && typeof parsed.allyComboGauge.charge === 'number'
          ? {
              charge: Math.max(0, Math.min(100, parsed.allyComboGauge.charge)),
              totalUltimatesFired: parsed.allyComboGauge.totalUltimatesFired || 0,
            }
          : { charge: 35, totalUltimatesFired: 0 },
      gachaPity: typeof parsed.gachaPity === 'number' ? parsed.gachaPity : 0,
      totalGachaPulls: typeof parsed.totalGachaPulls === 'number' ? parsed.totalGachaPulls : 0,
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics) ? parsed.unlockedCosmetics : ['gc_badge_dawn'],
      recentGachaPulls: Array.isArray(parsed.recentGachaPulls) ? parsed.recentGachaPulls : [],
      animeWatchlist: Array.isArray(parsed.animeWatchlist) ? parsed.animeWatchlist : INITIAL_ANIME_WATCHLIST,
      dailyChallengeDate: today,
      dailyChallenges: hasDaily ? (parsed.dailyChallenges as DailyChallenge[]) : createDailyChallenges(),
      debuffs: Array.isArray(parsed.debuffs) ? parsed.debuffs : [],
      monthlyForgivenessMonth: curMonth,
      monthlyForgivenessLeft: isSameMonth && typeof parsed.monthlyForgivenessLeft === 'number'
        ? parsed.monthlyForgivenessLeft
        : 2,
      buffs: Array.isArray(parsed.buffs) && parsed.buffs.length >= 2 ? parsed.buffs : INITIAL_STATE.buffs,
      arcs: Array.isArray(parsed.arcs) && parsed.arcs.length > 0 ? parsed.arcs : INITIAL_ARCS,
      rewardLock: parsed.rewardLock && typeof parsed.rewardLock.unlockedMinutes === 'number'
        ? parsed.rewardLock
        : INITIAL_STATE.rewardLock,
      liteModeUntil: typeof parsed.liteModeUntil === 'string' ? parsed.liteModeUntil : null,
      lastUndo: parsed.lastUndo || null,
      shadowTree100: Array.isArray(parsed.shadowTree100) && parsed.shadowTree100.length >= 100
        ? parsed.shadowTree100
        : INITIAL_SHADOW_TREE_100,
      profile: {
        ...INITIAL_STATE.profile,
        ...parsed.profile,
        level: safeLevel,
        xpToNext: getXpForNextLevel(safeLevel),
        stats: { ...INITIAL_STATE.profile.stats, ...(parsed.profile.stats || {}) },
        bioSim: { ...INITIAL_STATE.profile.bioSim, ...(parsed.profile.bioSim || {}) },
      },
      settings: {
        ...INITIAL_STATE.settings,
        ...(parsed.settings || {}),
        hapticsEnabled: parsed.settings?.hapticsEnabled ?? true,
        timeOfDayMode: parsed.settings?.timeOfDayMode || 'auto',
        seasonMode: parsed.settings?.seasonMode || 'auto',
        sectionOrder: mergedOrder,
        hiddenGalleryUrls: Array.isArray(parsed.settings?.hiddenGalleryUrls)
          ? parsed.settings.hiddenGalleryUrls
          : [],
        galleryTags:
          parsed.settings?.galleryTags && typeof parsed.settings.galleryTags === 'object'
            ? parsed.settings.galleryTags
            : {},
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export const ShadowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ShadowState>(() => loadState());
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const effectiveTimeOfDay = resolveTimeOfDay(state.settings.timeOfDayMode);
  const effectiveSeason = resolveSeasonByDate(state.settings.seasonMode);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota full
    }
  }, [state]);

  // Sync HTML dir/lang/theme/time/accessibility attributes
  useEffect(() => {
    const html = document.documentElement;
    html.lang = state.settings.language;
    html.dir = state.settings.language === 'ar' ? 'rtl' : 'ltr';
    html.classList.toggle('dark', state.settings.darkMode);
    html.dataset.accent = state.settings.accent;
    html.dataset.scale = state.settings.textScale;
    html.dataset.time = effectiveTimeOfDay;
    html.dataset.season = effectiveSeason;
    html.classList.toggle('high-contrast', state.settings.highContrast);
    html.classList.toggle('reduced-motion', state.settings.reducedMotion);
    html.classList.toggle('low-perf', state.settings.lowPerfMode);
  }, [state.settings, effectiveTimeOfDay, effectiveSeason]);

  const showToast = useCallback(
    (title: string, body?: string) => {
      if (isQuietNow(state.settings)) return;
      const id = uid('toast');
      setToast({ id, title, body });
      window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur));
      }, 3600);
    },
    [state.settings]
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const categoryToStat = (cat: QuestCategory): keyof ShadowState['profile']['stats'] => {
    const map: Record<QuestCategory, keyof ShadowState['profile']['stats']> = {
      study: 'knowledge',
      training: 'discipline',
      project: 'planning',
      discipline: 'discipline',
      creativity: 'creativity',
      personal: 'focus',
      exploration: 'exploration',
    };
    return map[cat] || 'focus';
  };

  const addQuest = useCallback<ShadowContextValue['addQuest']>(
    (q) => {
      const quest: Quest = {
        ...q,
        id: uid('q'),
        status: 'active',
        delayCount: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        quests: [quest, ...prev.quests],
        archive: [
          {
            id: uid('ar'),
            type: 'system' as const,
            title: prev.settings.language === 'ar' ? `إضافة مهمة: ${q.title}` : `Quest added: ${q.title}`,
            timestamp: new Date().toISOString(),
          },
          ...prev.archive,
        ].slice(0, 180),
      }));
      playTone('click', state.settings.soundEnabled);
      showToast(state.settings.language === 'ar' ? 'تمت إضافة المهمة' : 'Quest Added', q.title);
    },
    [showToast, state.settings.language, state.settings.soundEnabled]
  );

  const completeQuest = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.quests.find((q) => q.id === id);
        if (!target || target.status === 'completed') return prev;
        const quests = prev.quests.map((q) =>
          q.id === id ? { ...q, status: 'completed' as const, completedAt: new Date().toISOString() } : q
        );
        // Award a crafting shard on every completion
        const inventory = prev.inventory.map((it) =>
          it.id === 'mat_shard' ? { ...it, quantity: it.quantity + 1 } : it
        );
        // Deal automatic RPG Boss damage + active anime ally bond-scaled follow-up strike!
        const activeAlly = ANIME_ALLIES.find((a) => a.id === prev.activeAllyId) || ANIME_ALLIES[0];
        const bond = prev.allyBonds?.[activeAlly.id] || getDefaultBondState(activeAlly.id);
        const allyMult = getAllyBondMultiplier(bond.rank);
        const seasonMeta = YEAR_SEASONS[resolveSeasonByDate(prev.settings.seasonMode)];
        const bossDmg = Math.max(25, target.difficulty * 22) + Math.round(activeAlly.strikePower * allyMult);
        let defeatedBossBonusXp = 0;
        let defeatedBossBonusGold = 0;
        const bosses = prev.bosses.map((b) => {
          if (b.id !== prev.activeBossId || b.defeated) return b;
          const nextHp = Math.max(0, b.hp - bossDmg);
          if (nextHp === 0) {
            defeatedBossBonusXp = b.rewardXp;
            defeatedBossBonusGold = b.rewardGold;
            return { ...b, hp: 0, defeated: true };
          }
          return { ...b, hp: nextHp };
        });
        // Grow followers in the active Isekai city when completing a quest!
        const followerGain = 15 + target.difficulty * 8;
        const isekaiCities = prev.isekaiCities.map((c) =>
          c.id === prev.activeCityId ? { ...c, followers: c.followers + followerGain } : c
        );
        const dailyChallenges = bumpDaily(prev.dailyChallenges, 'quests', 1);
        const mod = computeXpModifier(prev);
        const xpMult = Math.max(0.5, 1 + (seasonMeta.xpBonusPct + mod.netPct) / 100);
        const goldMult = 1 + seasonMeta.goldBonusPct / 100;
        const lang = prev.settings.language;
        const rankTier = getRankTier(prev.profile.level, prev.profile.streakDays);
        // Clear any debt debuff linked to this completed quest
        const debuffs = (prev.debuffs || []).filter((d) => d.questId !== id);
        // Store undo snapshot for quick one-click recovery
        const lastUndo: UndoSnapshot = {
          id: uid('un'),
          label: { ar: `تراجع عن إكمال: ${target.title}`, en: `Undo complete: ${target.title}` },
          questId: id,
          previousStatus: target.status,
          previousDueDate: target.dueDate,
          timestamp: new Date().toISOString(),
        };
        // Update active Arc progress
        const arcs = (prev.arcs || []).map((arc) =>
          arc.status === 'active'
            ? {
                ...arc,
                questsCleared: arc.questsCleared + 1,
                bestStreak: Math.max(arc.bestStreak, prev.profile.streakDays),
              }
            : arc
        );
        const nextCombo = Math.min(100, (prev.allyComboGauge?.charge || 0) + 18);
        const nextBase: ShadowState = {
          ...prev,
          quests,
          inventory,
          bosses,
          isekaiCities,
          dailyChallenges,
          debuffs,
          lastUndo,
          arcs,
          allyComboGauge: {
            charge: nextCombo,
            totalUltimatesFired: prev.allyComboGauge?.totalUltimatesFired || 0,
          },
          guild: prev.guild.joined
            ? {
                ...prev.guild,
                xp: prev.guild.xp + Math.round(target.xpReward * 0.4),
                weeklyProgress: Math.min(prev.guild.weeklyTarget, prev.guild.weeklyProgress + 1),
              }
            : prev.guild,
          profile: {
            ...prev.profile,
            rank: rankTier.name[lang],
            streakDays: prev.profile.streakDays,
            bioSim: {
              ...prev.profile.bioSim,
              learning: Math.min(100, prev.profile.bioSim.learning + (target.category === 'study' ? 2 : 0)),
              commitment: Math.min(100, prev.profile.bioSim.commitment + 1),
              projects: Math.min(100, prev.profile.bioSim.projects + (target.category === 'project' ? 2 : 0)),
              innovation: Math.min(100, prev.profile.bioSim.innovation + (target.category === 'creativity' ? 2 : 0)),
            },
          },
        };
        const statKey = categoryToStat(target.category);
        return applyXpAndCascade(
          nextBase,
          Math.round(target.xpReward * xpMult) + defeatedBossBonusXp,
          Math.round(target.goldReward * goldMult) + defeatedBossBonusGold,
          { key: statKey, amount: target.difficulty },
          {
            type: 'quest_completed',
            title:
              defeatedBossBonusXp > 0
                ? lang === 'ar'
                  ? `هزمت البوس بمساعدة ${activeAlly.name.ar}: ${target.title}`
                  : `Boss defeated with ${activeAlly.name.en}: ${target.title}`
                : lang === 'ar'
                ? `إكمال: ${target.title} (-${bossDmg} HP · +${followerGain} متابع)`
                : `Completed: ${target.title} (-${bossDmg} HP · +${followerGain} followers)`,
          }
        );
      });
      playTone('complete', state.settings.soundEnabled);
      window.setTimeout(() => playTone('allyStrike', state.settings.soundEnabled), 140);
      triggerHaptic('ally', state.settings.hapticsEnabled);
      showToast(
        state.settings.language === 'ar' ? 'أُنجزت المهمة + ضربة الحليف!' : 'Quest Done + Ally Strike!',
        '+XP · +Gold · +Followers · Boss HP↓'
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const delayQuest = useCallback(
    (id: string) => {
      let appliedDebuff = false;
      setState((prev) => {
        const target = prev.quests.find((q) => q.id === id);
        if (!target) return prev;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dueDate = tomorrow.toISOString().slice(0, 10);
        const lastUndo: UndoSnapshot = {
          id: uid('un'),
          label: { ar: `تراجع عن تأجيل: ${target.title}`, en: `Undo delay: ${target.title}` },
          questId: id,
          previousStatus: target.status,
          previousDueDate: target.dueDate,
          timestamp: new Date().toISOString(),
        };
        const shouldDebuff =
          !isLiteModeActive(prev) &&
          (target.priority === 'high' || target.priority === 'critical') &&
          !(prev.debuffs || []).some((d) => d.questId === id);
        const debuffs: DebtDebuff[] = shouldDebuff
          ? [
              ...(prev.debuffs || []),
              {
                id: uid('db'),
                questId: id,
                questTitle: target.title,
                xpPenaltyPct: 12,
                createdAt: new Date().toISOString(),
              },
            ]
          : prev.debuffs || [];
        appliedDebuff = shouldDebuff;
        return {
          ...prev,
          quests: prev.quests.map((q) =>
            q.id === id ? { ...q, status: 'delayed' as const, dueDate, delayCount: q.delayCount + 1 } : q
          ),
          debuffs,
          lastUndo,
          archive: [
            {
              id: uid('ar'),
              type: 'quest_delayed' as const,
              title: prev.settings.language === 'ar'
                ? `تأجيل: ${target.title}${shouldDebuff ? ' (دين -12% XP حتى الإنجاز)' : ''}`
                : `Delayed: ${target.title}${shouldDebuff ? ' (-12% XP Debt Debuff)' : ''}`,
              timestamp: new Date().toISOString(),
            },
            ...prev.archive,
          ].slice(0, 180),
        };
      });
      showToast(
        state.settings.language === 'ar'
          ? appliedDebuff
            ? 'تم التأجيل مع دين مؤقت (-12% XP)'
            : 'تم تأجيل المهمة لليوم التالي'
          : appliedDebuff
          ? 'Delayed with temporary -12% XP Debt'
          : 'Quest rescheduled to tomorrow',
        appliedDebuff
          ? state.settings.language === 'ar'
            ? 'أكملها لإزالة الدين أو استخدم بطاقة الإعفاء الشهرية.'
            : 'Clear it to lift the debuff or use a Monthly Forgiveness Card.'
          : undefined
      );
    },
    [showToast, state.settings.language]
  );

  const cancelQuest = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.quests.find((q) => q.id === id);
      if (!target) return prev;
      return {
        ...prev,
        quests: prev.quests.map((q) => (q.id === id ? { ...q, status: 'cancelled' as const } : q)),
        archive: [
          {
            id: uid('ar'),
            type: 'quest_cancelled' as const,
            title: prev.settings.language === 'ar' ? `إلغاء: ${target.title}` : `Cancelled: ${target.title}`,
            timestamp: new Date().toISOString(),
          },
          ...prev.archive,
        ].slice(0, 180),
      };
    });
  }, []);

  const restoreQuest = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) => (q.id === id ? { ...q, status: 'active' as const } : q)),
    }));
  }, []);

  const deleteQuest = useCallback((id: string) => {
    setState((prev) => ({ ...prev, quests: prev.quests.filter((q) => q.id !== id) }));
  }, []);

  const updateQuest = useCallback((id: string, patch: Partial<Quest>) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));
  }, []);

  const autoPlanToday = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    let scheduled = 0;
    setState((prev) => {
      const priorityRank = { critical: 0, high: 1, medium: 2, low: 3 };
      const todays = prev.quests
        .filter((q) => q.status === 'active' && q.dueDate <= today)
        .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);

      let cursor = 9 * 60; // 09:00
      const updatedMap = new Map<string, { startTime: string; endTime: string; dueDate: string }>();
      for (const q of todays) {
        const dur = Math.max(25, Math.min(120, q.durationMinutes || 45));
        const sh = String(Math.floor(cursor / 60)).padStart(2, '0');
        const sm = String(cursor % 60).padStart(2, '0');
        const end = cursor + dur;
        const eh = String(Math.floor(end / 60)).padStart(2, '0');
        const em = String(end % 60).padStart(2, '0');
        updatedMap.set(q.id, { startTime: `${sh}:${sm}`, endTime: `${eh}:${em}`, dueDate: today });
        cursor = end + 15; // 15-min recovery buffer
        scheduled += 1;
      }

      return {
        ...prev,
        quests: prev.quests.map((q) => {
          const hit = updatedMap.get(q.id);
          return hit ? { ...q, ...hit } : q;
        }),
      };
    });
    showToast(
      state.settings.language === 'ar'
        ? 'تم توليد خطة يوم ذكية بدون تعارضات'
        : 'Smart day plan generated without overlaps'
    );
    return scheduled;
  }, [showToast, state.settings.language]);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch, lastActiveAt: new Date().toISOString() },
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const useRestDay = useCallback(() => {
    setState((prev) => {
      if (prev.profile.restDaysRemaining <= 0) return prev;
      const recoveryUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const buffs: ActiveBuff[] = (prev.buffs || []).map((b) =>
        b.id === 'recovery_ready' ? { ...b, active: true, expiresAt: recoveryUntil } : b
      );
      return {
        ...prev,
        buffs,
        profile: {
          ...prev.profile,
          restDaysRemaining: prev.profile.restDaysRemaining - 1,
          bioSim: { ...prev.profile.bioSim, wellbeing: Math.min(100, prev.profile.bioSim.wellbeing + 8) },
        },
        archive: [
          {
            id: uid('ar'),
            type: 'system',
            title: prev.settings.language === 'ar' ? 'تفعيل يوم راحة + بف التعافي (+10% XP)' : 'Rest day + Recovery Buff (+10% XP)',
            timestamp: new Date().toISOString(),
          },
          ...prev.archive,
        ],
      };
    });
    showToast(
      state.settings.language === 'ar' ? 'يوم راحة مفعّل + بف التعافي!' : 'Rest Day + Recovery Buff!',
      state.settings.language === 'ar' ? 'السلسلة محمية و+10% XP لمدة 24 ساعة.' : 'Streak protected & +10% XP for 24h.'
    );
  }, [showToast, state.settings.language]);

  const addProject = useCallback<ShadowContextValue['addProject']>((p) => {
    setState((prev) => ({
      ...prev,
      projects: [
        {
          id: uid('p'),
          ...p,
          status: 'active',
          milestones: [],
          changelog: [{ id: uid('cl'), date: new Date().toISOString(), note: prev.settings.language === 'ar' ? 'إنشاء المشروع' : 'Project created' }],
        },
        ...prev.projects,
      ],
    }));
  }, []);

  const toggleMilestone = useCallback((projectId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const milestones = p.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
        return { ...p, milestones };
      }),
    }));
  }, []);

  const addMilestone = useCallback((projectId: string, title: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              milestones: [...p.milestones, { id: uid('m'), title, done: false }],
              changelog: [{ id: uid('cl'), date: new Date().toISOString(), note: `+ ${title}` }, ...p.changelog].slice(0, 20),
            }
          : p
      ),
    }));
  }, []);

  const setProjectStatus = useCallback((projectId: string, status: Project['status']) => {
    setState((prev) => {
      const updated = {
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, status } : p)),
      };
      if (status === 'completed') {
        return applyXpAndCascade(updated, 200, 120, { key: 'planning', amount: 4 }, { type: 'system', title: `Project completed` });
      }
      return updated;
    });
  }, []);

  const addCalendarEvent = useCallback<ShadowContextValue['addCalendarEvent']>((ev) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: [...prev.calendarEvents, { ...ev, id: uid('ev') }],
    }));
  }, []);

  const deleteCalendarEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((ev) => ev.id !== id),
    }));
  }, []);

  const logFocusSession = useCallback(
    (minutes: number, questId?: string, questTitle?: string) => {
      const rewardBonusMin = Math.max(5, Math.round(minutes * 0.4));
      let totalXpGain = 0;
      setState((prev) => {
        const mod = computeXpModifier(prev);
        const rawXp = Math.max(20, Math.round(minutes * 2.5));
        const xpGain = Math.round(rawXp * Math.max(0.5, 1 + mod.netPct / 100));
        totalXpGain = xpGain;
        // Unlock XP-gated distraction reward window & activate Environment Buff for 6h!
        const envExpires = new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString();
        const buffs: ActiveBuff[] = (prev.buffs || []).map((b) =>
          b.id === 'env_focus' ? { ...b, active: true, expiresAt: envExpires } : b
        );
        const arcs = (prev.arcs || []).map((arc) =>
          arc.status === 'active'
            ? { ...arc, hoursInvested: Number((arc.hoursInvested + minutes / 60).toFixed(1)) }
            : arc
        );
        const next: ShadowState = {
          ...prev,
          buffs,
          arcs,
          allyComboGauge: {
            charge: Math.min(100, (prev.allyComboGauge?.charge || 0) + 15),
            totalUltimatesFired: prev.allyComboGauge?.totalUltimatesFired || 0,
          },
          dailyChallenges: bumpDaily(prev.dailyChallenges, 'workout', 1),
          rewardLock: {
            ...prev.rewardLock,
            unlockedMinutes: Math.min(180, (prev.rewardLock?.unlockedMinutes || 0) + rewardBonusMin),
          },
          focusSessions: [
            { id: uid('fs'), questId, questTitle, minutes, mode: 'focus', completedAt: new Date().toISOString() },
            ...prev.focusSessions,
          ],
        };
        return applyXpAndCascade(
          next,
          xpGain,
          Math.round(minutes * 0.8),
          { key: 'focus', amount: Math.max(1, Math.round(minutes / 15)) },
          {
            type: 'focus',
            title:
              prev.settings.language === 'ar'
                ? `جلسة تركيز (${minutes} دقيقة) · +${rewardBonusMin}د مكافأة`
                : `Focus session (${minutes} min) · +${rewardBonusMin}m reward`,
            detail: questTitle,
          }
        );
      });
      playTone('focusEnd', state.settings.soundEnabled);
      showToast(
        state.settings.language === 'ar' ? 'انتهت جلسة التركيز!' : 'Focus Complete!',
        `+${totalXpGain} XP · +${rewardBonusMin}m ${state.settings.language === 'ar' ? 'نافذة مكافأة' : 'reward unlocked'}`
      );
    },
    [showToast, state.settings.language, state.settings.soundEnabled]
  );

  const visitRegion = useCallback(
    (regionId: string) => {
      setState((prev) => {
        const region = prev.regions.find((r) => r.id === regionId);
        if (!region) return prev;
        const completedCount = prev.quests.filter((q) => q.status === 'completed').length;
        if (prev.profile.level < region.requiredLevel || completedCount < region.requiredQuests) return prev;
        const next: ShadowState = {
          ...prev,
          profile: { ...prev.profile, worldEntries: prev.profile.worldEntries + 1 },
          regions: prev.regions.map((r) => (r.id === regionId ? { ...r, visits: r.visits + 1 } : r)),
          inventory: prev.inventory.map((it) =>
            it.id === 'mat_iron' ? { ...it, quantity: it.quantity + 1 } : it
          ),
        };
        return applyXpAndCascade(
          next,
          30,
          20,
          { key: 'exploration', amount: 2 },
          {
            type: 'world',
            title:
              prev.settings.language === 'ar'
                ? `استكشاف: ${region.name.ar}`
                : `Explored: ${region.name.en}`,
          }
        );
      });
      playTone('pickup', state.settings.soundEnabled);
    },
    [state.settings.soundEnabled]
  );

  const chooseDialogue = useCallback(
    (npcId: string, choiceId: string) => {
      const npc = state.npcs.find((n) => n.id === npcId);
      const choice = npc?.choices.find((c) => c.id === choiceId);
      if (!npc || !choice) return { ok: false, reply: '' };
      const lang = state.settings.language;
      if (choice.requiredStat && state.profile.stats[choice.requiredStat.key] < choice.requiredStat.min) {
        return {
          ok: false,
          reply:
            lang === 'ar'
              ? `يتطلب هذا الخيار ${choice.requiredStat.key} بقيمة ${choice.requiredStat.min} على الأقل.`
              : `Requires ${choice.requiredStat.key} ≥ ${choice.requiredStat.min}.`,
        };
      }

      setState((prev) => {
        const quests = choice.grantQuestTitle
          ? [
              {
                id: uid('q'),
                title: lang === 'ar' ? choice.grantQuestTitle.ar : choice.grantQuestTitle.en,
                description: lang === 'ar' ? `مهمة من ${npc.name.ar}` : `Quest granted by ${npc.name.en}`,
                category: 'planning' as QuestCategory,
                priority: 'high' as const,
                status: 'active' as const,
                xpReward: 130,
                goldReward: 60,
                difficulty: 4 as const,
                dueDate: new Date().toISOString().slice(0, 10),
                durationMinutes: 45,
                delayCount: 0,
                qualityScore: 9,
                createdAt: new Date().toISOString(),
              },
              ...prev.quests,
            ]
          : prev.quests;
        const next: ShadowState = {
          ...prev,
          quests,
          npcs: prev.npcs.map((n) =>
            n.id === npcId ? { ...n, relationship: Math.min(100, n.relationship + choice.relationshipDelta) } : n
          ),
        };
        return applyXpAndCascade(next, choice.rewardXp || 0, choice.rewardGold || 0);
      });
      playTone('complete', state.settings.soundEnabled);
      return { ok: true, reply: lang === 'ar' ? choice.reply.ar : choice.reply.en };
    },
    [state.npcs, state.profile.stats, state.settings.language, state.settings.soundEnabled]
  );

  const readStoryScene = useCallback((sceneId: string) => {
    setState((prev) => {
      const sc = prev.storyScenes.find((s) => s.id === sceneId);
      if (!sc || sc.read) return prev;
      const next: ShadowState = {
        ...prev,
        storyScenes: prev.storyScenes.map((s) => (s.id === sceneId ? { ...s, read: true } : s)),
      };
      return applyXpAndCascade(
        next,
        sc.xpReward,
        40,
        { key: 'knowledge', amount: 2 },
        {
          type: 'story',
          title:
            prev.settings.language === 'ar'
              ? `إتمام مشهد: ${sc.title.ar}`
              : `Story scene read: ${sc.title.en}`,
        }
      );
    });
  }, []);

  const claimWorldEvent = useCallback(
    (eventId: string) => {
      setState((prev) => {
        const ev = prev.worldEvents.find((e) => e.id === eventId);
        if (!ev || ev.claimed) return prev;
        const next: ShadowState = {
          ...prev,
          worldEvents: prev.worldEvents.map((e) => (e.id === eventId ? { ...e, claimed: true } : e)),
        };
        return applyXpAndCascade(
          next,
          ev.rewardXp,
          ev.rewardGold,
          undefined,
          {
            type: 'world',
            title: prev.settings.language === 'ar' ? `مكافأة حدث: ${ev.title.ar}` : `Event claimed: ${ev.title.en}`,
          }
        );
      });
      playTone('levelup', state.settings.soundEnabled);
    },
    [state.settings.soundEnabled]
  );

  const toggleGuildJoin = useCallback(() => {
    setState((prev) => ({ ...prev, guild: { ...prev.guild, joined: !prev.guild.joined } }));
  }, []);

  const toggleEquipItem = useCallback((itemId: string) => {
    setState((prev) => {
      const target = prev.inventory.find((i) => i.id === itemId);
      if (!target || target.slot === 'material' || target.slot === 'consumable') return prev;
      return {
        ...prev,
        inventory: prev.inventory.map((it) => {
          if (it.id === itemId) return { ...it, equipped: !it.equipped };
          if (!target.equipped && it.slot === target.slot && it.equipped) return { ...it, equipped: false };
          return it;
        }),
      };
    });
  }, []);

  const craftRecipe = useCallback(
    (recipeId: string) => {
      const rec = state.recipes.find((r) => r.id === recipeId);
      const lang = state.settings.language;
      if (!rec) return { ok: false, message: 'Recipe not found' };
      if (state.profile.level < rec.requiredLevel) {
        return {
          ok: false,
          message: lang === 'ar' ? `يتطلب المستوى ${rec.requiredLevel}` : `Requires level ${rec.requiredLevel}`,
        };
      }
      for (const req of rec.materials) {
        const owned = state.inventory.find((i) => i.id === req.itemId);
        if (!owned || owned.quantity < req.qty) {
          return {
            ok: false,
            message: lang === 'ar' ? `نقص في الخامة: ${req.name.ar}` : `Missing material: ${req.name.en}`,
          };
        }
      }

      setState((prev) => {
        const inv = prev.inventory
          .map((it) => {
            const req = rec.materials.find((m) => m.itemId === it.id);
            return req ? { ...it, quantity: it.quantity - req.qty } : it;
          })
          .filter((it) => it.quantity > 0 || it.slot === 'material');
        inv.unshift({
          id: uid('it'),
          name: rec.resultName,
          description: {
            ar: `مصنوعة في ورشة الظل (+${rec.bonusValue} ${rec.bonusStat}).`,
            en: `Crafted item (+${rec.bonusValue} ${rec.bonusStat}).`,
          },
          slot: rec.resultSlot,
          rarity: rec.resultRarity,
          quantity: 1,
          equipped: false,
          power: rec.power,
          bonusStat: rec.bonusStat,
          bonusValue: rec.bonusValue,
          acquiredAt: new Date().toISOString(),
          imageUrl: rec.imageUrl,
        });
        return applyXpAndCascade(
          { ...prev, inventory: inv },
          80,
          0,
          { key: rec.bonusStat, amount: 2 },
          {
            type: 'craft',
            title: lang === 'ar' ? `تصنيع: ${rec.resultName.ar}` : `Crafted: ${rec.resultName.en}`,
          }
        );
      });
      playTone('complete', state.settings.soundEnabled);
      return { ok: true, message: lang === 'ar' ? `تم تصنيع ${rec.resultName.ar}` : `Crafted ${rec.resultName.en}` };
    },
    [state.inventory, state.profile.level, state.recipes, state.settings.language, state.settings.soundEnabled]
  );

  const upgradeSkill = useCallback(
    (skillId: string) => {
      setState((prev) => {
        const sk = prev.skills.find((s) => s.id === skillId);
        if (!sk || sk.level >= sk.maxLevel || prev.profile.skillPoints < sk.costPoints) return prev;
        if (sk.requiresId) {
          const req = prev.skills.find((s) => s.id === sk.requiresId);
          if (!req || req.level < 1) return prev;
        }
        return {
          ...prev,
          profile: {
            ...prev.profile,
            skillPoints: prev.profile.skillPoints - sk.costPoints,
            stats: { ...prev.profile.stats, [sk.branch]: prev.profile.stats[sk.branch] + 3 },
          },
          skills: prev.skills.map((s) => (s.id === skillId ? { ...s, level: s.level + 1 } : s)),
        };
      });
      playTone('pickup', state.settings.soundEnabled);
    },
    [state.settings.soundEnabled]
  );

  const addNote = useCallback<ShadowContextValue['addNote']>((note) => {
    setState((prev) => ({
      ...prev,
      notes: [{ ...note, id: uid('n'), updatedAt: new Date().toISOString() }, ...prev.notes],
    }));
  }, []);

  const updateNote = useCallback((id: string, patch: Partial<NotePage>) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
  }, []);

  const addAiMessage = useCallback<ShadowContextValue['addAiMessage']>((msg) => {
    setState((prev) => ({
      ...prev,
      aiMessages: [...prev.aiMessages, { ...msg, id: uid('msg'), timestamp: new Date().toISOString() }].slice(-60),
    }));
  }, []);

  const clearAiMessages = useCallback(() => {
    setState((prev) => ({ ...prev, aiMessages: [] }));
  }, []);

  const addAiMemory = useCallback((fact: string) => {
    setState((prev) => ({
      ...prev,
      aiMemory: [{ id: uid('mem'), fact, createdAt: new Date().toISOString() }, ...prev.aiMemory],
    }));
  }, []);

  const deleteAiMemory = useCallback((id: string) => {
    setState((prev) => ({ ...prev, aiMemory: prev.aiMemory.filter((m) => m.id !== id) }));
  }, []);

  const updateAiMemory = useCallback((id: string, fact: string) => {
    setState((prev) => ({
      ...prev,
      aiMemory: prev.aiMemory.map((m) => (m.id === id ? { ...m, fact } : m)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        recentSearches: [clean, ...prev.settings.recentSearches.filter((x) => x !== clean)].slice(0, 6),
      },
    }));
  }, []);

  const togglePinnedGallery = useCallback((url: string) => {
    setState((prev) => {
      const exists = prev.settings.pinnedGalleryUrls.includes(url);
      return {
        ...prev,
        settings: {
          ...prev.settings,
          pinnedGalleryUrls: exists
            ? prev.settings.pinnedGalleryUrls.filter((u) => u !== url)
            : [url, ...prev.settings.pinnedGalleryUrls],
        },
      };
    });
  }, []);

  const setGalleryTag = useCallback((url: string, tag: GalleryCategory) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        galleryTags: {
          ...(prev.settings.galleryTags || {}),
          [url]: tag,
        },
      },
    }));
    playTone('click', state.settings.soundEnabled);
    triggerHaptic('tap', state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const toggleHideGalleryUrl = useCallback((url: string) => {
    setState((prev) => {
      const hidden = prev.settings.hiddenGalleryUrls || [];
      const exists = hidden.includes(url);
      return {
        ...prev,
        settings: {
          ...prev.settings,
          hiddenGalleryUrls: exists ? hidden.filter((u) => u !== url) : [url, ...hidden],
        },
      };
    });
    playTone('tab', state.settings.soundEnabled);
    triggerHaptic('soft', state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const addCancelledSpec = useCallback<ShadowContextValue['addCancelledSpec']>((entry) => {
    setState((prev) => ({
      ...prev,
      cancelledSpecs: [{ ...entry, id: uid('cs'), loggedAt: new Date().toISOString() }, ...prev.cancelledSpecs],
    }));
  }, []);

  const toggleFeatureFlag = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      featureFlags: prev.featureFlags.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)),
    }));
  }, []);

  const recordGameRun = useCallback((score: number, floorsCleared: number) => {
    const xpGain = Math.max(20, Math.min(250, Math.round(score / 4)));
    const goldGain = Math.max(15, Math.min(180, Math.round(score / 5)));
    setState((prev) => {
      const next: ShadowState = {
        ...prev,
        gameHighScore: Math.max(prev.gameHighScore, score),
        gameRuns: prev.gameRuns + 1,
        profile: {
          ...prev.profile,
          dungeonsCompleted: prev.profile.dungeonsCompleted + (floorsCleared > 0 ? 1 : 0),
        },
      };
      return applyXpAndCascade(
        next,
        xpGain,
        goldGain,
        { key: 'focus', amount: 1 },
        {
          type: 'world',
          title:
            prev.settings.language === 'ar'
              ? `غارة الدانجن: ${score} نقطة`
              : `Dungeon run: ${score} pts`,
        }
      );
    });
  }, []);

  const selectActiveBoss = useCallback((bossId: string) => {
    setState((prev) => ({ ...prev, activeBossId: bossId }));
  }, []);

  const damageBoss = useCallback(
    (amount: number, sourceLabel?: string) => {
      let defeatedName = '';
      setState((prev) => {
        const activeAlly = ANIME_ALLIES.find((a) => a.id === prev.activeAllyId) || ANIME_ALLIES[0];
        const bond = prev.allyBonds?.[activeAlly.id] || getDefaultBondState(activeAlly.id);
        const allyMult = getAllyBondMultiplier(bond.rank);
        const allyBonus = Math.round(activeAlly.strikePower * 0.45 * allyMult);
        const dmg = Math.max(5, Math.round(amount) + allyBonus);
        let bonusXp = 0;
        let bonusGold = 0;
        const lang = prev.settings.language;
        const bosses = prev.bosses.map((b) => {
          if (b.id !== prev.activeBossId || b.defeated) return b;
          const nextHp = Math.max(0, b.hp - dmg);
          if (nextHp === 0) {
            bonusXp = b.rewardXp;
            bonusGold = b.rewardGold;
            defeatedName = b.name[lang];
            return { ...b, hp: 0, defeated: true };
          }
          return { ...b, hp: nextHp };
        });
        return applyXpAndCascade(
          {
            ...prev,
            bosses,
            allyComboGauge: {
              charge: Math.min(100, (prev.allyComboGauge?.charge || 0) + 6),
              totalUltimatesFired: prev.allyComboGauge?.totalUltimatesFired || 0,
            },
            dailyChallenges: bumpDaily(prev.dailyChallenges, 'boss_hit', 1),
          },
          bonusXp || Math.round(dmg * 0.35),
          bonusGold || Math.round(dmg * 0.18),
          undefined,
          defeatedName
            ? {
                type: 'achievement',
                title: lang === 'ar' ? `هزيمة البوس: ${defeatedName}` : `Defeated Boss: ${defeatedName}`,
                detail: sourceLabel,
              }
            : undefined
        );
      });
      if (defeatedName) {
        playTone('levelup', state.settings.soundEnabled);
        triggerHaptic('victory', state.settings.hapticsEnabled);
        showToast(state.settings.language === 'ar' ? `سقط الزعيم: ${defeatedName}!` : `Boss Defeated: ${defeatedName}!`, '+XP · +Gold');
      } else {
        playTone('slash', state.settings.soundEnabled);
        triggerHaptic('hit', state.settings.hapticsEnabled);
      }
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const reviveBoss = useCallback((bossId: string) => {
    setState((prev) => ({
      ...prev,
      activeBossId: bossId,
      bosses: prev.bosses.map((b) => (b.id === bossId ? { ...b, hp: b.maxHp, defeated: false } : b)),
    }));
    playTone('tab', state.settings.soundEnabled);
    triggerHaptic('soft', state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const clearDungeonFloor = useCallback(
    (floorNum: number) => {
      const xpGain = 70 + floorNum * 18;
      const goldGain = 40 + floorNum * 12;
      setState((prev) => {
        const nextFloor = Math.max(prev.dungeonFloor, floorNum + 1);
        const inventory = prev.inventory.map((it) =>
          it.id === 'mat_shard' ? { ...it, quantity: it.quantity + 1 } : it
        );
        const isekaiCities = prev.isekaiCities.map((c) =>
          c.id === prev.activeCityId ? { ...c, followers: c.followers + 25 } : c
        );
        return applyXpAndCascade(
          {
            ...prev,
            dungeonFloor: nextFloor,
            inventory,
            isekaiCities,
            profile: { ...prev.profile, dungeonsCompleted: prev.profile.dungeonsCompleted + 1 },
          },
          xpGain,
          goldGain,
          { key: 'exploration', amount: 1 },
          {
            type: 'world',
            title:
              prev.settings.language === 'ar'
                ? `فتح الطابق ${floorNum} من الدانجن`
                : `Cleared Dungeon Floor ${floorNum}`,
          }
        );
      });
      playTone('levelup', state.settings.soundEnabled);
      triggerHaptic('victory', state.settings.hapticsEnabled);
      showToast(
        state.settings.language === 'ar' ? `تم اجتياز الطابق ${floorNum}!` : `Floor ${floorNum} Cleared!`,
        `+${xpGain} XP · +${goldGain} Gold`
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const recordWorkoutRound = useCallback(() => {
    setState((prev) => {
      const lang = prev.settings.language;
      const activeAlly = ANIME_ALLIES.find((a) => a.id === prev.activeAllyId) || ANIME_ALLIES[0];
      const bond = prev.allyBonds?.[activeAlly.id] || getDefaultBondState(activeAlly.id);
      const allyMult = getAllyBondMultiplier(bond.rank);
      const dmg = 20 + Math.round(activeAlly.strikePower * 0.4 * allyMult);
      let bonusXp = 0;
      let bonusGold = 0;
      const bosses = prev.bosses.map((b) => {
        if (b.id !== prev.activeBossId || b.defeated) return b;
        const nextHp = Math.max(0, b.hp - dmg);
        if (nextHp === 0) {
          bonusXp = b.rewardXp;
          bonusGold = b.rewardGold;
          return { ...b, hp: 0, defeated: true };
        }
        return { ...b, hp: nextHp };
      });
      const isekaiCities = prev.isekaiCities.map((c) =>
        c.id === prev.activeCityId ? { ...c, followers: c.followers + 10 } : c
      );
      return applyXpAndCascade(
        {
          ...prev,
          bosses,
          isekaiCities,
          allyComboGauge: {
            charge: Math.min(100, (prev.allyComboGauge?.charge || 0) + 10),
            totalUltimatesFired: prev.allyComboGauge?.totalUltimatesFired || 0,
          },
          dailyChallenges: bumpDaily(prev.dailyChallenges, 'workout', 1),
          workoutRoundsDone: prev.workoutRoundsDone + 1,
        },
        25 + bonusXp,
        10 + bonusGold,
        { key: 'discipline', amount: 1 },
        {
          type: 'focus',
          title: lang === 'ar' ? 'جولة تمرين (1د + 2ث راحة)' : 'Workout Round (1m + 2s rest)',
        }
      );
    });
    playTone('complete', state.settings.soundEnabled);
    triggerHaptic('success', state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const selectActiveAlly = useCallback(
    (allyId: string) => {
      const ally = ANIME_ALLIES.find((a) => a.id === allyId);
      if (!ally) return;
      setState((prev) => ({ ...prev, activeAllyId: allyId }));
      playTone('allyStrike', state.settings.soundEnabled);
      triggerHaptic('soft', state.settings.hapticsEnabled);
      showToast(
        state.settings.language === 'ar' ? `حليفك النشط: ${ally.name.ar}` : `Active Ally: ${ally.name.en}`,
        ally.perkLabel[state.settings.language]
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const answerAllyDialogue = useCallback(
    (allyId: string, choice: AllyDialogueChoice) => {
      const currentBond: AllyBondState = state.allyBonds?.[allyId] || getDefaultBondState(allyId);
      let rank = currentBond.rank;
      let xp = currentBond.xp + choice.bondXp;
      let bondRankedUp = false;
      while (rank < 10 && xp >= getBondXpForNextRank(rank)) {
        xp -= getBondXpForNextRank(rank);
        rank += 1;
        bondRankedUp = true;
      }
      if (rank >= 10) xp = Math.min(xp, getBondXpForNextRank(10));
      const comboNow = Math.min(100, (state.allyComboGauge?.charge || 0) + choice.comboGain);
      const nextBond: AllyBondState = {
        allyId,
        rank,
        xp,
        conversationsDone: currentBond.conversationsDone + 1,
        chosenNodeIds: [choice.id, ...currentBond.chosenNodeIds].slice(0, 30),
      };

      setState((prev) => {
        const ally = ANIME_ALLIES.find((a) => a.id === allyId);
        const lang = prev.settings.language;
        const base: ShadowState = {
          ...prev,
          allyBonds: { ...(prev.allyBonds || {}), [allyId]: nextBond },
          allyComboGauge: {
            charge: Math.min(100, (prev.allyComboGauge?.charge || 0) + choice.comboGain),
            totalUltimatesFired: prev.allyComboGauge?.totalUltimatesFired || 0,
          },
        };
        if (choice.goldGain || bondRankedUp) {
          return applyXpAndCascade(
            base,
            bondRankedUp ? 60 : 12,
            choice.goldGain || 0,
            undefined,
            bondRankedUp && ally
              ? {
                  type: 'achievement',
                  title:
                    lang === 'ar'
                      ? `ارتقاء الرابطة مع ${ally.name.ar} إلى رتبة ${rank}!`
                      : `Bond with ${ally.name.en} reached Rank ${rank}!`,
                }
              : undefined
          );
        }
        return base;
      });

      if (bondRankedUp) {
        playTone('levelup', state.settings.soundEnabled);
        triggerHaptic('victory', state.settings.hapticsEnabled);
        showToast(
          state.settings.language === 'ar' ? `ارتقت الرابطة إلى رتبة ${rank}!` : `Bond Rank Up → ${rank}!`,
          `×${getAllyBondMultiplier(rank)} ${state.settings.language === 'ar' ? 'قوة الحليف' : 'Ally Power'}`
        );
      } else {
        playTone('pickup', state.settings.soundEnabled);
        triggerHaptic('soft', state.settings.hapticsEnabled);
      }

      return { bondRankedUp, newRank: rank, comboNow };
    },
    [showToast, state.allyBonds, state.allyComboGauge, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const fireAllyUltimateCombo = useCallback(
    (ultimateName: string, ultimateBaseDamage: number) => {
      const charge = state.allyComboGauge?.charge || 0;
      const activeBoss = state.bosses.find((b) => b.id === state.activeBossId) || state.bosses[0];
      if (charge < 100 || !activeBoss || activeBoss.defeated) {
        playTone('error', state.settings.soundEnabled);
        triggerHaptic('error', state.settings.hapticsEnabled);
        return { ok: false, damage: 0, bossDefeated: false };
      }

      const activeAlly = ANIME_ALLIES.find((a) => a.id === state.activeAllyId) || ANIME_ALLIES[0];
      const bond = state.allyBonds?.[activeAlly.id] || getDefaultBondState(activeAlly.id);
      const bondMult = getAllyBondMultiplier(bond.rank);
      const seasonBonus = 1 + YEAR_SEASONS[resolveSeasonByDate(state.settings.seasonMode)].xpBonusPct / 100;
      const totalDmg = Math.round((ultimateBaseDamage + state.profile.level * 3) * bondMult * seasonBonus);
      const willDefeat = activeBoss.hp - totalDmg <= 0;

      setState((prev) => {
        const lang = prev.settings.language;
        let bonusXp = 0;
        let bonusGold = 0;
        const bosses = prev.bosses.map((b) => {
          if (b.id !== prev.activeBossId || b.defeated) return b;
          const nextHp = Math.max(0, b.hp - totalDmg);
          if (nextHp === 0) {
            bonusXp = b.rewardXp;
            bonusGold = b.rewardGold;
            return { ...b, hp: 0, defeated: true };
          }
          return { ...b, hp: nextHp };
        });
        const nextBase: ShadowState = {
          ...prev,
          bosses,
          allyComboGauge: {
            charge: 0,
            totalUltimatesFired: (prev.allyComboGauge?.totalUltimatesFired || 0) + 1,
          },
          dailyChallenges: bumpDaily(prev.dailyChallenges, 'boss_hit', 2),
        };
        return applyXpAndCascade(
          nextBase,
          95 + bonusXp,
          55 + bonusGold,
          { key: 'focus', amount: 2 },
          {
            type: 'achievement',
            title:
              lang === 'ar'
                ? `الكومبو الأسطوري: ${ultimateName} (-${totalDmg} HP)!`
                : `Ultimate Combo: ${ultimateName} (-${totalDmg} HP)!`,
          }
        );
      });

      playTone('gachaLegendary', state.settings.soundEnabled);
      triggerHaptic('victory', state.settings.hapticsEnabled);
      showToast(
        `💥 ${ultimateName}!`,
        `-${totalDmg} HP · +95 XP · +55 ${state.settings.language === 'ar' ? 'ذهب' : 'Gold'}`
      );
      return { ok: true, damage: totalDmg, bossDefeated: willDefeat };
    },
    [
      showToast,
      state.activeAllyId,
      state.activeBossId,
      state.allyBonds,
      state.allyComboGauge,
      state.bosses,
      state.profile.level,
      state.settings.hapticsEnabled,
      state.settings.language,
      state.settings.seasonMode,
      state.settings.soundEnabled,
    ]
  );

  const visitIsekaiCity = useCallback(
    (cityId: string) => {
      const target = state.isekaiCities.find((c) => c.id === cityId);
      if (!target) return;
      const lang = state.settings.language;
      if (state.profile.level < target.requiredLevel) {
        playTone('error', state.settings.soundEnabled);
        triggerHaptic('error', state.settings.hapticsEnabled);
        showToast(
          lang === 'ar' ? `يتطلب المستوى ${target.requiredLevel}` : `Requires Lv.${target.requiredLevel}`
        );
        return;
      }
      setState((prev) => {
        const isekaiCities = prev.isekaiCities.map((c) =>
          c.id === cityId ? { ...c, visits: c.visits + 1, followers: c.followers + 35 } : c
        );
        return applyXpAndCascade(
          {
            ...prev,
            activeCityId: cityId,
            isekaiCities,
            profile: { ...prev.profile, worldEntries: prev.profile.worldEntries + 1 },
          },
          40,
          25,
          { key: 'exploration', amount: 2 },
          {
            type: 'world',
            title: lang === 'ar' ? `الوصول إلى ${target.name.ar}` : `Arrived at ${target.name.en}`,
          }
        );
      });
      playTone('pickup', state.settings.soundEnabled);
      triggerHaptic('success', state.settings.hapticsEnabled);
      showToast(
        lang === 'ar' ? `المدينة النشطة: ${target.name.ar}` : `Active City: ${target.name.en}`,
        lang === 'ar' ? '+35 متابع · +40 XP · +25 ذهب' : '+35 Followers · +40 XP · +25 Gold'
      );
    },
    [showToast, state.isekaiCities, state.profile.level, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const performGachaPull = useCallback(
    (count: 1 | 5): { ok: boolean; message: string; pulls: GachaPullRecord[] } => {
      const cost = count === 5 ? 450 : 100;
      const lang = state.settings.language;
      if (state.profile.gold < cost) {
        playTone('error', state.settings.soundEnabled);
        triggerHaptic('error', state.settings.hapticsEnabled);
        return {
          ok: false,
          message: lang === 'ar' ? `تحتاج ${cost} ذهب للسحب!` : `Need ${cost} gold to summon!`,
          pulls: [],
        };
      }

      let pity = state.gachaPity;
      const unlockedSet = new Set(state.unlockedCosmetics);
      let shardBonus = 0;
      let goldBonus = 0;
      const pulls: GachaPullRecord[] = [];
      let bestRarityRank = 0;
      const rarityRank: Record<ItemRarity, number> = {
        common: 0,
        rare: 1,
        epic: 2,
        legendary: 3,
        mythic: 4,
      };

      for (let i = 0; i < count; i++) {
        const rarity = rollGachaRarity(pity);
        bestRarityRank = Math.max(bestRarityRank, rarityRank[rarity]);
        if (rarityRank[rarity] >= 1) pity = 0;
        else pity += 1;

        const pool = GACHA_POOL.filter((g) => g.rarity === rarity);
        const item: GachaItem = pool[Math.floor(Math.random() * pool.length)] || GACHA_POOL[0];
        const isDuplicate =
          (item.type === 'frame' || item.type === 'title' || item.type === 'badge') &&
          unlockedSet.has(item.id);
        unlockedSet.add(item.id);

        if (item.shardAmount) shardBonus += item.shardAmount;
        if (item.goldAmount) goldBonus += item.goldAmount;
        if (isDuplicate) goldBonus += 35;

        pulls.push({
          id: uid('gp'),
          itemId: item.id,
          name: item.name,
          rarity: item.rarity,
          type: item.type,
          imageUrl: item.imageUrl,
          accentColor: item.accentColor,
          isDuplicate,
          pulledAt: new Date().toISOString(),
        });
      }

      setState((prev) => {
        const inventory =
          shardBonus > 0
            ? prev.inventory.map((it) => (it.id === 'mat_shard' ? { ...it, quantity: it.quantity + shardBonus } : it))
            : prev.inventory;
        const nextTitles = prev.titles.map((t) => t);
        const netGold = prev.profile.gold - cost + goldBonus;
        return {
          ...prev,
          profile: { ...prev.profile, gold: Math.max(0, netGold) },
          inventory,
          titles: nextTitles,
          gachaPity: pity,
          totalGachaPulls: prev.totalGachaPulls + count,
          unlockedCosmetics: Array.from(unlockedSet),
          recentGachaPulls: [...pulls, ...prev.recentGachaPulls].slice(0, 30),
          archive: [
            {
              id: uid('ar'),
              type: 'item' as const,
              title:
                lang === 'ar'
                  ? `سحب غاتشا (×${count}) — ${pulls[0].name.ar}`
                  : `Gacha summon (×${count}) — ${pulls[0].name.en}`,
              timestamp: new Date().toISOString(),
            },
            ...prev.archive,
          ].slice(0, 180),
        };
      });

      if (bestRarityRank >= 3) playTone('gachaLegendary', state.settings.soundEnabled);
      else if (bestRarityRank === 2) playTone('gachaEpic', state.settings.soundEnabled);
      else if (bestRarityRank === 1) playTone('gachaRare', state.settings.soundEnabled);
      else playTone('gachaCommon', state.settings.soundEnabled);
      triggerHaptic('gacha', state.settings.hapticsEnabled);

      return {
        ok: true,
        message: lang === 'ar' ? `تم السحب بنجاح!` : `Summon complete!`,
        pulls,
      };
    },
    [state.gachaPity, state.profile.gold, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled, state.unlockedCosmetics]
  );

  const addAnimeEntry = useCallback(
    (entry: Omit<AnimeEntry, 'id' | 'updatedAt'>) => {
      setState((prev) => ({
        ...prev,
        animeWatchlist: [
          { ...entry, id: uid('an'), updatedAt: new Date().toISOString() },
          ...prev.animeWatchlist,
        ],
      }));
      playTone('pickup', state.settings.soundEnabled);
      triggerHaptic('soft', state.settings.hapticsEnabled);
    },
    [state.settings.hapticsEnabled, state.settings.soundEnabled]
  );

  const updateAnimeEntry = useCallback((id: string, patch: Partial<AnimeEntry>) => {
    setState((prev) => ({
      ...prev,
      animeWatchlist: prev.animeWatchlist.map((a) =>
        a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a
      ),
    }));
  }, []);

  const incrementAnimeEpisode = useCallback(
    (id: string) => {
      let finishedTitle = '';
      setState((prev) => {
        const target = prev.animeWatchlist.find((a) => a.id === id);
        if (!target) return prev;
        const nextEp = Math.min(target.episodesTotal, target.episodesWatched + 1);
        const justFinished = nextEp >= target.episodesTotal && !target.rewardClaimed;
        if (justFinished) finishedTitle = target.title;
        const animeWatchlist = prev.animeWatchlist.map((a) =>
          a.id === id
            ? {
                ...a,
                episodesWatched: nextEp,
                status: nextEp >= a.episodesTotal ? ('completed' as const) : ('watching' as const),
                rewardClaimed: justFinished ? true : a.rewardClaimed,
                updatedAt: new Date().toISOString(),
              }
            : a
        );
        const dailyChallenges = bumpDaily(prev.dailyChallenges, 'anime', 1);
        if (justFinished) {
          return applyXpAndCascade(
            { ...prev, animeWatchlist, dailyChallenges },
            120,
            70,
            { key: 'creativity', amount: 2 },
            {
              type: 'achievement',
              title:
                prev.settings.language === 'ar'
                  ? `إنهاء أنمي: ${target.title}`
                  : `Finished anime: ${target.title}`,
            }
          );
        }
        return { ...prev, animeWatchlist, dailyChallenges };
      });
      if (finishedTitle) {
        playTone('levelup', state.settings.soundEnabled);
        triggerHaptic('victory', state.settings.hapticsEnabled);
        showToast(
          state.settings.language === 'ar' ? `أكملت الأنمي: ${finishedTitle}!` : `Completed: ${finishedTitle}!`,
          '+120 XP · +70 Gold'
        );
      } else {
        playTone('click', state.settings.soundEnabled);
        triggerHaptic('tap', state.settings.hapticsEnabled);
      }
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const deleteAnimeEntry = useCallback((id: string) => {
    setState((prev) => ({ ...prev, animeWatchlist: prev.animeWatchlist.filter((a) => a.id !== id) }));
  }, []);

  const claimDailyChallenge = useCallback(
    (id: string) => {
      let claimedTitle = '';
      setState((prev) => {
        const ch = prev.dailyChallenges.find((c) => c.id === id);
        if (!ch || ch.claimed || ch.progress < ch.target) return prev;
        claimedTitle = ch.title[prev.settings.language];
        const dailyChallenges = prev.dailyChallenges.map((c) => (c.id === id ? { ...c, claimed: true } : c));
        const inventory =
          ch.rewardShards > 0
            ? prev.inventory.map((it) =>
                it.id === 'mat_shard' ? { ...it, quantity: it.quantity + ch.rewardShards } : it
              )
            : prev.inventory;
        return applyXpAndCascade(
          { ...prev, dailyChallenges, inventory },
          ch.rewardXp,
          ch.rewardGold,
          undefined,
          {
            type: 'achievement',
            title:
              prev.settings.language === 'ar'
                ? `مكافأة تحدي يومي: ${ch.title.ar}`
                : `Daily challenge claimed: ${ch.title.en}`,
          }
        );
      });
      if (claimedTitle) {
        playTone('complete', state.settings.soundEnabled);
        triggerHaptic('success', state.settings.hapticsEnabled);
        showToast(state.settings.language === 'ar' ? 'تم استلام مكافأة التحدي!' : 'Challenge Reward Claimed!', claimedTitle);
      }
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  /* -------------------- EXPANSION SYSTEMS ACTIONS -------------------- */
  const xpModifierSummary = computeXpModifier(state);

  const useMonthlyForgiveness = useCallback(() => {
    const lang = state.settings.language;
    if (state.monthlyForgivenessLeft <= 0) {
      playTone('error', state.settings.soundEnabled);
      triggerHaptic('error', state.settings.hapticsEnabled);
      showToast(
        lang === 'ar' ? 'استُخدمت بطاقتا الإعفاء لهذا الشهر' : 'Both monthly forgiveness cards used'
      );
      return;
    }
    setState((prev) => ({
      ...prev,
      debuffs: [],
      monthlyForgivenessLeft: Math.max(0, prev.monthlyForgivenessLeft - 1),
      profile: {
        ...prev.profile,
        bioSim: { ...prev.profile.bioSim, wellbeing: Math.min(100, prev.profile.bioSim.wellbeing + 6) },
      },
      archive: [
        {
          id: uid('ar'),
          type: 'system' as const,
          title: lang === 'ar' ? 'تفعيل بطاقة الإعفاء الشهرية — مسح الديون وحماية السلسلة' : 'Monthly Forgiveness Card used — Debuffs cleared',
          timestamp: new Date().toISOString(),
        },
        ...prev.archive,
      ].slice(0, 180),
    }));
    playTone('complete', state.settings.soundEnabled);
    triggerHaptic('success', state.settings.hapticsEnabled);
    showToast(
      lang === 'ar' ? 'تم تفعيل بطاقة الإعفاء!' : 'Forgiveness Card Used!',
      lang === 'ar' ? 'أُزيلت جميع الديون وسلسلتك محمية بالكامل.' : 'All debt debuffs cleared & streak protected.'
    );
  }, [showToast, state.monthlyForgivenessLeft, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]);

  const toggleBuff = useCallback(
    (id: 'env_focus' | 'recovery_ready') => {
      const lang = state.settings.language;
      setState((prev) => {
        const expires = new Date(Date.now() + (id === 'env_focus' ? 6 : 24) * 60 * 60 * 1000).toISOString();
        const buffs = (prev.buffs || []).map((b) =>
          b.id === id ? { ...b, active: !b.active, expiresAt: !b.active ? expires : b.expiresAt } : b
        );
        return { ...prev, buffs };
      });
      playTone('pickup', state.settings.soundEnabled);
      triggerHaptic('soft', state.settings.hapticsEnabled);
      showToast(
        id === 'env_focus'
          ? lang === 'ar' ? 'تحديث بف بيئة التركيز (+15% XP)' : 'Environment Buff updated (+15% XP)'
          : lang === 'ar' ? 'تحديث بف التعافي والجاهزية (+10% XP)' : 'Recovery Buff updated (+10% XP)'
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const addMaintenanceQuest = useCallback(
    (templateId: string) => {
      const tpl = MAINTENANCE_TEMPLATES.find((t) => t.id === templateId);
      if (!tpl) return;
      const lang = state.settings.language;
      const quest: Quest = {
        id: uid('q'),
        title: tpl.title[lang],
        description: tpl.description[lang],
        category: tpl.kind === 'icebreaker' ? 'discipline' : 'project',
        priority: tpl.kind === 'icebreaker' ? 'high' : 'low',
        status: 'active',
        xpReward: tpl.xpReward,
        goldReward: tpl.goldReward,
        difficulty: tpl.kind === 'icebreaker' ? 2 : 1,
        dueDate: new Date().toISOString().slice(0, 10),
        durationMinutes: tpl.durationMinutes,
        delayCount: 0,
        qualityScore: 8,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, quests: [quest, ...prev.quests] }));
      playTone('click', state.settings.soundEnabled);
      triggerHaptic('tap', state.settings.hapticsEnabled);
      showToast(
        lang === 'ar' ? 'أُضيفت مهمة صيانة/كسر جمود' : 'Side Quest Added',
        tpl.title[lang]
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const addArc = useCallback<ShadowContextValue['addArc']>(
    (arc) => {
      const entry: ArcEntry = {
        ...arc,
        id: uid('arc'),
        status: 'active',
        hoursInvested: 0,
        bestStreak: state.profile.streakDays,
        questsCleared: 0,
      };
      setState((prev) => ({
        ...prev,
        arcs: [
          entry,
          ...(prev.arcs || []).map((a) => (a.status === 'active' ? { ...a, status: 'planned' as const } : a)),
        ],
      }));
      playTone('pickup', state.settings.soundEnabled);
      triggerHaptic('soft', state.settings.hapticsEnabled);
      showToast(state.settings.language === 'ar' ? 'بدأ أرك جديد!' : 'New Story Arc Started!', arc.title);
    },
    [showToast, state.profile.streakDays, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const completeArc = useCallback(
    (arcId: string) => {
      const lang = state.settings.language;
      setState((prev) => {
        const target = (prev.arcs || []).find((a) => a.id === arcId);
        if (!target || target.status === 'completed') return prev;
        const arcs = (prev.arcs || []).map((a) =>
          a.id === arcId ? { ...a, status: 'completed' as const } : a
        );
        return applyXpAndCascade(
          { ...prev, arcs },
          220,
          150,
          { key: 'planning', amount: 3 },
          {
            type: 'achievement',
            title: lang === 'ar' ? `إتمام الأرك: ${target.title}` : `Completed Arc: ${target.title}`,
          }
        );
      });
      playTone('levelup', state.settings.soundEnabled);
      triggerHaptic('victory', state.settings.hapticsEnabled);
      showToast(
        lang === 'ar' ? 'أُغلق الأرك بنجاح!' : 'Story Arc Completed!',
        '+220 XP · +150 Gold'
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const deleteArc = useCallback((arcId: string) => {
    setState((prev) => ({ ...prev, arcs: (prev.arcs || []).filter((a) => a.id !== arcId) }));
  }, []);

  const startRewardWindow = useCallback(
    (minutes: number) => {
      const lang = state.settings.language;
      const take = Math.max(5, Math.min(minutes, state.rewardLock.unlockedMinutes));
      if (state.rewardLock.unlockedMinutes < 5) {
        playTone('error', state.settings.soundEnabled);
        triggerHaptic('error', state.settings.hapticsEnabled);
        showToast(
          lang === 'ar' ? 'أنهِ جلسة تركيز لفتح دقائق مكافأة أولاً!' : 'Finish a focus block to unlock reward minutes!'
        );
        return;
      }
      const activeUntil = new Date(Date.now() + take * 60 * 1000).toISOString();
      setState((prev) => ({
        ...prev,
        rewardLock: {
          unlockedMinutes: Math.max(0, prev.rewardLock.unlockedMinutes - take),
          activeUntil,
          lockedAt: null,
        },
      }));
      playTone('pickup', state.settings.soundEnabled);
      triggerHaptic('soft', state.settings.hapticsEnabled);
      showToast(
        lang === 'ar' ? `فُتحت نافذة المكافأة (${take}د)` : `Reward Window Open (${take}m)`,
        lang === 'ar' ? 'ستُقفل تلقائياً عند انتهاء العد التنازلي.' : 'Auto-locks when countdown hits 00:00.'
      );
    },
    [showToast, state.rewardLock.unlockedMinutes, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const lockRewardNow = useCallback(() => {
    setState((prev) => ({
      ...prev,
      rewardLock: {
        ...prev.rewardLock,
        activeUntil: null,
        lockedAt: new Date().toISOString(),
      },
    }));
    playTone('focusEnd', state.settings.soundEnabled);
    triggerHaptic('hit', state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const toggleLiteMode = useCallback(
    (days = 3) => {
      const lang = state.settings.language;
      let turningOn = false;
      setState((prev) => {
        turningOn = !isLiteModeActive(prev);
        return {
          ...prev,
          liteModeUntil: turningOn ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() : null,
        };
      });
      playTone('seasonShift', state.settings.soundEnabled);
      triggerHaptic('soft', state.settings.hapticsEnabled);
      showToast(
        turningOn
          ? lang === 'ar' ? `تم تفعيل الوضع الخفيف (${days} أيام)` : `Lite Mode On (${days} days)`
          : lang === 'ar' ? 'تم إنهاء الوضع الخفيف والعودة للنظام الكامل' : 'Lite Mode Off — Full System Active',
        turningOn
          ? lang === 'ar' ? 'يعرض 3 مهام أساسية فقط دون خصومات ديون.' : 'Shows 3 core quests only with debts paused.'
          : undefined
      );
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const undoLastQuestAction = useCallback(() => {
    const snap = state.lastUndo;
    if (!snap) return;
    const lang = state.settings.language;
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((q) =>
        q.id === snap.questId
          ? { ...q, status: snap.previousStatus, dueDate: snap.previousDueDate, completedAt: undefined }
          : q
      ),
      lastUndo: null,
    }));
    playTone('tab', state.settings.soundEnabled);
    triggerHaptic('tap', state.settings.hapticsEnabled);
    showToast(lang === 'ar' ? 'تم التراجع بنجاح!' : 'Action undone!', snap.label[lang]);
  }, [showToast, state.lastUndo, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]);

  const upgradeShadowTree100 = useCallback(
    (nodeId: string) => {
      const lang = state.settings.language;
      let upgradedName = '';
      setState((prev) => {
        const tree = prev.shadowTree100 || INITIAL_SHADOW_TREE_100;
        const node = tree.find((n) => n.id === nodeId);
        if (!node || node.level >= node.maxLevel) return prev;
        if (prev.profile.level < node.requiredLevel) return prev;
        if (prev.profile.skillPoints < node.costPoints) return prev;
        if (node.requiresId) {
          const req = tree.find((x) => x.id === node.requiresId);
          if (!req || req.level < 1) return prev;
        }
        upgradedName = node.name[lang];
        return {
          ...prev,
          profile: {
            ...prev.profile,
            skillPoints: prev.profile.skillPoints - node.costPoints,
            stats: {
              ...prev.profile.stats,
              [node.statKey]: prev.profile.stats[node.statKey] + node.bonusValue,
            },
          },
          shadowTree100: tree.map((n) => (n.id === nodeId ? { ...n, level: n.level + 1 } : n)),
        };
      });
      if (upgradedName) {
        playTone('pickup', state.settings.soundEnabled);
        triggerHaptic('success', state.settings.hapticsEnabled);
        showToast(lang === 'ar' ? `تمت ترقية المهارة: ${upgradedName}` : `Skill Upgraded: ${upgradedName}`);
      } else {
        playTone('error', state.settings.soundEnabled);
        triggerHaptic('error', state.settings.hapticsEnabled);
      }
    },
    [showToast, state.settings.hapticsEnabled, state.settings.language, state.settings.soundEnabled]
  );

  const exportBackupJson = useCallback(async () => {
    const payload = JSON.stringify(state);
    const checksum = await sha256Hex(payload);
    const envelope = JSON.stringify({ app: 'SHADOW_SYSTEM', schemaVersion: state.schemaVersion, checksum, data: state }, null, 2);
    const blob = new Blob([envelope], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shadow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setState((prev) => ({
      ...prev,
      backups: [
        {
          id: uid('bk'),
          createdAt: new Date().toISOString(),
          checksum,
          sizeBytes: envelope.length,
          questsCount: prev.quests.length,
        },
        ...prev.backups,
      ].slice(0, 15),
    }));
  }, [state]);

  const importBackupJson = useCallback(async (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.app !== 'SHADOW_SYSTEM' || !parsed?.data?.profile) {
        return { ok: false, message: 'Invalid Shadow System backup format.' };
      }
      const computed = await sha256Hex(JSON.stringify(parsed.data));
      if (parsed.checksum && computed !== parsed.checksum) {
        return { ok: false, message: 'Backup integrity checksum mismatch.' };
      }
      setState({ ...INITIAL_STATE, ...parsed.data });
      return { ok: true, message: `Backup restored (checksum ${computed}).` };
    } catch {
      return { ok: false, message: 'Could not parse JSON backup file.' };
    }
  }, []);

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  const runSelfDiagnostics = useCallback(() => {
    const checks: { name: string; pass: boolean; detail: string }[] = [];
    // 1. Storage roundtrip
    try {
      localStorage.setItem('__shadow_diag__', 'ok');
      const val = localStorage.getItem('__shadow_diag__');
      localStorage.removeItem('__shadow_diag__');
      checks.push({ name: 'Offline Storage Persistence', pass: val === 'ok', detail: 'localStorage read/write verified' });
    } catch {
      checks.push({ name: 'Offline Storage Persistence', pass: false, detail: 'localStorage blocked' });
    }
    // 2. XP curve integrity
    const xpValid = state.profile.xp >= 0 && state.profile.xpToNext > 0 && state.profile.level >= 1;
    checks.push({ name: 'XP & Level Math', pass: xpValid, detail: `L${state.profile.level} · ${state.profile.xp}/${state.profile.xpToNext}` });
    // 3. Quest uniqueness
    const qIds = new Set(state.quests.map((q) => q.id));
    checks.push({ name: 'Quest Integrity', pass: qIds.size === state.quests.length, detail: `${state.quests.length} unique quests` });
    // 4. Achievement bounds
    const achValid = state.achievements.every((a) => a.target > 0);
    checks.push({ name: 'Achievement System', pass: achValid, detail: `${state.achievements.filter((a) => a.unlockedAt).length}/${state.achievements.length} unlocked` });
    // 5. Archive timeline presence
    checks.push({ name: 'Archive Timeline', pass: Array.isArray(state.archive), detail: `${state.archive.length} recorded events` });
    // 6. Cancelled specs separation
    checks.push({ name: 'Cancelled Specs Separation', pass: Array.isArray(state.cancelledSpecs), detail: `${state.cancelledSpecs.length} logged items` });
    return checks;
  }, [state]);

  return (
    <ShadowContext.Provider
      value={{
        state,
        activeNav,
        setActiveNav,
        toast,
        dismissToast,
        showToast,
        addQuest,
        completeQuest,
        delayQuest,
        cancelQuest,
        restoreQuest,
        deleteQuest,
        updateQuest,
        autoPlanToday,
        updateProfile,
        updateSettings,
        useRestDay,
        addProject,
        toggleMilestone,
        addMilestone,
        setProjectStatus,
        addCalendarEvent,
        deleteCalendarEvent,
        logFocusSession,
        visitRegion,
        chooseDialogue,
        readStoryScene,
        claimWorldEvent,
        toggleGuildJoin,
        toggleEquipItem,
        craftRecipe,
        upgradeSkill,
        addNote,
        updateNote,
        deleteNote,
        addAiMessage,
        clearAiMessages,
        addAiMemory,
        deleteAiMemory,
        updateAiMemory,
        markAllNotificationsRead,
        addRecentSearch,
        togglePinnedGallery,
        setGalleryTag,
        toggleHideGalleryUrl,
        addCancelledSpec,
        toggleFeatureFlag,
        effectiveTimeOfDay,
        effectiveSeason,
        recordGameRun,
        selectActiveBoss,
        damageBoss,
        reviveBoss,
        clearDungeonFloor,
        recordWorkoutRound,
        selectActiveAlly,
        answerAllyDialogue,
        fireAllyUltimateCombo,
        visitIsekaiCity,
        performGachaPull,
        addAnimeEntry,
        updateAnimeEntry,
        incrementAnimeEpisode,
        deleteAnimeEntry,
        claimDailyChallenge,
        xpModifierSummary,
        useMonthlyForgiveness,
        toggleBuff,
        addMaintenanceQuest,
        addArc,
        completeArc,
        deleteArc,
        startRewardWindow,
        lockRewardNow,
        toggleLiteMode,
        undoLastQuestAction,
        upgradeShadowTree100,
        exportBackupJson,
        importBackupJson,
        resetAllData,
        runSelfDiagnostics,
      }}
    >
      {children}
    </ShadowContext.Provider>
  );
};

export function useShadow(): ShadowContextValue {
  const ctx = useContext(ShadowContext);
  if (!ctx) throw new Error('useShadow must be used inside ShadowProvider');
  return ctx;
}
