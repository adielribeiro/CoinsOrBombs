import test from 'node:test';
import assert from 'node:assert/strict';
import { startIntro } from '../src/game/intro.js';

function setup(t) {
  t.mock.timers.enable({apis:['setTimeout']});
  const finish = t.mock.fn();
  const open = () => startIntro(finish);
  return { open, session:open(), calls:()=>finish.mock.callCount(), tick:ms=>t.mock.timers.tick(ms) };
}

test('cada abertura mostra a marca e termina uma única vez', t => {
  const {open,session,calls,tick} = setup(t);
  session.ready();
  tick(2400);
  assert.equal(calls(),1);
  tick(10000);
  assert.equal(calls(),1);
  const next = open();
  assert.equal(calls(),1);
  next.ready();
  tick(2400);
  assert.equal(calls(),2);
});

test('pular antes da carga impede que uma imagem atrasada interrompa o jogo', t => {
  const {session,calls,tick} = setup(t);
  session.finish();
  assert.equal(calls(),1);
  session.ready();
  session.finish();
  tick(6000);
  assert.equal(calls(),1);
});

test('pular durante a animação cancela o encerramento automático', t => {
  const {session,calls,tick} = setup(t);
  session.ready();
  tick(800);
  session.finish();
  assert.equal(calls(),1);
  tick(3000);
  assert.equal(calls(),1);
});

test('desmontagem cancela os dois tipos de espera', t => {
  const {open,session,calls,tick} = setup(t);
  session.cancel();
  const second = open();
  second.ready();
  second.cancel();
  tick(10000);
  assert.equal(calls(),0);
});
