import {
  AFFECTIVE_ATTRIBUTES,
  CAT1_DEFECTS,
  CAT2_DEFECTS,
  SCREEN_SIZES,
} from '../data/lexicons';
import type {
  AffectiveData,
  AffectiveScoreResult,
  Cat1DefectKey,
  Cat2DefectKey,
  CoffeeSample,
  ExtrinsicData,
  FormTab,
  PhysicalData,
  PhysicalSummaryResult,
  ScreenSizeKey,
  SessionState,
} from '../types/sca';

export const STORAGE_KEY = 'kia_academy_sca_cva_en_v1';

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function createEmptyPhysical(): PhysicalData {
  return {
    sampleWeightGrams: 350,
    colors: [],
    moisture: '',
    cat1Counts: {
      fullBlack: 0,
      fullSour: 0,
      driedCherry: 0,
      fungusDamage: 0,
      foreignMatter: 0,
      severeInsectDamage: 0,
    },
    cat2Counts: {
      partialBlack: 0,
      partialSour: 0,
      parchment: 0,
      floater: 0,
      immatureUnripe: 0,
      withered: 0,
      shell: 0,
      brokenChippedCut: 0,
      hullHusk: 0,
      slightInsectDamage: 0,
    },
    screenGrams: {
      '#10': '',
      '#11': '',
      '#12': '',
      '#13': '',
      '#14': '',
      '#15': '',
      '#16': '',
      '#17': '',
      '#18': '',
      '#19': '',
      '#20': '',
      '#21': '',
      '#22': '',
      '#23': '',
    },
    notes: '',
  };
}

export function createEmptyAffective(): AffectiveData {
  return {
    scores: {
      fragrance: null,
      aroma: null,
      flavor: null,
      aftertaste: null,
      acidity: null,
      sweetness: null,
      mouthfeel: null,
      overall: null,
    },
    notes: {
      fragrance: '',
      aroma: '',
      flavor: '',
      aftertaste: '',
      acidity: '',
      sweetness: '',
      mouthfeel: '',
      overall: '',
    },
    lexicon: {
      fragrance: [],
      aroma: [],
      flavor: [],
      aftertaste: [],
      acidity: [],
      sweetness: [],
      mouthfeel: [],
      overall: [],
    },
    nonUniformCups: 0,
    defectiveCups: 0,
    defectTypes: [],
    generalNotes: '',
  };
}

export function createEmptyExtrinsic(): ExtrinsicData {
  return {
    farmingChecks: [],
    farmingLexicon: [],
    farmingInfo: '',
    processingChecks: [],
    processingLexicon: [],
    processingInfo: '',
    tradingChecks: [],
    tradingLexicon: [],
    tradingInfo: '',
    certificationChecks: [],
    certificationInfo: '',
    otherAwards: false,
    otherInfo: '',
  };
}

