import React, { useLayoutEffect, useRef } from "react";
import { TUTORIAL_STEPS, TUTORIAL_TOTAL_STEPS, tutorialStep } from "../game/tutorial.js";

export default function GameHud({ t, hudRef, activeProgress, activeBiome, pulsingPill, gameState, saldoReliquias, utilityCatalog, selectedUtility, setSelectedUtility, useUtility, skipTutorial, confirmTutorialStep }) {
  const step = tutorialStep(gameState.tutorialStep);
  const explainHealth = step?.id === "health";
  const vitalsRef = useRef(null);
  useLayoutEffect(() => {
    if (explainHealth && vitalsRef.current) vitalsRef.current.scrollLeft = 0;
  }, [explainHealth]);
  const guidedUtility = step?.utility && utilityCatalog.find(utility => utility.id === step.utility);
  const useSelected = Boolean(guidedUtility && selectedUtility === guidedUtility.id);
  const guideText = step && (useSelected
    ? t("tutorial.useSelected")
    : t(`tutorial.${step.id}`));
  return (
            <div className={`hud-bar ${step ? "hud-tutorial" : ""} ${explainHealth ? "hud-health-guide" : ""}`} ref={hudRef}>
              {/*
                Rótulos curtos em vez de emoji: no HUD de console o número é
                a informação e o texto curto diz o que é. Emoji brigava com
                a grade do tracker e com a fonte nova.
              */}
              <div className="hud-cluster">
                <div className="hud-pill">
                  <span>{t('hud.cave')}</span>
                  <strong>{step ? t("tutorial.title") : activeProgress.label}</strong>
                </div>

                <div className="hud-pill hud-pill-wide">
                  <span>{t('hud.biome')}</span>
                  <strong>{step ? t("tutorial.training") : t(activeBiome.nameKey)}</strong>
                </div>
              </div>

              <div className="hud-cluster hud-cluster-vitals" ref={vitalsRef}>
                <div
                  className={`hud-pill hud-pill-heart ${pulsingPill === 'heart' ? 'pulsing' : ''} ${explainHealth ? 'tutorial-hp-target tutorial-action' : ''}`}
                  title={t('hud.titleLife')}
                >
                  <span>{t('hud.hp')}</span>
                  <strong>
                    {gameState.hp}/{gameState.maxHp}
                  </strong>
                </div>

                <div className="hud-pill" title={t('hud.titleCoins')}>
                  <span>{t('hud.coins')}</span>
                  <strong>{gameState.coins}</strong>
                </div>

                <div
                  className={`hud-pill hud-pill-risk ${pulsingPill === 'risk' ? 'pulsing' : ''}`}
                  title={t('hud.titleBombs')}
                >
                  <span>{t('hud.bombs')}</span>
                  <strong>{gameState.bombsRemaining ?? 0}</strong>
                </div>

                {/* O saldo, e não a soma do catálogo. A soma responde "quantas relíquias
                    diferentes eu já achei?", que é pergunta da tela de Informações; a HUD
                    responde "quanto eu tenho pra gastar?", que é a pergunta de quem está no
                    meio de uma run. Com as duas no mesmo lugar, a pessoa via "RELÍQUIAS 0"
                    na HUD com 40 na loja. */}
                <div className="hud-pill" title={t('hud.titleRelics')}>
                  <span>{t('hud.relics')}</span>
                  <strong>{saldoReliquias}</strong>
                </div>

                <div className="hud-pill" title={t('hud.titlePickaxe')}>
                  <span>{t('hud.pickaxe')}</span>
                  <strong>{gameState.pickaxeLevel}</strong>
                </div>
              </div>

              <div className="utility-bar" role="group" aria-label={t('hud.utilitiesAria')}>
                {utilityCatalog.map((utility) => {
                  const count = gameState.utilities?.[utility.id] ?? 0;
                  const isSelected = selectedUtility === utility.id;
                  const guided = step?.utility === utility.id;

                  return (
                    <div
                      key={utility.id}
                      className={`utility-slot ${isSelected ? 'selected' : ''} ${count > 0 ? 'has-item' : 'is-empty'} ${guided ? 'tutorial-target' : ''}`}
                      style={{ '--util-accent': utility.tone }}
                    >
                      <button
                        className={`utility-icon-btn ${guided && !isSelected ? "tutorial-action" : ""}`}
                        type="button"
                        onClick={() => setSelectedUtility(isSelected ? null : utility.id)}
                        disabled={count <= 0 || Boolean(step && !guided)}
                        aria-pressed={isSelected}
                        aria-label={t('hud.utilityAria', { name: utility.name, count, description: utility.description })}
                        title={t('hud.utilityTitle', { name: utility.name, count })}
                      >
                        <span className="utility-icon" aria-hidden="true">
                          {utility.icon}
                        </span>
                        <span className="utility-count">x{count}</span>
                      </button>

                      {isSelected && count > 0 && (!step || guided) && (
                        <button className={`utility-use-btn ${guided ? "tutorial-action" : ""}`} type="button" onClick={() => useUtility(utility.id)}>
                          {t('hud.use')}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {step && (
                <div className={`tutorial-guide-area ${explainHealth ? "guide-health" : guidedUtility ? "guide-utility" : "guide-map"}`}>
                  <div className="tutorial-guide" data-tutorial-guide={step.id}>
                    <div className="tutorial-guide-header">
                      <span className="tutorial-step">{t('tutorial.title')} · {TUTORIAL_STEPS.indexOf(step) + 1}/{TUTORIAL_TOTAL_STEPS}</span>
                      <button type="button" className="tutorial-skip" onClick={skipTutorial}>{t('tutorial.skip')}</button>
                    </div>
                    <p role="status" aria-live="polite" aria-atomic="true">
                      {guidedUtility && !useSelected && <span className="tutorial-guide-utility-icon" aria-hidden="true">{guidedUtility.icon}</span>}
                      {guideText}
                    </p>
                    {guidedUtility && (
                      <p className="tutorial-guide-note">{t('tutorial.utilitySource')}</p>
                    )}
                    {explainHealth && (
                      <button type="button" className="tutorial-continue" onClick={() => confirmTutorialStep(step.confirm)}>
                        {t('pause.continue')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

  );
}
