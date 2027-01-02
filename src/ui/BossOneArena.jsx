import React, { useEffect, useRef, useState } from 'react';
import {
  BOSS_ONE_COLUMNS, advanceBossOneBattle, bossOneBattleCheckpoint,
  bossOnePhase, createBossOneBattle, launchBossOneBomb, startBossOneBattle,
  canUseBossOneUtility, useBossOneUtility
} from '../game/bossOne.js';
import {
  BOSS_ISO_ROWS, BOSS_ISO_ROW_COUNT, BOSS_ISO_WIDTH, BOSS_ISO_HEIGHT,
  BOSS_ISO_TILE_WIDTH, BOSS_ISO_TILE_HEIGHT, bossIsoPlacement,
  bossIsoGroundFrame, bossIsoFlightPoint, bossIsoRoute
} from '../game/bossOneLayout.js';
import { GROUND_COLUMNS, GROUND_ROWS } from '../game/ground.js';
import './BossOneArena.css';

const columns = Array.from({ length: BOSS_ONE_COLUMNS }, (_, index) => index);
// Absolute URLs prevent CSS custom properties from resolving relative to the
// compiled stylesheet (which already lives under assets/ on GitHub Pages).
const asset = name => new URL('assets/' + name, document.baseURI).href;

// Only the effects and enemy move. The textured floor does not rerender on each frame.
const ArenaGround = React.memo(function ArenaGround() {
  const cells = Array.from({ length: BOSS_ISO_ROW_COUNT }, (_, row) =>
    columns.map(col => ({ col, row }))).flat().sort((a,b) => a.col + a.row - b.col - b.row);
  return <div className="boss-one-ground" aria-hidden="true">
    {cells.map(({col,row}) => <div key={`${col}:${row}`} className="boss-one-floor-tile"
      data-row={row} style={{
        ...bossIsoPlacement(col,row), backgroundPosition: bossIsoGroundFrame(col,row)
      }} />)}
  </div>;
});

function StoneGuardian({ position, damaged, defeated }) {
  return <div className={`boss-one-guardian ${damaged ? 'is-hit' : ''} ${defeated ? 'is-defeated' : ''}`}
    style={bossIsoPlacement(position, BOSS_ISO_ROWS.enemy)} aria-hidden="true">
    <div className="boss-one-shadow" />
    <div className="boss-one-rock leg leg-l" /><div className="boss-one-rock leg leg-r" />
    <div className="boss-one-rock arm arm-l" /><div className="boss-one-rock arm arm-r" />
    <div className="boss-one-rock torso" /><div className="boss-one-rock head" />
    <i className="boss-one-eyes" />
    <span className="boss-one-target" />
  </div>;
}

function BossUtilityBar({ t, battle, paused, catalog, selected, onSelect, onUse }) {
  return <div className="utility-bar boss-one-utilities" role="group" aria-label={t('hud.utilitiesAria')}>
    {catalog.map(utility => {
      const count = battle.utilities[utility.id] ?? 0;
      const allowed = canUseBossOneUtility(battle, utility.id, paused);
      const locked = utility.id !== 'lifePotion';
      const isSelected = selected === utility.id && allowed;
      const baseTitle = t('hud.utilityTitle', { name: utility.name, count });
      const title = locked ? `${baseTitle} · ${t('biomeSelect.status.locked')}` :
        count > 0 && battle.playerHp >= battle.maxHp ? `${baseTitle} · ${t('msg.lifeFull')}` : baseTitle;
      return <div key={utility.id}
        className={`utility-slot ${count > 0 ? 'has-item' : 'is-empty'} ${isSelected ? 'selected' : ''} ${locked ? 'boss-utility-locked' : ''}`}
        style={{ '--util-accent': utility.tone }}>
        <button className="utility-icon-btn" type="button" disabled={!allowed}
          aria-pressed={isSelected}
          aria-label={`${t('hud.utilityAria', { name: utility.name, count, description: utility.description })}${locked ? ' · ' + t('biomeSelect.status.locked') : ''}`}
          title={title} onClick={() => onSelect(isSelected ? null : utility.id)}>
          <span className="utility-icon" aria-hidden="true">{utility.icon}</span>
          <span className="utility-count">x{count}</span>
          {locked && <span className="boss-utility-lock" aria-hidden="true">🔒</span>}
        </button>
        {isSelected && <button className="utility-use-btn" type="button" onClick={() => onUse(utility.id)}>{t('hud.use')}</button>}
      </div>;
    })}
  </div>;
}

