import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import * as tutorial from '../src/game/tutorial.js';
import * as challenges from '../src/game/challenges.js';
import * as progression from '../src/game/progression.js';
import * as helpers from '../src/game/systems/helpers.js';
import * as config from '../src/game/config.js';
import * as caminho from '../src/game/systems/caminhoSeguro.js';
import { nivelDe, custoDoProximoNivel, comprarMelhoria } from '../src/game/melhorias.js';
import { estadoInicial, PERSISTENTE, criarJogo, gravarEstadoDoJogo, lerJogo } from '../src/game/saves.js';
import { t, createTranslator, LOCALES } from '../src/i18n/index.js';

test('primeira partida oferece o treino sem interromper jogadores existentes ou desenvolvedores', () => {
  const defaults = { seen: false, saves: [], developerMode: false };
  assert.equal(tutorial.shouldOfferTutorial(defaults), true);
  assert.equal(tutorial.shouldOfferTutorial({ ...defaults, seen: true }), false);
  assert.equal(tutorial.shouldOfferTutorial({ ...defaults, saves: [{ dev: false }] }), false);
  assert.equal(tutorial.shouldOfferTutorial({ ...defaults, developerMode: true }), false);
  assert.equal(tutorial.shouldOfferTutorial({ ...defaults, saves: [{ dev: true }] }), true);
});

test('mapa fixo, independente da campanha e com rota sem bombas', () => {
  const map = tutorial.createTutorialMap();
  assert.deepEqual(map, tutorial.createTutorialMap());
  assert.notEqual(map.tiles, tutorial.createTutorialMap().tiles);
  assert.equal(map.tiles[1][1].hiddenContent, 'coin');
  assert.equal(map.tiles.flat().filter(t => t.hiddenContent === 'bomb').length, 2);
  assert.equal(map.tiles.flat().filter(t => progression.isRelicContent(t.hiddenContent)).length, 1);
  assert.equal(map.tiles[1][4].isHiddenExit, true);
  assert.ok(helpers.findSafeRoute(map));
  assert.equal(progression.TOTAL_CAVES, 60);
});

test('etapas guiadas não aceitam ações fora da ordem e não entram no save', () => {
  const s = tutorial.createTutorialState(estadoInicial());
  assert.equal(s.tutorialStep, 'coin');
  assert.equal(s.coins, 0);
  assert.deepEqual(s.utilities, { lifePotion: 1, revealBomb: 1, safePath: 1 });
  assert.equal(PERSISTENTE.includes('tutorialStep'), false);
  assert.equal(tutorial.nextTutorialStep('coin', { utility: 'lifePotion' }), 'coin');
  assert.equal(tutorial.nextTutorialStep('coin', { tile: { col: 2, row: 1 } }), 'coin');
  assert.equal(tutorial.nextTutorialStep('coin', { tile: { col: 1, row: 1 } }), 'bomb');
  assert.equal(tutorial.nextTutorialStep('bomb', { tile: { col: 2, row: 1 } }), 'health');
  assert.equal(tutorial.nextTutorialStep('health', { utility: 'lifePotion' }), 'health');
  assert.equal(tutorial.nextTutorialStep('health', { tile: { col: 3, row: 1 } }), 'health');
  assert.equal(tutorial.nextTutorialStep('health', { confirm: 'other' }), 'health');
  assert.equal(tutorial.nextTutorialStep('health'), 'health');
  assert.equal(tutorial.nextTutorialStep('health', { confirm: 'health' }), 'heal');
  assert.equal(tutorial.nextTutorialStep('heal', { confirm: 'health' }), 'heal');
  assert.equal(tutorial.nextTutorialStep('heal', { utility: 'safePath' }), 'heal');
  assert.equal(tutorial.nextTutorialStep('heal', { utility: 'lifePotion' }), 'reveal');
});

test('o estado do treino não sobrescreve um slot da campanha', () => {
  const memory = new Map();
  const storage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value) };
  const id = criarJogo(storage, 'Campanha', { estado: { ...estadoInicial(), coins: 99 } });
  const before = lerJogo(storage, id);
  const practice = { ...tutorial.createTutorialState(estadoInicial()), coins: 1, relics: 1 };
  assert.equal(gravarEstadoDoJogo(storage, id, practice), false);
  assert.deepEqual(lerJogo(storage, id), before);
});

test('cada etapa possui tradução nos dez idiomas', () => {
  for (const locale of LOCALES) {
    const translate = createTranslator(locale.id);
    assert.ok(!translate('tutorial.useSelected').includes('tutorial.useSelected'), locale.id);
    assert.ok(!translate('tutorial.utilitySource').includes('tutorial.utilitySource'), locale.id);
    for (const step of tutorial.TUTORIAL_LOBBY_STEPS) {
      assert.ok(!translate('tutorial.' + step.key).includes('tutorial.' + step.key), locale.id);
    }
    assert.ok(!translate('tutorial.shopReopen').includes('tutorial.shopReopen'), locale.id);
    for (const step of tutorial.TUTORIAL_STEPS) {
      const key = 'tutorial.' + step.id;
      assert.ok(!translate(key).includes(key), locale.id + ': ' + key);
    }
  }
});

