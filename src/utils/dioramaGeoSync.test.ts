import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cameraDistanceToMapZoom,
  computeCameraHeadingDeg,
  computeCameraTiltDeg,
  formatCompassReading,
  getCardinalDirection,
  latLngToWorldXZ,
  worldXZToLatLng,
} from './dioramaGeoSync';

test('worldXZToLatLng and latLngToWorldXZ form an accurate geographic round-trip', () => {
  const coords = { lat: 48.1848, lng: 16.3122 }; // Schloss Schönbrunn
  const xz = latLngToWorldXZ(coords.lat, coords.lng);
  const back = worldXZToLatLng(xz.x, xz.z);
  assert.ok(Math.abs(back.lat - coords.lat) < 1e-6);
  assert.ok(Math.abs(back.lng - coords.lng) < 1e-6);
  assert.ok(xz.x < -30 && xz.z > 20);
});

test('computeCameraHeadingDeg maps -Z North = 0°, +X East = 90°, +Z South = 180°, -X West = 270°', () => {
  assert.equal(Math.round(computeCameraHeadingDeg(4, 30, 4, -2)), 0);
  assert.equal(Math.round(computeCameraHeadingDeg(-20, 0, 10, 0)), 90);
  assert.equal(Math.round(computeCameraHeadingDeg(4, -30, 4, 10)), 180);
  assert.equal(Math.round(computeCameraHeadingDeg(30, 0, -10, 0)), 270);
});

test('computeCameraTiltDeg reports 0° top-down and 45° equal distance/height', () => {
  assert.equal(Math.round(computeCameraTiltDeg(50, 0, 0)), 0);
  assert.equal(Math.round(computeCameraTiltDeg(30, 0, 30)), 45);
});

test('getCardinalDirection and formatCompassReading format bearings cleanly', () => {
  assert.equal(getCardinalDirection(0), 'N');
  assert.equal(getCardinalDirection(358), 'N');
  assert.equal(getCardinalDirection(45), 'NE');
  assert.equal(getCardinalDirection(225), 'SW');
  assert.equal(formatCompassReading(0), '000° N');
  assert.equal(formatCompassReading(90), '090° E');
  assert.equal(formatCompassReading(315), '315° NW');
});

test('cameraDistanceToMapZoom decreases monotonically within safe Vienna bounds', () => {
  const zClose = cameraDistanceToMapZoom(18, 800);
  const zMid = cameraDistanceToMapZoom(44, 800);
  const zFar = cameraDistanceToMapZoom(120, 800);
  assert.ok(zClose > zMid && zMid > zFar);
  assert.ok(zClose <= 16.2 && zFar >= 11.4);
});
