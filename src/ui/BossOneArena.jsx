import React, { useEffect, useRef, useState } from 'react';
import {
  BOSS_ONE_COLUMNS, BOSS_ONE_FLIGHT_MS, advanceBossOneBattle, bossOneBattleCheckpoint,
  bossOnePhase, createBossOneBattle, launchBossOneBomb, startBossOneBattle
} from '../game/bossOne.js';
import './BossOneArena.css';

const columns = Array.from({ length: BOSS_ONE_COLUMNS }, (_, index) => index);
// Absolute URLs prevent CSS custom properties from resolving relative to the
// compiled stylesheet (which already lives under assets/ on GitHub Pages).
const asset = name => new URL('assets/' + name, document.baseURI).href;

function StoneGuardian({ position, damaged, defeated }) {
  return <div className={`boss-one-guardian ${damaged ? 'is-hit' : ''} ${defeated ? 'is-defeated' : ''}`}
    style={{ left: `${(position + .5) / BOSS_ONE_COLUMNS * 100}%` }} aria-hidden="true">
    <div className="boss-one-shadow" />
    <div className="boss-one-rock leg leg-l" /><div className="boss-one-rock leg leg-r" />
    <div className="boss-one-rock arm arm-l" /><div className="boss-one-rock arm arm-r" />
    <div className="boss-one-rock torso" /><div className="boss-one-rock head" />
    <i className="boss-one-eyes" />
    <span className="boss-one-target" />
  </div>;
}

export default function BossOneArena({ t, checkpoint, paused, onCheckpoint, onWin, onLose }) {
  const [battle, setBattle] = useState(() => createBossOneBattle(checkpoint));
  const current = useRef(battle);
  const arenaRef = useRef(null);
  const callbacks = useRef({ onCheckpoint });
  callbacks.current = { onCheckpoint };
  const change = (next) => {
    const before = current.current;
    if (next === before) return;
    current.current = next;
    setBattle(next);
    if (next.playerHp !== before.playerHp || next.bossHp !== before.bossHp) {
      callbacks.current.onCheckpoint(bossOneBattleCheckpoint(next));
    }
  };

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
      style={{ '--boss-backdrop': `url("${asset('cave_bg_sunstone.png')}")`, '--boss-rocks': `url("${asset('rocks_sunstone.png')}")` }}
      aria-label={t('bossOne.title')}>
      <header className="boss-one-hud">
        <div className="boss-one-title"><small>{t('biome.sunstone.name')}</small><h1>{t('bossOne.title')}</h1>
          <strong className="boss-one-player-hp">❤️ {t('hud.hp')} <b data-boss-player-hp>{battle.playerHp}/{checkpoint.maxHp}</b></strong>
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
      </header>
      <div className="boss-one-content">
        <div className="boss-one-board">
          <div className="boss-one-row boss-one-switches">
            <span className="boss-one-row-label">B</span>
            {columns.map(col => <button key={col} type="button"
              className={`boss-one-switch ${battle.flight?.column === col ? 'struck' : ''}`}
              data-column={col + 1} disabled={battle.status === 'intro' || final} aria-label={t('bossOne.launch', { n: col + 1 })}
              aria-disabled={!active || battle.used[col] || Boolean(battle.flight)}
              onClick={() => active && change(launchBossOneBomb(current.current, col))}>
              <span className="boss-one-switch-cap"><img src={asset('pickaxe_lvl1.png')} alt="" /></span>
              <span>{col + 1}</span>
            </button>)}
          </div>
          <div className="boss-one-row boss-one-rack">
            <span className="boss-one-row-label">C</span>
            {columns.map(col => <div className="boss-one-cell" key={col}>
              {!battle.used[col] && <img className="boss-one-ammo" src={asset('bomb.png')} alt="" />}
              {timeout && <span className="boss-one-blast" />}
            </div>)}
          </div>
          <div className="boss-one-flight-area">
            {columns.map(col => <div className="boss-one-lane" key={col} />)}
            {battle.flight && <img className="boss-one-flying-bomb" src={asset('bomb.png')} alt=""
              style={{ left: `${(battle.flight.column + .5) / BOSS_ONE_COLUMNS * 100}%`,
                top: `${Math.min(100, battle.flight.elapsed / BOSS_ONE_FLIGHT_MS * 100)}%` }} />}
          </div>
          <div className="boss-one-row boss-one-impacts">
            <span className="boss-one-row-label">C1</span>
            {columns.map(col => <div key={col} className={`boss-one-cell boss-one-impact-cell ${battle.impact?.column === col ? 'impact-active' : ''}`}>
              <span className="boss-one-impact-mark" />
              {(timeout || battle.impact?.column === col) && <span className="boss-one-blast" />}
            </div>)}
          </div>
          <div className="boss-one-enemy-track">
            <span className="boss-one-row-label">B1</span>
            {columns.map(col => <div key={col} className="boss-one-lane" />)}
            <StoneGuardian position={battle.position} damaged={hit} defeated={battle.bossHp === 0} />
          </div>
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
