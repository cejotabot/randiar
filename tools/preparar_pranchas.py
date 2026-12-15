#!/usr/bin/env python3
"""
PREPARAR PRANCHAS: transforma as pranchas "conceituais" do Randiar_Assets_Completo.zip em folhas padronizadas
(uma linha de células 512x512, fundo branco, personagem virado para a direita, pés na mesma linha) dentro de assets/novos/,
prontas para o  `npm run arte`  (tools/processar_arte.py).

Uso:   python3 tools/preparar_pranchas.py <pasta_das_pranchas> [--contato]
       (--contato grava também _contato_*.png em assets/novos/_conferir/ para olhar o resultado)
"""
import os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.path.join(RAIZ, "assets", "novos")
CEL = 512

def tinta(p):  # pixel de desenho (não é fundo branco)
    return min(p) < 214 or (max(p) - min(p)) > 40

def caixa_tinta(im):
    """caixa (x0,y0,x1,y1) do desenho dentro da imagem RGB, ignorando o branco."""
    w, h = im.size
    d = im.getdata()
    xs0, ys0, xs1, ys1 = w, h, -1, -1
    for y in range(h):
        base = y * w
        for x in range(w):
            if tinta(d[base + x]):
                if x < xs0: xs0 = x
                if x > xs1: xs1 = x
                if y < ys0: ys0 = y
                if y > ys1: ys1 = y
    return None if xs1 < 0 else (xs0, ys0, xs1 + 1, ys1 + 1)

def separar_por_vazio(im, n, minimo=6):
    """acha n faixas de colunas com desenho, separadas por colunas vazias. Devolve lista de (x0,x1) ou None."""
    w, h = im.size
    d = im.getdata()
    col = [any(tinta(d[y * w + x]) for y in range(h)) for x in range(w)]
    faixas, ini, vazio = [], None, 0
    for x in range(w):
        if col[x]:
            if ini is None: ini = x
            vazio = 0; fim = x + 1
        elif ini is not None:
            vazio += 1
            if vazio >= minimo:
                faixas.append((ini, fim)); ini = None
    if ini is not None: faixas.append((ini, fim))
    faixas = [f for f in faixas if f[1] - f[0] > 14]    # ignora fiapos (riscos soltos)
    return faixas if len(faixas) == n else None

def separar_por_vale(im, n, x0=0, x1=None):
    """n quadros: corta em n pedaços iguais e ajusta cada corte para a coluna mais vazia por perto."""
    w, h = im.size
    x1 = x1 or w
    d = im.getdata()
    tinta_col = [sum(1 for y in range(h) if tinta(d[y * w + x])) for x in range(w)]
    larg = (x1 - x0) / n
    cortes = [x0]
    for i in range(1, n):
        c = round(x0 + larg * i)
        a, b = max(x0, c - int(larg * 0.4)), min(x1, c + int(larg * 0.4))
        cortes.append(min(range(a, b), key=lambda x: (tinta_col[x], abs(x - c))))
    cortes.append(x1)
    return [(cortes[i], cortes[i + 1]) for i in range(n)]

def recortar_celulas(im, bandas_y, cortes_x=None, por_linha=None):
    """devolve lista de (imagem_recorte, y_chao_relativo): cada quadro recortado da prancha.
    cortes_x: lista de x das linhas de grade (quadros entre linhas vizinhas). Sem grade: acha por espaço vazio/vale."""
    quadros = []
    for li, (y0, y1) in enumerate(bandas_y):
        faixa = im.crop((0, y0, im.width, y1)).convert("RGB")
        if cortes_x:
            xs = [(cortes_x[i] + 6, cortes_x[i + 1] - 6) for i in range(len(cortes_x) - 1)]
        else:
            n = por_linha[li]
            xs = separar_por_vazio(faixa, n) or separar_por_vale(faixa, n)
        for (a, b) in xs:
            quadros.append(faixa.crop((a, 0, b, faixa.height)))
    return quadros

