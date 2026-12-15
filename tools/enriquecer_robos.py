#!/usr/bin/env python3
"""
ENRIQUECER ROBÔS: drone, escudo e torreta só têm 1-3 poses desenhadas nos atlas. Este script cria os 16/18 quadros
com movimento (balanço, avanço no ataque, tinta vermelha no dano, queda com explosão ao morrer) a partir dessas poses.
As poses originais ficam guardadas em assets/novos/_base/ (a pasta com _ é ignorada pelo `npm run arte`), então
pode rodar de novo sem acumular efeito.   Uso: python3 tools/enriquecer_robos.py   e depois   npm run arte
"""
import os
from PIL import Image, ImageChops, ImageEnhance

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOVOS = os.path.join(RAIZ, "assets", "novos")
BASE = os.path.join(NOVOS, "_base")
CEL, CHAO = 512, 496
BRANCO = (255, 255, 255)

def celula(folha, i): return folha.crop((i * CEL, 0, (i + 1) * CEL, CEL)).convert("RGB")

def bases(nome, idx):
    """poses originais (guarda uma cópia na primeira vez)"""
    os.makedirs(BASE, exist_ok=True)
    cam = os.path.join(BASE, nome + ".png")
    if not os.path.exists(cam):
        f = Image.open(os.path.join(NOVOS, nome + ".png")).convert("RGB")
        w = Image.new("RGB", (CEL * len(idx), CEL), BRANCO)
        for k, i in enumerate(idx): w.paste(celula(f, i), (k * CEL, 0))
        w.save(cam)
    f = Image.open(cam).convert("RGB")
    return [celula(f, k) for k in range(len(idx))]

def move(q, dx=0, dy=0):
    r = Image.new("RGB", q.size, BRANCO); r.paste(q, (round(dx), round(dy))); return r

def achata_gira(q, sx=1.0, sy=1.0, ang=0.0, dx=0):
    """muda a escala mantendo os pés na linha do chão e gira em torno dos pés"""
    w = max(1, round(CEL * sx)); h = max(1, round(CEL * sy))
    t = q.resize((w, h), Image.LANCZOS)
    r = Image.new("RGB", (CEL, CEL), BRANCO)
    r.paste(t, ((CEL - w) // 2, CHAO - round(CHAO * sy)))
    if ang:
        r = r.rotate(ang, resample=Image.BICUBIC, center=(CEL // 2, CHAO), fillcolor=BRANCO)
    return move(r, dx, 0)

def tinta_vermelha(q, forca=0.55):
    sombra = ImageChops.multiply(q, Image.new("RGB", q.size, (255, 90, 90)))
    mascara = q.convert("L").point(lambda v: 255 if v < 238 else 0)  # só onde há desenho
    mix = Image.blend(q, sombra, forca)
    r = q.copy(); r.paste(mix, mask=mascara); return r

def explosao(q, fx, tam, cx=CEL // 2, cy=330):
    """cola a explosão (fundo branco some: usa o mais escuro dos dois)"""
    e = fx.resize((tam, round(tam * fx.height / fx.width)), Image.LANCZOS)
    r = q.copy(); x = cx - e.width // 2; y = cy - e.height // 2
    mascara = e.convert("L").point(lambda v: 255 if v < 238 else 0)   # o branco do fundo some
    r.paste(e, (x, y), mascara)
    return r

def explosao_fx():
    p = os.path.join(NOVOS, "fx_explosao.png")
    return Image.open(p).convert("RGB")

def gravar(nome, quadros):
    f = Image.new("RGB", (CEL * len(quadros), CEL), BRANCO)
    for i, q in enumerate(quadros): f.paste(q, (i * CEL, 0))
    f.save(os.path.join(NOVOS, nome + ".png")); print("  folha", nome, f.size)

def poses_ordem(n, k):  # 0,1,2,1,0,1... para k poses
    base = [0, 1, 2, 1, 0, 1] if k >= 3 else [0, 1, 0, 1, 0, 1]
    return [base[i % len(base)] % k for i in range(n)]

def robo(nome, poses, bob, avanco, extras, fx, flutua):
    P = poses; n = len(P)
    q = []
    q += [move(P[0], 0, 0), move(P[0], 0, -bob if flutua else -3)]                                   # 1-2 parado
    ordem = poses_ordem(6, n)
    q += [move(P[ordem[i]], 0, -bob * (1 if i % 2 else 0.4) if flutua else (-3 if i % 2 else 0)) for i in range(6)]   # 3-8 andar
    q += [move(P[1 % n], d, -2 if flutua else 0) for d in avanco]                              # 9-11 atacar
    q += [move(tinta_vermelha(P[0]), -10, 0)]                                                         # 12 dano
    # 13-16 morrer: desaba (achata/gira, cada vez menor) com explosões por cima
    q += [explosao(achata_gira(P[0], 0.95, 0.92, 6, dx=6), fx, 200, cy=300),
          explosao(achata_gira(P[0], 0.9, 0.78, 14, dx=14), fx, 300, cy=330),
          explosao(achata_gira(P[0], 0.9, 0.58, 24, dx=26), fx, 240, cy=390),
          explosao(achata_gira(P[0], 0.9, 0.36, 36, dx=34), fx, 130, cy=440)]
    q += extras
    return q

def main():
    fx = explosao_fx()
    d = bases("drone_anim", [0, 1, 4])
    gravar("drone_anim", robo("drone", d, 10, [0, 8, 16], [], fx, True))
    e = bases("escudo_anim", [0, 1, 4])
    gravar("escudo_anim", robo("escudo", e, 0, [0, 12, 22], [move(e[0], 8, 0), move(e[2], 0, 0)], fx, False))
    t = bases("torreta_anim", [0])
    gravar("torreta_anim", robo("torreta", t, 0, [0, -8, -2], [], fx, False))

if __name__ == "__main__":
    main()
