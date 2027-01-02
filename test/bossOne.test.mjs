import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  BOSS_ONE_PHASES, BOSS_ONE_FLIGHT_MS, BOSS_ONE_COLUMNS,
  entersBossOne, beginBossOne, completeBossOne, bossOneAllowsBiome,
  normalizeBossOneCheckpoint, createBossOneBattle, startBossOneBattle,
  launchBossOneBomb, advanceBossOneBattle, bossOneBattleCheckpoint,
  canUseBossOneUtility, useBossOneUtility
} from '../src/game/bossOne.js';
import { estadoInicial, criarJogo, lerJogo, gravarEstadoDoJogo, hidratarEstado } from '../src/game/saves.js';
import { getBiomeForCave, recomecoAposMorte, TOTAL_CAVES } from '../src/game/progression.js';
import { LOCALES, createTranslator } from '../src/i18n/index.js';

const caveTenCleared = () => ({ ...estadoInicial(10), inLobby:true, lobbyReason:'exit', outcomeCave:10, nextCaveAvailable:11 });
const starting = () => beginBossOne({...caveTenCleared(), coins: 237, relics: 4, maxHp: 3, hp: 2});
const start = (checkpoint = starting()) => startBossOneBattle(createBossOneBattle(checkpoint));
const tick = advanceBossOneBattle;

test('apenas a saída da décima cave leva ao chefe; não é uma nova cave numerada', () => {
  assert.equal(TOTAL_CAVES, 60);
  const cleared = caveTenCleared();
  assert.ok(entersBossOne(cleared, 11));
  assert.ok(!entersBossOne({cave:10}, 11), 'selecionar a cave 10 não abre o chefe');
  assert.ok(!entersBossOne({...cleared,cave:9}, 10));
  assert.ok(!entersBossOne({...cleared,cave:20,outcomeCave:20,nextCaveAvailable:21}, 21));
  assert.ok(!entersBossOne({...cleared,inLobby:false}, 11), 'encontrar a saída sem confirmar não basta');
  assert.ok(!entersBossOne({...cleared,lobbyReason:'death'}, 11));
  assert.ok(!entersBossOne({...cleared,outcomeCave:9}, 11));
  assert.ok(!entersBossOne({...cleared,tutorialStep:'lobby'}, 11));
  assert.ok(!entersBossOne({...cleared,bossOneStage:'won'}, 11));
  const exploring = estadoInicial(10);
  assert.equal(beginBossOne(exploring), exploring);
  assert.equal(bossOneAllowsBiome(cleared,getBiomeForCave(11)),false);
  const s = starting();
  assert.equal(s.cave, 10);
  assert.equal(s.hp, 3);
  assert.equal(s.coins, 237);
  assert.equal(s.relics, 4);
  assert.equal(s.bossOneStage, 'fight');
  assert.equal(completeBossOne(s), s);
  assert.equal(bossOneAllowsBiome(s,getBiomeForCave(11)),false);
  assert.equal(bossOneAllowsBiome(s,getBiomeForCave(11),true),true);
});

test('três acertos reais nos pontos de impacto têm fases de 20, 15 e 10 segundos', () => {
  let s = start();
  assert.deepEqual(BOSS_ONE_PHASES.map(p=>p.duration),[20000,15000,10000]);
  assert.ok(BOSS_ONE_PHASES.every((p,i)=>i===0 || p.speed>BOSS_ONE_PHASES[i-1].speed));
  for (let phase=0; phase<3; phase++) {
    assert.equal(s.remainingMs,BOSS_ONE_PHASES[phase].duration);
    assert.equal(s.bossHp,3-phase);
    const target = Math.round(BOSS_ONE_FLIGHT_MS/1000*BOSS_ONE_PHASES[phase].speed);
    s = launchBossOneBomb(s,target);
    assert.ok(s.used[target]);
    assert.equal(launchBossOneBomb(s,4),s,'um lançamento por vez');
    s = tick(s,BOSS_ONE_FLIGHT_MS);
    assert.equal(s.bossHp,2-phase);
    assert.equal(s.feedback,'hit');
    assert.equal(s.playerHp,3);
    s = tick(s,750);
    if(phase<2) assert.ok(s.used.every(used=>!used));
  }
  assert.equal(s.status,'won');
  const checkpoint = {...starting(),...bossOneBattleCheckpoint(s)};
  const next = completeBossOne(checkpoint);
  assert.equal(next.cave,11);
  assert.equal(next.bossOneDefeated,true);
  assert.equal(next.bossOneStage,null);
  assert.equal(next.coins,237);
  assert.equal(next.relics,4);
  assert.ok(bossOneAllowsBiome(next,getBiomeForCave(11)));
});

