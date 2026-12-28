import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Compass, Lock, Sparkles, X } from 'lucide-react';
import { getCityTourSlides } from '../data/expansionData';
import { YEAR_SEASONS } from '../data/isekaiWorld';
import { fmtNum } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import { playTone } from '../utils/audio';
import { triggerHaptic } from '../utils/haptics';
import type { IsekaiCity } from '../types/shadow';

interface CityTourModalProps {
  city: IsekaiCity;
  unlocked: boolean;
  onClose: () => void;
}

export const CityTourModal: React.FC<CityTourModalProps> = ({ city, unlocked, onClose }) => {
  const { state, effectiveSeason, visitIsekaiCity } = useShadow();
  const lang = state.settings.language;
  const [step, setStep] = useState(0);

  const slides = getCityTourSlides(city.id, city.name, city.characterRef, effectiveSeason, city.tourImages);
  const slide = slides[step];
  const seasonMeta = YEAR_SEASONS[effectiveSeason];
  const isLast = step === slides.length - 1;

  useEffect(() => {
    playTone('seasonShift', state.settings.soundEnabled);
    triggerHaptic('soft', state.settings.hapticsEnabled);
  }, [state.settings.hapticsEnabled, state.settings.soundEnabled]);

  const go = (next: number) => {
    setStep(Math.max(0, Math.min(slides.length - 1, next)));
    playTone('tab', state.settings.soundEnabled);
    triggerHaptic('tap', state.settings.hapticsEnabled);
  };

  const handleClaimAndEnter = () => {
    if (unlocked) {
      visitIsekaiCity(city.id);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-2xl rounded-2xl overflow-hidden bg-[var(--shadow-surface)] border shadow-2xl flex flex-col max-h-[92vh]"
        style={{ borderColor: `${city.accentColor}80` }}
      >
        {/* Cinematic Scene Viewport */}
        <div className="relative h-64 sm:h-80 bg-black overflow-hidden shrink-0">
          <img
            key={slide.imageUrl}
            src={slide.imageUrl}
            alt={slide.stage[lang]}
            className="w-full h-full object-cover object-center transition-all duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] via-black/35 to-black/50" />

          {/* Top Controls */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-white/95 drop-shadow">
              {seasonMeta.emoji} {city.name[lang]} · {city.weatherBySeason[effectiveSeason][lang]}
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:bg-black/80"
              aria-label="Close tour"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Bars */}
          <div className="absolute top-14 inset-x-4 flex gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => go(idx)}
                className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/25"
                aria-label={`Scene ${idx + 1}`}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{
                    width: idx <= step ? '100%' : '0%',
                    backgroundColor: city.accentColor,
                  }}
                />
              </button>
            ))}
          </div>

          {/* Scene Header */}
          <div className="absolute bottom-4 inset-x-5">
            <div className="text-xs font-bold tracking-wide" style={{ color: city.accentColor }}>
              {slide.stage[lang]}
            </div>
            <h3 className="text-2xl font-display font-bold text-white mt-0.5">
              {city.name[lang]}
            </h3>
            <div className="text-xs text-white/80 tabular-nums mt-0.5">
              {city.characterRef[lang]} · {fmtNum(city.followers, lang)} {lang === 'ar' ? 'متابع' : 'followers'} · Lv.{city.requiredLevel}+
            </div>
          </div>
        </div>

        {/* Narrative & Navigation */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          <p
            className="text-sm sm:text-base leading-relaxed text-[var(--shadow-text)] border-s-2 ps-3.5"
            style={{ borderColor: city.accentColor }}
          >
            {slide.caption[lang]}
          </p>

          {!unlocked && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'ar'
                  ? `هذه معاينة لبوابة المدينة. افتحها رسمياً عند الوصول إلى المستوى ${city.requiredLevel}!`
                  : `Gate preview mode. Unlock full travel & rewards at Lv.${city.requiredLevel}!`}
              </span>
            </div>
          )}

          {isLast && unlocked && (
            <div className="grid grid-cols-3 gap-2.5 text-center text-xs tabular-nums">
              <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
                <div className="text-[var(--shadow-muted)] text-[10px]">{lang === 'ar' ? 'المتابعون' : 'Followers'}</div>
                <div className="text-sm font-bold text-emerald-400 mt-0.5">+35</div>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
                <div className="text-[var(--shadow-muted)] text-[10px]">XP</div>
                <div className="text-sm font-bold text-sky-400 mt-0.5">+40</div>
              </div>
              <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)]">
                <div className="text-[var(--shadow-muted)] text-[10px]">{lang === 'ar' ? 'ذهب' : 'Gold'}</div>
                <div className="text-sm font-bold text-amber-400 mt-0.5">+25</div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--shadow-border)]">
            <button
              onClick={() => go(step - 1)}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[var(--shadow-border)] text-xs font-semibold disabled:opacity-35 hover:bg-white/5"
            >
              {lang === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              <span>{lang === 'ar' ? 'السابق' : 'Back'}</span>
            </button>

            <span className="text-xs text-[var(--shadow-muted)] tabular-nums">
              {step + 1} / {slides.length}
            </span>

            {isLast ? (
              <button
                onClick={handleClaimAndEnter}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl text-xs font-bold text-white hover:opacity-90 active:scale-95 transition-transform"
                style={{ backgroundColor: unlocked ? city.accentColor : '#475569' }}
              >
                {unlocked ? <Sparkles className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
                <span>
                  {unlocked
                    ? lang === 'ar' ? 'ختم الجواز واستلام الغنيمة' : 'Stamp Passport & Claim'
                    : lang === 'ar' ? 'إغلاق المعاينة' : 'Close Preview'}
                </span>
              </button>
            ) : (
              <button
                onClick={() => go(step + 1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl text-xs font-bold text-white hover:opacity-90"
                style={{ backgroundColor: city.accentColor }}
              >
                <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
                {lang === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
