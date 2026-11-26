import React from 'react';
import {
  AFFECTIVE_ATTRIBUTES,
  CAT1_DEFECTS,
  CAT2_DEFECTS,
  DEFECT_TYPES,
  EXTRINSIC_CERTIFICATION_CHECKS,
  EXTRINSIC_FARMING_CHECKS,
  EXTRINSIC_PROCESSING_CHECKS,
  EXTRINSIC_TRADING_CHECKS,
  FLAVOR_CATA_GROUPS,
  GREEN_COFFEE_COLORS,
  MAIN_TASTES,
  MOUTHFEEL_CATA,
  SCREEN_SIZES,
} from '../data/lexicons';
import type {CoffeeSample, ExportMode, SessionState} from '../types/sca';
import {
  calculateAffectiveScore,
  calculatePhysicalSummary,
  getScoreTier,
} from '../utils/scaScoring';
import {KiaLogo} from './KiaLogo';

interface PrintSheetProps {
  session: SessionState;
  mode: ExportMode;
  preview?: boolean;
}

const PdfCheckbox: React.FC<{
  label: string;
  checked: boolean;
  bold?: boolean;
}> = ({label, checked, bold}) => (
  <span
    className={`mr-1.5 inline-flex items-center gap-0.5 whitespace-nowrap ${
      bold ? 'font-bold text-[#111]' : 'font-normal text-[#2B2C2E]'
    }`}
  >
    <span
      className={`inline-flex h-[8px] w-[8px] items-center justify-center border border-[#3D3E40] text-[6.5px] font-bold leading-none ${
        checked ? 'bg-[#FFCC00] text-[#111]' : 'bg-white text-transparent'
      }`}
    >
      ✓
    </span>
    <span>{label}</span>
  </span>
);

const PdfIntensityRow: React.FC<{
  title: string;
  value: number;
  compact?: boolean;
}> = ({title, value, compact}) => {
  const pct = Math.max(0, Math.min(100, (value / 15) * 100));
  return (
    <div className={compact ? 'mb-1 flex items-center gap-1.5' : 'mb-1.5 flex items-center gap-2'}>
      <div className={compact ? 'w-[28%] leading-tight' : 'w-[24%] leading-tight'}>
        <div className={compact ? 'text-[8.5px] font-bold text-[#2B2C2E]' : 'text-[9.5px] font-bold text-[#2B2C2E]'}>
          {title}
        </div>
        <div className="text-[7px] text-[#6E7073] tabular-nums">
          Intensity ({value.toFixed(1)})
        </div>
      </div>
      <div className={compact ? 'w-[72%]' : 'w-[76%]'}>
        <div className="mb-0.5 flex justify-around text-[6px] font-bold tracking-wide text-[#808285]">
          <span>LOW</span>
          <span>MEDIUM</span>
          <span>HIGH</span>
        </div>
        <div className="relative h-[6px] w-full border border-[#808285] bg-gradient-to-r from-[#E6E7E8] via-[#808285] to-[#2B2C2E]">
          <div
            className="absolute -top-[3px] h-[12px] w-[4px] -translate-x-1/2 border border-[#2B2C2E] bg-[#FFCC00]"
            style={{left: `${pct}%`}}
          />
        </div>
        <div className="mt-0.5 flex justify-between text-[6px] text-[#555] tabular-nums">
          <span>0</span>
          <span>5</span>
          <span>10</span>
          <span>15</span>
        </div>
      </div>
    </div>
  );
};

const PdfNotesCell: React.FC<{lexicon: string[]; notes: string}> = ({
  lexicon,
  notes,
}) => (
  <div className="w-[34%] px-2 py-1.5 text-[8px] leading-snug">
    <div className="mb-0.5 text-[7.5px] font-bold uppercase tracking-wide text-[#808285]">
      Notes
    </div>
    {lexicon.length > 0 && (
      <div className="mb-1 font-semibold text-[#2B2C2E]">
        {lexicon.join(' · ')}
      </div>
    )}
    {notes.trim() ? (
      <div className="whitespace-pre-wrap text-[#3D3E40]">{notes}</div>
    ) : (
      lexicon.length === 0 && <div className="text-[#C5C7C9]">—</div>
    )}
  </div>
);

