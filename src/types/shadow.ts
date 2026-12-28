export type Language = 'ar' | 'en';
export type AccentTheme = 'violet' | 'crimson' | 'amber' | 'cyan' | 'emerald';
export type CardShape = 'sharp' | 'rounded' | 'soft';
export type AiMode = 'basic' | 'advanced' | 'strategic';
export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type QuestCategory = 'study' | 'training' | 'project' | 'discipline' | 'creativity' | 'personal' | 'exploration';
export type QuestStatus = 'active' | 'completed' | 'delayed' | 'cancelled' | 'paused';
export type ItemRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type ItemSlot = 'weapon' | 'armor' | 'ring' | 'necklace' | 'tool' | 'cosmetic' | 'material' | 'consumable';

export type NavSection =
  | 'dashboard'
  | 'rpg'
  | 'quests'
  | 'planner'
  | 'projects'
  | 'focus'
  | 'world'
  | 'story'
  | 'character'
  | 'knowledge'
  | 'analytics'
  | 'ai'
  | 'studio'
  | 'game'
  | 'gallery'
  | 'settings';

export type TimeOfDayMode = 'auto' | 'dawn' | 'day' | 'sunset' | 'night';
export type Season = 'winter' | 'spring' | 'summer' | 'autumn';
export type SeasonMode = 'auto' | Season;

export type IsekaiCityTier = 'founding' | 'adventure' | 'titan' | 'sovereign' | 'ascendant';

export type GalleryCategory = 'city' | 'dungeon' | 'ally' | 'boss' | 'banner' | 'untagged';

export interface IsekaiCity {
  id: string;
  name: BiText;
  characterRef: BiText;
  regionLabel: BiText;
  description: BiText;
  imageUrl: string;
  tourImages?: [string, string, string, string];
  tier?: IsekaiCityTier;
  x: number; // stylized Isekai map %
  y: number; // stylized Isekai map %
  requiredLevel: number;
  baseFollowers: number;
  followers: number;
  visits: number;
  accentColor: string;
  bestSeason: Season;
  seasonalPerk: BiText;
  weatherBySeason: Record<Season, BiText>;
}

export interface AnimeAlly {
  id: string;
  name: BiText;
  series: string;
  role: BiText;
  imageUrl: string;
  moon: string;
  accentColor: string;
  skillName?: BiText;
  strikePower: number; // auto follow-up hit damage
  autoStrikeIntervalSec?: number; // live boss auto-attack cadence
  bonusStat: keyof ProfileStats;
  bonusValue: number;
  perkLabel: BiText;
  advicePool: BiText[];
  adviceBySeason?: Partial<Record<Season, BiText[]>>;
}

export interface AllyBondState {
  allyId: string;
  rank: number; // 1..10
  xp: number; // current xp toward next bond rank
  conversationsDone: number;
  chosenNodeIds: string[];
  lastTalkedDate?: string;
}

export interface AllyDialogueChoice {
  id: string;
  label: BiText;
  tone: 'tactical' | 'hype' | 'calm' | 'witty';
  reply: BiText;
  bondXp: number;
  comboGain: number;
  goldGain?: number;
  nextNodeId?: string;
}

export interface AllyDialogueNode {
  id: string;
  prompt: BiText;
  choices: AllyDialogueChoice[];
}

export interface AllyDepthProfile {
  allyId: string;
  ultimateName: BiText;
  ultimateTagline: BiText;
  ultimateBaseDamage: number;
  ultimateColor: string;
  bondPerkByRank: BiText;
  rootNodeId: string;
  nodes: Record<string, AllyDialogueNode>;
}

export interface ComboGaugeState {
  charge: number; // 0..100
  lastUltimateAt?: string;
  totalUltimatesFired: number;
}

export interface DebtDebuff {
  id: string;
  questId: string;
  questTitle: string;
  xpPenaltyPct: number; // e.g. 12%
  createdAt: string;
}

export interface ActiveBuff {
  id: 'env_focus' | 'recovery_ready';
  name: BiText;
  description: BiText;
  xpBonusPct: number;
  expiresAt: string;
  active: boolean;
}

