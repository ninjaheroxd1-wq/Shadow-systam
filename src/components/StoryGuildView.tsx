import React, { useState } from 'react';
import { BookOpen, Lock, Shield, Sparkles } from 'lucide-react';
import { UI, fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';

export const StoryGuildView: React.FC = () => {
  const { state, readStoryScene, claimWorldEvent, toggleGuildJoin } = useShadow();
  const lang = state.settings.language;

  const [tab, setTab] = useState<'story' | 'events' | 'guild'>('story');
  const completedQuests = state.quests.filter((q) => q.status === 'completed').length;

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {([
          { id: 'story', label: lang === 'ar' ? 'محرك القصة' : 'Story Engine' },
          { id: 'events', label: lang === 'ar' ? 'أحداث العالم' : 'World Events' },
          { id: 'guild', label: lang === 'ar' ? 'النقابة والشركة' : 'Guild' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 text-xs rounded-lg border ${
              tab === t.id
                ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold'
                : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'story' && (
        <div className="grid md:grid-cols-2 gap-5">
          {state.storyScenes.map((sc) => {
            const unlocked = state.profile.level >= sc.unlockLevel && completedQuests >= sc.unlockQuests;
            return (
              <article key={sc.id} className={`${cardCls} overflow-hidden flex flex-col`}>
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={sc.imageUrl}
                    alt={sc.title[lang]}
                    className={`w-full h-full object-cover ${unlocked ? 'opacity-75' : 'grayscale opacity-30'}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] to-transparent" />
                  <div className="absolute bottom-3 inset-x-4">
                    <div className="text-[11px] text-[#d4a84b]">
                      {lang === 'ar' ? `الفصل ${sc.chapter}` : `Chapter ${sc.chapter}`} · {sc.type} · +{sc.xpReward} XP
                    </div>
                    <h3 className="text-lg font-display font-bold text-white">{sc.title[lang]}</h3>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs leading-relaxed text-[var(--shadow-muted)]">{sc.summary[lang]}</p>
                  {unlocked ? (
                    <button
                      onClick={() => readStoryScene(sc.id)}
                      disabled={sc.read}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white disabled:bg-white/10 disabled:text-[var(--shadow-muted)]"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{sc.read ? (lang === 'ar' ? 'تمت قراءة المشهد' : 'Scene Read') : lang === 'ar' ? 'قراءة وحصد الخبرة' : 'Read & Claim XP'}</span>
                    </button>
                  ) : (
                    <div className="text-xs text-amber-300 inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'ar'
                          ? `يفتح عند المستوى ${sc.unlockLevel} و ${sc.unlockQuests} مهام مكتملة`
                          : `Unlocks at Lv.${sc.unlockLevel} · ${sc.unlockQuests} quests`}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {tab === 'events' && (
        <div className="grid md:grid-cols-2 gap-5">
          {state.worldEvents.map((ev) => (
            <article key={ev.id} className={`${cardCls} overflow-hidden`}>
              <div className="relative h-48">
                <img src={ev.imageUrl} alt={ev.title[lang]} className="w-full h-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/30 to-transparent" />
                <div className="absolute bottom-3 inset-x-4">
                  <div className="text-xs text-[#d4a84b]">
                    {ev.type} · {lang === 'ar' ? `متبقٍ ${ev.endsInDays} أيام` : `${ev.endsInDays}d left`}
                  </div>
                  <h3 className="text-lg font-bold text-white">{ev.title[lang]}</h3>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs text-[var(--shadow-muted)] leading-relaxed">{ev.description[lang]}</p>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--shadow-border)]">
                  <span className="text-xs font-mono-num text-[#d4a84b]">
                    +{fmtNum(ev.rewardXp, lang)} XP · +{fmtNum(ev.rewardGold, lang)} {UI.gold[lang]}
                  </span>
                  <button
                    onClick={() => claimWorldEvent(ev.id)}
                    disabled={ev.claimed}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white disabled:opacity-40"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{ev.claimed ? (lang === 'ar' ? 'تم الاستلام' : 'Claimed') : lang === 'ar' ? 'استلام المكافأة' : 'Claim'}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'guild' && (
        <section className={`${cardCls} overflow-hidden`}>
          <div className="relative h-52">
            <img src={state.guild.bannerUrl} alt={state.guild.name[lang]} className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-[var(--shadow-surface)]/40 to-transparent" />
            <div className="absolute bottom-4 inset-x-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-xs text-[#d4a84b]">
                  {state.guild.rank[lang]} · {lang === 'ar' ? `المستوى ${state.guild.level}` : `Level ${state.guild.level}`} · {state.guild.members} {lang === 'ar' ? 'عضواً' : 'members'}
                </div>
                <h3 className="text-2xl font-display font-bold text-white">{state.guild.name[lang]}</h3>
              </div>
              <button
                onClick={toggleGuildJoin}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-white/25 bg-black/50 text-white hover:bg-black/75"
              >
                <Shield className="w-4 h-4" />
                <span>{state.guild.joined ? (lang === 'ar' ? 'عضوية نشطة (مغادرة)' : 'Joined (Leave)') : lang === 'ar' ? 'انضمام للنقابة' : 'Join Guild'}</span>
              </button>
            </div>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex justify-between text-xs text-[var(--shadow-muted)] tabular-nums">
              <span>{lang === 'ar' ? 'تحدي النقابة الأسبوعي' : 'Weekly Guild Challenge'}</span>
              <span>
                {state.guild.weeklyProgress} / {state.guild.weeklyTarget}
              </span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#d4a84b]"
                style={{ width: `${Math.min(100, (state.guild.weeklyProgress / state.guild.weeklyTarget) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-[var(--shadow-muted)]">
              {lang === 'ar'
                ? 'كل مهمة تنجزها داخل النظام ترفع خبرة نقابتك تلقائياً. الانضمام اختياري بالكامل.'
                : 'Every completed quest contributes XP to your guild. Membership is completely optional.'}
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
