import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cameraDistanceToMapZoom,
  computeCameraHeadingDeg,
  computeCameraPositionFromOrbit,
  computeCameraTiltDeg,
  computeCompassDialAngleDeg,
  formatCompassReading,
  getCardinalDirection,
  latLngToWorldXZ,
  shortestAngleDeltaDeg,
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

test('computeCameraPositionFromOrbit round-trips heading, tilt, and distance across all quadrants', () => {
  for (const heading of [0, 45, 90, 135, 180, 225, 270, 315]) {
    const tilt = 38;
    const dist = 95;
    const [cx, cy, cz] = computeCameraPositionFromOrbit(4, 1.2, -1, dist, heading, tilt);
    const outHeading = computeCameraHeadingDeg(cx, cz, 4, -1);
    const horiz = Math.hypot(cx - 4, cz + 1);
    const outTilt = computeCameraTiltDeg(cy, 1.2, horiz);
    const outDist = Math.hypot(cx - 4, cy - 1.2, cz + 1);
    assert.ok(Math.abs(shortestAngleDeltaDeg(outHeading, heading)) < 1e-6);
    assert.ok(Math.abs(outTilt - tilt) < 1e-6);
    assert.ok(Math.abs(outDist - dist) < 1e-6);
  }
});

test('shortestAngleDeltaDeg wraps cleanly across the 0/360 seam', () => {
  assert.equal(shortestAngleDeltaDeg(350, 10), 20);
  assert.equal(shortestAngleDeltaDeg(10, 350), -20);
  assert.equal(Math.abs(shortestAngleDeltaDeg(90, 270)), 180);
});

test('computeCompassDialAngleDeg maps 12/3/6/9 oclock pointer coordinates to N/E/S/W', () => {
  assert.equal(Math.round(computeCompassDialAngleDeg(100, 60, 100, 100)), 0);
  assert.equal(Math.round(computeCompassDialAngleDeg(140, 100, 100, 100)), 90);
  assert.equal(Math.round(computeCompassDialAngleDeg(100, 140, 100, 100)), 180);
  assert.equal(Math.round(computeCompassDialAngleDeg(60, 100, 100, 100)), 270);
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

test('cameraDistanceToMapZoom decreases monotonically across wide Vienna basin zoom-out bounds', () => {
  const zClose = cameraDistanceToMapZoom(18, 800);
  const zMid = cameraDistanceToMapZoom(44, 800);
  const zWide = cameraDistanceToMapZoom(240, 800);
  const zMaxOut = cameraDistanceToMapZoom(500, 800);
  assert.ok(zClose > zMid && zMid > zWide && zWide > zMaxOut);
  assert.ok(zClose <= 17.2 && zMaxOut >= 10.2);
});