// Executa a lógica real de CaveScene com apenas os objetos gráficos simulados.
const source = (await readFile(new URL('../src/game/scenes/CaveScene.js', import.meta.url), 'utf8'))
  .replace(/^import[\s\S]*?from\s+['"][^'"]+['"];\s*/gm, '').replace(/^export /gm, '');
const events = [];
const CaveScene = vm.runInNewContext(source + '\nCaveScene', {
  ...tutorial, ...challenges, ...progression, ...helpers, ...config, ...caminho, t, nivelDe,
  Phaser: { Scene: class {}, Utils: { Array: { Shuffle: v => v, GetRandom: v => v[0] } } },
  window: { dispatchEvent: event => events.push(event) },
  CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } }
});

function visual() {
  const o = {};
  for (const method of ['setDisplaySize', 'setDepth', 'setStrokeStyle', 'setData', 'setTint', 'destroy', 'setTexture', 'setOrigin']) o[method] = () => o;
  return o;
}

test('tutorial completo: moeda, dano, cura, revelação, rota, relíquia e saída no motor real', () => {
  const scene = new CaveScene();
  scene.metaState = { ...scene.metaState, ...tutorial.createTutorialState(estadoInicial()), bombsRemaining: 2 };
  scene.mapData = tutorial.createTutorialMap();
  for (const tile of scene.mapData.tiles.flat()) tile.floorSprite = visual();
  scene.origin = { x: 0, y: 0 };
  scene.renderMetrics = { tileWidth: 80, tileHeight: 40 };
  scene.add = { image: visual, text: visual, circle: visual };
  scene.objectLayer = { add() {} };
  scene.tweens = { add() {} };
  scene.cameras = { main: { flash() {} } };
  for (const method of ['renderTutorialTarget', 'renderMap', 'animatePickaxe', 'showDamageCount',
    'flashRockHit', 'spawnBreakDebris', 'showRelicFoundEffect', 'renderExitHighlight',
    'renderExitTileVisual', 'flushPendingEffects', 'clearHoveredRock', 'hidePickaxeEffect']) scene[method] = () => {};

  const tile = col => scene.mapData.tiles[1][col];
  scene.handleTileClick(tile(2));
  assert.equal(tile(2).hp, 1, 'bomba só pode ser atingida após a moeda');
  scene.handleTileClick(tile(1));
  assert.equal(scene.metaState.tutorialStep, 'coin', 'golpe parcial não avança');
  scene.handleTileClick(tile(1));
  assert.equal(scene.metaState.coins, 1);
  assert.equal(scene.metaState.tutorialStep, 'bomb');
  scene.handleTileClick(tile(2));
  assert.equal(scene.metaState.hp, 1);
  assert.equal(scene.metaState.bombsRemaining, 1);
  assert.equal(scene.metaState.tutorialStep, 'health');
  scene.handleUtilityUse('lifePotion');
  scene.handleTileClick(tile(3));
  scene.handleTutorialConfirm('wrong');
  assert.equal(scene.metaState.tutorialStep, 'health');
  assert.equal(scene.metaState.hp, 1);
  assert.equal(scene.metaState.coins, 1);
  assert.equal(scene.metaState.utilities.lifePotion, 1);
  assert.equal(tile(3).hp, 2);
  scene.handleTutorialConfirm('health');
  assert.equal(scene.metaState.tutorialStep, 'heal');
  scene.handleTutorialConfirm('health');
  assert.equal(scene.metaState.tutorialStep, 'heal');
  scene.handleUtilityUse('safePath');
  assert.equal(scene.metaState.utilities.safePath, 1);
  assert.equal(scene.metaState.tutorialStep, 'heal');
  scene.handleUtilityUse('lifePotion');
  assert.equal(scene.metaState.hp, 2);
  assert.equal(scene.metaState.utilities.lifePotion, 0);
  assert.equal(scene.metaState.tutorialStep, 'reveal');
  scene.handleUtilityUse('revealBomb');
  assert.equal(scene.mapData.tiles[0][2].utilityRevealBomb, true);
  assert.equal(scene.metaState.tutorialStep, 'path');
  scene.handleUtilityUse('safePath');
  assert.ok(tile(3).safePath);
  assert.equal(scene.metaState.tutorialStep, 'relic');
  scene.handleTileClick(tile(3));
  scene.handleTileClick(tile(3));
  assert.equal(scene.metaState.relics, 1);
  assert.equal(scene.metaState.tutorialStep, 'exit');
  scene.handleTileClick(tile(4));
  scene.handleTileClick(tile(4));
  assert.equal(tile(4).type, 'exit');
  assert.equal(scene.metaState.tutorialStep, 'leave');
  scene.handleTileClick(tile(4));
  assert.ok(events.some(e => e.type === 'cob-exit-decision'));
  scene.openLobby('exit', 'tutorial', 2);
  assert.equal(scene.metaState.tutorialStep, 'lobby');
  assert.equal(scene.metaState.tutorialLobbyStep, 'reward');
  assert.equal(scene.metaState.stats.totalCavesCleared, 0, 'treino não conta como cave');
  assert.equal(scene.clearedCaves.size, 0);
  assert.equal(scene.metaState.inLobby, true);
  assert.ok(events.some(e => e.type === 'cob-cave-cleared'));
});

