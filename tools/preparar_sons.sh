#!/bin/bash
# Prepara os efeitos sonoros do Kenney (CC0) para o jogo: mono, curtos, MP3 leve.
# Uso: bash tools/preparar_sons.sh <pasta com interface/ rpg/ scifi/ extraídos>
# Pacotes (todos CC0, conferido no License.txt de cada um): Interface Sounds, RPG Audio, Sci-fi Sounds - Kenney (www.kenney.nl)
set -e
B="$1"; OUT="$(dirname "$0")/../assets/sons"; mkdir -p "$OUT"
pega() { # nome  arquivo  duracao_max  volume
  f=$(find "$B" -name "$2.ogg" | head -1); [ -n "$f" ] || { echo "faltou $2"; exit 1; }
  ffmpeg -v error -y -i "$f" -t "$3" -ac 1 -ar 32000 -af "volume=$4,afade=t=out:st=$(awk "BEGIN{printf \"%.2f\", $3-0.05}"):d=0.05" -b:a 48k "$OUT/$1.mp3"
}
pega moeda handleCoins2 0.34 0.9
pega mordida chop 0.24 1
pega superMordida explosionCrunch_000 0.6 0.8
pega acerto impactMetal_002 0.3 0.9
pega bloqueado metalClick 0.25 0.8
pega dano impactMetal_003 0.4 0.9
pega inimigoMorre explosionCrunch_003 0.9 0.8
pega item confirmation_003 0.32 0.9
pega poder maximize_004 0.45 0.9
pega cura confirmation_001 0.29 0.9
pega comprar handleCoins 0.6 0.8
pega negado error_004 0.2 0.8
pega clique click_001 0.1 0.9
pega porta doorOpen_1 0.5 0.6
pega tiro laserSmall_002 0.34 0.6
pega soco lowFrequency_explosion_000 0.7 0.8
pega onda lowFrequency_explosion_001 0.8 0.8
pega chefe explosionCrunch_004 1.2 0.8
pega deslizar scroll_001 0.3 0.5
