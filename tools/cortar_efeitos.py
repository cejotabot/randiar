#!/usr/bin/env python3
"""Corta uma folha 4x3 de efeitos (fundo branco) em 12 arquivos fx_<nome>.png 512x512 em assets/novos/efeitos/.
Uso: python3 tools/cortar_efeitos.py <folha.png>      (a ordem dos nomes está em NOMES)"""
import os, sys
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOMES = ["pilar", "raio", "aro", "bola", "pedra", "pneu", "coroa", "choque", "marca", "impacto", "aura", "bolha"]
def tinta(p): return min(p) < 235 or (max(p) - min(p)) > 40
def main():
    im = Image.open(sys.argv[1]).convert("RGB"); cw, ch = im.width / 4, im.height / 3
    saida = os.path.join(RAIZ, "assets", "novos", "efeitos"); os.makedirs(saida, exist_ok=True)
    for k, nome in enumerate(NOMES):
        r, c = divmod(k, 4)
        q = im.crop((round(c * cw) + 3, round(r * ch) + 3, round((c + 1) * cw) - 3, round((r + 1) * ch) - 3))
        w, h = q.size; d = q.load(); x0 = y0 = 10**9; x1 = y1 = -1
        for y in range(h):
            for x in range(w):
                if tinta(d[x, y]): x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
        p = q.crop((x0, y0, x1 + 1, y1 + 1)); e = min(432 / p.width, 432 / p.height)
        p = p.resize((max(1, round(p.width * e)), max(1, round(p.height * e))), Image.LANCZOS)
        folha = Image.new("RGB", (512, 512), (255, 255, 255)); folha.paste(p, ((512 - p.width) // 2, (512 - p.height) // 2))
        folha.save(os.path.join(saida, f"fx_{nome}.png")); print("fx_" + nome, p.size)
main()
