import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, swap, createPad, readPad, rumble } from '../src/archPad.js';

test('remapeamento troca dois botões sem perder a volta ou os direcionais', () => {
  const map = swap(defaults,0,3);
  assert.equal(map[0],3);
  assert.equal(map[3],0);
  assert.deepEqual(swap(map,0,0),defaults);
  for (const fixed of [8,9,12,13,14,15]) assert.deepEqual(swap(map,0,fixed),map);
});

test('controle em outra porta, botão segurado, reconexão e zona morta', t => {
  const pad = {connected:true,buttons:defaults.map(()=>({pressed:false,value:0})),axes:[.08,0]};
  const mock = (key,value) => {
    const original = Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>original ? Object.defineProperty(globalThis,key,original) : delete globalThis[key]);
  };
  mock('navigator',{getGamepads:()=>[null,pad]});
  mock('document',{hidden:false});
  mock('localStorage',{getItem:()=>JSON.stringify(swap(defaults,0,3))});
  const reader = createPad('test',{});
  assert.equal(reader.poll().action,null);
  pad.buttons[3].pressed=true;
  assert.equal(reader.poll().action,0);
  assert.equal(reader.poll().action,null);
  pad.connected=false;
  assert.equal(reader.poll().device,null);
  pad.connected=true;
  pad.buttons[3].pressed=false;
  pad.axes[0]=.8;
  assert.equal(reader.poll().action,15);
  pad.axes[0]=0;
  pad.buttons[12].value=1;
  assert.equal(reader.poll().action,12);
  pad.vibrationActuator = {playEffect:()=>{throw Error('Sem suporte');}};
  assert.doesNotThrow(()=>rumble());
  navigator.getGamepads=()=>{throw Error('Bloqueado');};
  assert.equal(readPad(),undefined);
});
