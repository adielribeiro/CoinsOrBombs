import { createUtilityInventory, getBiomeForCave } from './progression.js';
import { nivelDe } from './melhorias.js';

// O chefe da Mina Solar é uma arena adicional, não uma 61ª cave.
export const BOSS_ONE_CAVE = 10;
export const BOSS_ONE_COLUMNS = 9;
export const BOSS_ONE_FLIGHT_MS = 460;
export const BOSS_ONE_PHASES = Object.freeze([
  Object.freeze({ duration: 20000, speed: 1.45, speedKey: 'bossOne.slow' }),
  Object.freeze({ duration: 15000, speed: 2.35, speedKey: 'bossOne.medium' }),
  Object.freeze({ duration: 10000, speed: 3.6, speedKey: 'bossOne.fast' })
]);

export const bossOneDefaults = () => ({
  bossOneStage: null, bossOneHealth: 3, bossOneDefeated: false
});

export function entersBossOne(state, targetCave) {
  return !state?.tutorialStep && state?.cave === BOSS_ONE_CAVE &&
    state.inLobby === true && state.lobbyReason === 'exit' &&
    state.outcomeCave === BOSS_ONE_CAVE &&
    state.nextCaveAvailable === BOSS_ONE_CAVE + 1 &&
    targetCave === BOSS_ONE_CAVE + 1 && !state.bossOneStage;
}

// Saves anteriores que já chegaram ao segundo bioma não perdem acesso.
// Um save novo que só concluiu a cave 10 ainda precisa derrotar o chefe.
export function normalizeBossOneCheckpoint(state = {}) {
  const stage = state.cave === BOSS_ONE_CAVE &&
    ['fight', 'won', 'lost'].includes(state.bossOneStage) ? state.bossOneStage : null;
  const resolvedStage = stage === 'fight' && state.hp <= 0 ? 'lost' : stage;
  const health = Number.isFinite(state.bossOneHealth)
    ? Math.max(1, Math.min(3, Math.trunc(state.bossOneHealth))) : 3;
  return {
    bossOneStage: resolvedStage,
    bossOneHealth: resolvedStage === 'won' ? 0 : resolvedStage ? health : 3,
    bossOneDefeated: state.bossOneDefeated === true || resolvedStage === 'won' ||
      (state.bossOneDefeated == null && (state.cave > BOSS_ONE_CAVE || state.bestCave > BOSS_ONE_CAVE))
  };
}

export function bossOneAllowsBiome(state, biome, developerMode = false) {
  return developerMode || biome.startCave <= BOSS_ONE_CAVE || state.bossOneDefeated === true;
}

export function beginBossOne(state) {
  if (!entersBossOne(state, state?.nextCaveAvailable)) return state;
  return {
    ...state,
    cave: BOSS_ONE_CAVE, screen: 'boss', inLobby: false,
    lobbyReason: null, outcomeCave: null, nextCaveAvailable: null,
    hp: state.maxHp, bombs: 0, bombsRemaining: 0,
    bossOneStage: 'fight', bossOneHealth: 3
  };
}

export function completeBossOne(state) {
  if (state.bossOneStage !== 'won' || state.cave !== BOSS_ONE_CAVE) return state;
  const cave = BOSS_ONE_CAVE + 1;
  const biome = getBiomeForCave(cave);
  return {
    ...state, ...bossOneDefaults(), bossOneDefeated: true, screen: 'cave', cave,
    biomeId: biome.id, biomeName: biome.name, hp: state.maxHp,
    bombs: 0, bombsRemaining: 0, inLobby: false, lobbyReason: null,
    nextCaveAvailable: null, outcomeCave: null
  };
}

export function bossOnePhase(health) {
  return BOSS_ONE_PHASES[Math.max(0, Math.min(2, 3 - health))];
}

function freshRound(state, status = 'running') {
  return {
    ...state, status, remainingMs: bossOnePhase(state.bossHp).duration,
    position: 0, direction: 1, used: Array(BOSS_ONE_COLUMNS).fill(false),
    flight: null, impact: null, feedback: null, feedbackMs: 0
  };
}

export function createBossOneBattle(checkpoint) {
  const won = checkpoint.bossOneStage === 'won';
  const lost = checkpoint.bossOneStage === 'lost';
  const maxHp = Math.max(1, checkpoint.maxHp ?? 2);
  const battle = freshRound({
    bossHp: won ? 0 : Math.max(1, Math.min(3, checkpoint.bossOneHealth ?? 3)),
    playerHp: Math.min(maxHp, Math.max(0, checkpoint.hp ?? maxHp)),
    maxHp,
    utilities: { ...createUtilityInventory(), ...(checkpoint.utilities ?? {}) },
    lifePotionHealing: 1 + nivelDe(checkpoint, 'lifePotion')
  }, won ? 'won' : lost ? 'lost' : 'intro');
  return { ...battle, status: won ? 'won' : lost ? 'lost' : 'intro' };
}