test('bomba perdida consome a coluna, não tira vida do chefe ou do jogador', () => {
  let s = start();
  assert.equal(launchBossOneBomb(s,-1),s);
  assert.equal(launchBossOneBomb(s,BOSS_ONE_COLUMNS),s);
  s = launchBossOneBomb(s,8);
  s = tick(s, BOSS_ONE_FLIGHT_MS+40);
  assert.equal(s.remainingMs,19500);
  assert.equal(s.bossHp,3);
  assert.equal(s.playerHp,3);
  assert.ok(s.used[8]);
  assert.equal(launchBossOneBomb(s,8),s);
  assert.equal(s.impact.hit,false);
});

test('cronômetro zerado sempre custa um HP e repõe bombas na mesma fase', () => {
  let s = start();
  s = tick(s,19999);
  assert.equal(s.remainingMs,1);
  s = tick(s,1);
  assert.equal(s.playerHp,2);
  assert.equal(s.bossHp,3);
  assert.equal(s.feedback,'timeout');
  s = tick(s,850);
  assert.equal(s.remainingMs,20000);
  assert.equal(s.status,'running');
  assert.ok(s.used.every(used=>!used));
  for(let i=0;i<2;i++){s=tick(s,20000);s=tick(s,850);}
  assert.equal(s.status,'lost');
  assert.equal(s.playerHp,0);
  assert.equal(bossOneBattleCheckpoint(s).bossOneStage,'lost');
  assert.deepEqual(recomecoAposMorte(10),{cave:1,pedirBioma:false});
});

test('a colisão que ocorreria no instante zero não evita o dano do prazo', () => {
  let s = {...start(),remainingMs: BOSS_ONE_FLIGHT_MS};
  s = launchBossOneBomb(s,1);
  s = tick(s,BOSS_ONE_FLIGHT_MS);
  assert.equal(s.feedback,'timeout');
  assert.equal(s.playerHp,2);
  assert.equal(s.bossHp,3);
});

test('a posição do guardião não ultrapassa a linha B1', () => {
  let s=start();
  for(let i=0;i<600;i++){
    s=tick(s,17);
    assert.ok(s.position>=0 && s.position<=8);
  }
  assert.ok(s.direction===-1 || s.direction===1);
});

test('checkpoint conserva fase, vida, vitória e derrota, e não bloqueia saves antigos', () => {
  const memory = new Map();
  const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
  const id=criarJogo(storage,'Guardiao',{estado:starting()});
  let s={...starting(),bossOneHealth:2,hp:1};
  assert.ok(gravarEstadoDoJogo(storage,id,s));
  const loaded=lerJogo(storage,id);
  assert.equal(loaded.bossOneHealth,2);
  assert.equal(loaded.hp,1);
  assert.equal(loaded.bossOneStage,'fight');
  assert.equal(createBossOneBattle(loaded).remainingMs,15000);
  assert.ok(gravarEstadoDoJogo(storage,id,{...s,bossOneStage:'lost',hp:0}));
  assert.equal(createBossOneBattle(lerJogo(storage,id)).status,'lost');
  assert.ok(gravarEstadoDoJogo(storage,id,{...s,bossOneStage:'won',bossOneHealth:0,bossOneDefeated:true}));
  assert.equal(createBossOneBattle(lerJogo(storage,id)).status,'won');
  assert.equal(hidratarEstado({cave:11,bestCave:10}).bossOneDefeated,true);
  assert.equal(hidratarEstado({cave:1,bestCave:24}).bossOneDefeated,true);
  assert.equal(hidratarEstado({cave:10,bestCave:10}).bossOneDefeated,false);
  assert.equal(normalizeBossOneCheckpoint({cave:9,bossOneStage:'fight'}).bossOneStage,null);
});

test('arena possui traduções em todos os dez idiomas', () => {
  for(const locale of LOCALES){
    const translate=createTranslator(locale.id);
    for(const k of ['title','phase','slow','medium','fast','enemyHp','launch','instructions','start','hit','timeout','victory','defeat','advance']){
      const key='bossOne.'+k;
      assert.notEqual(translate(key),key,locale.id);
    }
  }
});


