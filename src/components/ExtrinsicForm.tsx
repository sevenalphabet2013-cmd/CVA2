import {Award, Check} from 'lucide-react';
import React from 'react';
import {
  EXTRINSIC_CERTIFICATION_CHECKS,
  EXTRINSIC_FARMING_CHECKS,
  EXTRINSIC_PROCESSING_CHECKS,
  EXTRINSIC_TRADING_CHECKS,
} from '../data/lexicons';
import type {CoffeeSample} from '../types/sca';
import {LexiconPicker} from './LexiconPicker';

interface ExtrinsicFormProps {
  sample: CoffeeSample;
  onChange: (updater: (prev: CoffeeSample) => CoffeeSample) => void;
  onNotify: (message: string) => void;
}

export const ExtrinsicForm: React.FC<ExtrinsicFormProps> = ({
  sample,
  onChange,
  onNotify,
}) => {
  const ext = sample.extrinsic;

  const toggleCheck = (
    field:
      | 'farmingChecks'
      | 'processingChecks'
      | 'tradingChecks'
      | 'certificationChecks',
    value: string,
  ) => {
    onChange((prev) => {
      const current = prev.extrinsic[field];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return {
        ...prev,
        extrinsic: {...prev.extrinsic, [field]: next},
      };
    });
  };

  const addLexicon = (
    field: 'farmingLexicon' | 'processingLexicon' | 'tradingLexicon',
    term: string,
  ) => {
    onChange((prev) => {
      if (prev.extrinsic[field].includes(term)) {
        onNotify(`"${term}" is already selected`);
        return prev;
      }
      return {
        ...prev,
        extrinsic: {
          ...prev.extrinsic,
          [field]: [...prev.extrinsic[field], term],
        },
      };
    });
  };

  const removeLexicon = (
    field: 'farmingLexicon' | 'processingLexicon' | 'tradingLexicon',
    term: string,
  ) => {
    onChange((prev) => ({
      ...prev,
      extrinsic: {
        ...prev.extrinsic,
        [field]: prev.extrinsic[field].filter((t) => t !== term),
      },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl bg-[#3D3E40] p-5 text-white">
        <div className="text-[11px] font-bold uppercase tracking-widest text-[#FFCC00]">
          SCA Extrinsic Form · Version 2 (October 2025)
        </div>
        <h2 className="mt-1 text-base font-bold text-white">
          Traceability, Provenance &amp; Commercial Attributes
        </h2>
        <p className="mt-1 text-xs text-[#D1D3D4]">
          Check each extrinsic attribute disclosed for this coffee and record
          relevant details or select standardized provenance descriptors.
        </p>
      </section>

      {/* 1. Farming */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h3 className="text-base font-bold text-[#2B2C2E]">Farming</h3>
          <span className="text-xs font-medium text-[#808285]">
            Origin, Producer &amp; Botany
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-5">
            {EXTRINSIC_FARMING_CHECKS.map((item) => {
              const checked = ext.farmingChecks.includes(item.label);
              return (
                <div
                  key={item.label}
                  className={item.indent ? 'pl-5' : undefined}
                >
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleCheck('farmingChecks', item.label)}
                    className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-[#3D3E40] bg-[#FFCC00] font-bold text-[#2B2C2E]'
                        : 'border-[#E0E2E4] bg-[#FAFAFB] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#2B2C2E] bg-[#2B2C2E] text-[#FFCC00]'
                          : 'border-[#808285] bg-white text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item.label}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="space-y-4 lg:col-span-7">
            <LexiconPicker
              idPrefix="ext-farm"
              label="Origin, Species & Variety"
              domain="farming"
              compact
              selected={ext.farmingLexicon}
              onAdd={(t) => addLexicon('farmingLexicon', t)}
              onRemove={(t) => removeLexicon('farmingLexicon', t)}
            />

            <div>
              <label
                htmlFor="ext-farming-info"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
              >
                Relevant Farming Information
              </label>
              <textarea
                id="ext-farming-info"
                rows={4}
                value={ext.farmingInfo}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    extrinsic: {...prev.extrinsic, farmingInfo: e.target.value},
                  }))
                }
                placeholder="Country, region, elevation (masl), farm/co-op name, producer, species, variety, harvest year..."
                className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Processing */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h3 className="text-base font-bold text-[#2B2C2E]">Processing</h3>
          <span className="text-xs font-medium text-[#808285]">
            Milling, Fermentation &amp; Drying
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-5">
            {EXTRINSIC_PROCESSING_CHECKS.map((item) => {
              const checked = ext.processingChecks.includes(item.value);
              return (
                <div
                  key={item.value}
                  className={item.indent ? 'pl-5' : undefined}
                >
                  <button
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleCheck('processingChecks', item.value)}
                    className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-[#3D3E40] bg-[#FFCC00] font-bold text-[#2B2C2E]'
                        : 'border-[#E0E2E4] bg-[#FAFAFB] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#2B2C2E] bg-[#2B2C2E] text-[#FFCC00]'
                          : 'border-[#808285] bg-white text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{item.label}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="space-y-4 lg:col-span-7">
            <LexiconPicker
              idPrefix="ext-proc"
              label="Processing & Fermentation"
              domain="processing"
              compact
              selected={ext.processingLexicon}
              onAdd={(t) => addLexicon('processingLexicon', t)}
              onRemove={(t) => removeLexicon('processingLexicon', t)}
            />

            <div>
              <label
                htmlFor="ext-processing-info"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
              >
                Relevant Processing Information
              </label>
              <textarea
                id="ext-processing-info"
                rows={4}
                value={ext.processingInfo}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    extrinsic: {
                      ...prev.extrinsic,
                      processingInfo: e.target.value,
                    },
                  }))
                }
                placeholder="Washing station, dry mill, fermentation hours/temperature, drying beds, decaf method..."
                className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trading */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h3 className="text-base font-bold text-[#2B2C2E]">Trading</h3>
          <span className="text-xs font-medium text-[#808285]">
            Grade, Pricing &amp; Supply Chain
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-5">
            {EXTRINSIC_TRADING_CHECKS.map((item) => {
              const checked = ext.tradingChecks.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleCheck('tradingChecks', item)}
                  className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    checked
                      ? 'border-[#3D3E40] bg-[#FFCC00] font-bold text-[#2B2C2E]'
                      : 'border-[#E0E2E4] bg-[#FAFAFB] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? 'border-[#2B2C2E] bg-[#2B2C2E] text-[#FFCC00]'
                        : 'border-[#808285] bg-white text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-4 lg:col-span-7">
            <LexiconPicker
              idPrefix="ext-trade"
              label="Grade & Packaging"
              domain="trading"
              compact
              selected={ext.tradingLexicon}
              onAdd={(t) => addLexicon('tradingLexicon', t)}
              onRemove={(t) => removeLexicon('tradingLexicon', t)}
            />

            <div>
              <label
                htmlFor="ext-trading-info"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
              >
                Relevant Trading Information
              </label>
              <textarea
                id="ext-trading-info"
                rows={4}
                value={ext.tradingInfo}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    extrinsic: {...prev.extrinsic, tradingInfo: e.target.value},
                  }))
                }
                placeholder="ICO lot number, importer/exporter, FOB or farm gate price, lot size (bags/kg)..."
                className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 & 5. Certifications & Other (2-col on xl) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
            <h3 className="text-base font-bold text-[#2B2C2E]">
              Certifications
            </h3>
            <span className="text-xs font-medium text-[#808285]">
              Third-Party Standards
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {EXTRINSIC_CERTIFICATION_CHECKS.map((item) => {
              const checked = ext.certificationChecks.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleCheck('certificationChecks', item)}
                  className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                    checked
                      ? 'border-[#3D3E40] bg-[#FFCC00] font-bold text-[#2B2C2E]'
                      : 'border-[#E0E2E4] bg-[#FAFAFB] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? 'border-[#2B2C2E] bg-[#2B2C2E] text-[#FFCC00]'
                        : 'border-[#808285] bg-white text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="truncate">{item}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            <label
              htmlFor="ext-cert-info"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
            >
              Relevant Certification Information
            </label>
            <textarea
              id="ext-cert-info"
              rows={3}
              value={ext.certificationInfo}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  extrinsic: {
                    ...prev.extrinsic,
                    certificationInfo: e.target.value,
                  },
                }))
              }
              placeholder="Certificate IDs, certifying body, validity dates, or additional sustainability claims..."
              className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
            <h3 className="text-base font-bold text-[#2B2C2E]">Other</h3>
            <span className="text-xs font-medium text-[#808285]">
              Awards &amp; Distinctions
            </span>
          </div>

          <button
            type="button"
            aria-pressed={ext.otherAwards}
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                extrinsic: {
                  ...prev.extrinsic,
                  otherAwards: !prev.extrinsic.otherAwards,
                },
              }))
            }
            className={`flex min-h-[46px] w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-bold transition-colors ${
              ext.otherAwards
                ? 'border-[#3D3E40] bg-[#FFCC00] text-[#2B2C2E]'
                : 'border-[#E0E2E4] bg-[#FAFAFB] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
            }`}
          >
            <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Awards (Cup of Excellence, Best of Panama, etc.)</span>
          </button>

          <div className="mt-4">
            <label
              htmlFor="ext-other-info"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
            >
              Other Relevant Information
            </label>
            <textarea
              id="ext-other-info"
              rows={5}
              value={ext.otherInfo}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  extrinsic: {...prev.extrinsic, otherInfo: e.target.value},
                }))
              }
              placeholder="Competition placements, producer story, social impact programs, or special lot context..."
              className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
