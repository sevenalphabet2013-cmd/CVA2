import {Copy, Trash2} from 'lucide-react';
import React from 'react';
import type {CoffeeSample} from '../types/sca';
import {getRoastLabel} from '../utils/scaScoring';

interface SampleHeaderCardProps {
  sample: CoffeeSample;
  sampleIndex: number;
  totalSamples: number;
  onChange: (updater: (prev: CoffeeSample) => CoffeeSample) => void;
  onDuplicate: () => void;
  onRequestDelete: () => void;
}

export const SampleHeaderCard: React.FC<SampleHeaderCardProps> = ({
  sample,
  sampleIndex,
  totalSamples,
  onChange,
  onDuplicate,
  onRequestDelete,
}) => {
  const roastText = getRoastLabel(sample.roastLevel);

  return (
    <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFEF] pb-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-bold text-[#2B2C2E]">
            Active Sample
          </h2>
          <span className="text-xs font-medium text-[#808285] tabular-nums">
            {sampleIndex + 1} of {totalSamples}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDuplicate}
            aria-label={`Duplicate sample ${sample.sampleNo || sampleIndex + 1}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#D5D8DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#3D3E40] transition-colors hover:bg-[#F4F5F6] whitespace-nowrap"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Duplicate
          </button>
          <button
            type="button"
            onClick={onRequestDelete}
            disabled={totalSamples <= 1}
            aria-label={`Delete sample ${sample.sampleNo || sampleIndex + 1}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#FFCDD2] bg-[#FFF5F5] px-3 py-1.5 text-xs font-semibold text-[#C62828] transition-colors hover:bg-[#FFEBEE] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="sample-no-input"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
          >
            Sample No. / Lot Code
          </label>
          <input
            id="sample-no-input"
            type="text"
            value={sample.sampleNo}
            onChange={(e) =>
              onChange((prev) => ({...prev, sampleNo: e.target.value}))
            }
            placeholder="e.g. A-101 or Ethiopia Guji Washed"
            className="min-h-[44px] w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2 text-sm font-semibold text-[#2B2C2E] placeholder:font-normal placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
          />
        </div>

        <div className="md:col-span-7">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <label
              htmlFor="roast-level-slider"
              className="text-xs font-bold uppercase tracking-wide text-[#808285]"
            >
              Roast Level
            </label>
            <span className="text-xs font-bold text-[#7A5E00] tabular-nums">
              {roastText} · {sample.roastLevel}%
            </span>
          </div>
          <input
            id="roast-level-slider"
            type="range"
            min={0}
            max={100}
            step={1}
            value={sample.roastLevel}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                roastLevel: parseInt(e.target.value, 10),
              }))
            }
            className="roast-slider"
            aria-valuetext={`${roastText}, ${sample.roastLevel} percent`}
          />
          <div className="mt-1 flex justify-between text-[11px] font-medium text-[#808285]">
            <span>Light</span>
            <span>Medium</span>
            <span>Dark</span>
          </div>
        </div>
      </div>
    </section>
  );
};
