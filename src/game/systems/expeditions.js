// Perfis determinísticos por cave: variam a exploração sem alterar a curva
// base de bombas, a garantia da rota segura ou a distribuição de relíquias.
export const EXPEDITION_PROFILES = Object.freeze({
  tutorial: Object.freeze({ id: 'tutorial', openChance: .18, entryOffset: 0, pockets: 0, vein: false, challenges: 0 }),
  narrow: Object.freeze({ id: 'narrow', openChance: .04, entryOffset: -1, pockets: 0, vein: false, challenges: 1 }),
  gallery: Object.freeze({ id: 'gallery', openChance: .36, entryOffset: 1, pockets: 0, vein: false, challenges: 1 }),
  vein: Object.freeze({ id: 'vein', openChance: .16, entryOffset: 0, pockets: 0, vein: true, challenges: 1 }),
  chambers: Object.freeze({ id: 'chambers', openChance: .20, entryOffset: 0, pockets: 3, vein: false, challenges: 2 })
});

const ROTATION = ['narrow', 'gallery', 'vein', 'chambers'];

export function getExpeditionProfile(cave) {
  if (cave <= 2) return EXPEDITION_PROFILES.tutorial;
  // O deslocamento por bioma evita repetir a mesma sequência em cada um.
  const index = (cave - 3 + Math.floor((cave - 1) / 10)) % ROTATION.length;
  return EXPEDITION_PROFILES[ROTATION[index]];
}

// A concentração em uma faixa cria uma direção de garimpo, sem aumentar
// sistematicamente a renda média: os ganhos são compensados fora do veio.
export function coinChanceForRow(base, profile, row, height, veinRow) {
  if (!profile.vein) return base;
  const rich = Math.abs(row - veinRow) <= 1;
  const rowsRich = Math.min(height - 1, veinRow + 1) - Math.max(0, veinRow - 1) + 1;
  const rowsPoor = height - rowsRich;
  const bonus = Math.min(.18, .8 - base, rowsPoor > 0 ? base * rowsPoor / rowsRich : 0);
  return rich ? base + bonus : base - bonus * rowsRich / rowsPoor;
}
