import React, { useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Image as ImageIcon, Pin, Tag, X } from 'lucide-react';
import { ALL_ARTWORK_FILES, GENERATED_PANORAMA_LIST, IMG } from '../data/assets';
import { ANIME_ALLIES } from '../data/isekaiWorld';
import { ISEKAI_SPOTLIGHTS, MOON_COLLECTIONS } from '../data/rpg';
import { useShadow } from '../store/ShadowContext';
import type { GalleryCategory } from '../types/shadow';

type CuratorFilter = 'all' | 'pinned' | 'hidden' | GalleryCategory;

const TAG_META: { id: GalleryCategory; labelAr: string; labelEn: string; color: string }[] = [
  { id: 'city', labelAr: 'مدينة', labelEn: 'City', color: '#38bdf8' },
  { id: 'dungeon', labelAr: 'دانجن', labelEn: 'Dungeon', color: '#a855f7' },
  { id: 'ally', labelAr: 'حليف', labelEn: 'Ally', color: '#34d399' },
  { id: 'boss', labelAr: 'بوس', labelEn: 'Boss', color: '#f43f5e' },
  { id: 'banner', labelAr: 'غلاف', labelEn: 'Banner', color: '#f59e0b' },
  { id: 'untagged', labelAr: 'غير مصنّف', labelEn: 'Untagged', color: '#94a3b8' },
];

