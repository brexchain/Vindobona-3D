import test from 'node:test';
import assert from 'node:assert/strict';
import {
  groundHeightAt,
  isWaterPoint,
  danubeMainZ,
  wienRiverZ,
  donaukanalZ,
} from '../scene/terrain';
import {
  ERA_ORDER,
  getAdjacentEraId,
  getNextTourEraId,
  getFootprintGrowthMultiple,
  getLogFootprintPercent,
  getVisibleLandmarksForEra,
  getRelevantSchonbrunnPhase,
  formatAreaGrowthBadge,
} from './historyRules';

test('terrain river beds sit below ground plateaus', () => {
  const innerCityY = groundHeightAt(4, -2);
  const danubeBedY = groundHeightAt(4, danubeMainZ(4));
  const wienBedY = groundHeightAt(-28, wienRiverZ(-28));
  const kanalBedY = groundHeightAt(4, donaukanalZ(4));

  assert.ok(innerCityY > 0.5, `Expected Inner City above water, got ${innerCityY}`);
  assert.ok(danubeBedY < -1.0, `Expected Danube carved below water, got ${danubeBedY}`);
  assert.ok(wienBedY < -0.5, `Expected Wien River carved, got ${wienBedY}`);
  assert.ok(kanalBedY < -0.8, `Expected Donaukanal carved, got ${kanalBedY}`);
});

test('Gloriette ridge rises cleanly above Schönbrunn palace plateau', () => {
  const palaceY = groundHeightAt(-34, 21);
  const ridgeY = groundHeightAt(-34, 38);
  assert.ok(ridgeY > palaceY + 6, `Expected Gloriette ridge (${ridgeY}) well above palace (${palaceY})`);
});

test('isWaterPoint identifies river centers vs dry village terraces', () => {
  assert.equal(isWaterPoint(4, danubeMainZ(4)), true);
  assert.equal(isWaterPoint(-30, wienRiverZ(-30)), true);
  assert.equal(isWaterPoint(4, -2), false); // First District
  assert.equal(isWaterPoint(-14, 12), false); // Gumpendorf
  assert.equal(isWaterPoint(-42, 10), false); // Penzing
  assert.equal(isWaterPoint(-34, 21), false); // Schönbrunn
});

test('era navigation clamps at edges and wraps in auto tour', () => {
  assert.equal(getAdjacentEraId('100', -1), '100');
  assert.equal(getAdjacentEraId('100', 1), '180');
  assert.equal(getAdjacentEraId('2026', 1), '2026');
  assert.equal(getNextTourEraId('2026'), '100');
  assert.equal(ERA_ORDER.length, 8);
});

test('footprint growth ratios match historical scale accurately', () => {
  assert.equal(getFootprintGrowthMultiple('100'), 1);
  assert.ok(getFootprintGrowthMultiple('2026') > 2200);
  assert.equal(formatAreaGrowthBadge('100'), '1× baseline');
  assert.ok(getLogFootprintPercent(18.5) < getLogFootprintPercent(280));
  assert.ok(getLogFootprintPercent(280) < getLogFootprintPercent(41480));
});

test('landmark visibility grows correctly across centuries', () => {
  const roman = getVisibleLandmarksForEra('100').map((l) => l.id);
  assert.ok(roman.includes('vindobona_core'));
  assert.ok(roman.includes('erdberg'));
  assert.equal(roman.includes('schonbrunn'), false);
  assert.equal(roman.includes('donau_city'), false);

  const baroque = getVisibleLandmarksForEra('1745').map((l) => l.id);
  assert.ok(baroque.includes('schonbrunn'));
  assert.ok(baroque.includes('gloriette'));
  assert.ok(baroque.includes('gumpendorf'));
  assert.ok(baroque.includes('penzing'));
  assert.equal(baroque.includes('donau_city'), false);

  const modern = getVisibleLandmarksForEra('2026').map((l) => l.id);
  assert.ok(modern.includes('donau_city'));
});

test('Schönbrunn phase helper matches each era context', () => {
  assert.equal(getRelevantSchonbrunnPhase('1683').year, '1642–1683');
  assert.equal(getRelevantSchonbrunnPhase('1745').year, '1743–1749');
  assert.equal(getRelevantSchonbrunnPhase('2026').year, '1918–2026');
});
