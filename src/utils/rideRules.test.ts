import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatRideDistance,
  getActiveRideStop,
  getAutoVehicleForEra,
  getBuildingById,
  getDefaultVehicleForRide,
  getRideById,
  getVisibleBuildingsForEra,
  getVisibleStreetsForEra,
  resolveRideVehicle,
  RIDE_SPEED_OPTIONS,
  RIDE_VEHICLE_OPTIONS,
  sampleWorldPathXZ,
  splitPathAtFraction,
} from './rideRules';

test('getActiveRideStop advances smoothly through stops from 0 to 1', () => {
  const ride = getRideById('imperial_schonbrunn');
  assert.ok(ride);
  assert.equal(getActiveRideStop(ride, 0).index, 0);
  assert.equal(getActiveRideStop(ride, 0.4).index, 1);
  assert.equal(getActiveRideStop(ride, 0.85).index, 2);
  assert.equal(getActiveRideStop(ride, 1).index, ride.stops.length - 1);
});

test('splitPathAtFraction cleanly partitions ride trail at midpoint', () => {
  const path = [
    { lat: 48.20, lng: 16.30 },
    { lat: 48.20, lng: 16.35 },
    { lat: 48.20, lng: 16.40 },
  ];
  const { completed, remaining } = splitPathAtFraction(path, 0.5);
  assert.ok(completed.length >= 2);
  assert.ok(remaining.length >= 2);
  const lastCompleted = completed[completed.length - 1];
  const firstRemaining = remaining[0];
  assert.ok(Math.abs(lastCompleted.lng - 16.35) < 0.001);
  assert.ok(Math.abs(firstRemaining.lng - 16.35) < 0.001);
});

test('era filters reveal antique streets and buildings historically', () => {
  const romanStreets = getVisibleStreetsForEra('100').map((s) => s.id);
  assert.ok(romanStreets.includes('graben'));
  assert.ok(romanStreets.includes('marc_aurel'));
  assert.equal(romanStreets.includes('ringstrasse'), false);

  const baroqueBuildings = getVisibleBuildingsForEra('1745').map((b) => b.id);
  assert.ok(baroqueBuildings.includes('b_schonbrunn'));
  assert.ok(baroqueBuildings.includes('b_karlskirche'));
  assert.equal(baroqueBuildings.includes('b_opera'), false);

  const modernBuildings = getVisibleBuildingsForEra('2026').map((b) => b.id);
  assert.ok(modernBuildings.includes('b_dc_tower'));
});

test('era vehicle auto-progression runs 100 CE horse to modern electric car with manual override', () => {
  assert.deepEqual(
    RIDE_VEHICLE_OPTIONS.map((v) => v.id),
    ['horse', 'carriage', 'tram', 'ev'],
  );
  assert.equal(getAutoVehicleForEra('100'), 'horse');
  assert.equal(getAutoVehicleForEra('180'), 'carriage');
  assert.equal(getAutoVehicleForEra('1745'), 'carriage');
  assert.equal(getAutoVehicleForEra('1870'), 'tram');
  assert.equal(getAutoVehicleForEra('2026'), 'ev');

  assert.equal(resolveRideVehicle(true, 'ev', '100'), 'horse');
  assert.equal(resolveRideVehicle(false, 'ev', '100'), 'ev');
});

test('building lookup, speed options, vehicles, and world path sampling behave as expected', () => {
  const b = getBuildingById('b_schonbrunn');
  assert.ok(b);
  assert.match(b.builtBy, /Maria Theresa/i);
  assert.equal(formatRideDistance(450), '450 m');
  assert.equal(formatRideDistance(5234), '5.23 km');

  assert.deepEqual(
    RIDE_SPEED_OPTIONS.map((o) => o.value),
    [0.5, 1, 2, 4],
  );

  const horseRide = getRideById('roman_frontier');
  const carriageRide = getRideById('imperial_schonbrunn');
  const tramRide = getRideById('ringstrasse_grand');
  const evRide = getRideById('modern_danube_drive');
  assert.ok(horseRide && carriageRide && tramRide && evRide);
  assert.equal(getDefaultVehicleForRide(horseRide), 'horse');
  assert.equal(getDefaultVehicleForRide(carriageRide), 'carriage');
  assert.equal(getDefaultVehicleForRide(tramRide), 'tram');
  assert.equal(getDefaultVehicleForRide(evRide), 'ev');

  const wStart = sampleWorldPathXZ(evRide.path, 0);
  const wEnd = sampleWorldPathXZ(evRide.path, 1);
  assert.ok(Math.hypot(wEnd.x - wStart.x, wEnd.z - wStart.z) > 10);
});
