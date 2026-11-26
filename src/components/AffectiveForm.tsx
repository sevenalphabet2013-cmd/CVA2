import {Check} from 'lucide-react';
import React from 'react';
import {
  AFFECTIVE_ATTRIBUTES,
  DEFECT_TYPES,
  HEDONIC_LABELS,
} from '../data/lexicons';
import type {AffectiveAttributeKey, CoffeeSample} from '../types/sca';
import {
  calculateAffectiveScore,
  getScoreTier,
  toggleCataSelection,
} from '../utils/scaScoring';
import {LexiconPicker} from './LexiconPicker';

interface AffectiveFormProps {
  sample: CoffeeSample;
  onChange: (updater: (prev: CoffeeSample) => CoffeeSample) => void;
  onNotify: (message: string) => void;
}

const HEDONIC_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const CUP_NUMBERS = [1, 2, 3, 4, 5] as const;

export const AffectiveForm: React.FC<AffectiveFormProps> = ({
  sample,
  onChange,
  onNotify,
}) => {
  const scoreResult = calculateAffectiveScore(sample.affective);
  const tier = getScoreTier(scoreResult.score);

  const setAttributeScore = (key: AffectiveAttributeKey, rating: number) => {
    onChange((prev) => ({
      ...prev,
      affective: {
        ...prev.affective,
        scores: {
          ...prev.affective.scores,
          [key]: prev.affective.scores[key] === rating ? null : rating,
        },
      },
    }));
  };

  const setUnratedToBaseline = (baseline: number) => {
    onChange((prev) => {
      const nextScores = {...prev.affective.scores};
      for (const attr of AFFECTIVE_ATTRIBUTES) {
        if (nextScores[attr.key] === null) {
          nextScores[attr.key] = baseline;
        }
      }
      return {
        ...prev,
        affective: {
          ...prev.affective,
          scores: nextScores,
        },
      };
    });
    onNotify(`Unrated attributes initialized to ${baseline}`);
  };

  const setAttributeNote = (key: AffectiveAttributeKey, text: string) => {
    onChange((prev) => ({
      ...prev,
      affective: {
        ...prev.affective,
        notes: {
          ...prev.affective.notes,
          [key]: text,
        },
      },
    }));
  };

  const addAffectiveLexicon = (key: AffectiveAttributeKey, term: string) => {
    onChange((prev) => {
      const current = prev.affective.lexicon[key];
      if (current.includes(term)) {
        onNotify(`"${term}" is already selected`);
        return prev;
      }
      return {
        ...prev,
        affective: {
          ...prev.affective,
          lexicon: {
            ...prev.affective.lexicon,
            [key]: [...current, term],
          },
        },
      };
    });
  };

  const removeAffectiveLexicon = (key: AffectiveAttributeKey, term: string) => {
    onChange((prev) => ({
      ...prev,
      affective: {
        ...prev.affective,
        lexicon: {
          ...prev.affective.lexicon,
          [key]: prev.affective.lexicon[key].filter((t) => t !== term),
        },
      },
    }));
  };

  const toggleCupCount = (
    field: 'nonUniformCups' | 'defectiveCups',
    cupNumber: number,
  ) => {
    onChange((prev) => ({
      ...prev,
      affective: {
        ...prev.affective,
        [field]:
          prev.affective[field] === cupNumber ? cupNumber - 1 : cupNumber,
      },
    }));
  };

  const toggleDefectType = (defect: string) => {
    onChange((prev) => {
      const {next} = toggleCataSelection(prev.affective.defectTypes, defect);
      return {
        ...prev,
        affective: {
          ...prev.affective,
          defectTypes: next,
        },
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* Live SCA CVA Score Summary */}
      <section
        aria-label="SCA CVA Score Summary"
        className="rounded-2xl bg-[#3D3E40] p-5 text-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D1D3D4]">
              SCA CVA Affective Score
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <span
                data-testid="affective-total-score"
                className="text-4xl font-bold tracking-tight text-[#FFCC00] tabular-nums"
              >
                {scoreResult.complete && scoreResult.score !== null
                  ? scoreResult.score.toFixed(2)
                  : `${scoreResult.ratedCount} / 8`}
              </span>
              <span className="text-sm font-medium text-[#FFE26A]">{tier}</span>
            </div>
          </div>

          {!scoreResult.complete && (
            <button
              type="button"
              onClick={() => setUnratedToBaseline(6)}
              className="min-h-[44px] rounded-xl bg-[#FFCC00] px-4 py-2 text-xs font-bold text-[#2B2C2E] transition-colors hover:bg-[#FFE26A] whitespace-nowrap shrink-0"
            >
              Set Unrated to 6
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/15 pt-3 text-xs text-[#D1D3D4] tabular-nums">
          <span>Hedonic Sum: {scoreResult.rawSum}</span>
          <span aria-hidden="true">·</span>
          <span>Cup Deductions: -{scoreResult.deductions}</span>
          <span aria-hidden="true">·</span>
          <span>
            Formula: 0.65625 × Sum + 52.75 − 2u − 4d (0.25 step)
          </span>
        </div>
      </section>

      {/* 8 Official Hedonic Attributes */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {AFFECTIVE_ATTRIBUTES.map((attr) => {
          const val = sample.affective.scores[attr.key];
          const descIntensity = attr.descriptiveRef
            ? sample[attr.descriptiveRef]
            : null;

          return (
            <section
              key={attr.key}
              className="rounded-2xl border border-[#E0E2E4] bg-white p-4 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#2B2C2E]">
                  {attr.label}
                </h3>
                <div className="flex items-center gap-2 text-xs tabular-nums">
                  {descIntensity !== null && descIntensity > 0 && (
                    <>
                      <span className="text-[#808285]">
                        Descriptive: {descIntensity.toFixed(1)}
                      </span>
                      <span aria-hidden="true" className="text-[#D1D3D4]">
                        ·
                      </span>
                    </>
                  )}
                  <span
                    className={`font-bold ${
                      val ? 'text-[#7A5E00]' : 'text-[#808285]'
                    }`}
                  >
                    {val ? `${val} · ${HEDONIC_LABELS[val]}` : 'Not rated'}
                  </span>
                </div>
              </div>

              {/* 1-9 Tactile Hedonic Scale */}
              <div
                className="grid grid-cols-9 gap-1 sm:gap-1.5"
                role="group"
                aria-label={`${attr.label} Impression of Quality 1 to 9`}
              >
                {HEDONIC_NUMBERS.map((n) => {
                  const selected = val === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`${attr.label} rating ${n}, ${HEDONIC_LABELS[n]}`}
                      onClick={() => setAttributeScore(attr.key, n)}
                      className={`min-h-[44px] rounded-lg border text-sm font-bold tabular-nums transition-all ${
                        selected
                          ? 'border-[#3D3E40] bg-[#FFCC00] text-[#2B2C2E] shadow-xs'
                          : 'border-[#D5D8DC] bg-[#F8F9FA] text-[#3D3E40] hover:border-[#808285] hover:bg-white'
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#808285]">
                <span>1 · Extremely Low</span>
                <span>5 · Neutral</span>
                <span>9 · Extremely High</span>
              </div>

              <div className="mt-3.5">
                <LexiconPicker
                  idPrefix={`aff-${attr.key}`}
                  label={`${attr.label} Quality`}
                  domain="affective"
                  compact
                  selected={sample.affective.lexicon[attr.key]}
                  onAdd={(t) => addAffectiveLexicon(attr.key, t)}
                  onRemove={(t) => removeAffectiveLexicon(attr.key, t)}
                />
              </div>

              <div className="mt-3">
                <label
                  htmlFor={`aff-note-${attr.key}`}
                  className="sr-only"
                >
                  {attr.label} qualitative notes
                </label>
                <input
                  id={`aff-note-${attr.key}`}
                  type="text"
                  value={sample.affective.notes[attr.key]}
                  onChange={(e) => setAttributeNote(attr.key, e.target.value)}
                  placeholder={`Qualitative notes for ${attr.label.toLowerCase()}...`}
                  className="min-h-[44px] w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
                />
              </div>
            </section>
          );
        })}
      </div>

      {/* Cup Uniformity & Defects */}
      <section className="rounded-2xl border border-[#E0E2E4] bg-white p-5">
        <div className="mb-4 flex items-baseline justify-between border-b border-[#EFEFEF] pb-3">
          <h2 className="text-base font-bold text-[#2B2C2E]">
            Cup Uniformity &amp; Defects
          </h2>
          <span className="text-xs font-medium text-[#808285]">
            5-Cup Standard Protocol
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* Non-Uniform Cups */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E8EA] bg-[#FAFAFB] p-3.5">
            <div>
              <p className="text-sm font-bold text-[#2B2C2E]">
                Non-Uniform Cups
              </p>
              <p className="text-xs text-[#808285] tabular-nums">
                -2 pts per cup · Current: -{sample.affective.nonUniformCups * 2}
              </p>
            </div>
            <div
              className="flex gap-1.5"
              role="group"
              aria-label="Non-Uniform Cups count"
            >
              {CUP_NUMBERS.map((n) => {
                const active = n <= sample.affective.nonUniformCups;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Non-uniform cup ${n}`}
                    onClick={() => toggleCupCount('nonUniformCups', n)}
                    className={`min-h-[42px] min-w-[42px] rounded-lg border text-sm font-bold tabular-nums transition-colors ${
                      active
                        ? 'border-[#3D3E40] bg-[#FFCC00] text-[#2B2C2E]'
                        : 'border-[#D5D8DC] bg-white text-[#3D3E40] hover:border-[#808285]'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Defective Cups */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E8EA] bg-[#FAFAFB] p-3.5">
            <div>
              <p className="text-sm font-bold text-[#2B2C2E]">Defective Cups</p>
              <p className="text-xs text-[#808285] tabular-nums">
                -4 pts per cup · Current: -{sample.affective.defectiveCups * 4}
              </p>
            </div>
            <div
              className="flex gap-1.5"
              role="group"
              aria-label="Defective Cups count"
            >
              {CUP_NUMBERS.map((n) => {
                const active = n <= sample.affective.defectiveCups;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Defective cup ${n}`}
                    onClick={() => toggleCupCount('defectiveCups', n)}
                    className={`min-h-[42px] min-w-[42px] rounded-lg border text-sm font-bold tabular-nums transition-colors ${
                      active
                        ? 'border-[#8E0000] bg-[#C62828] text-white'
                        : 'border-[#D5D8DC] bg-white text-[#3D3E40] hover:border-[#808285]'
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Defect Types */}
        <div className="mt-4">
          <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#3D3E40]">
            Defect Type
          </span>
          <div className="flex flex-wrap gap-2">
            {DEFECT_TYPES.map((defect) => {
              const selected = sample.affective.defectTypes.includes(defect);
              return (
                <button
                  key={defect}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Defect type: ${defect}`}
                  onClick={() => toggleDefectType(defect)}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors duration-100 ${
                    selected
                      ? 'border-[#8E0000] bg-[#C62828] text-white'
                      : 'border-[#D5D8DC] bg-white text-[#3D3E40] hover:border-[#808285]'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{defect}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* General Comments */}
        <div className="mt-4">
          <label
            htmlFor="aff-general-notes"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#808285]"
          >
            General Comments
          </label>
          <textarea
            id="aff-general-notes"
            rows={2}
            value={sample.affective.generalNotes}
            onChange={(e) =>
              onChange((p) => ({
                ...p,
                affective: {...p.affective, generalNotes: e.target.value},
              }))
            }
            placeholder="Overall quality summary, roasting recommendations, or purchasing notes..."
            className="w-full rounded-xl border border-[#D5D8DC] bg-white px-3.5 py-2.5 text-sm text-[#2B2C2E] placeholder:text-[#808285] focus:border-[#3D3E40] focus:outline-none focus:ring-2 focus:ring-[#FFCC00]/50"
          />
        </div>
      </section>
    </div>
  );
};
