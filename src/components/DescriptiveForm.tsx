import {Check} from 'lucide-react';
import React from 'react';
import {
  FLAVOR_CATA_GROUPS,
  MAIN_TASTES,
  MOUTHFEEL_CATA,
} from '../data/lexicons';
import type {CoffeeSample} from '../types/sca';
import {toggleCataSelection} from '../utils/scaScoring';
import {IntensitySlider} from './IntensitySlider';
import {LexiconPicker} from './LexiconPicker';

interface DescriptiveFormProps {
  sample: CoffeeSample;
  onChange: (updater: (prev: CoffeeSample) => CoffeeSample) => void;
  onNotify: (message: string) => void;
}

export const DescriptiveForm: React.FC<DescriptiveFormProps> = ({
  sample,
  onChange,
  onNotify,
}) => {
  const handleCataToggle = (
    field: 'faCata' | 'flCata' | 'mainTastes' | 'mouthfeelCata',
    item: string,
    maxStrict?: number,
    recommendedMax?: number,
  ) => {
    onChange((prev) => {
      const {next, limitReached} = toggleCataSelection(
        prev[field],
        item,
        maxStrict,
      );
      if (limitReached && maxStrict) {
        onNotify(`Maximum ${maxStrict} selections allowed for Main Tastes`);
        return prev;
      }
      if (
        recommendedMax &&
        next.length > prev[field].length &&
        next.length > recommendedMax
      ) {
        onNotify(`SCA guideline recommends up to ${recommendedMax} CATA selections here`);
      }
      return {...prev, [field]: next};
    });
  };

  const addLexiconTerm = (
    field:
      | 'faLexicon'
      | 'flLexicon'
      | 'acidityLexicon'
      | 'sweetnessLexicon'
      | 'mouthfeelLexicon',
    term: string,
  ) => {
    onChange((prev) => {
      if (prev[field].includes(term)) {
        onNotify(`"${term}" is already selected`);
        return prev;
      }
      return {...prev, [field]: [...prev[field], term]};
    });
  };

  const removeLexiconTerm = (
    field:
      | 'faLexicon'
      | 'flLexicon'
      | 'acidityLexicon'
      | 'sweetnessLexicon'
      | 'mouthfeelLexicon',
    term: string,
  ) => {
    onChange((prev) => ({
      ...prev,
      [field]: prev[field].filter((t) => t !== term),
    }));
  };

  const renderFlavorCataGrid = (
    field: 'faCata' | 'flCata',
    sectionLabel: string,
    selected: string[],
  ) => {
    const overRecommended = selected.length > 5;
    return (
      <div className="mt-4">
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-[#3D3E40]">
            Official CATA Checkboxes
          </span>
          <span
            className={`text-xs font-semibold tabular-nums ${
              overRecommended ? 'text-[#7A5E00]' : 'text-[#808285]'
            }`}
          >
            {selected.length} / 5 recommended
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {FLAVOR_CATA_GROUPS.map((group) => {
            const parentSelected = selected.includes(group.parent);
            return (
              <div
                key={`${field}-${group.parent}`}
                className="rounded-xl border border-[#E6E8EA] bg-[#FAFAFB] p-2.5"
              >
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={parentSelected}
                    aria-label={`${sectionLabel} CATA: ${group.parent}`}
                    onClick={() => handleCataToggle(field, group.parent, undefined, 5)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      parentSelected
                        ? 'border-[#3D3E40] bg-[#FFCC00] text-[#2B2C2E]'
                        : 'border-[#D5D8DC] bg-[#F1F2F4] text-[#2B2C2E] hover:border-[#808285]'
                    }`}
                  >
                    {parentSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{group.parent}</span>
                  </button>

                  {group.children.map((child) => {
                    const childSelected = selected.includes(child);
                    return (
                      <button
                        key={`${field}-${child}`}
                        type="button"
                        aria-pressed={childSelected}
                        aria-label={`${sectionLabel} CATA: ${child}`}
                        onClick={() => handleCataToggle(field, child, undefined, 5)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          childSelected
                            ? 'border-[#3D3E40] bg-[#FFCC00] font-semibold text-[#2B2C2E]'
                            : 'border-[#D5D8DC] bg-white text-[#3D3E40] hover:border-[#808285]'
                        }`}
                      >
                        {childSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{child}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* 1. Fragrance & Aroma */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h2 className="text-base font-bold text-[#2B2C2E]">Fragrance &amp; Aroma</h2>
          <span className="text-xs font-medium text-[#808285]">Dry &amp; Wet Olfactory</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <IntensitySlider
            id="slider-fragrance"
            label="Fragrance"
            value={sample.fragrance}
            onChange={(v) => onChange((p) => ({...p, fragrance: v}))}
          />
          <IntensitySlider
            id="slider-aroma"
            label="Aroma"
            value={sample.aroma}
            onChange={(v) => onChange((p) => ({...p, aroma: v}))}
          />
        </div>

        {renderFlavorCataGrid('faCata', 'Fragrance and Aroma', sample.faCata)}

        <div className="mt-4">
          <LexiconPicker
            idPrefix="fa-lex"
            label="Fragrance & Aroma"
            domain="aromaFlavor"
            selected={sample.faLexicon}
            onAdd={(t) => addLexiconTerm('faLexicon', t)}
            onRemove={(t) => removeLexiconTerm('faLexicon', t)}
          />
        </div>

        <div className="mt-4">
          <label
            htmlFor="notes-fa"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
          >
            Notes
          </label>
          <textarea
            id="notes-fa"
            rows={2}
            value={sample.faNotes}
            onChange={(e) => onChange((p) => ({...p, faNotes: e.target.value}))}
            placeholder="Record dry fragrance and crust-break aroma impressions..."
            className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
          />
        </div>
      </section>

      {/* 2. Flavor & Aftertaste */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h2 className="text-base font-bold text-[#2B2C2E]">Flavor &amp; Aftertaste</h2>
          <span className="text-xs font-medium text-[#808285]">Retronasal &amp; Finish</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <IntensitySlider
            id="slider-flavor"
            label="Flavor"
            value={sample.flavor}
            onChange={(v) => onChange((p) => ({...p, flavor: v}))}
          />
          <IntensitySlider
            id="slider-aftertaste"
            label="Aftertaste"
            value={sample.aftertaste}
            onChange={(v) => onChange((p) => ({...p, aftertaste: v}))}
          />
        </div>

        {/* Main Tastes (Strict Max 2) */}
        <div className="mt-4 rounded-xl border border-[#E6E8EA] bg-[#FAFAFB] p-3.5">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[#3D3E40]">
              Main Tastes (Select up to 2)
            </span>
            <span
              className={`text-xs font-semibold tabular-nums ${
                sample.mainTastes.length === 2 ? 'text-[#7A5E00]' : 'text-[#808285]'
              }`}
            >
              {sample.mainTastes.length} / 2 max
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {MAIN_TASTES.map((taste) => {
              const isSelected = sample.mainTastes.includes(taste);
              return (
                <button
                  key={taste}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Main Taste: ${taste}`}
                  onClick={() => handleCataToggle('mainTastes', taste, 2)}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                    isSelected
                      ? 'border-[#3D3E40] bg-[#FFCC00] text-[#2B2C2E]'
                      : 'border-[#D5D8DC] bg-white text-[#3D3E40] hover:border-[#808285]'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{taste}</span>
                </button>
              );
            })}
          </div>
        </div>

        {renderFlavorCataGrid('flCata', 'Flavor and Aftertaste', sample.flCata)}

        <div className="mt-4">
          <LexiconPicker
            idPrefix="fl-lex"
            label="Flavor & Aftertaste"
            domain="aromaFlavor"
            selected={sample.flLexicon}
            onAdd={(t) => addLexiconTerm('flLexicon', t)}
            onRemove={(t) => removeLexiconTerm('flLexicon', t)}
          />
        </div>

        <div className="mt-4">
          <label
            htmlFor="notes-fl"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
          >
            Notes
          </label>
          <textarea
            id="notes-fl"
            rows={2}
            value={sample.flNotes}
            onChange={(e) => onChange((p) => ({...p, flNotes: e.target.value}))}
            placeholder="Record flavor evolution across hot, warm, and cool stages..."
            className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
          />
        </div>
      </section>

      {/* 3 & 4. Acidity & Sweetness (2-col on desktop) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
            <h2 className="text-base font-bold text-[#2B2C2E]">Acidity</h2>
            <span className="text-xs font-medium text-[#808285]">Type &amp; Brightness</span>
          </div>

          <IntensitySlider
            id="slider-acidity"
            label="Acidity"
            value={sample.acidity}
            onChange={(v) => onChange((p) => ({...p, acidity: v}))}
          />

          <div className="mt-4">
            <LexiconPicker
              idPrefix="ac-lex"
              label="Acidity"
              domain="acidity"
              compact
              selected={sample.acidityLexicon}
              onAdd={(t) => addLexiconTerm('acidityLexicon', t)}
              onRemove={(t) => removeLexiconTerm('acidityLexicon', t)}
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="notes-ac"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
            >
              Notes
            </label>
            <textarea
              id="notes-ac"
              rows={2}
              value={sample.acidityNotes}
              onChange={(e) => onChange((p) => ({...p, acidityNotes: e.target.value}))}
              placeholder="Acidity character, structure, and temperature changes..."
              className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
            <h2 className="text-base font-bold text-[#2B2C2E]">Sweetness</h2>
            <span className="text-xs font-medium text-[#808285]">Character &amp; Persistence</span>
          </div>

          <IntensitySlider
            id="slider-sweetness"
            label="Sweetness"
            value={sample.sweetness}
            onChange={(v) => onChange((p) => ({...p, sweetness: v}))}
          />

          <div className="mt-4">
            <LexiconPicker
              idPrefix="sw-lex"
              label="Sweetness"
              domain="sweetness"
              compact
              selected={sample.sweetnessLexicon}
              onAdd={(t) => addLexiconTerm('sweetnessLexicon', t)}
              onRemove={(t) => removeLexiconTerm('sweetnessLexicon', t)}
            />
          </div>

          <div className="mt-4">
            <label
              htmlFor="notes-sw"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
            >
              Notes
            </label>
            <textarea
              id="notes-sw"
              rows={2}
              value={sample.sweetnessNotes}
              onChange={(e) => onChange((p) => ({...p, sweetnessNotes: e.target.value}))}
              placeholder="Sweetness perception and balance notes..."
              className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
            />
          </div>
        </section>
      </div>

      {/* 5. Mouthfeel */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h2 className="text-base font-bold text-[#2B2C2E]">Mouthfeel</h2>
          <span className="text-xs font-medium text-[#808285]">Weight &amp; Tactile Texture</span>
        </div>

        <IntensitySlider
          id="slider-mouthfeel"
          label="Mouthfeel"
          value={sample.mouthfeel}
          onChange={(v) => onChange((p) => ({...p, mouthfeel: v}))}
        />

        <div className="mt-4 rounded-xl border border-[#E6E8EA] bg-[#FAFAFB] p-3.5">
          <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[#3D3E40]">
              Mouthfeel CATA Checkboxes
            </span>
            <span
              className={`text-xs font-semibold tabular-nums ${
                sample.mouthfeelCata.length > 2 ? 'text-[#7A5E00]' : 'text-[#808285]'
              }`}
            >
              {sample.mouthfeelCata.length} / 2 recommended
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {MOUTHFEEL_CATA.map((item) => {
              const isSelected = sample.mouthfeelCata.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Mouthfeel CATA: ${item}`}
                  onClick={() => handleCataToggle('mouthfeelCata', item, undefined, 2)}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#3D3E40] bg-[#FFCC00] text-[#2B2C2E]'
                      : 'border-[#D5D8DC] bg-white text-[#3D3E40] hover:border-[#808285]'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <LexiconPicker
            idPrefix="mf-lex"
            label="Mouthfeel & Body"
            domain="mouthfeel"
            selected={sample.mouthfeelLexicon}
            onAdd={(t) => addLexiconTerm('mouthfeelLexicon', t)}
            onRemove={(t) => removeLexiconTerm('mouthfeelLexicon', t)}
          />
        </div>

        <div className="mt-4">
          <label
            htmlFor="notes-mf"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
          >
            Notes
          </label>
          <textarea
            id="notes-mf"
            rows={2}
            value={sample.mouthfeelNotes}
            onChange={(e) => onChange((p) => ({...p, mouthfeelNotes: e.target.value}))}
            placeholder="Body weight, tactile finish, and viscosity notes..."
            className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
          />
        </div>
      </section>

      {/* 6. Other Descriptive Notes (from SCA Combined Form) */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <label
          htmlFor="notes-desc-other"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
        >
          Other Notes
        </label>
        <textarea
          id="notes-desc-other"
          rows={2}
          value={sample.otherDescriptiveNotes}
          onChange={(e) =>
            onChange((p) => ({...p, otherDescriptiveNotes: e.target.value}))
          }
          placeholder="Additional sensory observations across temperature stages..."
          className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
        />
      </section>
    </div>
  );
};
