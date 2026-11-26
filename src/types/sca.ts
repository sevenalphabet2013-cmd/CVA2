export type FormTab = 'physical' | 'descriptive' | 'affective' | 'extrinsic';

export type ExportMode =
  | 'all'
  | 'combined'
  | 'physical'
  | 'descriptive'
  | 'affective'
  | 'extrinsic';

export type AffectiveAttributeKey =
  | 'fragrance'
  | 'aroma'
  | 'flavor'
  | 'aftertaste'
  | 'acidity'
  | 'sweetness'
  | 'mouthfeel'
  | 'overall';

export type DescriptiveIntensityKey =
  | 'fragrance'
  | 'aroma'
  | 'flavor'
  | 'aftertaste'
  | 'acidity'
  | 'sweetness'
  | 'mouthfeel';

export type LexiconDomain =
  | 'aromaFlavor'
  | 'acidity'
  | 'sweetness'
  | 'mouthfeel'
  | 'affective'
  | 'farming'
  | 'processing'
  | 'trading';

export type Cat1DefectKey =
  | 'fullBlack'
  | 'fullSour'
  | 'driedCherry'
  | 'fungusDamage'
  | 'foreignMatter'
  | 'severeInsectDamage';

export type Cat2DefectKey =
  | 'partialBlack'
  | 'partialSour'
  | 'parchment'
  | 'floater'
  | 'immatureUnripe'
  | 'withered'
  | 'shell'
  | 'brokenChippedCut'
  | 'hullHusk'
  | 'slightInsectDamage';

export type ScreenSizeKey =
  | '#10'
  | '#11'
  | '#12'
  | '#13'
  | '#14'
  | '#15'
  | '#16'
  | '#17'
  | '#18'
  | '#19'
  | '#20'
  | '#21'
  | '#22'
  | '#23';

export interface DefectDefinition<K extends string> {
  key: K;
  label: string;
  ratio: number;
  ratioLabel: string;
}

export interface CataGroup {
  col: 1 | 2;
  parent: string;
  children: string[];
}

export interface LexiconCategory {
  group: string;
  items: string[];
}

export interface AffectiveAttributeMeta {
  key: AffectiveAttributeKey;
  label: string;
  descriptiveRef: DescriptiveIntensityKey | null;
}

export interface PhysicalData {
  sampleWeightGrams: number;
  colors: string[];
  moisture: string;
  cat1Counts: Record<Cat1DefectKey, number>;
  cat2Counts: Record<Cat2DefectKey, number>;
  screenGrams: Record<ScreenSizeKey, string>;
  notes: string;
}

export interface AffectiveData {
  scores: Record<AffectiveAttributeKey, number | null>;
  notes: Record<AffectiveAttributeKey, string>;
  lexicon: Record<AffectiveAttributeKey, string[]>;
  nonUniformCups: number;
  defectiveCups: number;
  defectTypes: string[];
  generalNotes: string;
}

export interface ExtrinsicData {
  farmingChecks: string[];
  farmingLexicon: string[];
  farmingInfo: string;
  processingChecks: string[];
  processingLexicon: string[];
  processingInfo: string;
  tradingChecks: string[];
  tradingLexicon: string[];
  tradingInfo: string;
  certificationChecks: string[];
  certificationInfo: string;
  otherAwards: boolean;
  otherInfo: string;
}

export interface CoffeeSample {
  id: string;
  sampleNo: string;
  roastLevel: number;
  // Form 1: Physical
  physical: PhysicalData;
  // Form 2: Descriptive
  fragrance: number;
  aroma: number;
  faCata: string[];
  faLexicon: string[];
  faNotes: string;
  flavor: number;
  aftertaste: number;
  flCata: string[];
  mainTastes: string[];
  flLexicon: string[];
  flNotes: string;
  acidity: number;
  acidityLexicon: string[];
  acidityNotes: string;
  sweetness: number;
  sweetnessLexicon: string[];
  sweetnessNotes: string;
  mouthfeel: number;
  mouthfeelCata: string[];
  mouthfeelLexicon: string[];
  mouthfeelNotes: string;
  otherDescriptiveNotes: string;
  // Form 3: Affective
  affective: AffectiveData;
  // Form 4: Extrinsic
  extrinsic: ExtrinsicData;
}

export interface SessionState {
  assessorName: string;
  date: string;
  purpose: string;
  activeTab: FormTab;
  activeSampleIndex: number;
  samples: CoffeeSample[];
}

export interface AffectiveScoreResult {
  ratedCount: number;
  complete: boolean;
  score: number | null;
  rawSum: number;
  deductions: number;
}

export interface PhysicalSummaryResult {
  cat1FullDefects: Record<Cat1DefectKey, number>;
  cat2FullDefects: Record<Cat2DefectKey, number>;
  totalCat1: number;
  totalCat2: number;
  totalGreenDefects: number;
  specialtyGradePass: boolean;
  screenPercentages: Record<ScreenSizeKey, number>;
  totalWeighedGrams: number;
  totalScreenPct: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}
