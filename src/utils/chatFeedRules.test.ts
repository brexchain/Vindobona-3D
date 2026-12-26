import assert from 'node:assert/strict';
import test from 'node:test';
import { getRideById } from './rideRules';
import {
  appendUniqueChatMessages,
  buildEraChatMessages,
  buildEraSecondaryFactMessage,
  buildRideStopChatMessage,
} from './chatFeedRules';

test('buildEraChatMessages produces story, Schönbrunn, and Habsburg/Republic dispatches', () => {
  const roman = buildEraChatMessages('180');
  assert.equal(roman.length, 2);
  assert.match(roman[0].subnote ?? '', /Marcus Aurelius/i);

  const baroque = buildEraChatMessages('1745');
  assert.equal(baroque.length, 2);
  assert.equal(baroque[1].kind, 'schonbrunn');
  assert.equal(baroque[1].actionBuildingId, 'b_schonbrunn');

  const republic = buildEraChatMessages('2026');
  assert.equal(republic[1].kind, 'habsburg');
  assert.match(republic[1].title, /1955|State Treaty|Republic/i);

  const extra = buildEraSecondaryFactMessage('1870');
  assert.ok(extra);
  assert.equal(extra.kind, 'fact');
});

test('buildRideStopChatMessage includes street etymology, 4-vehicle labels, and building link', () => {
  const ride = getRideById('imperial_schonbrunn');
  assert.ok(ride);
  const stop = ride.stops[2];
  const msg = buildRideStopChatMessage(ride, 2, stop, 'carriage');
  assert.match(msg.kicker, /Horse Carriage/);
  assert.match(msg.subnote ?? '', /Schöner Brunnen/i);
  assert.equal(msg.actionBuildingId, 'b_schonbrunn');

  const horseMsg = buildRideStopChatMessage(ride, 0, stop, 'horse');
  assert.match(horseMsg.kicker, /Mounted Horse/);

  const evMsg = buildRideStopChatMessage(ride, 0, stop, 'ev');
  assert.match(evMsg.kicker, /Electric Car/);
});

test('appendUniqueChatMessages deduplicates IDs and caps feed length', () => {
  const initial = buildEraChatMessages('100');
  const duped = appendUniqueChatMessages(initial, initial, 20);
  assert.equal(duped.length, initial.length);

  const extra = buildEraChatMessages('1150');
  const combined = appendUniqueChatMessages(duped, extra, 3);
  assert.equal(combined.length, 3);
  assert.equal(combined[2].id, extra[1].id);
});
