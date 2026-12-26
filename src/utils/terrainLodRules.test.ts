import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatTriangleCount,
  getTerrainLodForDistance,
  TERRAIN_LOD_TIERS,
} from './terrainLodRules';

test('TERRAIN_LOD_TIERS decreases triangle density cleanly as camera zooms out', () => {
  assert.equal(TERRAIN_LOD_TIERS.length, 3);
  assert.ok(TERRAIN_LOD_TIERS[0].segments > TERRAIN_LOD_TIERS[1].segments);
  assert.ok(TERRAIN_LOD_TIERS[1].segments > TERRAIN_LOD_TIERS[2].segments);
  assert.equal(TERRAIN_LOD_TIERS[0].triangleCount, 51200);
  assert.equal(TERRAIN_LOD_TIERS[1].triangleCount, 15488);
  assert.equal(TERRAIN_LOD_TIERS[2].triangleCount, 3872);
});

test('getTerrainLodForDistance picks street, district, and basin tiers automatically', () => {
  assert.equal(getTerrainLodForDistance(12).id, 'street');
  assert.equal(getTerrainLodForDistance(47.9).id, 'street');
  assert.equal(getTerrainLodForDistance(48).id, 'district');
  assert.equal(getTerrainLodForDistance(96).id, 'district');
  assert.equal(getTerrainLodForDistance(135).id, 'basin');
  assert.equal(getTerrainLodForDistance(420).id, 'basin');
  assert.equal(getTerrainLodForDistance(-10).id, 'street');
});

test('formatTriangleCount formats compact triangle counts cleanly', () => {
  assert.equal(formatTriangleCount(51200), '51.2k tris');
  assert.equal(formatTriangleCount(15488), '15.5k tris');
  assert.equal(formatTriangleCount(800), '800 tris');
});
