# GT2D — Grand Town 2D V3 (Capacitor)

Esta pasta mantém a versão web original e adiciona uma preparação para empacotar o jogo como aplicativo Android com Capacitor.

## Estrutura
- `index.html`, `css/`, `js/`: versão web original.
- `www/`: cópia dos arquivos web usada pelo Capacitor (`webDir`).
- `package.json`: dependências do Capacitor.
- `capacitor.config.json`: nome, identificador e diretório web do app.
- `.github/workflows/android.yml`: compilação automática de APK debug no GitHub Actions.

## Preparação local (Termux)
Requer Node.js e conexão com internet:

```bash
npm install
npx cap add android
npx cap sync android
```

A criação/compilação local da plataforma Android requer Android SDK, Java e Gradle compatíveis. Em celular, é mais prático usar o workflow incluído no GitHub Actions.

## Gerar APK pelo GitHub
1. Envie todo o conteúdo desta pasta para a raiz de um repositório GitHub, na branch `main`.
2. Abra a aba **Actions** do repositório.
3. Se solicitado, habilite workflows.
4. O workflow **Build GT2D Android APK** inicia em cada push na `main`; também pode ser iniciado em **Actions → Build GT2D Android APK → Run workflow**.
5. Quando terminar, abra a execução e baixe o artifact `GT2D-Android-debug`.
6. Extraia o artifact para obter `app-debug.apk`.

## Observações importantes
- Este pacote é a preparação do projeto, não um APK já compilado.
- O projeto original carrega Phaser 3.80.1 de CDN (jsDelivr com fallback unpkg). O primeiro carregamento requer internet; o APK também precisará de internet para baixar essa biblioteca se ela não estiver disponível em cache.
- A compilação de release assinada para publicação exige uma chave de assinatura própria; o workflow gera um APK debug para teste.
- O workflow cria a pasta `android/` durante a compilação. Ela não está incluída neste ZIP.
