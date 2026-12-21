#!/usr/bin/env python3
"""
MONTAR GRADE: pega uma imagem com uma grade de quadros (ex.: 5x5 de um chefão, 5x1 do gato), de fundo branco, e monta
a folha em uma linha, com células quadradas iguais, personagem na mesma escala e com os pés na mesma linha.
Uso: python3 tools/montar_grade.py <imagem> <colunas> <linhas> <nome_saida> <celula_px> [--primeiros N] [--folga Y]
  ex.: python3 tools/montar_grade.py chefe.png 5 5 chefe_bruto_anim 1024
Grava assets/novos/<pasta>/<nome_saida>.png  (pasta = chefoes/ para chefe_*, mundo/ para o resto) e uma prévia em _conferir/.
"""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def tinta(p): return min(p) < 225 or (max(p) - min(p)) > 40

def caixa(im):
    w, h = im.size; d = im.getdata(); x0 = y0 = 10**9; x1 = y1 = -1
    for y in range(h):
        b = y * w
        for x in range(w):
            if tinta(d[b + x]):
                if x < x0: x0 = x
                if x > x1: x1 = x
                if y < y0: y0 = y
                if y > y1: y1 = y
    return None if x1 < 0 else (x0, y0, x1 + 1, y1 + 1)

def sem_sombra(q):
    """apaga a sombra cinza do chão: pixels cinza-neutros abaixo da última linha com cor/contorno do personagem"""
    w, h = q.size; px = q.load()
    def forte(c):  # cor viva ou contorno escuro (não é fundo nem sombra)
        return max(c) - min(c) > 34 or max(c) < 90
    base = 0
    for y in range(h):
        if sum(1 for x in range(0, w) if forte(px[x, y])) >= 3: base = y
    for y in range(min(h, base + 4), h):
        for x in range(w):
            c = px[x, y]
            if max(c) - min(c) <= 30 and max(c) < 245: px[x, y] = (255, 255, 255)
    return q

def main():
    arq, cols, lins, nome, cel = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5])
    n = int(sys.argv[sys.argv.index("--primeiros") + 1]) if "--primeiros" in sys.argv else cols * lins
    im = Image.open(arq).convert("RGB")
    cw, ch = im.width / cols, im.height / lins
    quadros = []
    for k in range(n):
        r, c = divmod(k, cols)
        # recorta um pouco para dentro para não pegar o vizinho; depois fica só com o maior pedaço de tinta
        q = im.crop((round(c * cw) + 3, round(r * ch) + 3, round((c + 1) * cw) - 3, round((r + 1) * ch) - 3))
        if "--sem-sombra" in sys.argv: q = sem_sombra(q)
        quadros.append((q, caixa(q)))
    ref = sorted((b[3] - b[1]) for q, b in quadros[:8] if b)
    ref_h = ref[len(ref) // 2]                       # altura típica do parado/andar
    escala = (0.86 * cel) / ref_h
    folha = Image.new("RGB", (cel * n, cel), (255, 255, 255))
    chao = round(cel * 0.965)
    for i, (q, b) in enumerate(quadros):
        if not b: continue
        e = min(escala, 0.94 * cel / (b[2] - b[0]), 0.94 * cel / (b[3] - b[1]))
        p = q.crop(b); p = p.resize((max(1, round(p.width * e)), max(1, round(p.height * e))), Image.LANCZOS)
        x = max(0, min(cel - p.width, cel // 2 - p.width // 2)); y = max(0, chao - p.height)
        folha.paste(p, (i * cel + x, y))
    pasta = "chefoes" if nome.startswith("chefe_") else "robos" if nome.split("_")[0] in ("rolo", "escavador", "sujao", "drone", "torreta", "escudo", "sentinela", "soldado", "bruto", "grilo", "lancador", "bobina", "sucateiro") else "caes" if nome.endswith("_anim2") else "mundo"
    saida = os.path.join(RAIZ, "assets", "novos", pasta); os.makedirs(saida, exist_ok=True)
    folha.save(os.path.join(saida, nome + ".png")); print("gravado", pasta, nome, folha.size)
    conf = os.path.join(RAIZ, "assets", "novos", "_conferir"); os.makedirs(conf, exist_ok=True)
    k = max(1, cel // 128)
    folha.resize((folha.width // k, folha.height // k), Image.LANCZOS).save(os.path.join(conf, nome + ".png"))

if __name__ == "__main__":
    main()
