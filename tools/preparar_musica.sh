#!/bin/bash
# Converte as músicas de fundo (todas CC0 do OpenGameArt) em MP3 leve: mono, até 75 s, 32 kbps.
# Uso: bash tools/preparar_musica.sh <pasta com os arquivos baixados>   (fontes em CREDITOS.md)
set -e
B="$1"; OUT="$(dirname "$0")/../assets/musica"; mkdir -p "$OUT"
for f in floresta.flac montanha.ogg caverna.ogg cidade.ogg fabrica.mp3 ferrovelho.mp3 deserto.mp3 vulcao.ogg base.mp3 torre.flac cripta.flac; do
  n="${f%.*}"
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$B/$f" | awk '{d=$1; if (d>75) d=75; printf "%.1f", d}')
  ffmpeg -v error -y -i "$B/$f" -vn -map_metadata -1 -t "$d" -ac 1 -ar 32000 -af "afade=t=in:d=0.6,afade=t=out:st=$(awk "BEGIN{printf \"%.1f\", $d-1.5}"):d=1.5" -b:a 32k "$OUT/$n.mp3"
done