export default function BossOneArena({ t, checkpoint, paused, utilityCatalog, onCheckpoint, onWin, onLose }) {
  const [battle, setBattle] = useState(() => createBossOneBattle(checkpoint));
  const [selectedUtility, setSelectedUtility] = useState(null);
  const [healNotice, setHealNotice] = useState(null);
  const healTimer = useRef(null);
  const current = useRef(battle);
  const arenaRef = useRef(null);
  const callbacks = useRef({ onCheckpoint });
  callbacks.current = { onCheckpoint };
  const change = (next) => {
    const before = current.current;
    if (next === before) return;
    current.current = next;
    setBattle(next);
    if (next.playerHp !== before.playerHp || next.bossHp !== before.bossHp || next.utilities !== before.utilities) {
      callbacks.current.onCheckpoint(bossOneBattleCheckpoint(next));
    }
  };

  const useUtility = (id) => {
    const before = current.current;
    const next = useBossOneUtility(before, id, paused);
    if (next === before) return;
    change(next);
    setSelectedUtility(null);
    setHealNotice(t('msg.lifeUsed', { hp: next.playerHp, max: next.maxHp }));
    clearTimeout(healTimer.current);
    healTimer.current = setTimeout(() => setHealNotice(null), 1600);
  };

  useEffect(() => () => clearTimeout(healTimer.current), []);

  // Cronômetro usa tempo de jogo e congela tanto na pausa quanto em outra aba.
  useEffect(() => {
    if (paused || !['running', 'feedback'].includes(battle.status)) return;
    let frame, previous = null;
    const reset = () => { previous = null; };
    const tick = (time) => {
      if (!document.hidden && previous !== null) {
        change(advanceBossOneBattle(current.current, Math.min(250, time - previous)));
      }
      previous = document.hidden ? null : time;
      if (['running', 'feedback'].includes(current.current.status)) frame = requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', reset);
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', reset); };
  }, [paused, battle.status]);

  useEffect(() => {
    if (paused) return;
    const onKey = (event) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || !/^[1-9]$/.test(event.key)) return;
      if (current.current.status !== 'running') return;
      event.preventDefault();
      change(launchBossOneBomb(current.current, Number(event.key) - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused]);

  useEffect(() => {
    // O botão inicial e o resultado também são navegáveis por controle.
    // Após o primeiro clique, o foco vai para a fileira de lançadores.
    if (battle.status === 'running' && arenaRef.current?.querySelector('.boss-one-primary') === null) {
      const focused = document.activeElement;
      if (!arenaRef.current?.contains(focused)) arenaRef.current?.querySelector('[data-column="1"]')?.focus({ preventScroll: true });
    } else if (['won','lost'].includes(battle.status)) {
      arenaRef.current?.querySelector('.boss-one-primary')?.focus({ preventScroll: true });
    }
  }, [battle.status]);

  const phaseHealth = battle.feedback === 'hit' ? battle.bossHp + 1 : battle.bossHp;
  const phase = Math.min(3, 4 - phaseHealth);
  const phaseConfig = bossOnePhase(phaseHealth);
  const timeout = battle.feedback === 'timeout';
  const hit = battle.feedback === 'hit';
  const final = battle.status === 'won' || battle.status === 'lost';
  const time = Math.ceil(battle.remainingMs / 1000);
  const active = battle.status === 'running' && !paused;
  const instruction = battle.status === 'intro' ? 'bossOne.instructions' :
    battle.status === 'won' ? 'bossOne.victory' :
    battle.status === 'lost' ? 'bossOne.defeat' :
    timeout ? 'bossOne.timeout' : hit ? 'bossOne.hit' : null;

  return (
    <section ref={arenaRef} className={`boss-one-arena ${timeout ? 'is-timeout' : ''}`} data-tela="boss-one"
      style={{ '--boss-backdrop': `url("${asset('cave_bg_sunstone.png')}")`, '--boss-rocks': `url("${asset('rocks_sunstone.png')}")`,
        '--boss-ground': `url("${asset('ground_sunstone.png')}")` }}
      aria-label={t('bossOne.title')}>
      <header className="boss-one-hud">
        <div className="boss-one-title"><small>{t('biome.sunstone.name')}</small><h1>{t('bossOne.title')}</h1>
          <strong className={`boss-one-player-hp ${healNotice ? 'boss-one-healed' : ''}`}>❤️ {t('hud.hp')} <b data-boss-player-hp>{battle.playerHp}/{battle.maxHp}</b></strong>
        </div>
        <div className="boss-one-timer" data-urgent={time <= 5 && active}>
          <small>{t('bossOne.phase', { n: phase })} · {t(phaseConfig.speedKey)}</small>
          <strong data-boss-timer>{time}<span>s</span></strong>
          <div className="boss-one-time-track"><i style={{ width: `${Math.min(100, battle.remainingMs / phaseConfig.duration * 100)}%` }} /></div>
        </div>
        <div className="boss-one-vitals">
          <small>{t('bossOne.enemyHp')}</small>
          <div className="boss-one-hearts" role="img" aria-label={`${battle.bossHp}/3`}>
            {Array.from({ length: 3 }, (_, n) => <span key={n} className={n < battle.bossHp ? 'filled' : ''}>◆</span>)}
          </div>
          <strong className="boss-one-player-hp">{battle.bossHp}/3</strong>
        </div>
        <BossUtilityBar t={t} battle={battle} paused={paused} catalog={utilityCatalog}
          selected={selectedUtility} onSelect={setSelectedUtility} onUse={useUtility} />
        <span className="boss-one-heal-notice" role="status" aria-live="polite">{healNotice}</span>
      </header>
      <div className="boss-one-content">
        <div className="boss-one-board" style={{
          aspectRatio: `${BOSS_ISO_WIDTH} / ${BOSS_ISO_HEIGHT}`,
          '--boss-tile-width': `${BOSS_ISO_TILE_WIDTH}%`,
          '--boss-tile-height': `${BOSS_ISO_TILE_HEIGHT}%`,
          '--boss-tile-unit': `${BOSS_ISO_TILE_WIDTH}cqw`,
          '--boss-atlas-size': `${GROUND_COLUMNS * 100}% ${GROUND_ROWS * 100}%`
        }}>
          <ArenaGround />
          {Object.entries({ B: BOSS_ISO_ROWS.switches, C: BOSS_ISO_ROWS.rack,
            C1: BOSS_ISO_ROWS.impacts, B1: BOSS_ISO_ROWS.enemy }).map(([label,row]) =>
              <span key={label} aria-hidden="true" className="boss-one-row-label"
                style={bossIsoPlacement(row >= BOSS_ISO_ROWS.impacts ? -1.9 : -1.1,row)}>{label}</span>)}
          {columns.map(col => <div key={col} aria-hidden="true" className="boss-one-route"
            data-active={battle.flight?.column === col || battle.impact?.column === col}
            style={bossIsoRoute(col)} />)}
          {columns.map(col => <div key={col} className="boss-one-impact-cell" aria-hidden="true"
            style={bossIsoPlacement(col, BOSS_ISO_ROWS.impacts)}>
            <span className="boss-one-impact-mark" />
          </div>)}
          {columns.map(col => <div key={col} className="boss-one-rack-cell" aria-hidden="true"
            style={bossIsoPlacement(col, BOSS_ISO_ROWS.rack)}>
            <span className="boss-one-bomb-base" />
            {!battle.used[col] && <img className="boss-one-ammo" src={asset('bomb.png')} alt="" />}
          </div>)}
          {columns.map(col => <button key={col} type="button"
            className={`boss-one-switch ${battle.flight?.column === col ? 'struck' : ''}`}
            style={bossIsoPlacement(col, BOSS_ISO_ROWS.switches)}
            data-column={col + 1} disabled={battle.status === 'intro' || final} aria-label={t('bossOne.launch', { n: col + 1 })}
            aria-disabled={!active || battle.used[col] || Boolean(battle.flight)}
            onClick={() => active && change(launchBossOneBomb(current.current, col))}>
            <span className="boss-one-switch-cap"><img src={asset('pickaxe_lvl1.png')} alt="" /></span>
            <span className="boss-one-switch-number">{col + 1}</span>
          </button>)}
          <StoneGuardian position={battle.position} damaged={hit} defeated={battle.bossHp === 0} />
          {battle.flight && <img className="boss-one-flying-bomb" src={asset('bomb.png')} alt=""
            style={bossIsoFlightPoint(battle.flight.column, battle.flight.elapsed)} />}
          {columns.map(col => <React.Fragment key={col}>
            {timeout && <span className="boss-one-blast" style={bossIsoPlacement(col, BOSS_ISO_ROWS.rack)} />}
            {(timeout || battle.impact?.column === col) && <span className="boss-one-blast"
              style={bossIsoPlacement(col, BOSS_ISO_ROWS.impacts)} />}
          </React.Fragment>)}
        </div>
        <div className="boss-one-feedback" aria-live="polite">
          {instruction && <span>{t(instruction)}</span>}
          {battle.status === 'intro' && <button type="button" className="boss-one-primary" onClick={() => change(startBossOneBattle(current.current))}>{t('bossOne.start')}</button>}
          {final && <button type="button" className="boss-one-primary" onClick={battle.status === 'won' ? onWin : onLose}>
            {t(battle.status === 'won' ? 'bossOne.advance' : 'lobby.retry')}
          </button>}
        </div>
      </div>
    </section>
  );
}
