import React from 'react';
import { BIOMES } from '../game/progression.js';
import { SENSIBILIDADES, SENSIBILIDADE_PADRAO, VELOCIDADES, VELOCIDADE_PADRAO,
  indiceDaLista, porcentagemDaSensibilidade, porcentagemDaVelocidade } from '../game/ponteiro.js';

export default function SettingsPanel({ t, settings, setSettings, setShowSettings, needsPwaHint, unlockedBiomes, onResetProgress }) {
  return (
          <div className="menu-settings-backdrop" onClick={() => setShowSettings(false)}>
            <div className="menu-settings-modal" data-tela="configuracoes" onClick={(event) => event.stopPropagation()}>
              <h2>{t('settings.title')}</h2>

              <div className="menu-modal-body">
              <label className="settings-toggle">
                <input
                  type="checkbox"
                  checked={settings.autoFullscreen}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, autoFullscreen: event.target.checked }))
                  }
                />
                <span>
                  <strong>{t('settings.fullscreen')}</strong>
                  {/* Esta descrição fica porque o caso é do navegador, não da
                      opção: no iPhone o botão simplesmente não funciona, e sem
                      dizer isso o jogador acha que a configuração quebrou. */}
                  {needsPwaHint && <small>{t('settings.fullscreenPwaHint')}</small>}
                </span>
              </label>

              <label className="settings-toggle">
                <input
                  type="checkbox"
                  checked={settings.persistProgress}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, persistProgress: event.target.checked }))
                  }
                />
                <span>
                  <strong>{t('settings.rememberRun')}</strong>
                </span>
              </label>

              {/*
                Sensibilidade e velocidade são duas barras, e não dois pares de
                botões. A barra é o formato que a pessoa já conhece de qualquer
                controle de vídeo: arrastar e ver o número mudar junto.

                Sem arraste com controle, uma barra vira campo de texto que ninguém
                sabe usar — e era esse o motivo dos botões. O que faltava era o
                caminho do controle até a barra, e ele existe: com a barra em foco, o
                d-pad para os lados muda o valor. Está em `ajustarBarraEmFoco`, no
                laço do controle.

                O valor da barra é o **índice** na lista, e não o número de pixels:
                um `range` contínuo deixaria o estado guardar valores que o menu não
                consegue mostrar de volta, e `step={1}` é o que garante que a barra
                e o d-pad andem pelo mesmo caminho.
              */}
              <div className="settings-stepper">
                <strong>{t('settings.pointerSensitivity')}</strong>

                <div className="settings-stepper-row">
                  <input
                    type="range"
                    className="settings-bar"
                    min={0}
                    max={SENSIBILIDADES.length - 1}
                    step={1}
                    value={indiceDaLista(settings.ponteiroSensibilidade, SENSIBILIDADES)}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        ponteiroSensibilidade:
                          SENSIBILIDADES[Number(event.target.value)] ?? SENSIBILIDADE_PADRAO
                      }))
                    }
                  />

                  <output className="settings-stepper-value">
                    {t('settings.pointerPercent', {
                      valor: porcentagemDaSensibilidade(settings.ponteiroSensibilidade)
                    })}
                  </output>
                </div>

                <strong>{t('settings.pointerSpeed')}</strong>

                <div className="settings-stepper-row">
                  <input
                    type="range"
                    className="settings-bar"
                    min={0}
                    max={VELOCIDADES.length - 1}
                    step={1}
                    value={indiceDaLista(settings.ponteiroVelocidade, VELOCIDADES)}
                    onChange={(event) =>
                      setSettings((current) => ({
                        ...current,
                        ponteiroVelocidade:
                          VELOCIDADES[Number(event.target.value)] ?? VELOCIDADE_PADRAO
                      }))
                    }
                  />

                  <output className="settings-stepper-value">
                    {t('settings.pointerPercent', {
                      valor: porcentagemDaVelocidade(settings.ponteiroVelocidade)
                    })}
                  </output>
                </div>

                <div className="settings-stepper-legends">
                  <span>{t('settings.pointerLess')}</span>
                  <span>{t('settings.pointerMore')}</span>
                </div>
              </div>

              <label className="settings-toggle settings-toggle-dev">
                <input
                  type="checkbox"
                  checked={settings.developerMode}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, developerMode: event.target.checked }))
                  }
                />
                <span>
                  <strong>{t('settings.devMode')}</strong>
                </span>
              </label>

              {settings.developerMode && (
                <p className="settings-dev-note">
                  {t('settings.devNote', { unlocked: unlockedBiomes.length, total: BIOMES.length })}
                </p>
              )}

              {/* Estas três linhas saíram: "Entrada", "Orientação recomendada" e "Melhor cave
                  registrada".

                  As duas primeiras eram resposta a perguntas que o jogador já fez no
                  sistema — se pediu menos movimento no SO, se o aparelho está deitado.
                  Repetir a resposta na tela do jogo só ocupa espaço e dá a impressão
                  de que é uma opção, quando não é: não há interruptor ao lado.

                  A terceira é o estado do jogo dentro das configurações, e é a pior
                  das três: um número que muda sozinho, numa tela de preferências,
                  parece algo que a pessoa pode mexer. Ele já aparece no HUD e na
                  tela de jogos, onde ele é fato e não promessa. */}
              </div>

              <div className="settings-actions">
                <button className="menu-primary-btn compact" type="button" onClick={() => setShowSettings(false)}>
                  {t('common.close')}
                </button>

                <button
                  className="ghost-btn settings-reset-btn"
                  type="button"
                  onClick={onResetProgress}
                >
                  {t('common.resetProgress')}
                </button>
              </div>
            </div>
          </div>
  );
}
