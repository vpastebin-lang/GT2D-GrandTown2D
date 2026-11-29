# GT2D — Grand Town 2D (Versão 3.0)

Simulador 2D de mundo aberto com câmera lateral (**Side-Scrolling**) em **Pixel Art detalhado**, desenvolvido em HTML5, CSS3, JavaScript e **Phaser 3**, otimizado para celulares Android e pronto para instalação como **PWA**.

## Créditos
- **Desenvolvedor Solo:** Lucas Silva Azevedo
- **Discord:** `f15w0two`

---

## Como Executar no Android (via Termux)
1. Extraia o pacote:
   ```bash
   unzip GT2D_GrandTown2D-v3.zip
   cd GT2D_GrandTown2D
   ```
2. Inicie o servidor HTTP local:
   ```bash
   python3 -m http.server 8000
   ```
3. Abra o Chrome no celular e acesse `http://localhost:8000`.
4. *(Opcional)* No menu do Chrome, toque em **"Adicionar à tela inicial"** para instalar como PWA.
   > **Nota:** O Phaser 3 é carregado via CDN (`jsdelivr` com fallback `unpkg`) e cacheado pelo `sw.js` após o primeiro carregamento com internet.