export interface ArcEntry {
  id: string;
  title: string;
  theme: 'exams' | 'fitness' | 'build' | 'otaku' | 'mastery';
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'planned';
  hoursInvested: number;
  bestStreak: number;
  keyDecision: string;
  coverUrl: string;
  questsCleared: number;
}

export interface RewardLockState {
  unlockedMinutes: number;
  activeUntil: string | null; // ISO timestamp when reward window auto-locks
  lockedAt: string | null;
}

export interface UndoSnapshot {
  id: string;
  label: BiText;
  questId: string;
  previousStatus: QuestStatus;
  previousDueDate: string;
  timestamp: string;
}

export interface SkillNode100 {
  id: string;
  branchId: string;
  branchName: BiText;
  tier: number; // 1..10
  name: BiText;
  effect: BiText;
  statKey: keyof ProfileStats;
  bonusValue: number;
  xpBonusPct: number;
  costPoints: number;
  level: number;
  maxLevel: number;
  requiredLevel: number;
  requiresId?: string;
  accentColor: string;
}

export interface GachaItem {
  id: string;
  name: BiText;
  type: 'frame' | 'title' | 'badge' | 'shards' | 'gold_pouch';
  rarity: ItemRarity;
  description: BiText;
  imageUrl: string;
  accentColor: string;
  shardAmount?: number;
  goldAmount?: number;
  frameStyle?: UserProfile['frameStyle'];
}

export interface GachaPullRecord {
  id: string;
  itemId: string;
  name: BiText;
  rarity: ItemRarity;
  type: GachaItem['type'];
  imageUrl: string;
  accentColor: string;
  isDuplicate: boolean;
  pulledAt: string;
}

export interface AnimeEntry {
  id: string;
  title: string;
  episodesWatched: number;
  episodesTotal: number;
  seasonTag: string;
  rating: number; // 1-10
  status: 'watching' | 'completed' | 'planned';
  imageUrl: string;
  rewardClaimed?: boolean;
  updatedAt: string;
}

export interface DailyChallenge {
  id: string;
  title: BiText;
  target: number;
  progress: number;
  rewardXp: number;
  rewardGold: number;
  rewardShards: number;
  claimed: boolean;
  kind: 'quests' | 'focus' | 'boss_hit' | 'workout' | 'anime';
}

export interface RpgBossState {
  id: string;
  name: BiText;
  title: BiText;
  characterRef: string;
  imageUrl: string;
  maxHp: number;
  hp: number;
  levelReq: number;
  accentColor: string;
  moonEmoji: string;
  defeated: boolean;
  rewardXp: number;
  rewardGold: number;
  questHint: BiText;
}

export interface BiText {
  ar: string;
  en: string;
}

export interface ProfileStats {
  focus: number;
  knowledge: number;
  discipline: number;
  planning: number;
  creativity: number;
  exploration: number;
  resources: number;
}

