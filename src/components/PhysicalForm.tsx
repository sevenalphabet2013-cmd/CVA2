import {Check, Minus, Plus} from 'lucide-react';
import React from 'react';
import {
  CAT1_DEFECTS,
  CAT2_DEFECTS,
  GREEN_COFFEE_COLORS,
  SCREEN_SIZES,
} from '../data/lexicons';
import type {
  Cat1DefectKey,
  Cat2DefectKey,
  CoffeeSample,
  DefectDefinition,
  ScreenSizeKey,
} from '../types/sca';
import {calculatePhysicalSummary} from '../utils/scaScoring';

interface PhysicalFormProps {
  sample: CoffeeSample;
  onChange: (updater: (prev: CoffeeSample) => CoffeeSample) => void;
}

export const PhysicalForm: React.FC<PhysicalFormProps> = ({sample, onChange}) => {
  const phys = sample.physical;
  const summary = calculatePhysicalSummary(phys);

  const toggleColor = (color: string) => {
    onChange((prev) => {
      const exists = prev.physical.colors.includes(color);
      const nextColors = exists
        ? prev.physical.colors.filter((c) => c !== color)
        : [...prev.physical.colors, color];
      return {
        ...prev,
        physical: {...prev.physical, colors: nextColors},
      };
    });
  };

  const setCat1Count = (key: Cat1DefectKey, value: number) => {
    const clean = Math.max(0, Math.min(999, Math.floor(value) || 0));
    onChange((prev) => ({
      ...prev,
      physical: {
        ...prev.physical,
        cat1Counts: {...prev.physical.cat1Counts, [key]: clean},
      },
    }));
  };

  const setCat2Count = (key: Cat2DefectKey, value: number) => {
    const clean = Math.max(0, Math.min(999, Math.floor(value) || 0));
    onChange((prev) => ({
      ...prev,
      physical: {
        ...prev.physical,
        cat2Counts: {...prev.physical.cat2Counts, [key]: clean},
      },
    }));
  };

  const setScreenGrams = (screen: ScreenSizeKey, val: string) => {
    onChange((prev) => ({
      ...prev,
      physical: {
        ...prev.physical,
        screenGrams: {...prev.physical.screenGrams, [screen]: val},
      },
    }));
  };

  const renderDefectRows = <K extends string>(
    defs: DefectDefinition<K>[],
    counts: Record<K, number>,
    fullDefects: Record<K, number>,
    onUpdate: (key: K, val: number) => void,
    prefix: string,
  ) => (
    <div className="divide-y divide-[#EFEFEF]">
      {defs.map((def) => {
        const count = counts[def.key] || 0;
        const full = fullDefects[def.key] || 0;
        const hasDefects = count > 0;
        return (
          <div
            key={def.key}
            className={`grid grid-cols-12 items-center gap-2 py-2.5 ${
              hasDefects ? 'bg-[#FFFDF2]' : ''
            }`}
          >
            <div className="col-span-5 pr-1 sm:col-span-5">
              <label
                htmlFor={`${prefix}-${def.key}`}
                className="block text-xs font-semibold leading-snug text-[#2B2C2E] sm:text-sm"
              >
                {def.label}
              </label>
              <span className="text-[11px] font-medium text-[#808285] tabular-nums">
                Ratio {def.ratioLabel}
              </span>
            </div>

            <div className="col-span-5 flex items-center justify-center gap-1 sm:col-span-4">
              <button
                type="button"
                aria-label={`Decrease ${def.label}`}
                onClick={() => onUpdate(def.key, count - 1)}
                disabled={count <= 0}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D5D8DC] bg-white text-[#2B2C2E] transition-colors hover:bg-[#F4F5F6] disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <input
                id={`${prefix}-${def.key}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={999}
                value={count === 0 ? '' : count}
                placeholder="0"
                onChange={(e) =>
                  onUpdate(
                    def.key,
                    e.target.value === '' ? 0 : parseInt(e.target.value, 10),
                  )
                }
                aria-label={`${def.label} defect count`}
                className="h-10 w-14 rounded-lg border border-[#D5D8DC] bg-white px-1 text-center text-sm font-bold text-[#2B2C2E] tabular-nums focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
              />
              <button
                type="button"
                aria-label={`Increase ${def.label}`}
                onClick={() => onUpdate(def.key, count + 1)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D5D8DC] bg-white text-[#2B2C2E] transition-colors hover:bg-[#FFF8D6]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="col-span-2 text-right sm:col-span-3">
              <span
                className={`text-sm font-bold tabular-nums ${
                  full > 0 ? 'text-[#7A5E00]' : 'text-[#808285]'
                }`}
              >
                {full.toFixed(2)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Live Physical Summary Banner */}
      <section className="rounded-2xl bg-[#3D3E40] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#FFCC00]">
              SCA Physical Form · Alpha V1.1
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <div>
                <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
                  {summary.totalGreenDefects.toFixed(2)}
                </span>
                <span className="ml-1.5 text-xs font-medium text-[#D1D3D4]">
                  Total Full Defects
                </span>
              </div>
              <div className="text-xs font-semibold tabular-nums text-[#FFE26A]">
                Cat 1: {summary.totalCat1.toFixed(2)} · Cat 2:{' '}
                {summary.totalCat2.toFixed(2)}
              </div>
            </div>
            <p className="mt-1.5 text-xs text-[#D1D3D4]">
              Specialty Green Grade:{' '}
              <strong
                className={
                  summary.specialtyGradePass
                    ? 'text-[#FFCC00]'
                    : 'text-[#FFCDD2]'
                }
              >
                {summary.specialtyGradePass
                  ? 'Pass (0 Cat 1, ≤ 5 Cat 2)'
                  : 'Below Specialty Limit'}
              </strong>
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#2B2C2E] px-3.5 py-2">
            <label
              htmlFor="physical-sample-weight"
              className="text-xs font-semibold text-[#D1D3D4] whitespace-nowrap"
            >
              Sample Weight
            </label>
            <input
              id="physical-sample-weight"
              type="number"
              inputMode="decimal"
              min={50}
              max={1000}
              step={1}
              value={phys.sampleWeightGrams}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                onChange((prev) => ({
                  ...prev,
                  physical: {
                    ...prev.physical,
                    sampleWeightGrams: Number.isFinite(n) && n > 0 ? n : 350,
                  },
                }));
              }}
              className="h-9 w-16 rounded-lg border border-white/20 bg-[#3D3E40] px-2 text-center text-sm font-bold text-[#FFCC00] tabular-nums focus:border-[#FFCC00] focus:outline-none"
            />
            <span className="text-xs font-semibold text-[#D1D3D4]">g</span>
          </div>
        </div>
      </section>

      {/* 1. Color & Moisture */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h2 className="text-base font-bold text-[#2B2C2E]">
            Green Coffee Color &amp; Moisture
          </h2>
          <span className="text-xs font-medium text-[#808285]">
            Visual &amp; Water Content
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#808285]">
              Color (Select observed tones)
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {GREEN_COFFEE_COLORS.map((color) => {
                const selected = phys.colors.includes(color);
                return (
                  <button
                    key={color}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleColor(color)}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-[#3D3E40] bg-[#FFCC00] font-bold text-[#2B2C2E]'
                        : 'border-[#D5D8DC] bg-[#FAFAFB] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
                    }`}
                  >
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{color}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="physical-moisture"
              className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#808285]"
            >
              Moisture Content
            </label>
            <div className="relative">
              <input
                id="physical-moisture"
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0}
                max={30}
                value={phys.moisture}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    physical: {...prev.physical, moisture: e.target.value},
                  }))
                }
                placeholder="e.g. 11.2"
                className="min-h-[44px] w-full rounded-xl border border-[#D5D8DC] bg-white py-2 pr-10 pl-3.5 text-sm font-bold text-[#2B2C2E] tabular-nums placeholder:font-normal placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm font-bold text-[#808285]">
                %
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#808285]">
              Standard specialty green range: 10.0% – 12.0%
            </p>
          </div>
        </div>
      </section>

      {/* 2. Physical Defects (Category 1 & Category 2) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Category 1 */}
        <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
          <div className="mb-3 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#2B2C2E]">
                Category 1 Defects
              </h2>
              <p className="text-xs text-[#808285]">
                Primary defects (0 allowed for Specialty Grade)
              </p>
            </div>
            <span className="text-sm font-bold text-[#7A5E00] tabular-nums">
              {summary.totalCat1.toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-12 border-b border-[#E0E2E4] pb-2 text-[11px] font-bold uppercase tracking-wide text-[#808285]">
            <span className="col-span-5">Defect</span>
            <span className="col-span-5 text-center sm:col-span-4">Count</span>
            <span className="col-span-2 text-right sm:col-span-3">
              Full Def.
            </span>
          </div>

          {renderDefectRows(
            CAT1_DEFECTS,
            phys.cat1Counts,
            summary.cat1FullDefects,
            setCat1Count,
            'cat1',
          )}

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FAFAFB] px-3.5 py-2.5 text-xs font-bold text-[#2B2C2E]">
            <span>Total Category 1 Defects</span>
            <span className="text-sm text-[#7A5E00] tabular-nums">
              {summary.totalCat1.toFixed(2)}
            </span>
          </div>
        </section>

        {/* Category 2 */}
        <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
          <div className="mb-3 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#2B2C2E]">
                Category 2 Defects
              </h2>
              <p className="text-xs text-[#808285]">
                Secondary defects (up to 5 full defects for Specialty)
              </p>
            </div>
            <span className="text-sm font-bold text-[#7A5E00] tabular-nums">
              {summary.totalCat2.toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-12 border-b border-[#E0E2E4] pb-2 text-[11px] font-bold uppercase tracking-wide text-[#808285]">
            <span className="col-span-5">Defect</span>
            <span className="col-span-5 text-center sm:col-span-4">Count</span>
            <span className="col-span-2 text-right sm:col-span-3">
              Full Def.
            </span>
          </div>

          {renderDefectRows(
            CAT2_DEFECTS,
            phys.cat2Counts,
            summary.cat2FullDefects,
            setCat2Count,
            'cat2',
          )}

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FAFAFB] px-3.5 py-2.5 text-xs font-bold text-[#2B2C2E]">
            <span>Total Category 2 Defects</span>
            <span className="text-sm text-[#7A5E00] tabular-nums">
              {summary.totalCat2.toFixed(2)}
            </span>
          </div>
        </section>
      </div>

      {/* 3. Screen Size Distribution (#10 to #23) */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFEFEF] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#2B2C2E]">
              Screen Size Distribution (#10 – #23)
            </h2>
            <p className="text-xs text-[#808285]">
              Enter retained grams per screen; percentages calculate from{' '}
              <span className="tabular-nums">{phys.sampleWeightGrams}g</span>{' '}
              sample
            </p>
          </div>
          <div className="text-xs font-bold tabular-nums text-[#2B2C2E]">
            Weighed: {summary.totalWeighedGrams.toFixed(1)} g (
            <span
              className={
                summary.totalScreenPct > 100.5
                  ? 'text-[#C62828]'
                  : 'text-[#7A5E00]'
              }
            >
              {summary.totalScreenPct.toFixed(1)}%
            </span>
            )
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
          {SCREEN_SIZES.map((screen) => {
            const gramsStr = phys.screenGrams[screen] ?? '';
            const pct = summary.screenPercentages[screen] ?? 0;
            const hasVal = pct > 0;
            return (
              <div
                key={screen}
                className={`rounded-xl border p-2.5 transition-colors ${
                  hasVal
                    ? 'border-[#3D3E40] bg-[#FFFDF2]'
                    : 'border-[#E6E8EA] bg-[#FAFAFB]'
                }`}
              >
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label
                    htmlFor={`screen-${screen}`}
                    className="text-xs font-bold text-[#2B2C2E] tabular-nums"
                  >
                    {screen}
                  </label>
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      hasVal ? 'text-[#7A5E00]' : 'text-[#808285]'
                    }`}
                  >
                    {pct.toFixed(1)}%
                  </span>
                </div>
                <div className="relative">
                  <input
                    id={`screen-${screen}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.1"
                    value={gramsStr}
                    placeholder="0"
                    onChange={(e) => setScreenGrams(screen, e.target.value)}
                    aria-label={`Screen ${screen} weight in grams`}
                    className="h-10 w-full rounded-lg border border-[#D5D8DC] bg-white py-1 pr-6 pl-2.5 text-sm font-semibold text-[#2B2C2E] tabular-nums placeholder:text-[#A0A3A7] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[11px] font-semibold text-[#808285]">
                    g
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Physical Notes */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <label
          htmlFor="physical-notes"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
        >
          Physical Assessment Notes
        </label>
        <textarea
          id="physical-notes"
          rows={2}
          value={phys.notes}
          onChange={(e) =>
            onChange((prev) => ({
              ...prev,
              physical: {...prev.physical, notes: e.target.value},
            }))
          }
          placeholder="Water activity (aw), density (g/L), green bean odor, quakers, or packaging observations..."
          className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
        />
      </section>
    </div>
  );
};
