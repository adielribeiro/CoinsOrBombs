import React from 'react';
import { TUTORIAL_STEPS, TUTORIAL_LOBBY_STEPS, TUTORIAL_TOTAL_STEPS } from '../game/tutorial.js';

// Balão dentro do fluxo do painel, nunca sobre controles clicáveis.
export default function TutorialPanel({ t, step, messageKey, skipTutorial, direction = 'down' }) {
  if (!step) return null;
  const index = TUTORIAL_LOBBY_STEPS.findIndex(item => item.id === step.id);
  return (
    <div className={`tutorial-guide tutorial-panel-guide point-${direction}`} data-tutorial-guide={step.id}>
      <div className="tutorial-guide-header">
        <span className="tutorial-step">{t('tutorial.title')} · {TUTORIAL_STEPS.length + index + 1}/{TUTORIAL_TOTAL_STEPS}</span>
        {skipTutorial && <button type="button" className="tutorial-skip" onClick={skipTutorial}>{t('tutorial.skip')}</button>}
      </div>
      <p role="status" aria-live="polite" aria-atomic="true">{t(`tutorial.${messageKey ?? step.key}`)}</p>
    </div>
  );
}
