import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  Download,
  Flame,
  FolderKanban,
  Gamepad2,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  ListChecks,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Timer,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import { NAV_LABELS, UI, fmtNum } from '../i18n/translations';
import { YEAR_SEASONS } from '../data/isekaiWorld';
import { useShadow } from '../store/ShadowContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { playTone } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import type { NavSection } from '../types/shadow';
import { GlobalSearchModal } from './GlobalSearchModal';

export const NAV_ICONS: Record<NavSection, React.FC<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  rpg: Flame,
  quests: ListChecks,
  planner: Calendar,
  projects: FolderKanban,
  focus: Timer,
  world: Compass,
  story: Shield,
  character: Swords,
  knowledge: BookOpen,
  analytics: BarChart3,
  ai: Sparkles,
  studio: Wand2,
  game: Gamepad2,
  gallery: ImageIcon,
  settings: Settings,
};

const MOBILE_PRIMARY: NavSection[] = ['dashboard', 'rpg', 'quests', 'focus', 'world'];
const CORE_RPG_NAV: NavSection[] = ['dashboard', 'rpg', 'quests', 'focus', 'world', 'character'];

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activeNav,
    effectiveSeason,
    setActiveNav,
    updateSettings,
    markAllNotificationsRead,
    toast,
    dismissToast,
    addQuest,
  } = useShadow();
  const lang = state.settings.language;
  const isRtl = lang === 'ar';
  const online = useOnlineStatus();
  const { canInstall, promptInstall } = usePWAInstall();
  const seasonMeta = YEAR_SEASONS[effectiveSeason];

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [showMoreNav, setShowMoreNav] = useState(false);

  // Global tactile feedback (subtle RPG click SFX + gentle Android haptic) on every button/tab across all views
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a, [role="tab"], input[type="checkbox"]') as HTMLElement | null;
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled || interactive.dataset.silent === 'true') return;
      playTone('tap', state.settings.soundEnabled);
      triggerHaptic('tap', state.settings.hapticsEnabled);
    };
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [state.settings.soundEnabled, state.settings.hapticsEnabled]);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const navOrder = state.settings.sectionOrder;
  const coreOrder = navOrder.filter((id) => CORE_RPG_NAV.includes(id));
  const secondaryOrder = navOrder.filter((id) => !CORE_RPG_NAV.includes(id));
  const isSecondaryActive = secondaryOrder.includes(activeNav);
  const moreExpanded = showMoreNav || isSecondaryActive;
  const xpPct = Math.min(100, Math.round((state.profile.xp / Math.max(1, state.profile.xpToNext)) * 100));

  const radiusCls =
    state.settings.cardShape === 'sharp'
      ? 'rounded-sm'
      : state.settings.cardShape === 'soft'
      ? 'rounded-2xl'
      : 'rounded-xl';

  const handleQuickQuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addQuest({
      title: quickTitle.trim(),
      description: '',
      category: 'personal',
      priority: 'medium',
      xpReward: 75,
      goldReward: 30,
      difficulty: 2,
      dueDate: new Date().toISOString().slice(0, 10),
      durationMinutes: 30,
      qualityScore: 8,
    });
    setQuickTitle('');
    setFabOpen(false);
    setActiveNav('quests');
  };

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-dvh bg-[var(--shadow-bg)] text-[var(--shadow-text)] shadow-noise flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-e border-[var(--shadow-border)] bg-[var(--shadow-surface)]/85 backdrop-blur-md sticky top-0 h-dvh">
        <div className="px-5 py-4 border-b border-[var(--shadow-border)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--shadow-accent-soft)] border border-[var(--shadow-accent)]/40 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 32 32" className="w-5 h-5" aria-hidden="true">
              <path d="M16 3L25 16L16 29L7 16Z" fill="none" stroke="currentColor" className="text-[var(--shadow-accent)]" strokeWidth="2" />
              <path d="M16 7L17.5 16L16 25L14.5 16Z" fill="currentColor" className="text-[#d4a84b]" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-sm tracking-wider truncate">
              {isRtl ? UI.appName.ar : UI.appName.en}
            </div>
            <div className="text-xs text-[var(--shadow-muted)] truncate">
              {state.profile.rank} · {lang === 'ar' ? 'مستوى' : 'Lv.'} {fmtNum(state.profile.level, lang)}
            </div>
          </div>
        </div>

        {/* Mini XP Meter */}
        <div className="px-5 py-3 border-b border-[var(--shadow-border)]">
          <div className="flex items-center justify-between text-xs text-[var(--shadow-muted)] mb-1.5 tabular-nums">
            <span>{isRtl ? UI.xp.ar : UI.xp.en}</span>
            <span>
              {fmtNum(state.profile.xp, lang)} / {fmtNum(state.profile.xpToNext, lang)}
            </span>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--shadow-accent)] transition-all duration-300"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>

        {/* Navigation Links — Streamlined Core RPG + Collapsible Studio & Archive */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
          <div className="space-y-0.5">
            <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--shadow-muted)]">
              {lang === 'ar' ? 'قلب الـ RPG' : 'Core RPG'}
            </div>
            {coreOrder.map((id) => {
              const Icon = NAV_ICONS[id];
              const active = activeNav === id;
              return (
                <button
                  key={id}
                  onClick={() => handleNavClick(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${radiusCls} ${
                    active
                      ? 'bg-[var(--shadow-accent-soft)] text-[var(--shadow-text)] font-semibold'
                      : 'text-[var(--shadow-muted)] hover:text-[var(--shadow-text)] hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[var(--shadow-accent)]' : ''}`} />
                  <span className="truncate">{NAV_LABELS[id][lang]}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-[var(--shadow-border)]">
            <button
              onClick={() => setShowMoreNav((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold text-[var(--shadow-muted)] hover:text-[var(--shadow-text)]"
            >
              <span>{lang === 'ar' ? `الأدوات والأرشيف (${secondaryOrder.length})` : `Tools & Archive (${secondaryOrder.length})`}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreExpanded ? 'rotate-180' : ''}`} />
            </button>
            {moreExpanded && (
              <div className="space-y-0.5 mt-1">
                {secondaryOrder.map((id) => {
                  const Icon = NAV_ICONS[id];
                  const active = activeNav === id;
                  return (
                    <button
                      key={id}
                      onClick={() => handleNavClick(id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs transition-colors ${radiusCls} ${
                        active
                          ? 'bg-[var(--shadow-accent-soft)] text-[var(--shadow-text)] font-semibold'
                          : 'text-[var(--shadow-muted)] hover:text-[var(--shadow-text)] hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[var(--shadow-accent)]' : ''}`} />
                      <span className="truncate">{NAV_LABELS[id][lang]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Bottom sidebar compact controls */}
        <div className="p-3 border-t border-[var(--shadow-border)] space-y-2">
          {canInstall && (
            <button
              onClick={() => promptInstall()}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white hover:opacity-90 ${radiusCls}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{UI.installApp[lang]}</span>
            </button>
          )}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => updateSettings({ language: lang === 'ar' ? 'en' : 'ar' })}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs border border-[var(--shadow-border)] hover:bg-white/5 ${radiusCls}`}
              title="Toggle language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <button
              onClick={() => updateSettings({ darkMode: !state.settings.darkMode })}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs border border-[var(--shadow-border)] hover:bg-white/5 ${radiusCls}`}
              title="Toggle theme"
            >
              {state.settings.darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{state.settings.darkMode ? (lang === 'ar' ? 'فاتح' : 'Light') : lang === 'ar' ? 'داكن' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 pt-safe border-b border-[var(--shadow-border)] bg-[var(--shadow-surface)]/85 backdrop-blur-md">
          <div className="h-14 px-3 lg:px-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-white/5"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-base lg:text-lg font-bold truncate">
                {NAV_LABELS[activeNav][lang]}
              </h1>
              {!online && (
                <span className="inline-flex items-center gap-1 text-xs text-amber-400 ms-2">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{UI.offlineBadge[lang]}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {/* Date-synced Season Indicator & Cycle */}
              <button
                onClick={() => {
                  const order = ['auto', 'winter', 'spring', 'summer', 'autumn'] as const;
                  const idx = order.indexOf(state.settings.seasonMode);
                  const next = order[(idx + 1) % order.length];
                  updateSettings({ seasonMode: next });
                  playTone('seasonShift', state.settings.soundEnabled);
                  triggerHaptic('soft', state.settings.hapticsEnabled);
                }}
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 h-9 text-xs border border-[var(--shadow-border)] hover:border-[var(--shadow-border-strong)] ${radiusCls}`}
                style={{ color: seasonMeta.color }}
                title={`${seasonMeta.name[lang]} · ${seasonMeta.monthsLabel[lang]}`}
              >
                <span>{seasonMeta.emoji}</span>
                <span>{state.settings.seasonMode === 'auto' ? `${seasonMeta.name[lang].replace('فصل ', '').replace(' Season', '')}` : seasonMeta.name[lang].replace('فصل ', '').replace(' Season', '')}</span>
              </button>

              {/* Time-of-Day Sky Color Switcher */}
              <div className="hidden sm:flex items-center gap-0.5 px-1.5 h-9 border border-[var(--shadow-border)] rounded-lg text-xs">
                {([
                  { id: 'auto' as const, label: '🕒' },
                  { id: 'dawn' as const, label: '🌅' },
                  { id: 'day' as const, label: '🌇' },
                  { id: 'sunset' as const, label: '🌆' },
                  { id: 'night' as const, label: '🌉' },
                ]).map((tm) => (
                  <button
                    key={tm.id}
                    onClick={() => updateSettings({ timeOfDayMode: tm.id })}
                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                      state.settings.timeOfDayMode === tm.id ? 'bg-[var(--shadow-accent-soft)]' : 'opacity-60 hover:opacity-100'
                    }`}
                    title={`Sky theme: ${tm.id}`}
                  >
                    {tm.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setSearchOpen(true)}
                className={`flex items-center gap-2 px-2.5 lg:px-3.5 h-9 text-xs text-[var(--shadow-muted)] border border-[var(--shadow-border)] hover:border-[var(--shadow-border-strong)] hover:text-[var(--shadow-text)] ${radiusCls}`}
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
                <span className="hidden md:inline max-w-[180px] truncate">{UI.searchPlaceholder[lang]}</span>
              </button>

              {canInstall && (
                <button
                  onClick={() => promptInstall()}
                  className={`lg:hidden flex items-center gap-1 px-2.5 h-9 text-xs font-medium bg-[var(--shadow-accent)] text-white ${radiusCls}`}
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              )}

              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    if (!notifOpen && unreadCount > 0) markAllNotificationsRead();
                  }}
                  className={`relative min-w-[38px] h-9 flex items-center justify-center border border-[var(--shadow-border)] hover:bg-white/5 ${radiusCls}`}
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -end-1 min-w-[16px] h-4 px-1 text-[10px] font-bold bg-[#d94662] text-white rounded-full flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    className={`absolute end-0 mt-2 w-80 max-w-[90vw] bg-[var(--shadow-elevated)] border border-[var(--shadow-border-strong)] shadow-2xl p-3 z-50 ${radiusCls}`}
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--shadow-border)]">
                      <span className="text-xs font-semibold">
                        {lang === 'ar' ? 'الإشعارات الذكية' : 'Smart Notifications'}
                      </span>
                      <button onClick={() => setNotifOpen(false)} className="text-[var(--shadow-muted)] hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {state.notifications.length === 0 ? (
                        <p className="text-xs text-[var(--shadow-muted)] py-4 text-center">
                          {lang === 'ar' ? 'لا توجد إشعارات حالياً' : 'No notifications yet'}
                        </p>
                      ) : (
                        state.notifications.slice(0, 8).map((n) => (
                          <div key={n.id} className="pb-2 border-b border-[var(--shadow-border)] last:border-b-0">
                            <div className="text-xs font-medium">{n.title}</div>
                            <div className="text-[11px] text-[var(--shadow-muted)] mt-0.5">{n.body}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => updateSettings({ language: lang === 'ar' ? 'en' : 'ar' })}
                className={`lg:hidden px-2.5 h-9 text-xs border border-[var(--shadow-border)] hover:bg-white/5 ${radiusCls}`}
              >
                {lang === 'ar' ? 'EN' : 'AR'}
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 py-5 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full bg-[var(--shadow-surface)] border-e border-[var(--shadow-border-strong)] flex flex-col z-10">
            <div className="px-4 py-4 border-b border-[var(--shadow-border)] flex items-center justify-between">
              <div className="font-display font-bold text-sm">
                {isRtl ? UI.appName.ar : UI.appName.en}
              </div>
              <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-white/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              <div className="space-y-0.5">
                <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--shadow-muted)]">
                  {lang === 'ar' ? 'قلب الـ RPG' : 'Core RPG'}
                </div>
                {coreOrder.map((id) => {
                  const Icon = NAV_ICONS[id];
                  const active = activeNav === id;
                  return (
                    <button
                      key={id}
                      onClick={() => handleNavClick(id)}
                      className={`w-full flex items-center gap-3 px-3 py-3 text-sm ${radiusCls} ${
                        active
                          ? 'bg-[var(--shadow-accent-soft)] text-[var(--shadow-text)] font-semibold'
                          : 'text-[var(--shadow-muted)] hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-[var(--shadow-accent)]' : ''}`} />
                      <span>{NAV_LABELS[id][lang]}</span>
                    </button>
                  );
                })}
              </div>
              <div className="pt-2 border-t border-[var(--shadow-border)]">
                <button
                  onClick={() => setShowMoreNav((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-[var(--shadow-muted)] hover:text-[var(--shadow-text)]"
                >
                  <span>{lang === 'ar' ? `الأدوات والأرشيف (${secondaryOrder.length})` : `Tools & Archive (${secondaryOrder.length})`}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${moreExpanded ? 'rotate-180' : ''}`} />
                </button>
                {moreExpanded && (
                  <div className="space-y-0.5 mt-1">
                    {secondaryOrder.map((id) => {
                      const Icon = NAV_ICONS[id];
                      const active = activeNav === id;
                      return (
                        <button
                          key={id}
                          onClick={() => handleNavClick(id)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs ${radiusCls} ${
                            active
                              ? 'bg-[var(--shadow-accent-soft)] text-[var(--shadow-text)] font-semibold'
                              : 'text-[var(--shadow-muted)] hover:bg-white/5'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${active ? 'text-[var(--shadow-accent)]' : ''}`} />
                          <span>{NAV_LABELS[id][lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className="p-3 border-t border-[var(--shadow-border)] flex gap-2">
              <button
                onClick={() => updateSettings({ darkMode: !state.settings.darkMode })}
                className={`flex-1 py-2.5 text-xs border border-[var(--shadow-border)] ${radiusCls}`}
              >
                {state.settings.darkMode ? (lang === 'ar' ? 'الوضع الفاتح' : 'Light Mode') : lang === 'ar' ? 'الوضع الداكن' : 'Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 pb-safe border-t border-[var(--shadow-border)] bg-[var(--shadow-surface)]/95 backdrop-blur-md">
        <div className="grid grid-cols-5 h-15">
          {MOBILE_PRIMARY.map((id) => {
            const Icon = NAV_ICONS[id];
            const active = activeNav === id;
            return (
              <button
                key={id}
                onClick={() => setActiveNav(id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] ${
                  active ? 'text-[var(--shadow-accent)] font-semibold' : 'text-[var(--shadow-muted)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[68px]">{NAV_LABELS[id][lang].split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Quick Command Widget */}
      <div className="fixed bottom-20 lg:bottom-6 end-4 z-40 no-print">
        {fabOpen && (
          <div className={`mb-2 w-72 bg-[var(--shadow-elevated)] border border-[var(--shadow-border-strong)] shadow-2xl p-3 space-y-2.5 ${radiusCls}`}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">
                {lang === 'ar' ? 'أداة الأوامر السريعة' : 'Quick Command'}
              </span>
              <span className="text-[var(--shadow-muted)] tabular-nums">
                Lv.{state.profile.level} · {fmtNum(state.profile.xp, lang)} XP
              </span>
            </div>
            <form onSubmit={handleQuickQuest} className="flex gap-1.5">
              <input
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder={lang === 'ar' ? 'مهمة سريعة...' : 'Quick quest...'}
                className="flex-1 px-2.5 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg focus:outline-none focus:border-[var(--shadow-accent)]"
              />
              <button type="submit" className="px-3 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">
                +
              </button>
            </form>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                onClick={() => { setActiveNav('focus'); setFabOpen(false); }}
                className="px-2 py-2 border border-[var(--shadow-border)] rounded-lg hover:bg-white/5"
              >
                {lang === 'ar' ? 'بدء التركيز' : 'Start Focus'}
              </button>
              <button
                onClick={() => { setActiveNav('knowledge'); setFabOpen(false); }}
                className="px-2 py-2 border border-[var(--shadow-border)] rounded-lg hover:bg-white/5"
              >
                {lang === 'ar' ? 'ملاحظة جديدة' : 'New Note'}
              </button>
              <button
                onClick={() => { setActiveNav('world'); setFabOpen(false); }}
                className="px-2 py-2 border border-[var(--shadow-border)] rounded-lg hover:bg-white/5"
              >
                {lang === 'ar' ? 'فتح العالم' : 'Open World'}
              </button>
              <button
                onClick={() => { setActiveNav('game'); setFabOpen(false); }}
                className="px-2 py-2 border border-[var(--shadow-border)] rounded-lg hover:bg-white/5"
              >
                {lang === 'ar' ? 'برج الظل' : 'Dungeon'}
              </button>
            </div>
          </div>
        )}
        <button
          onClick={() => setFabOpen((o) => !o)}
          className="w-12 h-12 rounded-full bg-[var(--shadow-accent)] text-white shadow-lg shadow-black/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform ms-auto"
          aria-label="Quick command widget"
        >
          {fabOpen ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          className={`fixed top-16 end-4 z-50 max-w-sm bg-[var(--shadow-elevated)] border border-[var(--shadow-accent)]/50 shadow-2xl px-4 py-3 flex items-start gap-3 ${radiusCls}`}
        >
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{toast.title}</div>
            {toast.body && <div className="text-xs text-[var(--shadow-muted)] mt-0.5">{toast.body}</div>}
          </div>
          <button onClick={dismissToast} className="text-[var(--shadow-muted)] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Global Search Modal */}
      {searchOpen && <GlobalSearchModal onClose={() => setSearchOpen(false)} />}
    </div>
  );
};
