# CoinsOrBombs — distribuição nativa (v0.4.0)

Os pacotes nativos usam a mesma versão React + Phaser da web, sem um servidor
remoto para jogar. Os saves são locais à instalação; não há sincronização
automática com o navegador, outros dispositivos ou Steam Cloud.

## Windows, Linux e macOS

Requisitos: Node.js 24 (ou mais recente), npm e conexão para instalar dependências.

```sh
npm ci
npm ci --prefix desktop
npm run start --prefix desktop
npm run package --prefix desktop
```

O pacote da plataforma atual fica em `desktop/release/` e inclui o executável,
os recursos e o runtime Electron. A janela não dá acesso ao Node.js no
renderizador; os arquivos locais usam uma origem estável, isolada, que mantém o
progresso em atualizações da aplicação. Em produção, o Electron não precisa do
Vite nem do servidor de desenvolvimento.

O workflow **Native builds** gera pacotes portáteis para Windows, Linux e
macOS. Abra a aba Actions do GitHub e baixe os artefatos após sucesso.
Para a Steam, ainda faltam publicação no Steamworks, configuração dos depots e
testes em PC/Steam Deck. Não é um instalador assinado.

## Android

Requisitos: Node.js 24+, Java 21, Android Studio/SDK compatível com a versão
de Capacitor instalada (SDK 36 para a configuração atual (Capacitor 8.7.2)), Gradle via wrapper.

```sh
npm ci
npm ci --prefix mobile
npm run android --prefix mobile
cd mobile/android
./gradlew assembleDebug
```

No Windows, execute `gradlew.bat assembleDebug` em vez de `./gradlew`.
O APK de teste está em `mobile/android/app/build/outputs/apk/debug/`.
A configuração fixa o jogo em paisagem e usa o ID
`com.archangelsoft.coinsorbombs`. O workflow Native builds também gera o APK
debug. Para Google Play, configure o ícone/branding de distribuição, dados de
privacidade, assinatura e bundle AAB de release no Android Studio.

## iOS

Requisitos: macOS, Xcode e Node.js 24+.

```sh
npm ci
npm ci --prefix mobile
npm run ios --prefix mobile
cd mobile
npx cap open ios
```

Selecione o dispositivo ou simulador no Xcode e execute o projeto. A preparação
ajusta paisagem e versão da aplicação. A distribuição exige um Apple Developer
Team, certificados e revisão na App Store. O projeto iOS é gerado localmente e
não é compilado pelo workflow atual.

## Atualização de versão e validação

- A versão principal reside em `package.json` e é exibida no jogo.
- Mantenha os manifests e lockfiles de `desktop/` e `mobile/` na mesma versão.
- A preparação nativa falha se houver divergência.
- Os projetos Android/iOS são gerados e sincronizados pelo Capacitor; não
  armazene as saídas, caches, pacotes assinados ou chaves no Git.
- Antes de publicar, teste visualmente a abertura, controle, saves,
  suspensão/retomada, orientação e tela cheia em dispositivos reais.
