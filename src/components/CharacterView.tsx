import React, { useMemo, useState } from 'react';
import { Award, Hammer, ShieldCheck } from 'lucide-react';
import { UI } from '../i18n/translations';
import { useShadow } from '../store/ShadowContext';
import type { ItemSlot } from '../types/shadow';
import { ShadowTree100Panel } from './SystemsSuiteView';

export const CharacterView: React.FC = () => {
  const { state, toggleEquipItem, craftRecipe, updateProfile, showToast } = useShadow();
  const lang = state.settings.language;

  const [tab, setTab] = useState<'inventory' | 'crafting' | 'skills' | 'titles'>('inventory');
  const [slotFilter, setSlotFilter] = useState<'all' | ItemSlot>('all');
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    return state.inventory.filter((it) => {
      if (slotFilter !== 'all' && it.slot !== slotFilter) return false;
      if (search.trim() && !`${it.name.ar} ${it.name.en}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [state.inventory, slotFilter, search]);

  const cardCls = `bg-[var(--shadow-surface)] border border-[var(--shadow-border)] ${
    state.settings.cardShape === 'sharp' ? 'rounded-sm' : state.settings.cardShape === 'soft' ? 'rounded-2xl' : 'rounded-xl'
  }`;

  const totalPower = state.inventory.filter((i) => i.equipped).reduce((s, i) => s + i.power, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'inventory', label: lang === 'ar' ? 'المخزون 2.0' : 'Inventory' },
            { id: 'crafting', label: lang === 'ar' ? 'التصنيع' : 'Crafting' },
            { id: 'skills', label: `${lang === 'ar' ? 'شجرة 100 مهارة' : '100 Skill Tree'} (${state.profile.skillPoints})` },
            { id: 'titles', label: lang === 'ar' ? 'الألقاب' : 'Titles' },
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
        <div className="text-xs text-[#d4a84b] font-mono-num">
          {lang === 'ar' ? 'قوة العتاد:' : 'Gear Power:'} {totalPower}
        </div>
      </div>

      {tab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'ar' ? 'بحث في العتاد والمواد...' : 'Search gear & materials...'}
              className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg"
            />
            <select value={slotFilter} onChange={(e) => setSlotFilter(e.target.value as any)} className="px-3 py-2 text-xs bg-[var(--shadow-surface)] border border-[var(--shadow-border)] rounded-lg">
              <option value="all">{UI.all[lang]}</option>
              <option value="weapon">Weapon</option>
              <option value="armor">Armor</option>
              <option value="ring">Ring</option>
              <option value="necklace">Necklace</option>
              <option value="cosmetic">Cosmetic</option>
              <option value="material">Material</option>
              <option value="consumable">Consumable</option>
            </select>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((it) => (
              <div key={it.id} className={`${cardCls} overflow-hidden flex flex-col ${it.equipped ? 'border-[#d4a84b]/55' : ''}`}>
                {it.imageUrl && (
                  <div className="h-28 relative overflow-hidden">
                    <img src={it.imageUrl} alt={it.name[lang]} className="w-full h-full object-cover opacity-65" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] to-transparent" />
                  </div>
                )}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-[#d4a84b] capitalize">
                      {it.slot} · {UI.rarity[it.rarity][lang]} · ×{it.quantity}
                    </div>
                    <h4 className="font-bold text-sm mt-0.5">{it.name[lang]}</h4>
                    <p className="text-xs text-[var(--shadow-muted)] mt-1">{it.description[lang]}</p>
                  </div>
                  {it.slot !== 'material' && it.slot !== 'consumable' && (
                    <button
                      onClick={() => toggleEquipItem(it.id)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg ${
                        it.equipped
                          ? 'border border-[#d4a84b]/50 text-[#d4a84b]'
                          : 'bg-[var(--shadow-accent-soft)] text-[var(--shadow-accent)] hover:bg-[var(--shadow-accent)] hover:text-white'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{it.equipped ? (lang === 'ar' ? 'مُجهّز (إزالة)' : 'Equipped (Unequip)') : lang === 'ar' ? 'تجهيز' : 'Equip'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'crafting' && (
        <div className="grid md:grid-cols-3 gap-4">
          {state.recipes.map((rec) => (
            <div key={rec.id} className={`${cardCls} overflow-hidden flex flex-col`}>
              {rec.imageUrl && (
                <div className="h-32 relative overflow-hidden">
                  <img src={rec.imageUrl} alt={rec.resultName[lang]} className="w-full h-full object-cover opacity-65" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--shadow-surface)] to-transparent" />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[11px] text-[#d4a84b]">
                    {UI.rarity[rec.resultRarity][lang]} · Lv.{rec.requiredLevel}
                  </div>
                  <h4 className="font-bold text-sm mt-0.5">{rec.resultName[lang]}</h4>
                  <div className="text-xs text-[var(--shadow-muted)] mt-2 space-y-1">
                    {rec.materials.map((m) => {
                      const owned = state.inventory.find((i) => i.id === m.itemId)?.quantity || 0;
                      return (
                        <div key={m.itemId} className="flex justify-between tabular-nums">
                          <span>{m.name[lang]}</span>
                          <span className={owned >= m.qty ? 'text-emerald-400' : 'text-rose-400'}>
                            {owned} / {m.qty}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <button
                  onClick={() => {
                    const res = craftRecipe(rec.id);
                    showToast(res.message);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg bg-[var(--shadow-accent)] text-white hover:opacity-90"
                >
                  <Hammer className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'تصنيع الآن' : 'Craft Item'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'skills' && <ShadowTree100Panel />}

      {tab === 'titles' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.titles.map((t) => {
            const active = state.profile.activeTitleId === t.id;
            return (
              <div key={t.id} className={`${cardCls} p-4 flex flex-col justify-between gap-3 ${active ? 'border-[#d4a84b]' : ''}`}>
                <div>
                  <div className="text-[11px] text-[#d4a84b]">{UI.rarity[t.rarity][lang]}</div>
                  <h4 className="font-bold text-base mt-0.5 flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#d4a84b]" />
                    <span>{t.name[lang]}</span>
                  </h4>
                  <p className="text-xs text-[var(--shadow-muted)] mt-1">{t.requirement[lang]}</p>
                </div>
                <button
                  disabled={!t.unlocked || active}
                  onClick={() => updateProfile({ activeTitleId: t.id })}
                  className="py-2 text-xs font-semibold rounded-lg border border-[var(--shadow-border)] hover:border-[#d4a84b] disabled:opacity-45"
                >
                  {active
                    ? lang === 'ar' ? 'اللقب المعروض حالياً' : 'Active Title'
                    : t.unlocked
                    ? lang === 'ar' ? 'تفعيل اللقب' : 'Equip Title'
                    : lang === 'ar' ? 'مقفل' : 'Locked'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
