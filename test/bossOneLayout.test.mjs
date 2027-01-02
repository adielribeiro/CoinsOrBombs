import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_ONE_COLUMNS, BOSS_ONE_FLIGHT_MS } from '../src/game/bossOne.js';
import { BASE_TILE_WIDTH, BASE_TILE_HEIGHT } from '../src/game/config.js';
import {
  BOSS_ISO_ROWS, BOSS_ISO_ROW_COUNT, BOSS_ISO_WIDTH, BOSS_ISO_HEIGHT,
  bossIsoPoint, bossIsoPlacement, bossIsoGroundFrame, bossIsoFlightPoint
} from '../src/game/bossOneLayout.js';

test('arena B/C/C1/B1 shares the exact cave isometric axes', () => {
  const start = bossIsoPoint(0, BOSS_ISO_ROWS.switches);
  const next = bossIsoPoint(1, BOSS_ISO_ROWS.switches);
  assert.equal(next.x - start.x, -BASE_TILE_WIDTH / 2);
  assert.equal(next.y - start.y, BASE_TILE_HEIGHT / 2);
  const rack = bossIsoPoint(0, BOSS_ISO_ROWS.rack);
  assert.equal(rack.x - start.x, BASE_TILE_WIDTH / 2);
  assert.equal(rack.y - start.y, BASE_TILE_HEIGHT / 2);
  const first = bossIsoPoint(0, BOSS_ISO_ROWS.enemy);
  const last = bossIsoPoint(BOSS_ONE_COLUMNS - 1, BOSS_ISO_ROWS.enemy);
  assert.equal(last.x - first.x, -(BOSS_ONE_COLUMNS - 1) * BASE_TILE_WIDTH / 2);
  assert.ok(first.x > rack.x && rack.x > start.x, 'bombas à esquerda e guardião à direita');
  assert.ok(Math.abs(last.y - first.y - (BOSS_ONE_COLUMNS - 1) * BASE_TILE_HEIGHT / 2) < 1e-9);
});

test('all 54 ground diamonds fit inside the responsive board and use distinct atlas frames', () => {
  const frames = new Set();
  for(let row = 0; row < BOSS_ISO_ROW_COUNT; row++) {
    for(let col = 0; col < BOSS_ONE_COLUMNS; col++) {
      const {x,y} = bossIsoPoint(col,row);
      assert.ok(x - BASE_TILE_WIDTH/2 >= 0 && x + BASE_TILE_WIDTH/2 <= BOSS_ISO_WIDTH);
      assert.ok(y - BASE_TILE_HEIGHT/2 >= 0 && y + BASE_TILE_HEIGHT/2 <= BOSS_ISO_HEIGHT);
      frames.add(bossIsoGroundFrame(col,row));
    }
  }
  assert.equal(frames.size, BOSS_ONE_COLUMNS * BOSS_ISO_ROW_COUNT);
});

test('each bomb travels in its own column and ends at the matching impact cell', () => {
  for(let col = 0; col < BOSS_ONE_COLUMNS; col++) {
    const start = bossIsoFlightPoint(col,0);
    const end = bossIsoFlightPoint(col,BOSS_ONE_FLIGHT_MS);
    const mid = bossIsoFlightPoint(col,BOSS_ONE_FLIGHT_MS/2);
    assert.deepEqual(start, bossIsoPlacement(col,BOSS_ISO_ROWS.rack,BASE_TILE_HEIGHT*.38));
    assert.equal(end.left,bossIsoPlacement(col,BOSS_ISO_ROWS.impacts).left);
    assert.ok(Math.abs(parseFloat(end.top)-parseFloat(bossIsoPlacement(col,BOSS_ISO_ROWS.impacts,BASE_TILE_HEIGHT*.38).top)) < 1e-9);
    assert.ok(parseFloat(mid.left) > parseFloat(start.left) && parseFloat(mid.left) < parseFloat(end.left));
  }
});