const PdfFlavorCata: React.FC<{
  selected: string[];
  includeMainTastes?: boolean;
  mainTastes?: string[];
}> = ({selected, includeMainTastes, mainTastes = []}) => {
  const renderCol = (col: 1 | 2) =>
    FLAVOR_CATA_GROUPS.filter((g) => g.col === col).map((g) => (
      <div key={g.parent} className="leading-[1.4]">
        <PdfCheckbox
          label={g.parent}
          checked={selected.includes(g.parent)}
          bold
        />
        {g.children.map((c) => (
          <PdfCheckbox key={c} label={c} checked={selected.includes(c)} />
        ))}
      </div>
    ));

  return (
    <div className="mt-1 flex gap-1.5 border-t border-[#D1D3D4] pt-1 text-[7px]">
      <div className="flex-1">{renderCol(1)}</div>
      <div className="flex-1">{renderCol(2)}</div>
      {includeMainTastes && (
        <div className="w-[24%] border-l border-[#D1D3D4] pl-1.5">
          <div className="mb-0.5 font-bold text-[#2B2C2E]">Main Tastes (2)</div>
          <div className="flex flex-wrap gap-y-0.5">
            {MAIN_TASTES.map((t) => (
              <PdfCheckbox
                key={t}
                label={t}
                checked={mainTastes.includes(t)}
                bold
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================
   FORM 1: PHYSICAL FORM (Page 1 — 2 Samples / A4)
   ============================================================ */
const PdfPhysicalSample: React.FC<{sample: CoffeeSample}> = ({sample}) => {
  const phys = sample.physical;
  const summary = calculatePhysicalSummary(phys);

  return (
    <div className="mb-3 border border-[#808285] bg-white text-[7.5px]">
      {/* Sample Header */}
      <div className="flex items-center border-b border-[#808285] text-[8.5px] font-bold">
        <div className="w-[15%] bg-[#3D3E40] px-2 py-1 text-[#FFCC00]">
          SAMPLE NO.
        </div>
        <div className="w-[25%] border-r border-[#808285] px-2 py-1 text-[#111]">
          {sample.sampleNo || '—'}
        </div>
        <div className="w-[18%] bg-[#808285] px-2 py-1 text-center text-white">
          SAMPLE WEIGHT
        </div>
        <div className="w-[14%] border-r border-[#808285] px-2 py-1 text-center tabular-nums text-[#111]">
          {phys.sampleWeightGrams} g
        </div>
        <div className="w-[14%] bg-[#808285] px-2 py-1 text-center text-white">
          MOISTURE
        </div>
        <div className="w-[14%] px-2 py-1 text-center tabular-nums text-[#111]">
          {phys.moisture ? `${phys.moisture}%` : '—'}
        </div>
      </div>

      {/* Color Row */}
      <div className="flex items-center border-b border-[#B0B2B5] px-2 py-1">
        <strong className="mr-2 text-[#2B2C2E]">COLOR:</strong>
        <div className="flex flex-wrap gap-y-0.5">
          {GREEN_COFFEE_COLORS.map((color) => (
            <PdfCheckbox
              key={color}
              label={color}
              checked={phys.colors.includes(color)}
            />
          ))}
        </div>
      </div>

      {/* Defects + Screen Size Grid */}
      <div className="flex">
        {/* Category 1 & 2 Defects */}
        <div className="w-[66%] border-r border-[#B0B2B5]">
          <div className="flex border-b border-[#B0B2B5]">
            {/* Category 1 */}
            <div className="w-1/2 border-r border-[#D1D3D4] p-1.5">
              <div className="mb-1 flex justify-between border-b border-[#3D3E40] pb-0.5 font-bold text-[#2B2C2E]">
                <span>Category 1 Defects</span>
                <span>Cnt / Full</span>
              </div>
              {CAT1_DEFECTS.map((def) => (
                <div
                  key={def.key}
                  className="flex justify-between border-b border-dotted border-[#E0E2E4] py-[1.5px]"
                >
                  <span>
                    {def.label}{' '}
                    <span className="text-[#808285]">({def.ratioLabel})</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {phys.cat1Counts[def.key] || 0} /{' '}
                    {(summary.cat1FullDefects[def.key] || 0).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="mt-1 flex justify-between bg-[#F4F5F6] px-1 py-0.5 font-bold">
                <span>Total Cat 1</span>
                <span className="tabular-nums">
                  {summary.totalCat1.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Category 2 */}
            <div className="w-1/2 p-1.5">
              <div className="mb-1 flex justify-between border-b border-[#3D3E40] pb-0.5 font-bold text-[#2B2C2E]">
                <span>Category 2 Defects</span>
                <span>Cnt / Full</span>
              </div>
              {CAT2_DEFECTS.map((def) => (
                <div
                  key={def.key}
                  className="flex justify-between border-b border-dotted border-[#E0E2E4] py-[1px]"
                >
                  <span>
                    {def.label}{' '}
                    <span className="text-[#808285]">({def.ratioLabel})</span>
                  </span>
                  <span className="font-semibold tabular-nums">
                    {phys.cat2Counts[def.key] || 0} /{' '}
                    {(summary.cat2FullDefects[def.key] || 0).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="mt-1 flex justify-between bg-[#F4F5F6] px-1 py-0.5 font-bold">
                <span>Total Cat 2</span>
                <span className="tabular-nums">
                  {summary.totalCat2.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Total Green Defects Bar */}
          <div className="flex items-center justify-between bg-[#3D3E40] px-2 py-1 text-white">
            <span className="font-bold">
              TOTAL GREEN DEFECTS:{' '}
              <span className="text-[#FFCC00] tabular-nums">
                {summary.totalGreenDefects.toFixed(2)}
              </span>
            </span>
            <span className="font-semibold text-[#FFE26A]">
              {summary.specialtyGradePass
                ? 'Specialty Green Grade: PASS'
                : 'Below Specialty Limit'}
            </span>
          </div>
        </div>

        {/* Screen Size Distribution (#10 - #23) */}
        <div className="w-[34%] p-1.5">
          <div className="mb-1 flex justify-between border-b border-[#3D3E40] pb-0.5 font-bold text-[#2B2C2E]">
            <span>Screen Size</span>
            <span>g / %</span>
          </div>
          <div className="grid grid-cols-2 gap-x-2">
            {SCREEN_SIZES.map((scr) => {
              const gStr = phys.screenGrams[scr];
              const pct = summary.screenPercentages[scr] || 0;
              return (
                <div
                  key={scr}
                  className="flex justify-between border-b border-dotted border-[#E0E2E4] py-[1px] tabular-nums"
                >
                  <strong className="text-[#2B2C2E]">{scr}</strong>
                  <span>
                    {gStr ? `${gStr}g` : '—'} / {pct.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between bg-[#F4F5F6] px-1 py-0.5 font-bold tabular-nums">
            <span>Total</span>
            <span>
              {summary.totalWeighedGrams.toFixed(1)}g (
              {summary.totalScreenPct.toFixed(1)}%)
            </span>
          </div>
          {phys.notes.trim() && (
            <div className="mt-1 border-t border-[#D1D3D4] pt-1 text-[7px] text-[#3D3E40]">
              <strong>Notes:</strong> {phys.notes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   FORM 2: DESCRIPTIVE FORM (Page 2 — 2 Samples / A4)
   ============================================================ */
const PdfDescriptiveSample: React.FC<{sample: CoffeeSample}> = ({sample}) => (
  <div className="mb-3 border border-[#808285] bg-white">
    <div className="flex items-center border-b border-[#808285] text-[9px] font-bold">
      <div className="w-[16%] bg-[#3D3E40] px-2 py-1 text-[#FFCC00]">
        SAMPLE NO.
      </div>
      <div className="w-[24%] border-r border-[#808285] bg-white px-2 py-1 text-[#111]">
        {sample.sampleNo || '—'}
      </div>
      <div className="w-[16%] bg-[#808285] px-2 py-1 text-center text-white">
        ROAST LEVEL
      </div>
      <div className="w-[44%] bg-white px-2.5 py-1">
        <div className="relative h-[8px] w-full border border-[#808285] bg-gradient-to-r from-[#D7CCC8] via-[#6D4C41] to-[#1B1210]">
          <div
            className="absolute -top-[3px] h-[14px] w-[5px] -translate-x-1/2 border border-[#2B2C2E] bg-[#FFCC00]"
            style={{left: `${sample.roastLevel}%`}}
          />
        </div>
      </div>
    </div>

    <div className="flex border-b border-[#B0B2B5]">
      <div className="w-[66%] border-r border-[#B0B2B5] px-2 py-1.5">
        <PdfIntensityRow title="Fragrance" value={sample.fragrance} />
        <PdfIntensityRow title="Aroma" value={sample.aroma} />
        <PdfFlavorCata selected={sample.faCata} />
      </div>
      <PdfNotesCell lexicon={sample.faLexicon} notes={sample.faNotes} />
    </div>

    <div className="flex border-b border-[#B0B2B5]">
      <div className="w-[66%] border-r border-[#B0B2B5] px-2 py-1.5">
        <PdfIntensityRow title="Flavor" value={sample.flavor} />
        <PdfIntensityRow title="Aftertaste" value={sample.aftertaste} />
        <PdfFlavorCata
          selected={sample.flCata}
          includeMainTastes
          mainTastes={sample.mainTastes}
        />
      </div>
      <PdfNotesCell lexicon={sample.flLexicon} notes={sample.flNotes} />
    </div>

    <div className="flex border-b border-[#B0B2B5]">
      <div className="w-[66%] border-r border-[#B0B2B5] px-2 py-1.5">
        <PdfIntensityRow title="Acidity" value={sample.acidity} />
      </div>
      <PdfNotesCell
        lexicon={sample.acidityLexicon}
        notes={sample.acidityNotes}
      />
    </div>

    <div className="flex border-b border-[#B0B2B5]">
      <div className="w-[66%] border-r border-[#B0B2B5] px-2 py-1.5">
        <PdfIntensityRow title="Sweetness" value={sample.sweetness} />
      </div>
      <PdfNotesCell
        lexicon={sample.sweetnessLexicon}
        notes={sample.sweetnessNotes}
      />
    </div>

    <div className="flex">
      <div className="w-[66%] border-r border-[#B0B2B5] px-2 py-1.5">
        <PdfIntensityRow title="Mouthfeel" value={sample.mouthfeel} />
        <div className="mt-1 border-t border-[#D1D3D4] pt-1 text-[7.5px]">
          {MOUTHFEEL_CATA.map((item) => (
            <PdfCheckbox
              key={item}
              label={item}
              checked={sample.mouthfeelCata.includes(item)}
            />
          ))}
        </div>
      </div>
      <PdfNotesCell
        lexicon={sample.mouthfeelLexicon}
        notes={[sample.mouthfeelNotes, sample.otherDescriptiveNotes]
          .filter((s) => s.trim())
          .join('\n')}
      />
    </div>
  </div>
);

/* ============================================================
   FORM 3: AFFECTIVE FORM (Page 3 — 2 Samples / A4)
   ============================================================ */
const PdfAffectiveSample: React.FC<{sample: CoffeeSample}> = ({sample}) => {
  const scoreRes = calculateAffectiveScore(sample.affective);
  const tier = getScoreTier(scoreRes.score);

  return (
    <div className="mb-3 border border-[#808285] bg-white">
      <div className="flex items-center border-b border-[#808285] text-[9px] font-bold">
        <div className="w-[16%] bg-[#3D3E40] px-2 py-1 text-[#FFCC00]">
          SAMPLE NO.
        </div>
        <div className="w-[24%] border-r border-[#808285] bg-white px-2 py-1 text-[#111]">
          {sample.sampleNo || '—'}
        </div>
        <div className="w-[20%] bg-[#808285] px-2 py-1 text-center text-white">
          IMPRESSION OF QUALITY
        </div>
        <div className="flex w-[40%] justify-between bg-white px-2 py-1 text-[7.5px] font-medium text-[#6E7073]">
          <span>1: Extremely Low</span>
          <span>5: Neutral</span>
          <span>9: Extremely High</span>
        </div>
      </div>

      {AFFECTIVE_ATTRIBUTES.map((attr) => {
        const val = sample.affective.scores[attr.key];
        const lex = sample.affective.lexicon[attr.key];
        const note = sample.affective.notes[attr.key];
        return (
          <div
            key={attr.key}
            className="flex items-center border-b border-[#D1D3D4] px-2 py-1 text-[8.5px]"
          >
            <div className="w-[18%] font-bold text-[#2B2C2E]">{attr.label}</div>
            <div className="flex w-[47%] items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className={`inline-flex h-[16px] w-[16px] items-center justify-center rounded-full border text-[8px] font-bold tabular-nums ${
                    val === n
                      ? 'border-[#2B2C2E] bg-[#FFCC00] text-[#111]'
                      : 'border-[#808285] bg-white text-[#6E7073]'
                  }`}
                >
                  {n}
                </span>
              ))}
            </div>
            <div className="w-[35%] border-l border-[#D1D3D4] pl-2 text-[7.5px] leading-snug">
              {lex.length > 0 && (
                <span className="font-semibold text-[#2B2C2E]">
                  {lex.join(' · ')}
                  {note.trim() ? ' — ' : ''}
                </span>
              )}
              <span className="text-[#3D3E40]">{note}</span>
            </div>
          </div>
        );
      })}

      <div className="flex border-t border-[#3D3E40] bg-[#FAFAFB]">
        <div className="flex w-[72%] flex-col justify-center gap-1.5 px-2.5 py-2 text-[8px]">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1">
              <strong className="text-[#2B2C2E]">Non-Uniform (-2):</strong>
              {[1, 2, 3, 4, 5].map((n) => {
                const active = n <= sample.affective.nonUniformCups;
                return (
                  <span
                    key={n}
                    className={`inline-flex h-[13px] w-[13px] items-center justify-center border text-[7.5px] font-bold ${
                      active
                        ? 'border-[#2B2C2E] bg-[#FFCC00] text-[#111]'
                        : 'border-[#808285] bg-white text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                );
              })}
            </div>
            <div className="flex items-center gap-1">
              <strong className="text-[#2B2C2E]">Defective (-4):</strong>
              {[1, 2, 3, 4, 5].map((n) => {
                const active = n <= sample.affective.defectiveCups;
                return (
                  <span
                    key={n}
                    className={`inline-flex h-[13px] w-[13px] items-center justify-center border text-[7.5px] font-bold ${
                      active
                        ? 'border-[#8E0000] bg-[#C62828] text-white'
                        : 'border-[#808285] bg-white text-transparent'
                    }`}
                  >
                    ×
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <strong className="mr-1 text-[#2B2C2E]">Defects:</strong>
            {DEFECT_TYPES.map((d) => (
              <PdfCheckbox
                key={d}
                label={d}
                checked={sample.affective.defectTypes.includes(d)}
              />
            ))}
          </div>

          {sample.affective.generalNotes.trim() && (
            <div className="text-[#3D3E40]">
              <strong className="text-[#2B2C2E]">Comments: </strong>
              {sample.affective.generalNotes}
            </div>
          )}
        </div>

        <div className="flex w-[28%] flex-col items-center justify-center bg-[#3D3E40] px-2 py-2 text-center text-white">
          <span className="text-[7px] font-semibold tracking-wider text-[#D1D3D4]">
            FINAL CVA SCORE
          </span>
          <strong className="text-[20px] font-bold leading-tight text-[#FFCC00] tabular-nums">
            {scoreRes.complete && scoreRes.score !== null
              ? scoreRes.score.toFixed(2)
              : '—'}
          </strong>
          <span className="text-[7px] text-[#FFE26A]">
            {scoreRes.complete ? tier : `${scoreRes.ratedCount}/8 Rated`}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   FORM 4: EXTRINSIC FORM (Page 4 — 2 Samples / A4)
   ============================================================ */
const PdfExtrinsicSample: React.FC<{sample: CoffeeSample}> = ({sample}) => {
  const ext = sample.extrinsic;

  const renderSection = (
    title: string,
    infoTitle: string,
    checks: React.ReactNode,
    lexicon: string[],
    info: string,
  ) => (
    <div className="flex border-b border-[#B0B2B5] last:border-b-0">
      <div className="w-[46%] border-r border-[#B0B2B5] px-2 py-1.5">
        <div className="mb-1 text-[8px] font-bold uppercase tracking-wide text-[#2B2C2E]">
          {title}
        </div>
        <div className="flex flex-wrap gap-y-0.5 text-[7.5px]">{checks}</div>
      </div>
      <div className="w-[54%] px-2 py-1.5 text-[7.5px] leading-snug">
        <div className="mb-0.5 text-[7px] font-bold uppercase tracking-wide text-[#808285]">
          {infoTitle}
        </div>
        {lexicon.length > 0 && (
          <div className="mb-0.5 font-semibold text-[#2B2C2E]">
            {lexicon.join(' · ')}
          </div>
        )}
        {info.trim() ? (
          <div className="whitespace-pre-wrap text-[#3D3E40]">{info}</div>
        ) : (
          lexicon.length === 0 && <div className="text-[#C5C7C9]">—</div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mb-3 border border-[#808285] bg-white">
      <div className="flex items-center border-b border-[#808285] text-[9px] font-bold">
        <div className="w-[18%] bg-[#3D3E40] px-2 py-1 text-[#FFCC00]">
          SAMPLE NO.
        </div>
        <div className="w-[32%] border-r border-[#808285] px-2 py-1 text-[#111]">
          {sample.sampleNo || '—'}
        </div>
        <div className="w-[50%] bg-[#F4F5F6] px-2 py-1 text-[8px] font-semibold text-[#3D3E40]">
          Extrinsic Attributes &amp; Relevant Information
        </div>
      </div>

      {renderSection(
        'Farming',
        'Relevant Farming Information',
        EXTRINSIC_FARMING_CHECKS.map((c) => (
          <PdfCheckbox
            key={c.label}
            label={c.label}
            checked={ext.farmingChecks.includes(c.label)}
            bold={!c.indent}
          />
        )),
        ext.farmingLexicon,
        ext.farmingInfo,
      )}

      {renderSection(
        'Processing',
        'Relevant Processing Information',
        EXTRINSIC_PROCESSING_CHECKS.map((c) => (
          <PdfCheckbox
            key={c.value}
            label={c.label}
            checked={ext.processingChecks.includes(c.value)}
            bold={!c.indent}
          />
        )),
        ext.processingLexicon,
        ext.processingInfo,
      )}

      {renderSection(
        'Trading',
        'Relevant Trading Information',
        EXTRINSIC_TRADING_CHECKS.map((c) => (
          <PdfCheckbox
            key={c}
            label={c}
            checked={ext.tradingChecks.includes(c)}
          />
        )),
        ext.tradingLexicon,
        ext.tradingInfo,
      )}

      {renderSection(
        'Certifications',
        'Relevant Certification Information',
        EXTRINSIC_CERTIFICATION_CHECKS.map((c) => (
          <PdfCheckbox
            key={c}
            label={c}
            checked={ext.certificationChecks.includes(c)}
          />
        )),
        [],
        ext.certificationInfo,
      )}

      {renderSection(
        'Other',
        'Other Relevant Information',
        <PdfCheckbox label="Awards" checked={ext.otherAwards} bold />,
        [],
        ext.otherInfo,
      )}
    </div>
  );
};

/* ============================================================
   COMBINED FORM (Page 5 — Part 1 Descriptive + Part 2 Affective Side-by-Side)
   ============================================================ */
const PdfCombinedSample: React.FC<{sample: CoffeeSample}> = ({sample}) => {
  const scoreRes = calculateAffectiveScore(sample.affective);
  const tier = getScoreTier(scoreRes.score);

  return (
    <div className="border border-[#808285] bg-white">
      {/* Shared Top Sample Bar */}
      <div className="flex items-center border-b border-[#808285] text-[9px] font-bold">
        <div className="w-[15%] bg-[#3D3E40] px-2 py-1 text-[#FFCC00]">
          SAMPLE NO.
        </div>
        <div className="w-[25%] border-r border-[#808285] px-2 py-1 text-[#111]">
          {sample.sampleNo || '—'}
        </div>
        <div className="w-[15%] bg-[#808285] px-2 py-1 text-center text-white">
          ROAST LEVEL
        </div>
        <div className="w-[45%] px-2.5 py-1">
          <div className="relative h-[8px] w-full border border-[#808285] bg-gradient-to-r from-[#D7CCC8] via-[#6D4C41] to-[#1B1210]">
            <div
              className="absolute -top-[3px] h-[14px] w-[5px] -translate-x-1/2 border border-[#2B2C2E] bg-[#FFCC00]"
              style={{left: `${sample.roastLevel}%`}}
            />
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Part 1: Descriptive (Left 58%) */}
        <div className="w-[58%] border-r-2 border-[#3D3E40]">
          <div className="border-b border-[#808285] bg-[#F4F5F6] px-2 py-1 text-[8.5px] font-bold uppercase tracking-wide text-[#2B2C2E]">
            Part 1 · Descriptive Assessment
          </div>
          <div className="divide-y divide-[#D1D3D4] p-2">
            <div className="pb-1.5">
              <PdfIntensityRow title="Fragrance" value={sample.fragrance} compact />
              <PdfIntensityRow title="Aroma" value={sample.aroma} compact />
              <PdfFlavorCata selected={sample.faCata} />
              {(sample.faLexicon.length > 0 || sample.faNotes.trim()) && (
                <div className="mt-1 text-[7px] text-[#3D3E40]">
                  <strong>Notes: </strong>
                  {[sample.faLexicon.join(', '), sample.faNotes]
                    .filter(Boolean)
                    .join(' — ')}
                </div>
              )}
            </div>

            <div className="py-1.5">
              <PdfIntensityRow title="Flavor" value={sample.flavor} compact />
              <PdfIntensityRow title="Aftertaste" value={sample.aftertaste} compact />
              <PdfFlavorCata
                selected={sample.flCata}
                includeMainTastes
                mainTastes={sample.mainTastes}
              />
              {(sample.flLexicon.length > 0 || sample.flNotes.trim()) && (
                <div className="mt-1 text-[7px] text-[#3D3E40]">
                  <strong>Notes: </strong>
                  {[sample.flLexicon.join(', '), sample.flNotes]
                    .filter(Boolean)
                    .join(' — ')}
                </div>
              )}
            </div>

            <div className="py-1.5">
              <PdfIntensityRow title="Acidity" value={sample.acidity} compact />
              {(sample.acidityLexicon.length > 0 || sample.acidityNotes.trim()) && (
                <div className="text-[7px] text-[#3D3E40]">
                  {[sample.acidityLexicon.join(', '), sample.acidityNotes]
                    .filter(Boolean)
                    .join(' — ')}
                </div>
              )}
            </div>

            <div className="py-1.5">
              <PdfIntensityRow title="Sweetness" value={sample.sweetness} compact />
              {(sample.sweetnessLexicon.length > 0 || sample.sweetnessNotes.trim()) && (
                <div className="text-[7px] text-[#3D3E40]">
                  {[sample.sweetnessLexicon.join(', '), sample.sweetnessNotes]
                    .filter(Boolean)
                    .join(' — ')}
                </div>
              )}
            </div>

            <div className="pt-1.5">
              <PdfIntensityRow title="Mouthfeel" value={sample.mouthfeel} compact />
              <div className="mt-1 text-[7px]">
                {MOUTHFEEL_CATA.map((item) => (
                  <PdfCheckbox
                    key={item}
                    label={item}
                    checked={sample.mouthfeelCata.includes(item)}
                  />
                ))}
              </div>
              {(sample.mouthfeelLexicon.length > 0 ||
                sample.mouthfeelNotes.trim() ||
                sample.otherDescriptiveNotes.trim()) && (
                <div className="mt-1 text-[7px] text-[#3D3E40]">
                  <strong>Notes: </strong>
                  {[
                    sample.mouthfeelLexicon.join(', '),
                    sample.mouthfeelNotes,
                    sample.otherDescriptiveNotes,
                  ]
                    .filter(Boolean)
                    .join(' — ')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Part 2: Affective (Right 42%) */}
        <div className="flex w-[42%] flex-col justify-between">
          <div>
            <div className="border-b border-[#808285] bg-[#F4F5F6] px-2 py-1 text-[8.5px] font-bold uppercase tracking-wide text-[#2B2C2E]">
              Part 2 · Affective Assessment (1–9)
            </div>
            <div className="divide-y divide-[#D1D3D4]">
              {AFFECTIVE_ATTRIBUTES.map((attr) => {
                const val = sample.affective.scores[attr.key];
                const note = [
                  sample.affective.lexicon[attr.key].join(', '),
                  sample.affective.notes[attr.key],
                ]
                  .filter(Boolean)
                  .join(' — ');
                return (
                  <div key={attr.key} className="px-2 py-1.5 text-[7.5px]">
                    <div className="mb-1 flex items-center justify-between">
                      <strong className="text-[#2B2C2E]">{attr.label}</strong>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                          <span
                            key={n}
                            className={`inline-flex h-[14px] w-[14px] items-center justify-center rounded-full border text-[7px] font-bold tabular-nums ${
                              val === n
                                ? 'border-[#2B2C2E] bg-[#FFCC00] text-[#111]'
                                : 'border-[#808285] bg-white text-[#6E7073]'
                            }`}
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                    {note && <div className="text-[6.8px] text-[#6E7073]">{note}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#3D3E40] bg-[#FAFAFB] p-2 text-[7.5px]">
            <div className="mb-1 flex justify-between">
              <span>
                <strong>Non-Uniform (-2):</strong> {sample.affective.nonUniformCups}/5
              </span>
              <span>
                <strong>Defective (-4):</strong> {sample.affective.defectiveCups}/5
              </span>
            </div>
            <div className="mb-2">
              {DEFECT_TYPES.map((d) => (
                <PdfCheckbox
                  key={d}
                  label={d}
                  checked={sample.affective.defectTypes.includes(d)}
                />
              ))}
            </div>
            {sample.affective.generalNotes.trim() && (
              <div className="mb-2 text-[7px] text-[#3D3E40]">
                <strong>Comments:</strong> {sample.affective.generalNotes}
              </div>
            )}
            <div className="flex items-center justify-between rounded bg-[#3D3E40] px-2.5 py-1.5 text-white">
              <div>
                <div className="text-[7px] font-semibold tracking-wider text-[#D1D3D4]">
                  FINAL CVA SCORE
                </div>
                <div className="text-[7px] text-[#FFE26A]">
                  {scoreRes.complete ? tier : `${scoreRes.ratedCount}/8 Rated`}
                </div>
              </div>
              <strong className="text-[18px] font-bold text-[#FFCC00] tabular-nums">
                {scoreRes.complete && scoreRes.score !== null
                  ? scoreRes.score.toFixed(2)
                  : '—'}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrintPage {
  title: string;
  versionLabel: string;
  kind: 'physical' | 'descriptive' | 'affective' | 'extrinsic' | 'combined';
  samples: CoffeeSample[];
}

export const PrintSheet: React.FC<PrintSheetProps> = ({
  session,
  mode,
  preview = false,
}) => {
  const pages: PrintPage[] = [];

  const pushChunked = (
    kind: 'physical' | 'descriptive' | 'affective' | 'extrinsic',
    title: string,
    versionLabel: string,
  ) => {
    for (let i = 0; i < session.samples.length; i += 2) {
      pages.push({
        title,
        versionLabel,
        kind,
        samples: session.samples.slice(i, i + 2),
      });
    }
  };

  if (mode === 'physical' || mode === 'all') {
    pushChunked(
      'physical',
      'Physical Form',
      'SCA Coffee Value Assessment · Physical Form (Alpha V1.1, May 2025)',
    );
  }
  if (mode === 'descriptive' || mode === 'all') {
    pushChunked(
      'descriptive',
      'Descriptive Form',
      'SCA Coffee Value Assessment · Descriptive Form (Version 2, June 2024)',
    );
  }
  if (mode === 'affective' || mode === 'all') {
    pushChunked(
      'affective',
      'Affective Form',
      'SCA Coffee Value Assessment · Affective Form (Version 2, June 2024)',
    );
  }
  if (mode === 'extrinsic' || mode === 'all') {
    pushChunked(
      'extrinsic',
      'Extrinsic Form',
      'SCA Coffee Value Assessment · Extrinsic Form (Version 2, October 2025)',
    );
  }
  if (mode === 'combined') {
    for (const s of session.samples) {
      pages.push({
        title: 'Combined Form (Descriptive & Affective)',
        versionLabel:
          'SCA Coffee Value Assessment · Combined Form (Version 2, June 2024)',
        kind: 'combined',
        samples: [s],
      });
    }
  }

  return (
    <div className={preview ? 'space-y-6' : ''}>
      {pages.map((page, pageIdx) => (
        <div
          key={`${page.kind}-${pageIdx}`}
          className={`sca-pdf-page bg-white text-[#111] ${
            preview ? 'rounded-xl border border-[#D1D3D4] p-5 shadow-xs' : ''
          }`}
        >
          {/* Official Page Header */}
          <div className="mb-2.5 flex items-center justify-between gap-4 border-b-2 border-[#808285] pb-2">
            <div>
              <div className="text-[10px] font-semibold text-[#808285]">
                SCA Coffee Value Assessment
              </div>
              <div className="text-[16px] font-bold leading-tight text-[#2B2C2E]">
                {page.title}
              </div>
            </div>

            <div className="w-[42%] space-y-0.5 text-[9px]">
              <div className="flex border-b border-dotted border-[#808285] pb-0.5">
                <strong className="w-14 text-[#3D3E40]">Name:</strong>
                <span>{session.assessorName || '—'}</span>
              </div>
              <div className="flex border-b border-dotted border-[#808285] pb-0.5">
                <strong className="w-14 text-[#3D3E40]">Date:</strong>
                <span className="tabular-nums">{session.date || '—'}</span>
              </div>
              <div className="flex border-b border-dotted border-[#808285] pb-0.5">
                <strong className="w-14 text-[#3D3E40]">Purpose:</strong>
                <span>{session.purpose || '—'}</span>
              </div>
            </div>

            <KiaLogo variant="light" className="h-9 w-auto shrink-0" />
          </div>

          {/* Page Body */}
          {page.samples.map((sample) => {
            if (page.kind === 'physical') {
              return <PdfPhysicalSample key={sample.id} sample={sample} />;
            }
            if (page.kind === 'descriptive') {
              return <PdfDescriptiveSample key={sample.id} sample={sample} />;
            }
            if (page.kind === 'affective') {
              return <PdfAffectiveSample key={sample.id} sample={sample} />;
            }
            if (page.kind === 'extrinsic') {
              return <PdfExtrinsicSample key={sample.id} sample={sample} />;
            }
            return <PdfCombinedSample key={sample.id} sample={sample} />;
          })}

          {/* Footer */}
          <div className="mt-1.5 flex items-center justify-between border-t border-[#FFCC00] pt-1 text-[7.5px] text-[#808285]">
            <span>KIA ACADEMY · {page.versionLabel}</span>
            <span className="tabular-nums">
              Page {pageIdx + 1} of {pages.length}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
