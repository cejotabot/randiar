#!/usr/bin/env python3
"""Corta as folhas 4x3 do cenário (blocos_grade.png e tiros_grade.png, fundo branco) em assets/novos/cenario/cen_<nome>.png.
Blocos viram quadrados cheios (128x128); tiros/objetos mantêm a proporção (cabem em 512x512).
Uso: python3 tools/cortar_cenario.py <blocos_grade.png | tiros_grade.png> ...     Depois: python3 tools/processar_arte.py"""
import os, sys
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLHAS = {
  "blocos_grade": (["pedra", "grama", "gelo", "rachada", "fraca", "esteira", "mola", "cai", "portao", "interruptor", "espinho", "espinho_r"], True),
  "tiros_grade": (["tiro_chefe", "tiro_verde", "tiro_azul", "tiro_laranja", "bomba", "onda", "serra", "bola_lava", "porta", "passagem", "tocha", "moeda"], False),
}
def tinta(p): return min(p) < 235 or (max(p) - min(p)) > 40
def main():
    saida = os.path.join(RAIZ, "assets", "novos", "cenario"); os.makedirs(saida, exist_ok=True)
    for arq in sys.argv[1:]:
        chave = os.path.splitext(os.path.basename(arq))[0]; nomes, quadrado = FOLHAS[chave]
        im = Image.open(arq).convert("RGB"); cw, ch = im.width / 4, im.height / 3
        for k, nome in enumerate(nomes):
            r, c = divmod(k, 4)
            q = im.crop((round(c * cw) + 3, round(r * ch) + 3, round((c + 1) * cw) - 3, round((r + 1) * ch) - 3))
            w, h = q.size; d = q.load(); x0 = y0 = 10**9; x1 = y1 = -1
            for y in range(h):
                for x in range(w):
                    if tinta(d[x, y]): x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
            if x1 < 0: print("CÉLULA VAZIA:", nome); continue
            p = q.crop((x0, y0, x1 + 1, y1 + 1))
            if quadrado: p = p.resize((128, 128), Image.LANCZOS)
            else:
                e = min(432 / p.width, 432 / p.height); p = p.resize((max(1, round(p.width * e)), max(1, round(p.height * e))), Image.LANCZOS)
            f = Image.new("RGB", (p.width + (0 if quadrado else 80), p.height + (0 if quadrado else 80)), (255, 255, 255)); f.paste(p, (0 if quadrado else 40, 0 if quadrado else 40))
            f.save(os.path.join(saida, f"cen_{nome}.png")); print("cen_" + nome, p.size)
main()