// A interface só deve revelar o nome/objetivo na arena, não no seletor
// de biomas nem no lobby de recompensas que precede o encontro.
test('a escolha de biomas e a confirmação da última cave não revelam o chefe', async () => {
  const source = await readFile(new URL('../src/App.jsx',import.meta.url),'utf8');
  const selector = source.slice(source.indexOf('{showBiomeSelect && ('));
  assert.ok(selector.includes("t('biomeSelect.unlockAt'"));
  assert.doesNotMatch(selector, /t\(['"]bossOne\./);
  assert.match(source, /enteringBossOne \? t\('pause.continue'\)/);
  assert.match(source, /\{!enteringBossOne && \(/);
  for(const locale of LOCALES){
    const translate=createTranslator(locale.id);
    assert.notEqual(translate('biomeSelect.unlockAt',{n:10}),'biomeSelect.unlockAt');
  }
});

test('apenas a poção de vida funciona na arena, sem reiniciar o cronômetro', () => {
  const inventory = {lifePotion:2,revealBomb:3,safePath:4};
  let s = start({...starting(),utilities:inventory});
  assert.equal(useBossOneUtility(s,'lifePotion'),s,'não gasta com vida cheia');
  s = tick(s,20000);
  assert.equal(s.playerHp,2);
  assert.equal(s.feedback,'timeout');
  assert.ok(canUseBossOneUtility(s,'lifePotion'));
  assert.equal(useBossOneUtility(s,'revealBomb'),s);
  assert.equal(useBossOneUtility(s,'safePath'),s);
  assert.equal(useBossOneUtility(s,'lifePotion',true),s);
  s = useBossOneUtility(s,'lifePotion');
  assert.equal(s.playerHp,3);
  assert.deepEqual(s.utilities,{...inventory,lifePotion:1});
  assert.equal(inventory.lifePotion,2,'não modifica o checkpoint por referência');
  s = tick(s,850);
  s = tick(s,20000);
  s = tick(s,850);
  s = tick(s,1400);
  const before = s;
  s = useBossOneUtility(s,'lifePotion');
  assert.equal(s.playerHp,3);
  assert.equal(s.remainingMs,before.remainingMs);
  assert.equal(s.position,before.position);
  assert.equal(s.bossHp,before.bossHp);
  assert.deepEqual(s.utilities,{...inventory,lifePotion:0});
  assert.equal(useBossOneUtility({...s,playerHp:2},'lifePotion').playerHp,2);
});

test('poção respeita a melhoria de cura, não ressuscita e é registrada no save', () => {
  const inventory = {lifePotion:2,revealBomb:3,safePath:4};
  let s = start({...starting(),maxHp:5,hp:1,melhoriaLifePotion:2,utilities:inventory});
  s = useBossOneUtility(s,'lifePotion');
  assert.equal(s.playerHp,4);
  s = useBossOneUtility(s,'lifePotion');
  assert.equal(s.playerHp,5);
  assert.equal(s.utilities.lifePotion,0);
  const wounded = start({...starting(),hp:1,utilities:inventory});
  const lost = tick(wounded,20000);
  assert.equal(lost.playerHp,0);
  assert.equal(useBossOneUtility(lost,'lifePotion'),lost);
  const won = {...wounded,status:'won',bossHp:0};
  assert.equal(useBossOneUtility(won,'lifePotion'),won);
  const checkpoint = {...starting(),utilities:inventory};
  const battle = useBossOneUtility(tick(start(checkpoint),20000),'lifePotion');
  const memory = new Map();
  const storage = {getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
  const id = criarJogo(storage,'Poção na arena',{estado:checkpoint});
  assert.ok(gravarEstadoDoJogo(storage,id,{...checkpoint,...bossOneBattleCheckpoint(battle)}));
  const loaded = lerJogo(storage,id);
  assert.deepEqual(loaded.utilities,{...inventory,lifePotion:1});
  assert.equal(loaded.hp,battle.playerHp);
  assert.deepEqual(createBossOneBattle(loaded).utilities,loaded.utilities);
  const next = completeBossOne({...loaded,bossOneStage:'won',bossOneHealth:0});
  assert.deepEqual(next.utilities,loaded.utilities);
});
