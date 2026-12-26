import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeBearingDeg,
  formatCoordinates,
  getBoundsForPoints,
  haversineDistanceMeters,
  polygonAreaHectares,
  polylineLengthMeters,
  samplePolylineAtFraction,
} from './geoMath';

test('formatCoordinates formats northern and eastern Vienna coordinates accurately', () => {
  assert.equal(formatCoordinates(48.2085, 16.3731), '48.2085° N, 16.3731° E');
  assert.equal(formatCoordinates(-33.8688, -70.6693, 2), '33.87° S, 70.67° W');
});

test('haversineDistanceMeters matches real distance between St. Stephen’s and Schönbrunn (~5.2 km)', () => {
  const stephansdom = { lat: 48.2085, lng: 16.3731 };
  const schonbrunn = { lat: 48.1848, lng: 16.3122 };
  const dist = haversineDistanceMeters(stephansdom, schonbrunn);
  assert.ok(dist > 4900 && dist < 5600, `Expected ~5.2 km, got ${dist} m`);
});

test('polylineLengthMeters accumulates consecutive segments accurately', () => {
  const line = [
    { lat: 48.2065, lng: 16.3652 },
    { lat: 48.1982, lng: 16.352 },
    { lat: 48.1848, lng: 16.3122 },
  ];
  const expected =
    haversineDistanceMeters(line[0], line[1]) +
    haversineDistanceMeters(line[1], line[2]);
  assert.ok(Math.abs(polylineLengthMeters(line) - expected) < 0.001);
});

test('computeBearingDeg returns ~0° north and ~90° east', () => {
  const bearingNorth = computeBearingDeg(
    { lat: 48.20, lng: 16.37 },
    { lat: 48.21, lng: 16.37 },
  );
  const bearingEast = computeBearingDeg(
    { lat: 48.20, lng: 16.37 },
    { lat: 48.20, lng: 16.38 },
  );
  assert.ok(bearingNorth < 0.5 || bearingNorth > 359.5);
  assert.ok(Math.abs(bearingEast - 90) < 0.5);
});

test('samplePolylineAtFraction handles midpoint, loop wrap, and pingPong reversal', () => {
  const path = [
    { lat: 48.20, lng: 16.30 },
    { lat: 48.20, lng: 16.40 },
  ];
  const mid = samplePolylineAtFraction(path, 0.5);
  assert.ok(Math.abs(mid.position.lng - 16.35) < 0.0005);
  assert.ok(Math.abs(mid.headingDeg - 90) < 0.5);

  const wrapped = samplePolylineAtFraction(path, 1.25, { loop: true });
  assert.ok(Math.abs(wrapped.position.lng - 16.325) < 0.0005);

  const bouncing = samplePolylineAtFraction(path, 1.25, { pingPong: true });
  assert.ok(Math.abs(bouncing.position.lng - 16.375) < 0.0005);
  assert.ok(Math.abs(bouncing.headingDeg - 270) < 0.5);
});

test('polygonAreaHectares estimates Roman Vindobona castrum footprint close to 18.5 ha', () => {
  const castrum = [
    { lat: 48.2133, lng: 16.3679 },
    { lat: 48.2130, lng: 16.3750 },
    { lat: 48.2096, lng: 16.3742 },
    { lat: 48.2098, lng: 16.3690 },
  ];
  const ha = polygonAreaHectares(castrum);
  assert.ok(ha > 14 && ha < 24, `Expected ~18.5 ha, got ${ha.toFixed(2)} ha`);
});

test('getBoundsForPoints returns tight enclosing box', () => {
  const bounds = getBoundsForPoints([
    { lat: 48.18, lng: 16.31 },
    { lat: 48.25, lng: 16.41 },
    { lat: 48.21, lng: 16.37 },
  ]);
  assert.deepEqual(bounds, {
    north: 48.25,
    south: 48.18,
    east: 16.41,
    west: 16.31,
  });
});
