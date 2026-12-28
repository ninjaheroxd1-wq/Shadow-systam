import React, { useEffect, useState } from 'react';
import { Dumbbell, Monitor, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SHADOW_ART } from '../data/assets';
import { UI, fmtDate } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import { playTone } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';

type TimerPreset = 'pc' | 'workout' | 'classic';

const FOCUS_BACKGROUNDS = [
  { url: SHADOW_ART.focusBack, label: { ar: 'تركيز هادئ', en: 'Quiet Focus' } },
  { url: SHADOW_ART.dontQuit, label: { ar: 'غوكو تمرين', en: 'Goku Workout' } },
  { url: SHADOW_ART.chessSilence, label: { ar: 'رقعة الصمت', en: 'Chess Focus' } },
  { url: SHADOW_ART.sanctuaryBench, label: { ar: 'ملاذ الليل', en: 'Night Sanctuary' } },
  { url: SHADOW_ART.dontStop, label: { ar: 'المطر والإصرار', en: 'Rain Runner' } },
];

export const FocusView: React.FC = () => {
  const { state, logFocusSession, recordWorkoutRound, damageBoss, updateSettings } = useShadow();
  const lang = state.settings.language;

  // Presets: PC (60m -> 20m break), Workout (60s -> 2s rest looping!), Classic (25m -> 5m)
  const [preset, setPreset] = useState<TimerPreset>('pc');
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [totalSeconds, setTotalSeconds] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  const [roundCount, setRoundCount] = useState(0);
  const [selectedQuestId, setSelectedQuestId] = useState('');

  const selectPreset = (p: TimerPreset, autoStart = false) => {
    setPreset(p);
    setPhase('work');
    if (p === 'pc') {
      setTotalSeconds(60 * 60);
      setSecondsLeft(60 * 60);
    } else if (p === 'workout') {
      setTotalSeconds(60);
      setSecondsLeft(60);
      setRoundCount(0);
    } else {
      setTotalSeconds(25 * 60);
      setSecondsLeft(25 * 60);
    }
    setRunning(autoStart);
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s > 1) return s - 1;

        // Phase completed!
        if (preset === 'workout') {
          if (phase === 'work') {
            recordWorkoutRound();
            setRoundCount((r) => r + 1);
            setPhase('rest');
            setTotalSeconds(2);
            playTone('timerSwitch', state.settings.soundEnabled);
            triggerHaptic('soft', state.settings.hapticsEnabled);
            return 2; // 2-second rest / switch!
          } else {
            setPhase('work');
            setTotalSeconds(60);
            playTone('focusEnd', state.settings.soundEnabled);
            triggerHaptic('hit', state.settings.hapticsEnabled);
            return 60; // loop straight back into 1-minute workout!
          }
        }

        if (preset === 'pc') {
          if (phase === 'work') {
            const q = state.quests.find((x) => x.id === selectedQuestId);
            logFocusSession(60, q?.id, q?.title || 'PC 60m Session');
            damageBoss(45, 'PC 60m Focus');
            setPhase('rest');
            setTotalSeconds(20 * 60);
            return 20 * 60; // Auto-switch to 20-min break!
          } else {
            playTone('focusEnd', state.settings.soundEnabled);
            setRunning(false);
            setPhase('work');
            setTotalSeconds(60 * 60);
            return 60 * 60;
          }
        }

        // Classic 25/5
        if (phase === 'work') {
          const q = state.quests.find((x) => x.id === selectedQuestId);
          logFocusSession(25, q?.id, q?.title);
          damageBoss(25, 'Focus 25m');
          setPhase('rest');
          setTotalSeconds(5 * 60);
          return 5 * 60;
        }
        setRunning(false);
        setPhase('work');
        setTotalSeconds(25 * 60);
        return 25 * 60;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, preset, phase, selectedQuestId, state.quests, state.settings.soundEnabled, state.settings.hapticsEnabled, logFocusSession, recordWorkoutRound, damageBoss]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const progress = Math.min(100, Math.round(((totalSeconds - secondsLeft) / Math.max(1, totalSeconds)) * 100));
  const activeQuests = state.quests.filter((q) => q.status === 'active');

  return (
    <div className="space-y-6">
      {/* Quick Preset Launcher Cards (PC 60/20 + Workout 1m/2s!) */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          onClick={() => selectPreset('pc', false)}
          className={`p-4 rounded-2xl border text-start flex items-center gap-3.5 transition-all ${
            preset === 'pc'
              ? 'border-sky-400 bg-sky-500/15'
              : 'border-[var(--shadow-border)] bg-[var(--shadow-surface)] hover:border-white/30'
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
            <Monitor className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold">
              {lang === 'ar' ? 'تايمر الكمبيوتر (ساعة ← 20د راحة)' : 'PC Timer (60m → 20m Break)'}
            </div>
            <div className="text-xs text-[var(--shadow-muted)] mt-0.5">
              {lang === 'ar' ? 'يحوّل تلقائياً لاستراحة 20 دقيقة ويضرب البوس -45 HP' : 'Auto-switches to 20m rest · Strikes Boss -45 HP'}
            </div>
          </div>
        </button>

        <button
          onClick={() => selectPreset('workout', true)}
          className={`p-4 rounded-2xl border text-start flex items-center gap-3.5 transition-all ${
            preset === 'workout'
              ? 'border-orange-400 bg-orange-500/15'
              : 'border-[var(--shadow-border)] bg-[var(--shadow-surface)] hover:border-white/30'
          }`}
        >
          <div className="w-12 h-12 rounded-xl bg-orange-500/20 text-orange-300 flex items-center justify-center shrink-0">
            <Dumbbell className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold">
              {lang === 'ar' ? 'تايمر التمرين (1د ← ثانيتين راحة)' : 'Workout Timer (1m → 2s Rest)'}
            </div>
            <div className="text-xs text-[var(--shadow-muted)] mt-0.5">
              {lang === 'ar' ? `اضغط للبدء فوراً · جولاتك: ${state.workoutRoundsDone} · -20 HP لكل جولة` : `Instant loop · Rounds done: ${state.workoutRoundsDone} · -20 HP/round`}
            </div>
          </div>
        </button>
      </div>

      {/* Main Timer Chamber */}
      <section className="relative rounded-2xl overflow-hidden border border-[var(--shadow-border-strong)] min-h-[420px] flex flex-col items-center justify-center p-6 text-center">
        <img
          src={preset === 'workout' ? SHADOW_ART.dontQuit : state.settings.focusBackgroundUrl}
          alt="Timer backdrop"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/75" />

        <div className="relative z-10 w-full max-w-md space-y-5">
          <div className="flex items-center justify-center gap-2 text-xs">
            <button
              onClick={() => selectPreset('pc', false)}
              className={`px-3 py-1.5 rounded-lg border ${preset === 'pc' ? 'border-sky-400 bg-sky-500/20 text-white' : 'border-white/20 text-white/70'}`}
            >
              60m / 20m
            </button>
            <button
              onClick={() => selectPreset('workout', false)}
              className={`px-3 py-1.5 rounded-lg border ${preset === 'workout' ? 'border-orange-400 bg-orange-500/20 text-white' : 'border-white/20 text-white/70'}`}
            >
              1m / 2s
            </button>
            <button
              onClick={() => selectPreset('classic', false)}
              className={`px-3 py-1.5 rounded-lg border ${preset === 'classic' ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] text-white' : 'border-white/20 text-white/70'}`}
            >
              25m / 5m
            </button>
          </div>

          <div className={`text-sm font-bold tracking-wider uppercase ${phase === 'rest' ? 'text-emerald-300' : preset === 'workout' ? 'text-orange-300' : 'text-sky-300'}`}>
            {preset === 'workout'
              ? phase === 'work'
                ? lang === 'ar' ? `🔥 تمرين — الجولة ${roundCount + 1}` : `🔥 WORKOUT — Round ${roundCount + 1}`
                : lang === 'ar' ? '⏱ راحة سريعة (ثانيتين)' : '⏱ 2s SWITCH REST'
              : phase === 'work'
              ? lang === 'ar' ? '💻 وقت العمل / التركيز' : '💻 FOCUS SESSION'
              : lang === 'ar' ? '🌿 استراحة (20 دقيقة)' : '🌿 BREAK TIME'}
          </div>

          <div className="font-mono-num text-7xl sm:text-8xl font-bold tracking-tight text-white drop-shadow-lg">
            {mm}:{ss}
          </div>

          <div className="h-2 bg-white/15 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${phase === 'rest' ? 'bg-emerald-400' : preset === 'workout' ? 'bg-orange-400' : 'bg-[var(--shadow-accent)]'}`}
              style={{ width: `${progress}%` }}
            />
          </div>

          {preset !== 'workout' && (
            <select
              value={selectedQuestId}
              onChange={(e) => setSelectedQuestId(e.target.value)}
              className="w-full px-3 py-2.5 text-xs bg-black/60 backdrop-blur-md border border-white/15 rounded-xl text-white focus:outline-none"
            >
              <option value="">
                {lang === 'ar' ? 'ربط بمهمة (اختياري)' : 'Bind to quest (optional)'}
              </option>
              {activeQuests.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.title}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[var(--shadow-accent)] text-white font-semibold hover:opacity-90"
            >
              {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{running ? (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause') : lang === 'ar' ? 'ابدأ الآن' : 'Start Now'}</span>
            </button>
            <button
              onClick={() => selectPreset(preset, false)}
              className="p-3 rounded-xl bg-black/50 border border-white/20 text-white hover:bg-black/70"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              className="p-3 rounded-xl bg-black/50 border border-white/20 text-white hover:bg-black/70"
              aria-label="Toggle chime"
            >
              {state.settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </section>

      {/* Backdrop Picker */}
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">
          {lang === 'ar' ? 'خلفيات الأنمي للمؤقت' : 'Timer Anime Backdrops'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {FOCUS_BACKGROUNDS.map((bg) => (
            <button
              key={bg.url}
              onClick={() => updateSettings({ focusBackgroundUrl: bg.url })}
              className={`relative h-20 rounded-xl overflow-hidden border-2 ${
                state.settings.focusBackgroundUrl === bg.url ? 'border-[var(--shadow-accent)]' : 'border-transparent'
              }`}
            >
              <img src={bg.url} alt={bg.label[lang]} className="w-full h-full object-cover opacity-75" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                <span className="text-[11px] text-white font-medium truncate">{bg.label[lang]}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Session History */}
      <section className="bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">{lang === 'ar' ? 'سجل الجلسات والتمارين' : 'Session History'}</h3>
          <span className="text-xs font-mono-num text-[var(--shadow-muted)]">
            {state.focusSessions.reduce((s, x) => s + x.minutes, 0)} {UI.minutes[lang]} · {state.workoutRoundsDone} {lang === 'ar' ? 'جولة تمرين' : 'rounds'}
          </span>
        </div>
        <div className="divide-y divide-[var(--shadow-border)]">
          {state.focusSessions.slice(0, 8).map((fs) => (
            <div key={fs.id} className="py-2.5 flex items-center justify-between text-xs">
              <span className="truncate">{fs.questTitle || (lang === 'ar' ? 'جلسة تركيز' : 'Focus session')}</span>
              <span className="text-[var(--shadow-muted)] tabular-nums shrink-0 ms-3">
                {fs.minutes} {UI.minutes[lang]} · {fmtDate(fs.completedAt, lang)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
