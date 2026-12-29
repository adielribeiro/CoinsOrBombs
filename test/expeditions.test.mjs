import test from 'node:test';
import assert from 'node:assert/strict';
import { getExpeditionProfile, coinChanceForRow } from '../src/game/systems/expeditions.js';
import { generateMap, getBombDensity } from '../src/game/systems/mapGenerator.js';
import { findSafeRoute } from '../src/game/systems/helpers.js';
import { isRelicContent } from '../src/game/progression.js';

test('perfis de expedição alternam durante a campanha e preservam o tutorial', () => {
  assert.equal(getExpeditionProfile(1).id, 'tutorial');
  assert.equal(getExpeditionProfile(2).id, 'tutorial');
  for (let start = 3; start <= 53; start += 10) {
    assert.equal(new Set(Array.from({length: 8}, (_, i) => getExpeditionProfile(start + i).id)).size, 4);
  }
});
test('veios concentram moedas sem alterar a média teórica por linha', () => {
  const vein = getExpeditionProfile(5);
  assert.equal(vein.id, 'vein');
  for (const base of [.12, .3, .48]) {
    for (const height of [7,8,9]) {
      const center = Math.floor(height / 2);
      const values = Array.from({length:height}, (_, row) => coinChanceForRow(base, vein, row, height, center));
      assert.ok(values[center] > values[0]);
      assert.ok(Math.abs(values.reduce((a,b) => a+b,0)/height - base) < 1e-9);
      assert.ok(values.every(chance => chance >= 0 && chance <= 1));
    }
  }
});
test('todas as 60 caves preservam rota, 3 relíquias e orçamento de desafios', () => {
  for (let cave=1; cave<=60; cave++) {
    for (let sample=0; sample<25; sample++) {
      const map = generateMap(cave, 5, .04, 3);
      const tiles = map.tiles.flat();
      const profile = getExpeditionProfile(cave);
      assert.equal(map.expedition, profile.id);
      assert.ok(findSafeRoute(map));
      assert.equal(tiles.filter(tile => isRelicContent(tile.hiddenContent)).length, 3);
      assert.ok(tiles.filter(tile=>tile.environment).length <= profile.challenges);
      assert.ok(tiles.filter(tile=>tile.type !== 'rock').every(tile=>tile.hiddenContent === 'empty'));
      const rockCount = tiles.filter(t=>t.type==='rock' && !t.isHiddenExit).length;
      assert.ok(tiles.filter(t=>t.hiddenContent==='bomb').length <= Math.round(rockCount*getBombDensity(cave,map.biome))+1);
    }
  }
});
