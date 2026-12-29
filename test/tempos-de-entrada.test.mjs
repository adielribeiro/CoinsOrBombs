import test from 'node:test';
import assert from 'node:assert/strict';
import { startIntro } from '../src/game/intro.js';

test('os 2,4 segundos contam a partir da imagem pronta, mesmo com conexão lenta', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const finish = t.mock.fn();
  const session = startIntro(finish);
  t.mock.timers.tick(3700);
  session.ready();
  t.mock.timers.tick(2399);
  session.ready();
  assert.equal(finish.mock.callCount(),0);
  t.mock.timers.tick(1);
  assert.equal(finish.mock.callCount(),1);
});

test('o menu abre em quatro segundos se a imagem não responder', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const finish = t.mock.fn();
  startIntro(finish);
  t.mock.timers.tick(3999);
  assert.equal(finish.mock.callCount(),0);
  t.mock.timers.tick(1);
  assert.equal(finish.mock.callCount(),1);
});
