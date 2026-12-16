"""Corta cada tira de assets/arte (e dos cachorros em assets/characters) em PNGs individuais,
com nome e pasta, em assets/individuais/. Só para conferir/guardar: o jogo não usa esta pasta.
Uso: python3 tools/separar_individuais.py"""
import os, shutil, glob
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(RAIZ, "assets", "individuais")
ARTE = os.path.join(RAIZ, "assets", "arte")

ROBO = ["parado1","parado2"]+[f"andar{i}" for i in range(1,7)]+["atacar1","atacar2","atacar3","dano"]+[f"morrer{i}" for i in range(1,5)]
ANIM2 = ["dash1","dash2","escorregar1","escorregar2","super_carga1","super_carga2","super_golpe1","super_golpe2","super_golpe3",
         "morder_cima1","morder_cima2","morder_cima3","morder_baixo1","morder_baixo2","morder_baixo3",
         "comemorar1","comemorar2","comemorar3","comemorar4","pulo_duplo1","pulo_duplo2","desmaiado1","desmaiado2"]
CAO = ["parado1","parado2"]+[f"andar{i}" for i in range(1,7)]+["cair","pular","agachar","morder1","morder2","morder3","dano"]
EXTRA17 = ROBO + ["bola"]
EXTRA20 = ROBO + ["surgir1","surgir2","surgir3","surgir4"]
ESCUDO = ROBO + ["bloqueio_extra1","bloqueio_extra2"]

def tira(arq, pasta, nomes, n=None):
    im = Image.open(arq).convert("RGBA")
    n = n or len(nomes)
    w = im.width // n
    os.makedirs(pasta, exist_ok=True)
    for i in range(n):
        nome = nomes[i] if i < len(nomes) else f"q{i+1}"
        im.crop((i*w, 0, (i+1)*w, im.height)).save(os.path.join(pasta, f"{i+1:02d}_{nome}.png"))
    return n

def copia(arq, pasta, nome=None):
    os.makedirs(pasta, exist_ok=True)
    shutil.copy(arq, os.path.join(pasta, nome or os.path.basename(arq)))

if os.path.isdir(OUT): shutil.rmtree(OUT)
tot = 0
for cao in ("rottweiler","beagle","pastor"):
    a = os.path.join(RAIZ, "assets", "characters", f"{cao}_anim.png")
    if os.path.exists(a): tot += tira(a, f"{OUT}/caes/{cao}/base", CAO, 15)
    a = os.path.join(ARTE, f"{cao}_anim2.png")
    if os.path.exists(a): tot += tira(a, f"{OUT}/caes/{cao}/extras", ANIM2, 23)
for r in ("sentinela","soldado","bruto","drone","torreta","escudo","rolo","escavador","sujao"):
    a = os.path.join(ARTE, f"{r}_anim.png")
    if os.path.exists(a):
        im = Image.open(a); n = round(im.width / im.height)
        tot += tira(a, f"{OUT}/robos/{r}", ESCUDO if n == 18 else EXTRA17 if n == 17 else EXTRA20 if n == 20 else ROBO, n)
CHEFE = ["parado1","parado2"]+[f"andar{i}" for i in range(1,7)]+[f"ataque1_{i}" for i in range(1,5)]+[f"ataque2_{i}" for i in range(1,5)]+["dano","furioso1","furioso2"]+[f"morrer{i}" for i in range(1,7)]
a = os.path.join(ARTE, "chefe_bruto_anim.png")
if os.path.exists(a): tot += tira(a, f"{OUT}/chefoes/chefe_bruto", CHEFE, 25)
a = os.path.join(ARTE, "gato_anim.png")
if os.path.exists(a): tot += tira(a, f"{OUT}/mundo/gato", ["parado1","parado2","falando1","falando2","falando3"], 5)
for a in sorted(glob.glob(f"{ARTE}/fundo_*.jpg")): copia(a, f"{OUT}/cenarios"); tot += 1
for a in sorted(glob.glob(f"{ARTE}/fx_*.png")): copia(a, f"{OUT}/efeitos"); tot += 1
for a in sorted(glob.glob(f"{ARTE}/item_*.png")+glob.glob(f"{ARTE}/amuleto_*.png")+glob.glob(f"{ARTE}/sacola_*.png")):
    copia(a, f"{OUT}/icones"); tot += 1
for a in sorted(glob.glob(f"{ARTE}/casinha*.png")+glob.glob(f"{ARTE}/loja*.png")): copia(a, f"{OUT}/mundo"); tot += 1
print("arquivos criados:", tot, "em", OUT)