export const GalleryView: React.FC = () => {
  const {
    state,
    updateProfile,
    updateSettings,
    togglePinnedGallery,
    setGalleryTag,
    toggleHideGalleryUrl,
    showToast,
  } = useShadow();
  const lang = state.settings.language;

  const [filter, setFilter] = useState<CuratorFilter>('all');
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  const hiddenSet = useMemo(
    () => new Set(state.settings.hiddenGalleryUrls || []),
    [state.settings.hiddenGalleryUrls]
  );

  // Full library = 6 generated flagship panoramas + all 117 local uploaded artworks (123 total)
  const allItems = useMemo(() => {
    const gen = GENERATED_PANORAMA_LIST.map((g) => ({
      url: g.url,
      label: lang === 'ar' ? g.labelAr : g.labelEn,
      isGenerated: true,
    }));
    const local = ALL_ARTWORK_FILES.map((file, idx) => ({
      url: IMG(file),
      label: `#${idx + 1} · ${file.slice(0, 8)}`,
      isGenerated: false,
    }));
    return [...gen, ...local];
  }, [lang]);

  // Live usage index scanning cities, tours, allies, bosses, spotlights, collections, regions, and profile
  const usageMap = useMemo(() => {
    const map = new Map<string, string[]>();
    const add = (url: string | undefined, label: string) => {
      if (!url) return;
      const arr = map.get(url) || [];
      if (!arr.includes(label)) arr.push(label);
      map.set(url, arr);
    };

    state.isekaiCities.forEach((c) => {
      add(c.imageUrl, lang === 'ar' ? `مدينة: ${c.characterRef.ar}` : `City: ${c.characterRef.en}`);
      c.tourImages?.forEach((tUrl) =>
        add(tUrl, lang === 'ar' ? `جولة: ${c.characterRef.ar}` : `Tour: ${c.characterRef.en}`)
      );
    });
    ANIME_ALLIES.forEach((a) =>
      add(a.imageUrl, lang === 'ar' ? `حليف: ${a.name.ar}` : `Ally: ${a.name.en}`)
    );
    state.bosses.forEach((b) =>
      add(b.imageUrl, lang === 'ar' ? `بوس: ${b.name.ar}` : `Boss: ${b.name.en}`)
    );
    state.regions.forEach((r) =>
      add(r.imageUrl, lang === 'ar' ? `منطقة: ${r.name.ar}` : `Region: ${r.name.en}`)
    );
    ISEKAI_SPOTLIGHTS.forEach((sp) =>
      add(sp.imageUrl, lang === 'ar' ? `واجهة: ${sp.name}` : `Spotlight: ${sp.name}`)
    );
    MOON_COLLECTIONS.forEach((col) =>
      col.images.forEach((u) => add(u, lang === 'ar' ? `مجموعة: ${col.title.ar}` : `Collection: ${col.title.en}`))
    );
    add(state.profile.avatarUrl, lang === 'ar' ? 'أفاتار الشخصية' : 'Profile Avatar');
    add(state.profile.bannerUrl, lang === 'ar' ? 'غلاف الشخصية' : 'Profile Banner');
    add(state.settings.focusBackgroundUrl, lang === 'ar' ? 'خلفية التركيز' : 'Focus Backdrop');
    return map;
  }, [lang, state.bosses, state.isekaiCities, state.profile.avatarUrl, state.profile.bannerUrl, state.regions, state.settings.focusBackgroundUrl]);

  const getTag = (url: string): GalleryCategory => {
    const manual = state.settings.galleryTags?.[url];
    if (manual) return manual;
    const uses = usageMap.get(url) || [];
    if (uses.some((u) => u.startsWith('بوس') || u.startsWith('Boss'))) return 'boss';
    if (uses.some((u) => u.startsWith('حليف') || u.startsWith('Ally'))) return 'ally';
    if (uses.some((u) => u.startsWith('مدينة') || u.startsWith('City') || u.startsWith('جولة') || u.startsWith('Tour'))) return 'city';
    if (uses.some((u) => u.startsWith('مجموعة') || u.startsWith('Collection'))) return 'banner';
    return 'untagged';
  };

  const visibleItems = useMemo(() => {
    return allItems.filter((item) => {
      const isHidden = hiddenSet.has(item.url);
      if (filter === 'hidden') return isHidden;
      if (isHidden) return false;
      if (filter === 'all') return true;
      if (filter === 'pinned') return state.settings.pinnedGalleryUrls.includes(item.url);
      return getTag(item.url) === filter;
    });
  }, [allItems, filter, hiddenSet, state.settings.pinnedGalleryUrls, state.settings.galleryTags, usageMap]);

  const mappedCount = allItems.filter((it) => (usageMap.get(it.url)?.length || 0) > 0).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-display font-bold flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[var(--shadow-accent)]" />
            <span>
              {lang === 'ar' ? 'منسّق مكتبة الصور والأعمال الفنية' : 'Asset Curator & Gallery'}
            </span>
          </h2>
          <p className="text-xs text-[var(--shadow-muted)] mt-0.5 tabular-nums">
            {lang === 'ar'
              ? `${ALL_ARTWORK_FILES.length} صورة محلية + ${GENERATED_PANORAMA_LIST.length} بانوراما مولّدة · مستخدمة فعلياً: ${mappedCount}/${allItems.length} · مخفية: ${hiddenSet.size}`
              : `${ALL_ARTWORK_FILES.length} local + ${GENERATED_PANORAMA_LIST.length} generated panoramas · Active in app: ${mappedCount}/${allItems.length} · Hidden: ${hiddenSet.size}`}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter('all')}
          className={`shrink-0 min-h-[40px] px-3 text-xs rounded-xl border ${
            filter === 'all'
              ? 'border-[var(--shadow-accent)] bg-[var(--shadow-accent-soft)] font-semibold text-white'
              : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
          }`}
        >
          {lang === 'ar' ? `الكل (${allItems.length - hiddenSet.size})` : `All (${allItems.length - hiddenSet.size})`}
        </button>
        <button
          onClick={() => setFilter('pinned')}
          className={`shrink-0 min-h-[40px] px-3 text-xs rounded-xl border ${
            filter === 'pinned'
              ? 'border-[#d4a84b] bg-[#d4a84b]/15 font-semibold text-[#f2cf66]'
              : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
          }`}
        >
          {lang === 'ar' ? `المفضلة (${state.settings.pinnedGalleryUrls.length})` : `Pinned (${state.settings.pinnedGalleryUrls.length})`}
        </button>
        {TAG_META.map((tm) => {
          const active = filter === tm.id;
          return (
            <button
              key={tm.id}
              onClick={() => setFilter(tm.id)}
              className={`shrink-0 min-h-[40px] px-3 text-xs rounded-xl border transition-colors ${
                active ? 'font-semibold bg-white/10' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
              }`}
              style={active ? { borderColor: tm.color, color: tm.color } : undefined}
            >
              {lang === 'ar' ? tm.labelAr : tm.labelEn}
            </button>
          );
        })}
        <button
          onClick={() => setFilter('hidden')}
          className={`shrink-0 min-h-[40px] px-3 text-xs rounded-xl border inline-flex items-center gap-1 ${
            filter === 'hidden'
              ? 'border-rose-400 bg-rose-500/15 font-semibold text-rose-300'
              : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
          }`}
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? `مخفية (${hiddenSet.size})` : `Hidden (${hiddenSet.size})`}</span>
        </button>
      </div>

      {/* Grid */}
      {visibleItems.length === 0 ? (
        <div className="py-12 text-center text-sm text-[var(--shadow-muted)] border border-dashed border-[var(--shadow-border)] rounded-2xl">
          {lang === 'ar' ? 'لا توجد صور في هذا التصنيف حالياً.' : 'No artwork matches this filter yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {visibleItems.map((item) => {
            const pinned = state.settings.pinnedGalleryUrls.includes(item.url);
            const tag = getTag(item.url);
            const tagMeta = TAG_META.find((t) => t.id === tag) || TAG_META[5];
            const uses = usageMap.get(item.url) || [];
            return (
              <button
                key={item.url}
                onClick={() => setSelectedUrl(item.url)}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-[var(--shadow-border)] hover:border-[var(--shadow-accent)] bg-black/40 text-start"
              >
                <img
                  src={item.url}
                  alt={item.label}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                  <div className="text-[10px] font-semibold truncate" style={{ color: tagMeta.color }}>
                    {item.isGenerated ? (lang === 'ar' ? 'بانوراما · ' : 'AI · ') : ''}
                    {lang === 'ar' ? tagMeta.labelAr : tagMeta.labelEn}
                    {uses.length > 0 ? ` · ${uses.length}` : ''}
                  </div>
                </div>
                {pinned && (
                  <span className="absolute top-2 end-2 p-1 rounded-md bg-black/70 text-[#d4a84b]">
                    <Pin className="w-3 h-3 fill-[#d4a84b]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Curator Modal */}
      {selectedUrl && (() => {
        const uses = usageMap.get(selectedUrl) || [];
        const currentTag = getTag(selectedUrl);
        const isHidden = hiddenSet.has(selectedUrl);
        return (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setSelectedUrl(null)}>
            <div className="max-w-3xl w-full max-h-[92vh] overflow-y-auto bg-[var(--shadow-surface)] border border-[var(--shadow-border-strong)] rounded-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="relative bg-black flex items-center justify-center max-h-[55vh] overflow-hidden">
                <img src={selectedUrl} alt="" referrerPolicy="no-referrer" className="max-h-[55vh] w-auto object-contain" />
                <button
                  onClick={() => setSelectedUrl(null)}
                  className="absolute top-3 end-3 p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                {/* Category Tagging */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--shadow-muted)] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'تصنيف الصورة في النظام' : 'Curator Category Tag'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TAG_META.map((tm) => {
                      const active = currentTag === tm.id;
                      return (
                        <button
                          key={tm.id}
                          onClick={() => setGalleryTag(selectedUrl, tm.id)}
                          className={`min-h-[38px] px-3 text-xs rounded-lg border transition-colors ${
                            active ? 'font-bold bg-white/10' : 'border-[var(--shadow-border)] text-[var(--shadow-muted)]'
                          }`}
                          style={active ? { borderColor: tm.color, color: tm.color } : undefined}
                        >
                          {lang === 'ar' ? tm.labelAr : tm.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Usage locations */}
                <div className="p-3 rounded-xl bg-black/25 border border-[var(--shadow-border)] space-y-1">
                  <div className="text-[11px] font-semibold text-[var(--shadow-muted)]">
                    {lang === 'ar' ? `أماكن استخدام الصورة (${uses.length})` : `Used in (${uses.length})`}
                  </div>
                  <div className="text-xs leading-relaxed">
                    {uses.length > 0
                      ? uses.join(' · ')
                      : lang === 'ar'
                      ? 'متوفرة في المعرض وبطاقات الدانجن التلقائية.'
                      : 'Available in the gallery & auto-cycled dungeon floors.'}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        updateProfile({ avatarUrl: selectedUrl });
                        showToast(lang === 'ar' ? 'تم تحديث صورة الشخصية' : 'Avatar updated');
                      }}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-3 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'تعيين كأفاتار' : 'Set Avatar'}</span>
                    </button>
                    <button
                      onClick={() => {
                        updateProfile({ bannerUrl: selectedUrl });
                        showToast(lang === 'ar' ? 'تم تحديث الغلاف' : 'Banner updated');
                      }}
                      className="min-h-[42px] px-3 text-xs rounded-lg border border-[var(--shadow-border)] hover:bg-white/5"
                    >
                      {lang === 'ar' ? 'تعيين كغلاف' : 'Set Banner'}
                    </button>
                    <button
                      onClick={() => {
                        updateSettings({ focusBackgroundUrl: selectedUrl });
                        showToast(lang === 'ar' ? 'تم تحديث خلفية التركيز' : 'Focus backdrop updated');
                      }}
                      className="min-h-[42px] px-3 text-xs rounded-lg border border-[var(--shadow-border)] hover:bg-white/5"
                    >
                      {lang === 'ar' ? 'خلفية التركيز' : 'Focus Backdrop'}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => togglePinnedGallery(selectedUrl)}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-3 text-xs rounded-lg border border-[var(--shadow-border)] hover:border-[#d4a84b]"
                    >
                      <Pin className="w-3.5 h-3.5" />
                      <span>
                        {state.settings.pinnedGalleryUrls.includes(selectedUrl)
                          ? lang === 'ar' ? 'إلغاء التثبيت' : 'Unpin'
                          : lang === 'ar' ? 'تثبيت' : 'Pin'}
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        toggleHideGalleryUrl(selectedUrl);
                        showToast(
                          isHidden
                            ? lang === 'ar' ? 'تمت استعادة الصورة' : 'Image restored'
                            : lang === 'ar' ? 'تم إخفاء الصورة من العرض العادي' : 'Image hidden from main grid'
                        );
                      }}
                      className={`min-h-[42px] inline-flex items-center gap-1.5 px-3 text-xs font-semibold rounded-lg border ${
                        isHidden
                          ? 'border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/10'
                          : 'border-rose-400/50 text-rose-300 hover:bg-rose-500/10'
                      }`}
                    >
                      {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isHidden ? (lang === 'ar' ? 'استعادة' : 'Restore') : (lang === 'ar' ? 'إخفاء' : 'Hide')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
