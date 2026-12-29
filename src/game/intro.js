import { LOAD_LIMIT_MS, LOGO_FADE_MS } from './temposDeEntrada.js';

// Uma instância por abertura. A leitura do logo só começa após o carregamento.
export function startIntro(onFinish) {
  let closed = false;
  let loading = true;
  function cancel() {
    closed = true;
    clearTimeout(timer);
  }
  function finish() {
    if (closed) return;
    cancel();
    onFinish();
  }
  let timer = setTimeout(finish, LOAD_LIMIT_MS);
  function ready() {
    if (closed || !loading) return;
    loading = false;
    clearTimeout(timer);
    timer = setTimeout(finish, LOGO_FADE_MS);
  }
  return { ready, finish, cancel };
}