export function createEmptySample(sampleNumber: number): CoffeeSample {
  return {
    id: `sample-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sampleNo: `S-${String(sampleNumber).padStart(2, '0')}`,
    roastLevel: 45,
    physical: createEmptyPhysical(),
    fragrance: 0,
    aroma: 0,
    faCata: [],
    faLexicon: [],
    faNotes: '',
    flavor: 0,
    aftertaste: 0,
    flCata: [],
    mainTastes: [],
    flLexicon: [],
    flNotes: '',
    acidity: 0,
    acidityLexicon: [],
    acidityNotes: '',
    sweetness: 0,
    sweetnessLexicon: [],
    sweetnessNotes: '',
    mouthfeel: 0,
    mouthfeelCata: [],
    mouthfeelLexicon: [],
    mouthfeelNotes: '',
    otherDescriptiveNotes: '',
    affective: createEmptyAffective(),
    extrinsic: createEmptyExtrinsic(),
  };
}

export function createInitialSession(): SessionState {
  return {
    assessorName: '',
    date: todayISO(),
    purpose: '',
    activeTab: 'physical',
    activeSampleIndex: 0,
    samples: [createEmptySample(1)],
  };
}

/**
 * Official SCA CVA Physical Form Defect & Screen Size Calculations (Based on 350g sample):
 * - Category 1 & Category 2: Full Defects = Defect Count / Equivalent Ratio
 * - Total Green Defects = Total Category 1 + Total Category 2
 * - SCA Specialty Green Grade: 0 Category 1 Full Defects AND <= 5 Category 2 Full Defects
 * - Screen Size % = (grams / sampleWeightGrams) * 100
 */
export function calculatePhysicalSummary(
  physical: PhysicalData,
): PhysicalSummaryResult {
  const cat1FullDefects = {} as Record<Cat1DefectKey, number>;
  let totalCat1 = 0;

  for (const def of CAT1_DEFECTS) {
    const count = Math.max(0, Number(physical.cat1Counts[def.key]) || 0);
    const full = Math.round((count / def.ratio) * 100) / 100;
    cat1FullDefects[def.key] = full;
    totalCat1 += full;
  }
  totalCat1 = Math.round(totalCat1 * 100) / 100;

  const cat2FullDefects = {} as Record<Cat2DefectKey, number>;
  let totalCat2 = 0;

  for (const def of CAT2_DEFECTS) {
    const count = Math.max(0, Number(physical.cat2Counts[def.key]) || 0);
    const full = Math.round((count / def.ratio) * 100) / 100;
    cat2FullDefects[def.key] = full;
    totalCat2 += full;
  }
  totalCat2 = Math.round(totalCat2 * 100) / 100;

  const totalGreenDefects = Math.round((totalCat1 + totalCat2) * 100) / 100;
  const specialtyGradePass = totalCat1 === 0 && totalCat2 <= 5;

  const sampleWeight =
    physical.sampleWeightGrams > 0 ? physical.sampleWeightGrams : 350;
  const screenPercentages = {} as Record<ScreenSizeKey, number>;
  let totalWeighedGrams = 0;

  for (const screen of SCREEN_SIZES) {
    const g = Math.max(0, parseFloat(physical.screenGrams[screen]) || 0);
    totalWeighedGrams += g;
    screenPercentages[screen] = Math.round((g / sampleWeight) * 1000) / 10;
  }
  totalWeighedGrams = Math.round(totalWeighedGrams * 10) / 10;
  const totalScreenPct =
    Math.round((totalWeighedGrams / sampleWeight) * 1000) / 10;

  return {
    cat1FullDefects,
    cat2FullDefects,
    totalCat1,
    totalCat2,
    totalGreenDefects,
    specialtyGradePass,
    screenPercentages,
    totalWeighedGrams,
    totalScreenPct,
  };
}

/**
 * Official SCA Coffee Value Assessment (Version 2, June 2024) Affective Formula:
 * Score = 0.65625 * sum(8 hedonic scores) + 52.75 - 2 * nonUniformCups - 4 * defectiveCups
 * Rounded to nearest 0.25, floored at 0.
 */
export function calculateAffectiveScore(aff: AffectiveData): AffectiveScoreResult {
  const numericScores = AFFECTIVE_ATTRIBUTES.map((a) => aff.scores[a.key]).filter(
    (v): v is number => typeof v === 'number' && Number.isFinite(v),
  );

  const ratedCount = numericScores.length;
  const rawSum = numericScores.reduce((acc, v) => acc + v, 0);
  const nonUniform = Math.max(0, Math.min(5, aff.nonUniformCups || 0));
  const defective = Math.max(0, Math.min(5, aff.defectiveCups || 0));
  const deductions = nonUniform * 2 + defective * 4;

  if (ratedCount < 8) {
    return {
      ratedCount,
      complete: false,
      score: null,
      rawSum,
      deductions,
    };
  }

  const rawScore = 0.65625 * rawSum + 52.75 - deductions;
  const rounded = Math.max(0, Math.round(rawScore * 4) / 4);

  return {
    ratedCount: 8,
    complete: true,
    score: rounded,
    rawSum,
    deductions,
  };
}

export function getScoreTier(score: number | null): string {
  if (score === null) return 'Incomplete';
  if (score >= 90) return 'Outstanding';
  if (score >= 85) return 'Excellent';
  if (score >= 80) return 'Very Good · Specialty';
  return 'Below Specialty';
}

export function getRoastLabel(level: number): string {
  if (level < 20) return 'Light';
  if (level < 40) return 'Medium-Light';
  if (level < 60) return 'Medium';
  if (level < 80) return 'Medium-Dark';
  return 'Dark';
}

export function getIntensityZone(value: number): 'Low' | 'Medium' | 'High' {
  if (value <= 5) return 'Low';
  if (value <= 10) return 'Medium';
  return 'High';
}

export function toggleCataSelection(
  current: string[],
  item: string,
  maxStrict?: number,
): {next: string[]; limitReached: boolean} {
  if (current.includes(item)) {
    return {
      next: current.filter((x) => x !== item),
      limitReached: false,
    };
  }
  if (typeof maxStrict === 'number' && current.length >= maxStrict) {
    return {
      next: current,
      limitReached: true,
    };
  }
  return {
    next: [...current, item],
    limitReached: false,
  };
}

export function countSampleDescriptiveProgress(sample: CoffeeSample): number {
  let filled = 0;
  if (sample.fragrance > 0) filled++;
  if (sample.aroma > 0) filled++;
  if (sample.flavor > 0) filled++;
  if (sample.aftertaste > 0) filled++;
  if (sample.acidity > 0) filled++;
  if (sample.sweetness > 0) filled++;
  if (sample.mouthfeel > 0) filled++;
  return filled;
}

export function countSampleExtrinsicProgress(extrinsic: ExtrinsicData): number {
  let sections = 0;
  if (
    extrinsic.farmingChecks.length > 0 ||
    extrinsic.farmingLexicon.length > 0 ||
    extrinsic.farmingInfo.trim()
  ) {
    sections++;
  }
  if (
    extrinsic.processingChecks.length > 0 ||
    extrinsic.processingLexicon.length > 0 ||
    extrinsic.processingInfo.trim()
  ) {
    sections++;
  }
  if (
    extrinsic.tradingChecks.length > 0 ||
    extrinsic.tradingLexicon.length > 0 ||
    extrinsic.tradingInfo.trim()
  ) {
    sections++;
  }
  if (
    extrinsic.certificationChecks.length > 0 ||
    extrinsic.certificationInfo.trim()
  ) {
    sections++;
  }
  if (extrinsic.otherAwards || extrinsic.otherInfo.trim()) {
    sections++;
  }
  return sections;
}

export function buildSampleContextSummary(sample: CoffeeSample): string {
  const phys = calculatePhysicalSummary(sample.physical);
  const aff = calculateAffectiveScore(sample.affective);
  const lines = [
    `Sample No: ${sample.sampleNo || 'Unnamed'}`,
    `Roast Level: ${getRoastLabel(sample.roastLevel)} (${sample.roastLevel}%)`,
    `Physical: Color=[${sample.physical.colors.join(', ') || 'none'}], Moisture=${sample.physical.moisture || 'n/a'}%, Cat1 Full Defects=${phys.totalCat1}, Cat2 Full Defects=${phys.totalCat2}, Total Green Defects=${phys.totalGreenDefects}`,
    `Descriptive Intensities (0-15): Fragrance=${sample.fragrance}, Aroma=${sample.aroma}, Flavor=${sample.flavor}, Aftertaste=${sample.aftertaste}, Acidity=${sample.acidity}, Sweetness=${sample.sweetness}, Mouthfeel=${sample.mouthfeel}`,
    `Descriptive Descriptors: F&A=[${[...sample.faCata, ...sample.faLexicon].join(', ')}], Flavor=[${[...sample.mainTastes, ...sample.flCata, ...sample.flLexicon].join(', ')}], Acidity=[${sample.acidityLexicon.join(', ')}], Sweetness=[${sample.sweetnessLexicon.join(', ')}], Mouthfeel=[${[...sample.mouthfeelCata, ...sample.mouthfeelLexicon].join(', ')}]`,
    `Affective: ${aff.complete && aff.score !== null ? `Final CVA Score=${aff.score.toFixed(2)} (${getScoreTier(aff.score)})` : `${aff.ratedCount}/8 attributes rated`}, Non-Uniform=${sample.affective.nonUniformCups}, Defective=${sample.affective.defectiveCups}, Defects=[${sample.affective.defectTypes.join(', ')}]`,
    `Extrinsic: Farming=[${[...sample.extrinsic.farmingLexicon, sample.extrinsic.farmingInfo].filter(Boolean).join('; ')}], Processing=[${[...sample.extrinsic.processingLexicon, sample.extrinsic.processingInfo].filter(Boolean).join('; ')}], Certifications=[${sample.extrinsic.certificationChecks.join(', ')}]`,
  ];
  return lines.join('\n');
}

const VALID_TABS: FormTab[] = ['physical', 'descriptive', 'affective', 'extrinsic'];

export function parseAndValidateSession(raw: string): SessionState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    if (!parsed || !Array.isArray(parsed.samples) || parsed.samples.length === 0) {
      return null;
    }

    const sanitizedSamples: CoffeeSample[] = parsed.samples.map((s, idx) => {
      const base = createEmptySample(idx + 1);
      const physBase = createEmptyPhysical();
      const affBase = createEmptyAffective();
      const extBase = createEmptyExtrinsic();
      const rawPhys = s?.physical;
      const rawAff = s?.affective;
      const rawExt = s?.extrinsic;

      return {
        ...base,
        ...s,
        id: typeof s?.id === 'string' && s.id ? s.id : base.id,
        sampleNo: typeof s?.sampleNo === 'string' ? s.sampleNo : base.sampleNo,
        roastLevel:
          typeof s?.roastLevel === 'number'
            ? Math.max(0, Math.min(100, s.roastLevel))
            : base.roastLevel,
        physical: {
          sampleWeightGrams:
            typeof rawPhys?.sampleWeightGrams === 'number' &&
            rawPhys.sampleWeightGrams > 0
              ? rawPhys.sampleWeightGrams
              : 350,
          colors: Array.isArray(rawPhys?.colors) ? rawPhys.colors : [],
          moisture: typeof rawPhys?.moisture === 'string' ? rawPhys.moisture : '',
          cat1Counts: {...physBase.cat1Counts, ...(rawPhys?.cat1Counts ?? {})},
          cat2Counts: {...physBase.cat2Counts, ...(rawPhys?.cat2Counts ?? {})},
          screenGrams: {
            ...physBase.screenGrams,
            ...(rawPhys?.screenGrams ?? {}),
          },
          notes: typeof rawPhys?.notes === 'string' ? rawPhys.notes : '',
        },
        faCata: Array.isArray(s?.faCata) ? s.faCata : [],
        faLexicon: Array.isArray(s?.faLexicon) ? s.faLexicon : [],
        flCata: Array.isArray(s?.flCata) ? s.flCata : [],
        mainTastes: Array.isArray(s?.mainTastes) ? s.mainTastes.slice(0, 2) : [],
        flLexicon: Array.isArray(s?.flLexicon) ? s.flLexicon : [],
        acidityLexicon: Array.isArray(s?.acidityLexicon) ? s.acidityLexicon : [],
        sweetnessLexicon: Array.isArray(s?.sweetnessLexicon)
          ? s.sweetnessLexicon
          : [],
        mouthfeelCata: Array.isArray(s?.mouthfeelCata) ? s.mouthfeelCata : [],
        mouthfeelLexicon: Array.isArray(s?.mouthfeelLexicon)
          ? s.mouthfeelLexicon
          : [],
        otherDescriptiveNotes:
          typeof s?.otherDescriptiveNotes === 'string'
            ? s.otherDescriptiveNotes
            : '',
        affective: {
          scores: {...affBase.scores, ...(rawAff?.scores ?? {})},
          notes: {...affBase.notes, ...(rawAff?.notes ?? {})},
          lexicon: {...affBase.lexicon, ...(rawAff?.lexicon ?? {})},
          nonUniformCups:
            typeof rawAff?.nonUniformCups === 'number'
              ? Math.max(0, Math.min(5, rawAff.nonUniformCups))
              : 0,
          defectiveCups:
            typeof rawAff?.defectiveCups === 'number'
              ? Math.max(0, Math.min(5, rawAff.defectiveCups))
              : 0,
          defectTypes: Array.isArray(rawAff?.defectTypes)
            ? rawAff.defectTypes
            : [],
          generalNotes:
            typeof rawAff?.generalNotes === 'string' ? rawAff.generalNotes : '',
        },
        extrinsic: {
          farmingChecks: Array.isArray(rawExt?.farmingChecks)
            ? rawExt.farmingChecks
            : extBase.farmingChecks,
          farmingLexicon: Array.isArray(rawExt?.farmingLexicon)
            ? rawExt.farmingLexicon
            : extBase.farmingLexicon,
          farmingInfo:
            typeof rawExt?.farmingInfo === 'string' ? rawExt.farmingInfo : '',
          processingChecks: Array.isArray(rawExt?.processingChecks)
            ? rawExt.processingChecks
            : extBase.processingChecks,
          processingLexicon: Array.isArray(rawExt?.processingLexicon)
            ? rawExt.processingLexicon
            : extBase.processingLexicon,
          processingInfo:
            typeof rawExt?.processingInfo === 'string'
              ? rawExt.processingInfo
              : '',
          tradingChecks: Array.isArray(rawExt?.tradingChecks)
            ? rawExt.tradingChecks
            : extBase.tradingChecks,
          tradingLexicon: Array.isArray(rawExt?.tradingLexicon)
            ? rawExt.tradingLexicon
            : extBase.tradingLexicon,
          tradingInfo:
            typeof rawExt?.tradingInfo === 'string' ? rawExt.tradingInfo : '',
          certificationChecks: Array.isArray(rawExt?.certificationChecks)
            ? rawExt.certificationChecks
            : extBase.certificationChecks,
          certificationInfo:
            typeof rawExt?.certificationInfo === 'string'
              ? rawExt.certificationInfo
              : '',
          otherAwards: Boolean(rawExt?.otherAwards),
          otherInfo:
            typeof rawExt?.otherInfo === 'string' ? rawExt.otherInfo : '',
        },
      };
    });

    const activeSampleIndex =
      typeof parsed.activeSampleIndex === 'number' &&
      parsed.activeSampleIndex >= 0 &&
      parsed.activeSampleIndex < sanitizedSamples.length
        ? parsed.activeSampleIndex
        : 0;

    const activeTab: FormTab = VALID_TABS.includes(parsed.activeTab as FormTab)
      ? (parsed.activeTab as FormTab)
      : 'physical';

    return {
      assessorName:
        typeof parsed.assessorName === 'string' ? parsed.assessorName : '',
      date: typeof parsed.date === 'string' && parsed.date ? parsed.date : todayISO(),
      purpose: typeof parsed.purpose === 'string' ? parsed.purpose : '',
      activeTab,
      activeSampleIndex,
      samples: sanitizedSamples,
    };
  } catch {
    return null;
  }
}
