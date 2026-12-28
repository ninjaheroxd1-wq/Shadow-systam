import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileWarning,
  Plus,
  ShieldAlert,
  Smartphone,
  Upload,
  XCircle,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWA';
import { fmtDate } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import type { AccentTheme, CardShape } from '../types/shadow';

export const SettingsView: React.FC = () => {
  const {
    state,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetAllData,
    addCancelledSpec,
    toggleFeatureFlag,
    runSelfDiagnostics,
    showToast,
  } = useShadow();
  const lang = state.settings.language;
  const { canInstall, installed, promptInstall } = usePWAInstall();

  const [tab, setTab] = useState<'appearance' | 'backup' | 'cancelled' | 'qa'>('appearance');
  const [diagResults, setDiagResults] = useState<{ name: string; pass: boolean; detail: string }[] | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add cancelled spec item
  const [specTitle, setSpecTitle] = useState('');
  const [specReason, setSpecReason] = useState('');
  const [specCat, setSpecCat] = useState<'constraint' | 'cancelled_feature' | 'deferred'>('cancelled_feature');

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importBackupJson(text);
    showToast(res.message);
    e.target.value = '';
  };

  const handleAddSpec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specTitle.trim()) return;
    addCancelledSpec({
      category: specCat,
      title: { ar: specTitle.trim(), en: specTitle.trim() },
      reason: { ar: specReason.trim() || 'مسجل يدوياً', en: specReason.trim() || 'Manually logged' },
    });
    setSpecTitle('');
    setSpecReason('');
  };

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {([
          { id: 'appearance', label: lang === 'ar' ? 'التخصيص والإشعارات' : 'Appearance & Alerts' },
          { id: 'backup', label: lang === 'ar' ? 'النسخ الاحتياطي والخصوصية' : 'Backup & Privacy' },
          { id: 'cancelled', label: lang === 'ar' ? 'سجل المواصفات الملغاة' : 'Cancelled Specs Log' },
          { id: 'qa', label: lang === 'ar' ? 'التحديثات وفحص الجودة' : 'Flags & QA Tests' },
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

      {tab === 'appearance' && (
        <div className="grid md:grid-cols-2 gap-5">
          <section className={`${cardCls} p-5 space-y-4`}>
            <h3 className="text-sm font-bold">{lang === 'ar' ? 'المظهر واللغة وإمكانية الوصول' : 'Theme, Language & Accessibility'}</h3>

            <div className="flex items-center justify-between text-xs">
              <span>{lang === 'ar' ? 'اللغة والاتجاه' : 'Language & Direction'}</span>
              <button
                onClick={() => updateSettings({ language: lang === 'ar' ? 'en' : 'ar' })}
                className="px-3 py-1.5 border border-[var(--shadow-border)] rounded-lg"
              >
                {lang === 'ar' ? 'العربية (RTL) → EN' : 'English (LTR) → AR'}
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'لون التمييز' : 'Accent Palette'}</div>
              <div className="flex flex-wrap gap-2">
                {(['violet', 'crimson', 'amber', 'cyan', 'emerald'] as AccentTheme[]).map((ac) => (
                  <button
                    key={ac}
                    onClick={() => updateSettings({ accent: ac })}
                    className={`px-3 py-1.5 rounded-lg border capitalize ${state.settings.accent === ac ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)]' : 'border-[var(--shadow-border)]'}`}
                  >
                    {ac}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'شكل البطاقات' : 'Card Shape'}</div>
              <div className="flex gap-2">
                {(['sharp', 'rounded', 'soft'] as CardShape[]).map((sh) => (
                  <button
                    key={sh}
                    onClick={() => updateSettings({ cardShape: sh })}
                    className={`px-3 py-1.5 rounded-lg border capitalize ${state.settings.cardShape === sh ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)]' : 'border-[var(--shadow-border)]'}`}
                  >
                    {sh}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="text-[var(--shadow-muted)]">{lang === 'ar' ? 'حجم النص' : 'Text Scale'}</div>
              <div className="flex gap-2">
                {(['sm', 'md', 'lg'] as const).map((sc) => (
                  <button
                    key={sc}
                    onClick={() => updateSettings({ textScale: sc })}
                    className={`px-3 py-1.5 rounded-lg border uppercase ${state.settings.textScale === sc ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)]' : 'border-[var(--shadow-border)]'}`}
                  >
                    {sc}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[var(--shadow-border)] text-xs">
              {[
                { key: 'darkMode' as const, label: lang === 'ar' ? 'الوضع الداكن الافتراضي' : 'Dark Mode' },
                { key: 'highContrast' as const, label: lang === 'ar' ? 'تباين عالٍ' : 'High Contrast' },
                { key: 'reducedMotion' as const, label: lang === 'ar' ? 'تقليل الحركة' : 'Reduced Motion' },
                { key: 'lowPerfMode' as const, label: lang === 'ar' ? 'وضع الأداء الخفيف للأجهزة الضعيفة' : 'Low-Performance Mode' },
                { key: 'soundEnabled' as const, label: lang === 'ar' ? 'المؤثرات الصوتية الخفيفة (RPG SFX)' : 'Subtle RPG Sound Effects' },
                { key: 'hapticsEnabled' as const, label: lang === 'ar' ? 'الاهتزاز اللمسي للأندرويد (Haptics)' : 'Android Haptic Feedback' },
              ].map((row) => (
                <label key={row.key} className="flex items-center justify-between cursor-pointer">
                  <span>{row.label}</span>
                  <input
                    type="checkbox"
                    checked={state.settings[row.key]}
                    onChange={(e) => updateSettings({ [row.key]: e.target.checked })}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className={`${cardCls} p-5 space-y-4`}>
            <h3 className="text-sm font-bold">{lang === 'ar' ? 'الإشعارات الذكية والتثبيت للأندرويد' : 'Smart Notifications & Android PWA'}</h3>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span>{lang === 'ar' ? 'وضع عدم الإزعاج (DND)' : 'Do Not Disturb (DND)'}</span>
              <input
                type="checkbox"
                checked={state.settings.dndMode}
                onChange={(e) => updateSettings({ dndMode: e.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span>{lang === 'ar' ? 'ساعات الهدوء والنوم' : 'Quiet / Sleep Hours'}</span>
              <input
                type="checkbox"
                checked={state.settings.quietHoursEnabled}
                onChange={(e) => updateSettings({ quietHoursEnabled: e.target.checked })}
              />
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input type="time" value={state.settings.quietStart} onChange={(e) => updateSettings({ quietStart: e.target.value })} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
              <input type="time" value={state.settings.quietEnd} onChange={(e) => updateSettings({ quietEnd: e.target.value })} className="px-2.5 py-2 bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
            </div>

            <div className="pt-4 border-t border-[var(--shadow-border)] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Smartphone className="w-4 h-4 text-[var(--shadow-accent)]" />
                <span>{lang === 'ar' ? 'تثبيت على Android / الهاتف' : 'Install on Android / Mobile'}</span>
              </div>
              <p className="text-xs text-[var(--shadow-muted)] leading-relaxed">
                {installed
                  ? lang === 'ar' ? 'التطبيق مُثبّت بالفعل ويعمل بنمط Offline-First.' : 'Already installed and running in standalone offline-first mode.'
                  : lang === 'ar'
                  ? 'افتح قائمة المتصفح (⋮) في Chrome واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".'
                  : 'Use the Install button below or Chrome menu → Install App for full-screen Android mode.'}
              </p>
              {canInstall && (
                <button
                  onClick={() => promptInstall()}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white"
                >
                  {lang === 'ar' ? 'تثبيت الآن' : 'Install Now'}
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {tab === 'backup' && (
        <div className="space-y-5">
          <section className={`${cardCls} p-5 space-y-4`}>
            <h3 className="text-sm font-bold">{lang === 'ar' ? 'النسخ الاحتياطي والاستعادة مع فحص السلامة (SHA-256)' : 'Offline-First Backup & Restore'}</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => exportBackupJson()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تصدير نسخة JSON' : 'Export JSON Backup'}</span>
              </button>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-[var(--shadow-border)] cursor-pointer hover:bg-white/5">
                <Upload className="w-4 h-4" />
                <span>{lang === 'ar' ? 'استعادة من ملف JSON' : 'Restore from JSON'}</span>
                <input type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
              </label>
            </div>
            {state.backups.length > 0 && (
              <div className="pt-3 border-t border-[var(--shadow-border)] space-y-1.5 text-xs">
                {state.backups.map((b) => (
                  <div key={b.id} className="flex justify-between text-[var(--shadow-muted)] tabular-nums">
                    <span>{fmtDate(b.createdAt, lang)} · {b.questsCount} quests</span>
                    <span className="font-mono-num">sha256:{b.checksum}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={`${cardCls} p-5 border-rose-500/35 space-y-3`}>
            <div className="flex items-center gap-2 text-rose-400 text-sm font-bold">
              <ShieldAlert className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الخصوصية وإعادة التعيين' : 'Privacy & Data Reset'}</span>
            </div>
            <p className="text-xs text-[var(--shadow-muted)]">
              {lang === 'ar'
                ? 'جميع بياناتك تُخزّن محلياً على جهازك ولا تُرسل أي مفاتيح API للمتصفح.'
                : 'Your personal state stays local in your browser. Zero API keys are ever exposed to the client.'}
            </p>
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="px-4 py-2 text-xs rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
              >
                {lang === 'ar' ? 'مسح البيانات المحلية وإعادة الضبط' : 'Clear Local Data & Reset'}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { resetAllData(); setConfirmReset(false); showToast('Reset complete'); }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white"
                >
                  {lang === 'ar' ? 'تأكيد المسح الكامل' : 'Confirm Reset'}
                </button>
                <button onClick={() => setConfirmReset(false)} className="px-3 py-2 text-xs border border-[var(--shadow-border)] rounded-lg">
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'cancelled' && (
        <div className="space-y-4">
          <div className={`${cardCls} p-4 flex items-start gap-3 border-amber-500/35 bg-amber-500/10`}>
            <FileWarning className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-amber-100/90">
              {lang === 'ar'
                ? 'سجل منفصل تماماً عن المواصفات النشطة لتوثيق القيود والميزات الملغاة أو المؤجلة دون دمجها أو حذف أي ميزة معتمدة.'
                : 'Kept strictly separate from active features so constraints and cancelled/deferred specs are never silently merged or lost.'}
            </div>
          </div>

          <form onSubmit={handleAddSpec} className={`${cardCls} p-4 grid sm:grid-cols-4 gap-2`}>
            <input required value={specTitle} onChange={(e) => setSpecTitle(e.target.value)} placeholder={lang === 'ar' ? 'عنوان القيد / الميزة الملغاة' : 'Spec or constraint title'} className="sm:col-span-2 px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
            <select value={specCat} onChange={(e) => setSpecCat(e.target.value as any)} className="px-2.5 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg">
              <option value="constraint">{lang === 'ar' ? 'قيد' : 'Constraint'}</option>
              <option value="cancelled_feature">{lang === 'ar' ? 'ميزة ملغاة' : 'Cancelled'}</option>
              <option value="deferred">{lang === 'ar' ? 'مؤجلة لمنصة أخرى' : 'Deferred'}</option>
            </select>
            <button type="submit" className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-[var(--shadow-accent)] text-white rounded-lg">
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'تسجيل' : 'Log'}</span>
            </button>
            <input value={specReason} onChange={(e) => setSpecReason(e.target.value)} placeholder={lang === 'ar' ? 'السبب والتفاصيل...' : 'Reason & details...'} className="sm:col-span-4 px-3 py-2 text-xs bg-black/25 border border-[var(--shadow-border)] rounded-lg" />
          </form>

          <div className={`${cardCls} divide-y divide-[var(--shadow-border)]`}>
            {state.cancelledSpecs.map((cs) => (
              <div key={cs.id} className="p-4">
                <div className="text-[11px] text-amber-300 capitalize">
                  {cs.category.replace('_', ' ')} · {fmtDate(cs.loggedAt, lang)}
                </div>
                <div className="text-sm font-semibold mt-0.5">{cs.title[lang]}</div>
                <p className="text-xs text-[var(--shadow-muted)] mt-1">{cs.reason[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'qa' && (
        <div className="space-y-5">
          <section className={`${cardCls} p-5 space-y-3`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">{lang === 'ar' ? 'أعلام الميزات والإصدار' : 'Feature Flags & Version'}</h3>
                <div className="text-xs text-[var(--shadow-muted)]">v{state.appVersion} · Schema {state.schemaVersion}</div>
              </div>
            </div>
            <div className="divide-y divide-[var(--shadow-border)]">
              {state.featureFlags.map((f) => (
                <label key={f.id} className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="text-sm font-medium">{f.label[lang]}</div>
                    <div className="text-xs text-[var(--shadow-muted)]">{f.description[lang]}</div>
                  </div>
                  <input type="checkbox" checked={f.enabled} onChange={() => toggleFeatureFlag(f.id)} />
                </label>
              ))}
            </div>
          </section>

          <section className={`${cardCls} p-5 space-y-4`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold">{lang === 'ar' ? 'فحص الجودة الذاتي (QA Self-Test)' : 'Built-in QA Self-Test'}</h3>
                <p className="text-xs text-[var(--shadow-muted)]">
                  {lang === 'ar' ? 'لا يتم تعليم أي عنصر كـ "تم التحقق" إلا بعد تشغيل الاختبار فعلياً.' : 'Checks are only marked passed after executing live assertions.'}
                </p>
              </div>
              <button
                onClick={() => setDiagResults(runSelfDiagnostics())}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white shrink-0"
              >
                {lang === 'ar' ? 'تشغيل الفحص' : 'Run Diagnostics'}
              </button>
            </div>
            {diagResults && (
              <div className="divide-y divide-[var(--shadow-border)]">
                {diagResults.map((r) => (
                  <div key={r.name} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      {r.pass ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                      <span className="font-medium">{r.name}</span>
                    </div>
                    <span className="text-[var(--shadow-muted)]">{r.detail}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
