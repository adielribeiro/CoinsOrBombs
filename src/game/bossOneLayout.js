import { BOSS_ONE_COLUMNS, BOSS_ONE_FLIGHT_MS } from './bossOne.js';
import { BASE_TILE_WIDTH, BASE_TILE_HEIGHT, toIso } from './config.js';
import { GROUND_COLUMNS, GROUND_ROWS, groundFrameIndex } from './ground.js';

// The arena uses exactly the same 2:1 projection and Sunstone ground atlas
// as CaveScene. Coordinates are logical tiles, independent of viewport size.
export const BOSS_ISO_ROWS = Object.freeze({ switches: 0, rack: 1, impacts: 4, enemy: 5 });
export const BOSS_ISO_ROW_COUNT = BOSS_ISO_ROWS.enemy + 1;
const tw = BASE_TILE_WIDTH;
const th = BASE_TILE_HEIGHT;
const side = tw * .65;
const top = th * 1.6;
const bottom = th * .45;

export const BOSS_ISO_WIDTH = (BOSS_ONE_COLUMNS + BOSS_ISO_ROW_COUNT) * tw / 2 + side * 2;
export const BOSS_ISO_HEIGHT = (BOSS_ONE_COLUMNS + BOSS_ISO_ROW_COUNT) * th / 2 + top + bottom;
export const BOSS_ISO_TILE_WIDTH = tw / BOSS_ISO_WIDTH * 100;
export const BOSS_ISO_TILE_HEIGHT = th / BOSS_ISO_HEIGHT * 100;

export function bossIsoPoint(col, row) {
  // Troca os eixos físicos do mapa: lançadores à esquerda, guardião à direita.
  // A coluna lógica continua a mesma para lançamento, impacto e colisão.
  return toIso(row, col, side + BOSS_ONE_COLUMNS * tw / 2, top + th / 2, tw, th);
}

export function bossIsoPlacement(col, row, lift = 0) {
  const p = bossIsoPoint(col, row);
  return {
    left: `${p.x / BOSS_ISO_WIDTH * 100}%`,
    top: `${(p.y - lift) / BOSS_ISO_HEIGHT * 100}%`
  };
}

export function bossIsoGroundFrame(col, row) {
  const frame = groundFrameIndex(row, col);
  return `${frame % GROUND_COLUMNS / (GROUND_COLUMNS - 1) * 100}% ${Math.floor(frame / GROUND_COLUMNS) / (GROUND_ROWS - 1) * 100}%`;
}

export function bossIsoFlightPoint(column, elapsed) {
  const progress = Math.max(0, Math.min(1, elapsed / BOSS_ONE_FLIGHT_MS));
  const row = BOSS_ISO_ROWS.rack + (BOSS_ISO_ROWS.impacts - BOSS_ISO_ROWS.rack) * progress;
  // A small arc in screen space, without altering the logical impact time.
  return bossIsoPlacement(column, row, th * (.38 + Math.sin(progress * Math.PI) * .9));
}

export function bossIsoRoute(col) {
  const a = bossIsoPoint(col, BOSS_ISO_ROWS.rack);
  const b = bossIsoPoint(col, BOSS_ISO_ROWS.impacts);
  return {
    ...bossIsoPlacement(col, BOSS_ISO_ROWS.rack),
    width: `${Math.hypot(b.x - a.x, b.y - a.y) / BOSS_ISO_WIDTH * 100}%`,
    transform: `rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}deg)`
  };
}