export interface UserProfile {
  username: string;
  uniqueId: string;
  level: number;
  xp: number;
  xpToNext: number;
  rank: string;
  gold: number;
  skillPoints: number;
  activeTitleId: string;
  avatarUrl: string;
  bannerUrl: string;
  frameStyle: 'obsidian' | 'gold' | 'crimson' | 'violet' | 'cyan';
  cardLayout: 'classic' | 'compact' | 'cinematic';
  statDisplay: 'bars' | 'grid' | 'minimal';
  characterClass: BiText;
  createdAt: string;
  lastActiveAt: string;
  worldEntries: number;
  dungeonsCompleted: number;
  streakDays: number;
  bestStreak: number;
  restDaysRemaining: number;
  stats: ProfileStats;
  bioSim: {
    learning: number;
    commitment: number;
    projects: number;
    innovation: number;
    wellbeing: number;
    specialization: BiText;
  };
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  category: QuestCategory;
  priority: Priority;
  status: QuestStatus;
  xpReward: number;
  goldReward: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  dueDate: string; // YYYY-MM-DD
  startTime?: string; // HH:MM
  endTime?: string; // HH:MM
  durationMinutes: number;
  projectId?: string;
  regionId?: string;
  isRecurring?: boolean;
  delayCount: number;
  qualityScore: number; // 1-10
  createdAt: string;
  completedAt?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface ProjectChangelog {
  id: string;
  date: string;
  note: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'paused' | 'completed' | 'archived';
  deadline: string;
  coverUrl: string;
  milestones: ProjectMilestone[];
  changelog: ProjectChangelog[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  type: 'fixed' | 'study' | 'project' | 'personal' | 'rest' | 'event';
  reminder: boolean;
  notes?: string;
}

export interface FocusSession {
  id: string;
  questId?: string;
  questTitle?: string;
  minutes: number;
  completedAt: string;
  mode: 'focus' | 'break';
}

export interface WorldRegion {
  id: string;
  name: BiText;
  type: 'city' | 'forest' | 'citadel' | 'tower' | 'rift' | 'sanctuary';
  description: BiText;
  imageUrl: string;
  x: number; // 0-100 %
  y: number; // 0-100 %
  requiredLevel: number;
  requiredQuests: number;
  rarity: ItemRarity;
  storyLocked?: boolean;
  visits: number;
  loot: string[];
}

export interface DialogueChoice {
  id: string;
  label: BiText;
  reply: BiText;
  relationshipDelta: number;
  requiredStat?: { key: keyof ProfileStats; min: number };
  rewardGold?: number;
  rewardXp?: number;
  grantQuestTitle?: BiText;
}

export interface NPC {
  id: string;
  name: BiText;
  role: BiText;
  regionId: string;
  avatarUrl: string;
  story: BiText;
  greeting: BiText;
  relationship: number; // 0-100
  choices: DialogueChoice[];
}

export interface StoryScene {
  id: string;
  chapter: number;
  title: BiText;
  summary: BiText;
  imageUrl: string;
  unlockLevel: number;
  unlockQuests: number;
  type: 'main' | 'side' | 'secret' | 'ending';
  read: boolean;
  xpReward: number;
}

export interface WorldEvent {
  id: string;
  title: BiText;
  type: 'rare_zone' | 'weekly' | 'boss' | 'seasonal' | 'group' | 'story';
  description: BiText;
  imageUrl: string;
  endsInDays: number;
  rewardXp: number;
  rewardGold: number;
  claimed: boolean;
}

export interface GuildInfo {
  joined: boolean;
  name: BiText;
  rank: BiText;
  level: number;
  xp: number;
  members: number;
  weeklyProgress: number;
  weeklyTarget: number;
  bannerUrl: string;
}

export interface InventoryItem {
  id: string;
  name: BiText;
  description: BiText;
  slot: ItemSlot;
  rarity: ItemRarity;
  quantity: number;
  equipped: boolean;
  power: number;
  bonusStat?: keyof ProfileStats;
  bonusValue?: number;
  acquiredAt: string;
  imageUrl?: string;
}

export interface CraftingRecipe {
  id: string;
  resultName: BiText;
  resultSlot: ItemSlot;
  resultRarity: ItemRarity;
  power: number;
  bonusStat: keyof ProfileStats;
  bonusValue: number;
  requiredLevel: number;
  materials: { itemId: string; name: BiText; qty: number }[];
  imageUrl?: string;
}

export interface SkillNode {
  id: string;
  branch: keyof ProfileStats;
  name: BiText;
  effect: BiText;
  level: number;
  maxLevel: number;
  requiresId?: string;
  costPoints: number;
}

export interface Achievement {
  id: string;
  category: 'quests' | 'focus' | 'world' | 'mastery' | 'consistency';
  title: BiText;
  description: BiText;
  rarity: ItemRarity;
  imageUrl: string;
  rewardXp: number;
  rewardGold: number;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface TitleBadge {
  id: string;
  name: BiText;
  requirement: BiText;
  rarity: ItemRarity;
  unlocked: boolean;
}

export interface ArchiveEntry {
  id: string;
  type: 'quest_completed' | 'quest_delayed' | 'quest_cancelled' | 'level_up' | 'achievement' | 'item' | 'craft' | 'story' | 'world' | 'focus' | 'system';
  title: string;
  detail?: string;
  timestamp: string;
  xpDelta?: number;
}

export interface NotePage {
  id: string;
  notebookId: string;
  title: string;
  content: string;
  tags: string[];
  favorite: boolean;
  linkedQuestIds: string[];
  updatedAt: string;
}

export interface Notebook {
  id: string;
  name: string;
  coverUrl: string;
}

export interface AiMemoryItem {
  id: string;
  fact: string;
  createdAt: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: AiMode;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'xp' | 'achievement' | 'schedule' | 'world' | 'system';
  timestamp: string;
  read: boolean;
}

export interface CancelledSpecEntry {
  id: string;
  title: BiText;
  reason: BiText;
  category: 'constraint' | 'cancelled_feature' | 'deferred';
  loggedAt: string;
}

export interface FeatureFlag {
  id: string;
  label: BiText;
  description: BiText;
  enabled: boolean;
}

export interface BackupRecord {
  id: string;
  createdAt: string;
  checksum: string;
  sizeBytes: number;
  questsCount: number;
}

export interface AppSettings {
  language: Language;
  darkMode: boolean;
  accent: AccentTheme;
  cardShape: CardShape;
  textScale: 'sm' | 'md' | 'lg';
  highContrast: boolean;
  reducedMotion: boolean;
  lowPerfMode: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  aiEnabled: boolean;
  aiMode: AiMode;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
  dndMode: boolean;
  focusBackgroundUrl: string;
  focusMinutes: number;
  breakMinutes: number;
  timeOfDayMode: TimeOfDayMode;
  seasonMode: SeasonMode;
  sectionOrder: NavSection[];
  recentSearches: string[];
  pinnedGalleryUrls: string[];
  hiddenGalleryUrls: string[];
  galleryTags: Record<string, GalleryCategory>;
}

export interface ShadowState {
  schemaVersion: number;
  appVersion: string;
  profile: UserProfile;
  quests: Quest[];
  projects: Project[];
  calendarEvents: CalendarEvent[];
  focusSessions: FocusSession[];
  regions: WorldRegion[];
  npcs: NPC[];
  storyScenes: StoryScene[];
  worldEvents: WorldEvent[];
  guild: GuildInfo;
  inventory: InventoryItem[];
  recipes: CraftingRecipe[];
  skills: SkillNode[];
  achievements: Achievement[];
  titles: TitleBadge[];
  archive: ArchiveEntry[];
  notebooks: Notebook[];
  notes: NotePage[];
  aiMemory: AiMemoryItem[];
  aiMessages: AiMessage[];
  notifications: AppNotification[];
  cancelledSpecs: CancelledSpecEntry[];
  featureFlags: FeatureFlag[];
  backups: BackupRecord[];
  gameHighScore: number;
  gameRuns: number;
  bosses: RpgBossState[];
  activeBossId: string;
  dungeonFloor: number;
  workoutRoundsDone: number;
  isekaiCities: IsekaiCity[];
  activeCityId: string;
  activeAllyId: string;
  allyBonds: Record<string, AllyBondState>;
  allyComboGauge: ComboGaugeState;
  gachaPity: number;
  totalGachaPulls: number;
  unlockedCosmetics: string[];
  recentGachaPulls: GachaPullRecord[];
  animeWatchlist: AnimeEntry[];
  dailyChallengeDate: string;
  dailyChallenges: DailyChallenge[];
  // Expansion Systems: Debt & Forgiveness, Buffs, Arc Log, Reward Lock, Lite Mode, Undo, 100-Node Shadow Tree
  debuffs: DebtDebuff[];
  monthlyForgivenessMonth: string; // YYYY-MM
  monthlyForgivenessLeft: number; // 0..2
  buffs: ActiveBuff[];
  arcs: ArcEntry[];
  rewardLock: RewardLockState;
  liteModeUntil: string | null;
  lastUndo: UndoSnapshot | null;
  shadowTree100: SkillNode100[];
  settings: AppSettings;
}
