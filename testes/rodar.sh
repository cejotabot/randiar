#!/bin/bash
# Teste de fumaça: roda o jogo no Node com um Kaplay de mentira (sem navegador).
# Passa por todas as salas e entradas, poderes, loja, casinha, chefão e tela final,
# e avisa se alguma coisa dá erro (variável que não existe, função com nome errado...).
# NÃO testa a física de verdade nem o visual: para isso, jogue no navegador.
# Uso:  bash testes/rodar.sh          (normal)
#       TESTE=1 bash testes/rodar.sh  (com todos os poderes liberados)
set -e
AQUI="$(cd "$(dirname "$0")/.." && pwd)"
for f in "$AQUI"/src/*.js; do node --check "$f"; done  # erro de sintaxe (ex.: comentário sem //) aparece aqui
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/lib"
cp -r "$AQUI/src" "$TMP/src"
cp "$AQUI/testes/kaplay-falso.mjs" "$TMP/lib/kaplay.mjs"
cp "$AQUI/testes/fumaca.mjs" "$TMP/rodar.mjs"
echo '{"type":"module"}' > "$TMP/package.json"
node "$AQUI/testes/terreno.mjs"
node "$AQUI/testes/equilibrio.mjs"
cd "$TMP" && node rodar.mjs
