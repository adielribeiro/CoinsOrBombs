import { createRelicContent, getBiomeForCave } from './progression.js';

export const TUTORIAL_STORAGE_KEY = 'coinsorbombs:tutorial:v1';

// Cada etapa só avança depois da ação real do jogador, nunca por cronômetro.
export const TUTORIAL_STEPS = Object.freeze([
  { id: 'coin', tile: { col: 1, row: 1 } },
  { id: 'bomb', tile: { col: 2, row: 1 } },
  { id: 'health', confirm: 'health' },
  { id: 'heal', utility: 'lifePotion' },
  { id: 'reveal', utility: 'revealBomb' },
  { id: 'path', utility: 'safePath' },
  { id: 'relic', tile: { col: 3, row: 1 } },
  { id: 'exit', tile: { col: 4, row: 1 } },
  { id: 'leave', tile: { col: 4, row: 1 } }
]);

// Etapas do lobby usam as mesmas transações e o mesmo catálogo da campanha.
export const TUTORIAL_LOBBY_STEPS = Object.freeze([
  { id: 'reward', key: 'lobbyReward' },
  { id: 'shop', key: 'lobbyShop' },
  { id: 'buy', key: 'shopBuy', target: 'lifePotion' },
  { id: 'sell', key: 'shopSell', target: 'lifePotion' },
  { id: 'upgrade', key: 'shopUpgrade', target: 'health' },
  { id: 'close', key: 'shopClose' },
  { id: 'finish', key: 'lobbyFinish' }
]);
export const TUTORIAL_TOTAL_STEPS = TUTORIAL_STEPS.length + TUTORIAL_LOBBY_STEPS.length;

export function tutorialLobbyStep(state) {
  if (state?.tutorialStep !== 'lobby') return null;
  return TUTORIAL_LOBBY_STEPS.find(step => step.id === state.tutorialLobbyStep) ?? TUTORIAL_LOBBY_STEPS[0];
}

export function tutorialLobbyAllows(state, action, target) {
  const step = tutorialLobbyStep(state);
  return Boolean(step && step.id === action && (!step.target || step.target === target));
}

export function advanceTutorialLobby(state, action, target) {
  if (!tutorialLobbyAllows(state, action, target) || action === 'finish') return state;
  const index = TUTORIAL_LOBBY_STEPS.findIndex(step => step.id === action);
  return { ...state, tutorialLobbyStep: TUTORIAL_LOBBY_STEPS[index + 1].id };
}

// Crédito de treino só no primeiro acesso à loja, calculado pelos preços reais.
export function beginTutorialShop(state, { coins, relics }) {
  if (!tutorialLobbyAllows(state, 'shop')) return state;
  return {
    ...advanceTutorialLobby(state, 'shop'),
    coins: (state.coins ?? 0) + coins,
    relics: (state.relics ?? 0) + relics
  };
}

export function tutorialStep(id) {
  return TUTORIAL_STEPS.find(step => step.id === id) ?? null;
}

export function tutorialAllowsTile(id, tile) {
  const target = tutorialStep(id)?.tile;
  return Boolean(target && tile && target.col === tile.col && target.row === tile.row);
}

export function tutorialAllowsUtility(id, utility) {
  return Boolean(utility && tutorialStep(id)?.utility === utility);
}

export function nextTutorialStep(id, { tile, utility, confirm } = {}) {
  const index = TUTORIAL_STEPS.findIndex(step => step.id === id);
  if (index < 0 || id === 'leave') return id;
  const step = TUTORIAL_STEPS[index];
  if (tile ? !tutorialAllowsTile(id, tile)
    : utility ? !tutorialAllowsUtility(id, utility)
    : !confirm || step.confirm !== confirm) return id;
  return TUTORIAL_STEPS[index + 1].id;
}

// Jogadores com campanha existente podem acessar pelo menu, sem interrupção.
export function shouldOfferTutorial({ seen, saves, developerMode }) {
  return !seen && !developerMode && !saves.some(save => !save.dev);
}

// O mapa é independente do gerador procedural e não altera as 60 cavernas.
export function createTutorialMap() {
  const biome = getBiomeForCave(1);
  const width = 5, height = 3;
  const entry = { col: 0, row: 1 };
  const exit = { col: 4, row: 1 };
  const tiles = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, col) => ({
      col, row, type: 'rock', hiddenContent: 'empty',
      revealed: false, walkable: false, hp: 2,
      grit: 0, rockVariant: (col + row * width) % 12, isHiddenExit: false
    }))
  );
  for (const row of [0, 1, 2]) {
    Object.assign(tiles[row][0], {
      type: row === entry.row ? 'entrance' : 'floor',
      revealed: true, walkable: true, hp: 0
    });
  }
  tiles[1][1].hiddenContent = 'coin';
  Object.assign(tiles[1][2], { hiddenContent: 'bomb', hp: 1 });
  // Uma segunda bomba fica para a lição de Revelar Bombas.
  tiles[0][2].hiddenContent = 'bomb';
  tiles[1][3].hiddenContent = createRelicContent(biome.relicId);
  tiles[exit.row][exit.col].isHiddenExit = true;
  return { width, height, entry, exit, tiles, biome, localCave: 0, expedition: 'tutorial' };
}

export function createTutorialState(base) {
  return {
    ...base,
    dev: false,
    tutorialStep: TUTORIAL_STEPS[0].id,
    tutorialLobbyStep: null,
    utilities: { lifePotion: 1, revealBomb: 1, safePath: 1 },
    relicasPorCave: { '1': { total: 1, coletadas: 0 } }
  };
}
