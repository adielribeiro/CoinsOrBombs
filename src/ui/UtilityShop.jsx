import React from "react";
import { capacidadeDeUtilitarios, hasUtilitySpace, utilityCount } from "../game/challenges.js";
import { UPGRADE_IDS, UPGRADES, chaveDoProximoBeneficio, custoDoProximoNivel, nivelDe, nivelMaximo } from "../game/melhorias.js";

export default function UtilityShop({ t, gameState, utilityCatalog, saldoReliquias, setShowUtilityShopModal, buyUtility, sellUtility, buyUpgrade }) {
  return (
          <div className="utility-shop-modal-overlay" data-tela="utilitaria" onClick={() => setShowUtilityShopModal(false)}>
            <div className="utility-shop-modal" onClick={(event) => event.stopPropagation()}>
              <div className="utility-shop-modal-header">
                <div>
                  <h2>{t('shop.title')}</h2>
                  <p>
                    {t('challenge.bag', {
                      n: utilityCount(gameState.utilities),
                      max: capacidadeDeUtilitarios(nivelDe(gameState, 'capacidade'))
                    })} · 🪙 {gameState.coins}
                  </p>
                </div>

                <button
                  className="utility-shop-close-btn"
                  type="button"
                  onClick={() => setShowUtilityShopModal(false)}
                >
                  {t('common.close')}
                </button>
              </div>

              <div className="utility-shop-line">
                {utilityCatalog.map((utility) => {
                  const hasSpace = hasUtilitySpace(
      gameState.utilities,
      capacidadeDeUtilitarios(nivelDe(gameState, 'capacidade'))
    );
                  const canBuy = hasSpace && gameState.coins >= utility.cost;
                  const owned = gameState.utilities?.[utility.id] ?? 0;

                  return (
                    <div key={utility.id} className="utility-shop-pill">
                      <div className="utility-shop-pill-top">
                        <span className="utility-shop-pill-icon">{utility.icon}</span>
                        <div className="utility-shop-pill-text">
                          <strong>{utility.name}</strong>
                          <small>{t('shop.inBag', { n: owned })}</small>
                        </div>
                      </div>

                      <p>{utility.description}</p>

                      <div className="shop-action-row">
                        <button
                          className="shop-buy-btn"
                          type="button"
                          onClick={() => buyUtility(utility)}
                          disabled={!canBuy}
                        >
                          {t('shop.buy', { n: utility.cost })}
                        </button>

                        {!canBuy && (
                          <small className="shop-buy-note">
                            {!hasSpace ? t('challenge.bagFull') : t('shop.missing', { n: utility.cost - gameState.coins })}
                          </small>
                        )}

                        <button
                          className="shop-sell-btn"
                          type="button"
                          onClick={() => sellUtility(utility)}
                          disabled={owned <= 0}
                        >
                          {owned > 0
                            ? t('shop.sell', { n: Math.max(1, Math.floor(utility.cost / 2)) })
                            : t('shop.empty')}
                        </button>
                      </div>
                    </div>
                  );
                })}

            </div>

            <div className="shop-section">
              <div className="shop-section-head">
                <h3>{t('shop.sectionUpgrades')}</h3>
                <span className="shop-relic-balance">
                  {t('shop.relicBalance', { n: saldoReliquias })}
                </span>
              </div>

              {/* Uma linha por melhoria, e não um cartão. Cinco cartões altos deixam
                  a seção mais longa que a tela, e o efeito de cada melhoria é uma
                  frase — que cabe ao lado do nome. O pips no meio é o nível: três
                  quadradinhos, e o que está aceso é o que a pessoa comprou. */}
              <div className="shop-upgrade-list">
                {UPGRADE_IDS.map((id) => {
                  const nivel = nivelDe(gameState, id);
                  const maximo = nivelMaximo(id);
                  const custo = custoDoProximoNivel(id, nivel);
                  const noMaximo = custo === null;
                  const podeComprar = !noMaximo && saldoReliquias >= custo;
                  const beneficio = chaveDoProximoBeneficio(id, nivel);

                  return (
                    <div
                      key={id}
                      className={`shop-upgrade-row${noMaximo ? ' no-maximo' : ''}`}
                    >
                      <span className="shop-upgrade-icon" aria-hidden="true">
                        {UPGRADES[id].icon}
                      </span>

                      <div className="shop-upgrade-info">
                        <strong>{t(`shop.upgrade.${id}.name`)}</strong>

                        {/* O benefício vem traduzido, e não a chave. Passar a chave
                            como valor de substituição imprimia `shop.upgrade.health.benefit`
                            na tela: a pessoa lia o nome do texto em vez do texto. */}
                        <p>
                          {noMaximo
                            ? t('shop.maxLevel')
                            : t('shop.upgradeNext', { benefit: beneficio ? t(beneficio) : '' })}
                        </p>
                      </div>

                      <div
                        className="shop-upgrade-pips"
                        aria-label={t('shop.level', { atual: nivel, max: maximo })}
                      >
                        {Array.from({ length: maximo }, (_, indice) => (
                          <span key={indice} className={indice < nivel ? 'aceso' : ''} />
                        ))}
                      </div>

                      <div className="shop-upgrade-action">
                        <button
                          className="shop-buy-btn"
                          type="button"
                          onClick={() => buyUpgrade(id)}
                          disabled={noMaximo || !podeComprar}
                        >
                          {noMaximo ? t('shop.maxLevel') : t('shop.buyNext', { n: custo })}
                        </button>

                        {/* A nota fica **abaixo** do botão, e não ao lado: ao lado ela
                            divide a largura com ele e o preço quebra em duas linhas. */}
                        {!podeComprar && !noMaximo && (
                          <small className="shop-buy-note">
                            {t('shop.notEnoughRelics')}
                          </small>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
  );
}