test('seta e contorno seguem o alvo e são removidos ao passar para um utilitário', () => {
  const scene = new CaveScene();
  scene.metaState.tutorialStep = 'coin';
  scene.origin = { x: 400, y: 200 };
  scene.renderMetrics = { tileWidth: 96, tileHeight: 48 };
  const drawn = [];
  const killed = [];
  scene.add = {
    graphics() {
      const g = {
        strokePoints() {}, lineStyle() {}, fillStyle() {}, fillPoints() {},
        setPosition(x, y) { this.x = x; this.y = y; },
        destroy() { this.destroyed = true; }
      };
      drawn.push(g);
      return g;
    }
  };
  scene.overlayLayer = { add() {} };
  scene.tweens = { add() {}, killTweensOf(obj) { killed.push(obj); } };
  scene.renderTutorialTarget();
  assert.equal(drawn.length, 2);
  const firstArrow = scene.tutorialTargetArrow;
  assert.equal(firstArrow.x, 400);
  scene.metaState.tutorialStep = 'bomb';
  scene.renderTutorialTarget();
  assert.ok(firstArrow.destroyed);
  assert.ok(killed.includes(firstArrow));
  assert.equal(scene.tutorialTargetArrow.x, 448);
  const secondArrow = scene.tutorialTargetArrow;
  scene.metaState.tutorialStep = 'health';
  scene.renderTutorialTarget();
  assert.equal(scene.tutorialTargetArrow, null);
  assert.equal(scene.tutorialTargetMarker, null);
  assert.ok(secondArrow.destroyed);
  assert.equal(drawn.length, 4);
});

test('treino da loja avança na ordem e concede o crédito uma única vez', () => {
  const initial = { ...tutorial.createTutorialState(estadoInicial()), inLobby: true,
    tutorialStep: 'lobby', tutorialLobbyStep: 'reward', coins: 1, relics: 1 };
  assert.equal(tutorial.TUTORIAL_TOTAL_STEPS, 16);
  assert.equal(tutorial.tutorialLobbyAllows(initial, 'finish'), false);
  assert.equal(tutorial.beginTutorialShop(initial, { coins: 10, relics: 3 }), initial);
  const chosen = tutorial.advanceTutorialLobby(initial, 'reward');
  assert.equal(chosen.tutorialLobbyStep, 'shop');
  const granted = tutorial.beginTutorialShop(chosen, { coins: 10, relics: 3 });
  assert.equal(granted.tutorialLobbyStep, 'buy');
  assert.equal(granted.coins, 11);
  assert.equal(granted.relics, 4);
  assert.equal(tutorial.beginTutorialShop(granted, { coins: 10, relics: 3 }), granted);
  assert.equal(tutorial.advanceTutorialLobby(granted, 'buy', 'safePath'), granted);
  assert.equal(tutorial.advanceTutorialLobby(granted, 'sell', 'lifePotion'), granted);
  const bought = tutorial.advanceTutorialLobby(granted, 'buy', 'lifePotion');
  assert.equal(bought.tutorialLobbyStep, 'sell');
  const sold = tutorial.advanceTutorialLobby(bought, 'sell', 'lifePotion');
  assert.equal(sold.tutorialLobbyStep, 'upgrade');
  assert.equal(tutorial.advanceTutorialLobby(sold, 'upgrade', 'pickaxe'), sold);
  const price = custoDoProximoNivel('health', nivelDe(sold, 'health'));
  assert.equal(price, 3);
  const purchase = comprarMelhoria(sold, 'health');
  assert.ok(purchase.ok);
  const upgraded = tutorial.advanceTutorialLobby({ ...sold, ...purchase.niveis, relics: purchase.relics }, 'upgrade', 'health');
  assert.equal(nivelDe(upgraded, 'health'), 1);
  assert.equal(upgraded.relics, 1);
  assert.equal(upgraded.tutorialLobbyStep, 'close');
  assert.equal(tutorial.tutorialLobbyAllows(upgraded, 'finish'), false);
  const finished = tutorial.advanceTutorialLobby(upgraded, 'close');
  assert.equal(finished.tutorialLobbyStep, 'finish');
  assert.equal(tutorial.tutorialLobbyAllows(finished, 'finish'), true);
  assert.equal(tutorial.advanceTutorialLobby(finished, 'close'), finished);
  assert.equal(PERSISTENTE.includes('tutorialLobbyStep'), false);
});

test('ações do guia não interferem no lobby de campanha nem liberam crédito', () => {
  const campaign = { ...estadoInicial(), inLobby: true };
  assert.equal(tutorial.tutorialLobbyStep(campaign), null);
  assert.equal(tutorial.advanceTutorialLobby(campaign, 'reward'), campaign);
  assert.equal(tutorial.beginTutorialShop(campaign, { coins: 10, relics: 3 }), campaign);
});