def montar_folha(quadros, nome, modo, ordem=None):
    """alinha todos os quadros em células 512x512. modo 'cao': pés na linha, escala pelo quadro 0 ocupar ~88% da largura.
       modo 'robo': mantém a altura original dentro da célula (pés na linha do chão da prancha), escala pela altura do parado."""
    if ordem:
        quadros = [quadros[i] for i in ordem]
    caixas = [caixa_tinta(q) for q in quadros]
    if modo == "cao":
        ref = caixas[0]
        escala = (0.86 * CEL) / (ref[2] - ref[0])
    else:
        alturas = sorted(c[3] - c[1] for c in caixas[:8] if c)
        ref_h = alturas[len(alturas) // 2]
        escala = 440 / ref_h
        larg_max = max(c[2] - c[0] for c in caixas[:9] if c)
        escala = min(escala, 500 / larg_max)
    folha = Image.new("RGB", (CEL * len(quadros), CEL), (255, 255, 255))
    for i, (q, c) in enumerate(zip(quadros, caixas)):
        if not c:
            continue
        e = escala
        if modo == "cao":
            e = min(escala, 500 / (c[2] - c[0]), 500 / (c[3] - c[1]))
        pedaco = q.crop(c)
        pedaco = pedaco.resize((max(1, round(pedaco.width * e)), max(1, round(pedaco.height * e))), Image.LANCZOS)
        cx = CEL // 2
        x = cx - pedaco.width // 2
        if modo == "cao":
            y = 496 - pedaco.height                 # pés (base do desenho) na mesma linha
        else:
            y = 496 - round((q.height - c[3]) * e) - pedaco.height   # mantém a distância do chão da prancha
        x = max(0, min(CEL - pedaco.width, x)); y = max(0, y)
        folha.paste(pedaco, (i * CEL + x, y))
    return folha

def main():
    pasta = sys.argv[1]
    contato = "--contato" in sys.argv
    P = lambda *a: os.path.join(pasta, *a)
    os.makedirs(SAIDA, exist_ok=True)
    conf = os.path.join(SAIDA, "_conferir")
    if contato: os.makedirs(conf, exist_ok=True)

    def gravar(nome, folha):
        folha.save(os.path.join(SAIDA, nome + ".png"))
        if contato:
            folha.resize((folha.width // 3, folha.height // 3), Image.LANCZOS).save(os.path.join(conf, nome + ".png"))
        print("  folha", nome, folha.size)

    # ---- robôs (prancha E: 3 robôs x 16 quadros, com grade) ----
    E = Image.open(P("robos_animacoes_conceito_E.png"))
    cortes = [4, 144, 286, 421, 554, 687, 820, 953, 1086, 1224, 1382, 1528, 1668, 1798, 1924, 2051, 2168]
    for nome, (y0, y1) in {"sentinela": (87, 218), "soldado": (316, 451), "bruto": (580, 681)}.items():
        qs = recortar_celulas(E, [(y0, y1)], cortes_x=cortes)
        gravar(nome + "_anim", montar_folha(qs, nome, "robo"))

    # ---- cachorros, folha 2 (23 quadros: linhas de 8, 8 e 7) ----
    R = Image.open(P("rottweiler_anim2_conceito_23quadros.png"))
    qs = recortar_celulas(R, [(0, 256), (256, 512), (512, 768)], por_linha=[8, 8, 7])
    gravar("rottweiler_anim2", montar_folha(qs, "rottweiler", "cao"))
    B = Image.open(P("beagle_anim2_conceito_23quadros.png"))
    cb = [0, 270, 542, 814, 1085, 1356, 1628, 1900, 2170]
    qs = []
    for (y0, y1), n in zip([(4, 238), (244, 480), (486, 720)], [8, 8, 7]):
        qs += recortar_celulas(B, [(y0, y1)], cortes_x=cb[: n + 1])
    # (no Beagle o quadro 16 (parado bravo) vem antes da comemoração: repete o 17 no lugar do 16)
    gravar("beagle_anim2", montar_folha(qs, "beagle", "cao", ordem=list(range(15)) + [16] + list(range(16, 23))))

if __name__ == "__main__":
    main()
