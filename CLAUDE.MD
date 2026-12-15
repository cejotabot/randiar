# Randiar
Jogo 2D estilo metroidvania, original, feito com meus filhos (crianças).
Eles descrevem, você implementa.
- Stack: HTML + JS puro + Kaplay (local em lib/), sem build. Código em src/ (módulos ES), veja o mapa dos arquivos no topo de src/main.js
- Mobile primeiro: controles de toque (direcional em cruz + 4 botões ✕ ○ □ △, cada um faz uma coisa), tela horizontal
- PWA instalável no Android (sw.js: a cada publicação trocar a versão do cache e listar arquivos novos)
- Personagens e história originais, nunca copiar Silksong
- Código simples, comentado em português, números do jogo em src/config.js
- Mudanças pequenas por vez, commit depois de cada uma
- Testes: `npm run teste` (fumaça, sem navegador), `npm run mundo` (mapa), `npm run alcance` (dá para chegar em tudo?)
- Planos e ideias: PLANO.md
- Responder em português, linguagem simples
- Arte nova: desenhos brutos em assets/novos/, `npm run arte` (tools/processar_arte.py) gera assets/arte/ e src/arte.js; o jogo só usa o que está em src/arte.js. Lista do que desenhar: ARTE_PARA_CRIAR.md
