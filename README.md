<div align="center">

# CoinsOrBombs

**Minere moedas. Desvie das bombas. Encontre a saída.**

Versão **0.5.3** · ArchangelSoft

Jogo isométrico de mineração e risco — cada rocha esconde uma moeda, uma
relíquia, uma bomba ou a saída da caverna.

[![Jogar](https://img.shields.io/badge/Jogar-GitHub%20Pages-8df0b0?style=flat-square)](https://adielribeiro.github.io/CoinsOrBombs/game/)
[![Vercel](https://img.shields.io/badge/Vercel-coins--or--bombs.vercel.app-646CFF?style=flat-square)](https://coins-or-bombs.vercel.app)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=20232A)](https://react.dev)
[![Phaser](https://img.shields.io/badge/Phaser-3-EC7B31?style=flat-square&logo=phaser&logoColor=20232A)](https://phaser.io)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=20232A)](https://vite.dev)
[![License](https://img.shields.io/badge/license-MIT-8df0b0?style=flat-square)](LICENSE)

[▶ Jogar agora](https://adielribeiro.github.io/CoinsOrBombs/game/) ·
[🌐 Landing page](https://adielribeiro.github.io/CoinsOrBombs/) ·
[🐛 Reportar bug](https://github.com/adielribeiro/CoinsOrBombs/issues/new?template=bug_report.yml)

</div>

---

![Gameplay](docs/assets/gameplay.jpg)

## Desafios de exploração

A partir da cave 3, a saída normalmente exige escavação. Sempre existe uma rota sem bombas;
as duas primeiras caves mantêm um corredor aberto para aprendizado.

- Marcas amarelas indicam bombas especiais: `!$` saqueia até 12 moedas (10%),
  `!⛏` exige dois golpes extras nas próximas três rochas manuais e `!2`/`!3`
  causa dois/três pontos de dano. Saque e desgaste também causam um de dano.
- Marcas verdes indicam obstáculos opcionais próprios do bioma. O primeiro
  toque explica custos e benefícios, sem escavar. Você pode seguir outro caminho.
- A mochila começa com três espaços compartilhados e chega a seis com melhorias. Saves antigos
  preservam inventários maiores; use ou venda itens antes de adquirir outros.
- Relíquias, melhorias de relíquias e cartas fixas são preservadas. Efeitos de desgaste acabam
  após três rochas ou ao trocar de cave. A quebra bônus não aciona desafios opcionais.

Veja a curva, custos e limites em [Balanceamento da exploração](docs/gameplay-balance.md).

## O que é

Um jogo de **exposição e risco**, na pegada de minesweeper com visual 2D isométrico.
Você começa numa borda da caverna e só pode quebrar rochas que já tocam uma área
aberta. Cada rocha quebrada pode revelar:

| Achado | Efeito |
| --- | --- |
| 🪙 Moeda | +1 moeda (chance de bônus com a melhoria de garimpo) |
| 💣 Bomba | **-1 de vida**. Chegar a zero encerra a run |
| 🔮 Relíquia | Uma a três por cave; saldo para melhorias e registro na coleção |
| 🕳️ Saída | Encerra a cave e libera a próxima |
| 🪨 Nada | Só pedra e poeira |

A vida **não regenera sozinha**. Todo o jogo é sobre quantas bombas você aceita
arriscar antes de achar a saída.

## Tutorial

Ao selecionar **Jogar** pela primeira vez, uma caverna de treinamento ensina
mineração, moedas, bombas, vida, as três poções, relíquias, saída e melhorias.
São 16 etapas: nove na caverna (incluindo vida, morte e origem dos utilitários) e sete no lobby e na loja, com prática de
compra, revenda e melhoria permanente. O mapa é fixo, com ações guiadas e
opção de pular. **Tutorial** fica disponível
no menu principal para repetir o treino a qualquer momento.

O tutorial não conta como uma das 60 caves: nenhum recurso, melhoria ou
estatística nele obtido entra na campanha. Saves existentes não são alterados.

## Chefe da Mina Solar

Após concluir a cave 10 e escolher a melhoria, o Guardião Solar enfrenta o
jogador em uma arena de nove posições. Aperte o botão da picareta (linha B)
ou as teclas 1–9 para lançar sua bomba (linha C) ao ponto de impacto C1, quando
o chefe na linha B1 estiver prestes a cruzar a coluna correspondente.
Cada bomba pode ser usada uma vez por rodada; um acerto recarrega todas e
reduz o tempo da próxima fase: 20, 15 e 10 s. Um cronômetro esgotado detona as
bombas e retira 1 HP; a mesma fase reinicia. Derrotado, o jogador volta à cave
1 mantendo moedas e permanentes. Vencendo, avança à Gruta de Gelo. O save mantém
as vidas e a fase do chefe; ao recarregar, começa uma nova tentativa da fase.
O modo desenvolvedor pode testar a cave 10 diretamente.

## Como jogar

Tudo acontece com **clique, toque ou controle**. Mouse, teclado e gamepad jogam o
mesmo jogo, do menu à última cave.

1. **Quebre a borda da área aberta.** O contorno da rocha fica **verde** quando
   ela está ao seu alcance e **vermelho** quando está cercada por outras rochas.
2. **Ache a saída escondida.** Uma das rochas é a saída. Só quebrando você
   descobre qual — e na hora pode escolher entre sair ou continuar garimpando.
3. **Leia o risco.** O contador 💣 no HUD mostra quantas bombas ainda restam na
   cave. Ele só desce quando você quebra uma.
4. **Melhore a cada cave.** Entre caves, escolha 1 de 3 melhorias temporárias ou, ao concluir um bioma, 1 de 4 melhorias fixas. É possível trocar as opções pagando moedas.

Morrer não zera a run: você volta ao **início do bioma atual** e mantém moedas,
objetivos, relíquias, melhorias compradas com relíquias e cartas fixas. As cartas temporárias retornam ao piso fixo.

## Controle

Xbox, PlayStation e genéricos chegam pelo mesmo caminho: `navigator.getGamepads()`
devolve os mesmos índices para todos, porque o driver é do sistema. O que muda é o
nome do botão, e a tradução para índice fica em um lugar só, em `src/game/gamepad.js`.

| Ação | Xbox | PlayStation |
| --- | --- | --- |
| Confirmar, ativar o item em foco | `A` | `X` |
| Voltar, fechar a tela aberta | `B` | `Círculo` |
| Pular uma sequência de texto | `B` / `X` | `Círculo` / `Quadrado` |
| Pausar e retomar | `Start` | `Options` |
| Navegar e mirar | Direcional e analógico esquerdo | Idem |
| Mirar continuamente | Analógico esquerdo | Idem |

**Confirmar mira, e não o item em foco, quando a mira está sobre um botão do HUD.** É
o mesmo caminho que o clique do mouse faz: a seta aponta, e o `A` aciona o que está
embaixo dela. Sem essa regra, mirar num botão e apertar `A` quebraria uma pedra ao
mesmo tempo.

**Direcional dá um passo por aperto**, e segurar repete depois de 380 ms — é o que
permite varrer o mapa sem perder precisão na mira. Na caverna o direcional anda a
mira, e o `A` quebra a pedra sob ela.

O foco é sempre visível: um anel marca o item em foco, e ele **fica** enquanto houver
controle conectado. Quem joga com analógico segura a direção para repetir, e um anel
que pisca some justo quando está servindo.

**Limitação conhecida:** o botão de tela cheia do HUD está fora do alcance da ponta do
ponteiro, que para antes da faixa onde os botões de canto ficam. A pausa não sofre com
isso — `Start` abre e fecha. A tela cheia continua sem atalho por controle.

## Progressão

**6 biomas × 10 caves = 60 caves.** Cada bioma tem cenário, paleta, relíquia e
multiplicadores próprios de moeda e bomba.

| Bioma | Caves | Desbloqueia | Relíquia | Moedas | Bombas |
| --- | --- | --- | --- | --- | --- |
| 🟡 Mina Solar | 1–10 | Início | Presa Âmbar | ×1.00 | ×1.00 |
| 🔵 Gruta de Gelo | 11–20 | Cave 10 | Flor de Gelo | ×0.94 | ×1.04 |
| 🔴 Profundezas Rubras | 21–30 | Cave 20 | Núcleo Incandescente | ×1.02 | ×1.08 |
| 🟣 Ruínas Abissais | 31–40 | Cave 30 | Placa das Ruínas | ×0.96 | ×1.12 |
| 🩵 Galeria de Vento | 41–50 | Cave 40 | Concha de Rajada | ×1.12 | ×0.94 |
| 💎 Câmara de Cristal | 51–60 | Cave 50 | Núcleo de Prisma | ×0.88 | ×1.20 |

A Galeria de Vento é o alívio no meio da progressão: mais moedas e menos bombas
que qualquer outra. A Câmara de Cristal é o oposto, e é a mais cara do jogo.

Cada mapa é gerado do zero. Desde a cave 3, quatro perfis alternam: túneis estreitos, galerias abertas, veios de moedas e câmaras laterais. As câmaras podem oferecer dois obstáculos opcionais. A curva de resistência, a rota segura e as relíquias continuam preservadas.

### Melhorias

Seis trilhas sorteadas a cada cave concluída:

| Trilha | Efeito |
| --- | --- |
| ⛏️ Picareta | −1 clique por rocha (até 6 níveis de carta) |
| 🛡️ Vitalidade | +1 vida máxima |
| 🪙 Moedas | chance de coletar moedas extras |
| 🪨 Rochas | chance de quebrar uma rocha extra em cascata |
| 🎒 Utilitário | chance de dropar um consumível ao quebrar |
| 💣 Bombas | chance de revelar uma bomba escondida |

### Melhorias permanentes de relíquias

| Melhoria | Nível 1 | Nível 2 | Nível 3 |
| --- | ---: | ---: | ---: |
| Vitalidade | 3 | 6 | 10 |
| Picareta | 4 | 6 | 9 |
| Poção de Vida | 3 | 4 | 6 |
| Revelar Bombas | 3 | 4 | 6 |
| Mochila | 3 | 5 | 7 |
| Caminho Seguro | 4 | 5 | 7 |

Total: 95 relíquias. Cada cave tem 1 (40%), 2 (50%) ou 3 (10%) relíquias; a
expectativa nas 60 caves é de 102 se todas forem coletadas. As relíquias
coletadas não reaparecem. O ajuste de preços não altera níveis comprados nem
saldos de saves existentes e não concede reembolso retroativo.

### Utilitários

Nenhum deles é bloqueado por momento da run: enquanto você estiver dentro de
uma cave e tiver o item na mochila, pode usar.

| Item | Efeito |
| --- | --- |
| ❤️ Poção de Vida | Recupera 1 ponto de vida |
| 💣 Poção Dedo-Duro | Revela uma bomba escondida no mapa atual |
| 🧭 Poção Caminho Seguro | Marca a rota da entrada até a saída que **não passa por nenhuma bomba** |

A rota segura atravessa a rocha de propósito — ela diz exatamente quais
pedras quebrar e em que ordem, sem tomar bomba. Todo mapa gerado tem pelo
menos uma rota dessas; se as bombas isolarem a saída, o gerador limpa só as
bombas do caminho mais curto.

Comprados na loja do lobby (e revendidos por metade) ou encontrados como drop.
Quando um uso não teria efeito (vida cheia, nenhuma bomba sobrando na cave) o
item **não é consumido** e um aviso rápido aparece embaixo.

## Feedback durante a exploração

A tela não mostra log de ação. O retorno do que aconteceu fica no próprio
mapa: a moeda subindo com o valor, a explosão com o flash de câmera, a
relíquia dourada, o tremor da rocha, o `-N` flutuando com os cliques que
faltam, e o contorno vermelho quando você clica numa rocha ainda cercada.

## Idiomas

O jogo fala **dez idiomas**: Português (Brasil), Inglês, Espanhol, Francês, Alemão,
Italiano, Polonês, Hindi, Chinês (simplificado) e Japonês. O seletor é o item
**Idioma** no menu principal, e a troca vale na hora, sem reiniciar.

Quem nunca escolheu recebe o idioma **do navegador**. A detecção casa por
prefixo — `en-GB` encontra `en`, `pt-PT` encontra `pt-BR`, `zh-HK` encontra
`zh-CN` — e varre a lista de preferências do navegador na ordem, então alguém com
navegador em `[ja, en]` vê japonês. Se nada casar, fica em português.

A lista mostra o nome **no próprio idioma** primeiro e o nome em português ao
lado, menor, porque quem abre essa tela talvez ainda não saiba ler português.

### Como o texto está organizado

- `src/i18n/index.js` — o registro de idiomas, a detecção, o interpolador e as
  regras de plural.
- `src/i18n/locales/<id>.js` — um arquivo por idioma.
- **`src/i18n/locales/pt-BR.js` é a fonte da verdade do conjunto de chaves.** As
  chaves novas entram lá primeiro, e `test/i18n.test.mjs` exige que os outros
  nove tenham exatamente o mesmo conjunto. Sem isso, traduzir nove idiomas vira
  nove fontes de buraco silencioso: a chave que ninguém traduziu não dá erro, ela
  mostra o nome da chave na tela.

Uma chave que falta **aparece com o nome**, no formato `[fr] lobby.proxmaCave`.
Devolver string vazia esconderia o erro; devolver a chave deixa o buraco visível.

Plural é por idioma, de verdade. Cinco chaves mudam de forma com o número, e o
polonês é o caso que justifica o mecanismo: `one` para 1, `few` para 2 a 4
(exceto 12 a 14) e `many` para o resto — 1 *jaskinia*, 3 *jaskinie*, 5 *jaskiń*.
Chinês e japonês não têm plural e declaram uma forma só.

`progression.js` guarda a chave de tradução ao lado do texto em português
(`nameKey` ao lado de `name`) e a tela usa a chave. Nada resolve texto no módulo:
um nome resolvido no carregamento ficaria preso no idioma de quem abriu o jogo.

## Imagens e peso do pacote

O pacote inclui texturas, fundos, entradas, fontes e cenas narrativas.
Os seis atlas de chão, rochas, fundos e entradas são carregados no boot para
evitar falhas de textura ao trocar de bioma. As fontes e o restante da arte
são servidos localmente, sem depender de serviços externos. A redução do tempo
de boot continua sendo uma meta de performance; medições antigas de tamanho
não representam a versão atual.

### Fatiando a arte

- `node scripts/slice-rocks.mjs` — recorta os sprites de rocha em folhas 4x4 de
  168px, e recorta **pela base**, que é o que faz a rocha assentar no chão.
- `node scripts/trim-entrances.mjs` — apara e reduz as seis entradas de caverna. A
  arte de origem tem 1244px de largura para uma peça de 115px na tela (1,2x o
  tile). O alvo é 480px: dimensionado quando a entrada estava a 2,4x, e ainda dá
  espaço para ela crescer sem refazer a arte.
- `node scripts/trim-props.mjs` — apara a picareta.

Todos os três recusam escrever quando a pasta de origem não está lá, e nenhum
regenera arte que não é derivada. As entradas são carregadas **junto** com o
fundo, no mesmo pedido: o fundo é 2,9 MB e a entrada 380 KB, e separadas seriam
dois ciclos de rede para ganhar nada.

`src/game/entrances.js` guarda a chave, a proporção e o tamanho do arquivo de
cada entrada. A proporção **é por bioma** — medida, vai de 0,831 (Ruínas) a
0,883 (Cristal) — e `test/props.test.mjs` compara as três coisas com o PNG em
disco, que é o que impede a constante de divergir da arte sem ninguém avisar.

## Configurações

- **Tela cheia ao começar** — entra em tela cheia ao iniciar a run. Ligado por
  padrão; desligue se preferir jogar com a barra do navegador visível.
- **Lembrar melhor cave** — salva o recorde em `localStorage`.
- **Modo desenvolvedor** — libera os seis biomas de uma vez, para pular direto
  para qualquer ambiente sem jogar a progressão inteira.

O idioma e o modo desenvolvedor sobrevivem a **Reiniciar progresso**: o botão é
sobre a run, não sobre como a pessoa lê.

### Sobre a animação reduzida

Não há interruptor, e nunca houve a versão boa dele. Partículas, tremor da
picareta e pulsos da saída desligam sozinhos quando o sistema pede, por
`prefers-reduced-motion`. Quem configura "reduzir movimento" no SO ou no
sistema operacional recebe o comportamento sem procurar nada no menu, e quem
mexeu na preferência do sistema inteiro vê o site respeitar.

### Sobre a grade isométrica

Não existe mais. O chão é uma superfície contínua, sem malha, e a grade por
cima era justamente o que denunciava a grade.

### Sobre a tela cheia

O pedido sai do mesmo clique que entra na run, porque a Fullscreen API só
aceita um gesto do usuário — pedir depois da intro seria recusado. Em celular
não existe `Esc`, então há um botão no canto inferior para sair durante a
partida (no desktop, `Esc` também funciona).

No Android, travar a orientação em paisagem só funciona **já** em tela cheia,
por isso o travamento é refeito depois que o pedido resolve.

**No iPhone e no iPad não é possível**: o Safari não implementa Fullscreen
API para páginas web. O caminho equivalente é instalar o jogo pela Tela de
Início, que roda sem a barra do navegador. O jogo avisa isso nas configurações
em vez de falhar em silêncio.

O jogo também detecta celular e pede o modo paisagem; em desktop não há aviso.

## Rodando localmente

Requer **Node 20.19+** (ou 22+).

```bash
git clone https://github.com/adielribeiro/CoinsOrBombs.git
cd CoinsOrBombs
npm install
npm run dev      # http://localhost:5173
```

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento com HMR |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build na porta 3000 |
| `npm run pages` | Build + copia para `docs/game` (o que o Pages serve) |
| `node scripts/fetch-fonts.mjs` | Rebaixa as fontes do Google Fonts para `public/assets/fonts` |
| `node scripts/generate-ground.mjs` | Gera os atlas do chão, um por bioma |
| `node scripts/preview-biomes.mjs` | Monta o chão de todos os biomas lado a lado |
| `node scripts/generate-backdrops.mjs` | Gera o fundo de caverna dos biomas sem arte pintada |
| `node scripts/preview-ground.mjs` | Reproduz a camada de chão em Node e mede a costura |
| `node scripts/measure-reference.mjs <img>` | Mede uma imagem de referência: contraste por escala, seixos, bordas |
| `node scripts/measure-floor-scales.mjs` | Compara o perfil do chão com a referência |
| `node scripts/attribute-contrast.mjs` | Zera um termo do relevo por vez e mede o efeito |
| `node scripts/measure-lambert.mjs` | Distribuição do termo de luz |

O `vite.config.js` usa `base: './'`, então o mesmo build roda na raiz, em
`/CoinsOrBombs/` e em qualquer subpasta.

## Como está hosted

| Onde | Endereço | Quem faz |
| --- | --- | --- |
| GitHub Pages | `adielribeiro.github.io/CoinsOrBombs` | [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) a cada push na `main` |
| Vercel | `coins-or-bombs.vercel.app` | Conecta direto no repositório |

O `docs/` é a landing page e o `docs/game/` é o build do jogo — é isso que o
Pages serve. Para publicar a landing page localmente, sirva `docs/` por HTTP
(não funciona via `file://`).

### Habilitando o GitHub Pages (uma vez)

O Pages exige uma configuração manual no repositório — a API que cria a
página pede permissão de administração, então nem o `GITHUB_TOKEN` do
workflow consegue fazer isso. Em **Settings → Pages → Build and deployment**:

- **Source**: `GitHub Actions`
- Clique em **Save**

Depois disso, a cada push na `main` o deploy publica sozinho. Para
republicar sem novo commit: **Actions → Deploy GitHub Pages → Run
workflow**. O workflow `Verificar se o GitHub Pages esta habilitado` diz
exatamente o que falta caso ele nunca rode.


## Identidade visual

A interface segue a linguagem de **tela de título de console**: a arte do jogo
ocupa a tela toda e a UI recua por cima.

- **Menu em coluna à esquerda**, com itens em caixa alta e tracking largo,
  separadores de 1px e uma barra de acento que preenche no hover. Sem botão
  preenchido com gradiente.
- **Números em monoespaçada** com labels minúsculas — o HUD lê como
  telemetria, não como cartões.
- **Hairline no lugar de card**: borda de 1px em vez de sombra e blur.
- **Tipografia embutida** (396 KB, subsets latin e latin-ext), para o PWA ter
  a mesma cara offline:

| Uso | Família |
| --- | --- |
| Título, títulos de seção | Cinzel |
| Menus, botões, labels, texto | Barlow + Barlow Condensed |
| Números, contadores, códigos de cave | IBM Plex Mono |

No menu principal o mapa entra em **modo attract**: os marcadores `IN` e
`SAÍDA` não são desenhados, porque apareciam por cima da vinheta e pareciam
defeito em vez de arte.

`Esc` fecha modais e sai da tela cheia (nessa ordem, cada um por vez).

### O chão

O chão **não é arte de tile**. A arte anterior (`floor_*.png`) era um bloco com
uma grelha 3x3 de nove lajes e rejunte escuro; desenhada célula a célula, a
malha se repetia em cada tile e o piso lia como azulejo. Nenhum ajuste de
escala remove aquilo, porque a grade está gravada dentro do PNG.

Hoje o chão é uma superfície contínua sintetizada em `src/game/ground.js`, como
função das coordenadas **contínuas** de mapa — a inversa da projeção isométrica:

```
colf =  dx / tileWidth  + dy / tileHeight
rowf = -dx / tileWidth  + dy / tileHeight
```

Como a função não depende da célula, duas células que compartilham uma aresta
amostram a mesma curva. A emenda é contínua **por construção**: não há costura
para fechar nem ajuste para acertar. `scripts/generate-ground.mjs` recorta essa
superfície num atlas de 14x12 células, **um por bioma**.

**Estrutura, não amplitude.** A primeira versão contínua ainda lia como chão
liso, e a causa não era contraste baixo: era falta de estrutura. Ruído alto não
vira terra, vira granulado. O que faz uma caverna ler como solo é um **campo de
altura iluminado**:

- `groundHeight` monta torrões, seixos e cascalho num campo de relevo, em três
  escalas.
- `shadeFromHeight` tira a normal por diferença central e aplica luz de
  cima-esquerda. É daí que vem o volume: face de cima clara, base escura. Sem
  a derivada, seixo é mancha chapada e some.
- A cor vem do solo, com o desvio quente/frio que impede o chão de virar cinza
  chapado sob qualquer tingimento de bioma.

Como isso foi afinado, tudo por **medição**, com quatro scripts:

| Script | Para que serve |
| --- | --- |
| `measure-reference.mjs` | Mede uma imagem de referência: contraste por escala, densidade de seixos, continuidade de borda |
| `measure-floor-scales.mjs` | Compara o perfil do chão com a referência, coluna a coluna |
| `attribute-contrast.mjs` | Zera um termo do campo de altura por vez e mede o efeito |
| `measure-lambert.mjs` | Imprime a distribuição do termo de luz |

Duas descobertas que mudaram a direção do trabalho:

- A referência tem contraste **quase plano** entre as escalas 2 e 64 (15,4 a
  8,4). A primeira versão já tinha contraste alto em todas e mesmo assim lia
  como lisa — então o problema era organização, não amplitude.
- A densidade dos seixos estava errada por um fator grande: havia uma pedrinha
  por célula, e a referência tem várias. `attribute-contrast.mjs` mostrou que o
  problema era a densidade e não a nitidez do perfil — trocar o `smoothstep` por
  uma gaussiana não mudou nada, porque a hipótese estava errada.

Detalhes que não são óbvios:

- **O chão é um atlas por bioma.** O tint do Phaser só multiplica, então um
  atlas de terra marrom tingido de azul daria lama escura em vez de gelo. Cada
  bioma tem a própria cor na textura, gerada com o mesmo relevo e material
  diferente — Mina Solar é terra batida, Gruta de Gelo é neve, Profundezas Rubras
  é rocha vulcânica e Ruínas é pedra lavrada. As luminâncias são
  deliberadamente diferentes (gelo 187, brasa 60), senão o chão só mudaria de
  matiz. O BootScene carrega os seis atlas para que a troca de bioma não dependa de carga assíncrona.
- **O domínio do ruído é girado ~20°.** Os eixos de (colf, rowf) são os eixos da
  célula, então qualquer octave de frequência inteira produziria um desenho que
  se repete a cada célula.
- **A fissura não entra no campo de altura.** Um vale tem dois lados cujas
  normais apontam para lados opostos; iluminar o relevo deixaria a borda clara
  dos dois lados e o chão viraria um polígono contornado. A fissura é aplicada
  só na cor, como oclusão.
- **A cor entra como tint em cada célula, e é a mesma para todas.** Grade nasce
  de valor *variado* por tile; uma cor só é o mesmo que tingir a camada inteira.
  (`Container` não tem `setTint` — ver `test/scene.test.mjs`.)
- **A célula é desenhada 1px maior que o losango**, para cobrir a fresta que o
  filtro bilinear deixa nas arestas fracionárias.

`node scripts/preview-ground.mjs` reproduz em Node a camada de chão exatamente
como o jogo a desenha e mede o salto de luminância atravessando as fronteiras
contra o salto dentro das células. Hoje a razão é **0,23**.

## Stack

- **[React 18](https://react.dev)** — HUD, lobby, loja, modais e configurações
- **[Phaser 3](https://phaser.io)** — mundo isométrico, input e efeitos
- **[Vite 7](https://vite.dev)** — dev server e build com code-splitting
- JavaScript puro, sem etapa de type-check

## Arquitetura

```
src/
  App.jsx                    coordenação React e ponte com o jogo
  ui/                        HUD, loja e configurações isolados
  game/
    createGame.js            instância do Phaser + resize responsivo
    config.js                métricas do tile isométrico
    progression.js           biomas, relíquias e objetivos (dados puros)
    scenes/BootScene.js      carregamento das texturas
    scenes/CaveScene.js      render isométrico, input e regras da run
    scenes/caveEffects.js    efeitos visuais de escavação e recompensas
    systems/mapGenerator.js  geração procedural da cave
    systems/expeditions.js   perfis de exploração
    systems/helpers.js       alcançabilidade, vizinhos e rota segura
desktop/                     distribuição Electron
mobile/                      distribuição Capacitor
docs/                        landing page do GitHub Pages
```

O React e o Phaser conversam por eventos de janela, e o estado da run tem um
dono só: a `CaveScene`. Detalhes em [CONTRIBUTING.md](CONTRIBUTING.md).

## Distribuição nativa

Os projetos Electron (Windows, Linux e macOS) e Capacitor (Android e iOS)
reutilizam o mesmo build. Veja [Distribuição nativa](docs/native-builds.md) para
gerar os pacotes, instalar APK de teste e preparar as lojas. Os builds
automatizados geram pacotes de teste; não são releases assinados ou enviados às lojas.

## Roadmap

- **Áudio** e feedback sonoro nas quebras
- Sincronização de saves entre dispositivos e plataformas (atualmente locais)
- **Inimigos** e eventos aleatórios por cave
- **Modo diário** com semente fixa e leaderboard
- Mais biomas

Sugestões são bem-vindas em [issues](https://github.com/adielribeiro/CoinsOrBombs/issues).

## Contribuindo

Leia o [guia de contribuição](CONTRIBUTING.md). O CI roda o build, valida a
página e checa as dependências.

## Licença

[MIT](LICENSE) © 2026 Adiel Vale · ArchangelSoft

## Controle da ArchangelSoft

Use o direcional para navegar e o analógico esquerdo para mover o ponteiro. A (×) confirma ou minera. B (○) volta. Start abre a pausa e Select configura os botões. X (□) pula a história ou abre o teclado nos jogos salvos. No teclado, X apaga, Start conclui e B cancela. A vibração depende do controle e do navegador.
