import React, { useEffect, useRef, useState } from 'react';
import { startIntro } from './game/intro.js';
import { LOGO_FADE_MS } from './game/temposDeEntrada.js';
import './styles/SplashScreen.css';

export default function SplashScreen({ onFinish, onFullscreen, hint }) {
  const [phase, setPhase] = useState('loading');
  const intro = useRef(null);
  useEffect(() => {
    const session = startIntro(onFinish);
    intro.current = session;
    return session.cancel;
  }, [onFinish]);
  useEffect(() => {
    if (phase !== 'loading') intro.current.ready();
  }, [phase, onFinish]);

  return (
    <button type="button" className={'splashScreen ' + phase}
      style={{ '--studio-duration': LOGO_FADE_MS + 'ms' }}
      onClick={() => { onFullscreen?.(); intro.current.finish(); }}>
      {phase === 'failed' ? <strong>ArchangelSoft</strong> :
        <span className="studioMark">
          <img src="./assets/ArchangelSoft.webp" alt="ArchangelSoft" draggable="false" fetchpriority="high"
            onLoad={() => setPhase('ready')} onError={() => setPhase('failed')}/>
          <i aria-hidden="true" />
        </span>}
      <span className="studioHint">{hint}</span>
    </button>
  );
}
