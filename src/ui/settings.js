import { SENSIBILIDADE_PADRAO, VELOCIDADE_PADRAO } from '../game/ponteiro.js';
import { readStoredLocale } from '../i18n/index.js';

export const SETTINGS_STORAGE_KEY = 'coinsorbombs:settings:v1';
export const PROFILE_STORAGE_KEY = 'coinsorbombs:profile:v1';

/**
 * Configurações que o jogador escolhe.
 *
 * `reducedMotion` e `showGrid` saíram daqui junto com os interruptores. As duas
 * agora são derivadas: a animação reduzida vem de `prefers-reduced-motion` e a
 * grade fica sempre desligada. Ver `buildSceneSettings`.
 *
 * `language` não tem um valor fixo aqui, e essa é a diferença em relação às
 * outras três. As três são decisões do jogador com um padrão razoável; o idioma
 * depende de uma informação que só o navegador tem — o idioma que a pessoa lê.
 * `readStoredLocale` resolve a ordem: o que foi salvo, senão o que o navegador
 * pede, senão português. Escrever `'pt-BR'` aqui sobrescreveria a detecção com um
 * literal, e o navegador em espanhol receberia português sem nunca perguntar.
 */
export const DEFAULT_SETTINGS = {
  persistProgress: true,
  autoFullscreen: true,
  developerMode: false,
  /**
   * A escala entre o empurrão do analógico e o deslocamento do ponteiro.
   *
   * `1` é o padrão e não é um número arbitrário: é a velocidade que um mouse
   * "de média" entrega. Os outros valores são de `SENSIBILIDADES`, e não uma
   * aritmética — um `+0.25` deixaria o estado guardar valores que o menu não
   * sabe mostrar.
   */
  ponteiroSensibilidade: SENSIBILIDADE_PADRAO,
  /**
   * O teto de quanto o ponteiro anda por segundo.
   *
   * Separate da sensibilidade de propósito. A sensibilidade é a resposta embaixo —
   * quanto anda com um empurrão pequeno, que é a mira fina. A velocidade é o teto:
   * quanto anda no fim do curso, que é o deslocamento longo. Se fossem um número
   * só, quem quisesse atravessar a tela depressa acabaria com a mira fina também
   * acelerada.
   */
  ponteiroVelocidade: VELOCIDADE_PADRAO
};

/**
 * Lê as configurações, descartando as chaves que deixaram de existir.
 *
 * `readStorage` faz merge com o que está salvo, e é o comportamento certo para
 *_defaults_ novos. Mas para uma chave REMOVIDA ele é o contrário do que se
 * quer: o `showGrid: true` de um jogador que tinha ligado a grade voltava do
 * navegador e entrava no estado, mesmo sem mais nenhum interruptor na tela.
 *
 * O efeito prático era o pior dos dois: a cena recebia `showGrid: true` e
 * desenhava a grade, e o jogador não tinha caminho para desligar. `buildSceneSettings`
 * já neutraliza isso, mas deixar a chave no estado é armadilha para quem for
 * mexer aqui depois — um `settings.showGrid` lido em qualquer lugar voltaria a
 * valer sem ninguém saber por quê.
 *
 * Descartar na leitura faz o `localStorage` se curar sozinho na próxima
 * gravação, e o estado passa a descrever só o que existe.
 */
const CHAVES_DE_SETTINGS_REMOVIDAS = ['reducedMotion', 'showGrid'];

export function readSettings() {
  const lido = readStorage(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS);
  const limpo = { ...lido };

  for (const chave of CHAVES_DE_SETTINGS_REMOVIDAS) {
    delete limpo[chave];
  }

  // O idioma é resolvido DEPOIS do merge, e nunca a partir dele. Um valor
  // salvo que não existe mais no jogo — idioma removido numa atualização, ou
  // storage editado à mão — é ignorado, e a detecção do navegador assume. Sem
  // isso o estado descreveria um idioma que nenhuma cadeia sabe traduzir, e o
  // `createTranslator` cairia no português calado em vez de detectar.
  limpo.language = readStoredLocale(SETTINGS_STORAGE_KEY);

  return limpo;
}

export function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // modo privado / storage bloqueado: o jogo segue funcionando sem persistir
  }
}
export function isCoarsePointerDevice() {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia !== 'function') return false;

  return window.matchMedia('(pointer: coarse)').matches;
}

/**
 * O sistema pede menos animação?
 *
 * Havia um interruptor "Reduzir animações" nas configurações, e ele saiu. A
 * opção não foi junto com o comportamento: agora quem desliga partículas, o
 * tremor da picareta e o pulso da saída é o SISTEMA, pelo
 * `prefers-reduced-motion`.
 *
 * A troca é melhor do que aoption original em dois sentidos. Primeiro, não
 * exige que o jogador saiba que existe a opção, procure no menu e ligue.
 * Segundo, respeita a preferência de quem muda o sistema inteiro, e não só
 * este site. Apagar o interruptor e manter o comportamento preso num booleano
 * salvo seria tirar a acessibilidade de quem depende dela.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia !== 'function') return false;

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * O que vai para a cena do Phaser.
 *
 * Sai de uma função, e não dos dois `dispatchEvent` inline, porque eles já
 *eram dois lugares para manter em sincronia e era exatamente aí que a
 * divergência apareceria: um enviaria `reducedMotion` e o outro não.
 */
export function buildSceneSettings(settings) {
  return {
    ...settings,
    reducedMotion: prefersReducedMotion(),
    // A grade isométrica também perdeu o interruptor. Aqui vai explícito
    // porque `readStorage` faz merge com o que está salvo: um jogador que tinha
    // ligado a grade continuaria com ela ligada, sem nenhum caminho para
    // desligar. Fixar o valor é o que neutraliza a preferência antiga.
    showGrid: false
  };
}

/**
 * A detecção antiga era só `largura <= 900 && altura > largura`, o que
 * classificava janelas de desktop estreitas como celular em retrato. Pior:
 * o gate de rotação só ficava visível abaixo de 640px de CSS, então entre
 * 641px e 900px o menu era escondido E o aviso não aparecia — tela preta
 * sem nenhum caminho para recuperar.
 */
export function needsLandscapeGate() {
  if (typeof window === 'undefined') return false;
  if (!isCoarsePointerDevice()) return false;
  if (window.innerWidth <= window.innerHeight) return true;

  return window.innerWidth <= 560;
}

export function tryLockLandscape() {
  if (typeof window === 'undefined') return;

  const orientationApi = window.screen?.orientation;

  if (orientationApi?.lock) {
    orientationApi.lock('landscape').catch(() => {
      // alguns navegadores bloqueiam essa chamada
    });
  }
}