export function startBossOneBattle(state) {
  return state.status === 'intro' ? { ...state, status: 'running' } : state;
}

// Somente a poção de vida funciona na arena. A cura segue a mesma regra
// da CaveScene e não modifica o cronômetro ou o movimento do guardião.
export function canUseBossOneUtility(state, utilityId, paused = false) {
  return !paused && utilityId === 'lifePotion' &&
    ['intro', 'running', 'feedback'].includes(state.status) &&
    state.bossHp > 0 && state.playerHp > 0 && state.playerHp < state.maxHp &&
    (state.utilities?.lifePotion ?? 0) > 0;
}

export function useBossOneUtility(state, utilityId, paused = false) {
  if (!canUseBossOneUtility(state, utilityId, paused)) return state;
  return {
    ...state,
    playerHp: Math.min(state.maxHp, state.playerHp + state.lifePotionHealing),
    utilities: { ...state.utilities, lifePotion: state.utilities.lifePotion - 1 }
  };
}

export function launchBossOneBomb(state, column) {
  if (state.status !== 'running' || state.flight ||
      !Number.isInteger(column) || column < 0 || column >= BOSS_ONE_COLUMNS ||
      state.used[column] || state.remainingMs <= 0) return state;
  return {
    ...state, used: state.used.map((used, index) => used || index === column),
    flight: { column, elapsed: 0 }
  };
}

function moveBoss(state, ms) {
  // Calcula o vai-e-vem sem ultrapassar as bordas, mesmo com dt irregular.
  const edge = BOSS_ONE_COLUMNS - 1;
  const start = state.direction === 1 ? state.position : edge * 2 - state.position;
  const distance = (start + bossOnePhase(state.bossHp).speed * ms / 1000) % (edge * 2);
  return { position: distance <= edge ? distance : edge * 2 - distance,
    direction: distance < edge ? 1 : -1 };
}

export function advanceBossOneBattle(state, elapsedMs) {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return state;
  if (state.status === 'feedback') {
    const remaining = state.feedbackMs - elapsedMs;
    if (remaining > 0) return { ...state, feedbackMs: remaining };
    if (state.bossHp <= 0 || state.playerHp <= 0) return {
      ...state, status: state.bossHp <= 0 ? 'won' : 'lost', feedback: null, feedbackMs: 0,
      impact: null, remainingMs: 0
    };
    return freshRound(state);
  }
  if (state.status !== 'running') return state;
  const landing = state.flight ? BOSS_ONE_FLIGHT_MS - state.flight.elapsed : Infinity;
  const dt = Math.min(elapsedMs, state.remainingMs, landing);
  const next = {
    ...state, ...moveBoss(state, dt), remainingMs: Math.max(0, state.remainingMs - dt),
    flight: state.flight ? { ...state.flight, elapsed: state.flight.elapsed + dt } : null,
    impact: state.impact && state.impact.ttl > dt ? { ...state.impact, ttl: state.impact.ttl - dt } : null
  };

  // O fim do cronômetro tem prioridade sobre uma bomba que cairia no mesmo instante.
  if (next.remainingMs <= 0) {
    return {
      ...next, playerHp: Math.max(0, next.playerHp - 1), flight: null,
      status: 'feedback', feedback: 'timeout', feedbackMs: 850, impact: null
    };
  }

  if (next.flight && next.flight.elapsed >= BOSS_ONE_FLIGHT_MS) {
    const { column } = next.flight;
    const hit = Math.abs(next.position - column) <= 0.52;
    const impact = { column, hit, ttl: 480 };
    if (hit) {
      return { ...next, bossHp: next.bossHp - 1, flight: null, impact,
        status: 'feedback', feedback: 'hit', feedbackMs: 750 };
    }
    const missed = { ...next, flight: null, impact };
    // Consome também o resto do quadro para não desacelerar o relógio a cada disparo.
    return elapsedMs > dt ? advanceBossOneBattle(missed, elapsedMs - dt) : missed;
  }
  return next;
}

export function bossOneBattleCheckpoint(battle) {
  return {
    hp: battle.playerHp, bossOneHealth: battle.bossHp,
    utilities: { ...battle.utilities },
    bossOneStage: battle.bossHp <= 0 ? 'won' : battle.playerHp <= 0 ? 'lost' : 'fight'
  };
}
