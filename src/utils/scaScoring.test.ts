import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateAffectiveScore,
  calculatePhysicalSummary,
  createEmptyAffective,
  createEmptyPhysical,
  createInitialSession,
  getIntensityZone,
  getRoastLabel,
  getScoreTier,
  parseAndValidateSession,
  toggleCataSelection,
} from './scaScoring';

test('SCA CVA Affective score calculates exact official boundary values', () => {
  const maxAff = createEmptyAffective();
  for (const key of Object.keys(maxAff.scores) as Array<keyof typeof maxAff.scores>) {
    maxAff.scores[key] = 9;
  }
  const maxRes = calculateAffectiveScore(maxAff);
  assert.equal(maxRes.complete, true);
  assert.equal(maxRes.score, 100);
  assert.equal(getScoreTier(maxRes.score), 'Outstanding');

  const minAff = createEmptyAffective();
  for (const key of Object.keys(minAff.scores) as Array<keyof typeof minAff.scores>) {
    minAff.scores[key] = 1;
  }
  const minRes = calculateAffectiveScore(minAff);
  assert.equal(minRes.complete, true);
  assert.equal(minRes.score, 58);
  assert.equal(getScoreTier(minRes.score), 'Below Specialty');

  const midAff = createEmptyAffective();
  for (const key of Object.keys(midAff.scores) as Array<keyof typeof midAff.scores>) {
    midAff.scores[key] = 6;
  }
  const midRes = calculateAffectiveScore(midAff);
  assert.equal(midRes.complete, true);
  assert.equal(midRes.score, 84.25);
  assert.equal(getScoreTier(midRes.score), 'Very Good · Specialty');
});

test('SCA CVA Affective score applies cup deductions and rounds to nearest 0.25', () => {
  const aff = createEmptyAffective();
  aff.scores = {
    fragrance: 7,
    aroma: 7,
    flavor: 8,
    aftertaste: 7,
    acidity: 8,
    sweetness: 7,
    mouthfeel: 7,
    overall: 8,
  };
  const cleanRes = calculateAffectiveScore(aff);
  assert.equal(cleanRes.score, 91.5);

  aff.nonUniformCups = 1;
  aff.defectiveCups = 1;
  const penRes = calculateAffectiveScore(aff);
  assert.equal(penRes.deductions, 6);
  assert.equal(penRes.score, 85.5);
  assert.equal(getScoreTier(penRes.score), 'Excellent');
});

test('Physical Form calculates Category 1 & Category 2 full defects and screen size percentages', () => {
  const phys = createEmptyPhysical();
  // 5 severe insect damage (5:1) = 1.00 Cat 1 full defect
  phys.cat1Counts.severeInsectDamage = 5;
  // 3 partial black (3:1) = 1.00, 5 parchment (5:1) = 1.00, 10 slight insect (10:1) = 1.00 -> total Cat 2 = 3.00
  phys.cat2Counts.partialBlack = 3;
  phys.cat2Counts.parchment = 5;
  phys.cat2Counts.slightInsectDamage = 10;
  // Screen distribution out of 350g: 175g = 50.0%, 87.5g = 25.0%
  phys.screenGrams['#17'] = '175';
  phys.screenGrams['#16'] = '87.5';

  const summary = calculatePhysicalSummary(phys);
  assert.equal(summary.cat1FullDefects.severeInsectDamage, 1);
  assert.equal(summary.totalCat1, 1);
  assert.equal(summary.totalCat2, 3);
  assert.equal(summary.totalGreenDefects, 4);
  assert.equal(summary.specialtyGradePass, false); // Cat 1 > 0
  assert.equal(summary.screenPercentages['#17'], 50);
  assert.equal(summary.screenPercentages['#16'], 25);
  assert.equal(summary.totalWeighedGrams, 262.5);
  assert.equal(summary.totalScreenPct, 75);

  // Zero Cat 1 and <= 5 Cat 2 passes SCA Specialty Green threshold
  phys.cat1Counts.severeInsectDamage = 0;
  const passSummary = calculatePhysicalSummary(phys);
  assert.equal(passSummary.specialtyGradePass, true);
});

test('Incomplete Affective rating returns complete: false and null score', () => {
  const aff = createEmptyAffective();
  aff.scores.fragrance = 7;
  aff.scores.aroma = 8;
  const res = calculateAffectiveScore(aff);
  assert.equal(res.ratedCount, 2);
  assert.equal(res.complete, false);
  assert.equal(res.score, null);
  assert.equal(getScoreTier(res.score), 'Incomplete');
});

test('Main Tastes CATA selection enforces strict max limit of 2', () => {
  const r1 = toggleCataSelection([], 'Sweet', 2);
  assert.deepEqual(r1.next, ['Sweet']);
  assert.equal(r1.limitReached, false);

  const r2 = toggleCataSelection(r1.next, 'Sour', 2);
  assert.deepEqual(r2.next, ['Sweet', 'Sour']);
  assert.equal(r2.limitReached, false);

  const r3 = toggleCataSelection(r2.next, 'Bitter', 2);
  assert.deepEqual(r3.next, ['Sweet', 'Sour']);
  assert.equal(r3.limitReached, true);

  const r4 = toggleCataSelection(r3.next, 'Sweet', 2);
  assert.deepEqual(r4.next, ['Sour']);
  assert.equal(r4.limitReached, false);
});

test('Roast level and intensity zone classifiers work across thresholds', () => {
  assert.equal(getRoastLabel(10), 'Light');
  assert.equal(getRoastLabel(30), 'Medium-Light');
  assert.equal(getRoastLabel(50), 'Medium');
  assert.equal(getRoastLabel(70), 'Medium-Dark');
  assert.equal(getRoastLabel(90), 'Dark');

  assert.equal(getIntensityZone(0), 'Low');
  assert.equal(getIntensityZone(5), 'Low');
  assert.equal(getIntensityZone(7.5), 'Medium');
  assert.equal(getIntensityZone(12.5), 'High');
});

test('parseAndValidateSession rejects invalid JSON and migrates legacy 2-form sessions safely', () => {
  assert.equal(parseAndValidateSession('not-json'), null);
  assert.equal(parseAndValidateSession('{"samples":[]}'), null);

  // Legacy 2-form sample without physical or extrinsic properties
  const legacyPayload = {
    assessorName: 'Alex Chen',
    date: '2026-11-26',
    purpose: 'Roast QC',
    activeTab: 'descriptive',
    activeSampleIndex: 0,
    samples: [
      {
        id: 'legacy-1',
        sampleNo: 'LEGACY-01',
        roastLevel: 50,
        fragrance: 8,
        mainTastes: ['Sweet', 'Sour', 'Bitter'],
      },
    ],
  };

  const restored = parseAndValidateSession(JSON.stringify(legacyPayload));
  assert.ok(restored);
  assert.equal(restored.assessorName, 'Alex Chen');
  assert.deepEqual(restored.samples[0].mainTastes, ['Sweet', 'Sour']);
  assert.equal(restored.samples[0].physical.sampleWeightGrams, 350);
  assert.deepEqual(restored.samples[0].extrinsic.farmingChecks, []);

  // Fresh initial session defaults cleanly
  const initial = createInitialSession();
  assert.equal(initial.samples.length, 1);
  assert.equal(initial.samples[0].physical.sampleWeightGrams, 350);
});
