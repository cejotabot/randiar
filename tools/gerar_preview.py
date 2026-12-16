#!/usr/bin/env python3
"""
GERAR PREVIEW: cria src/preview.js com 10 salas (uma por mundo), cada uma com os perigos do mundo e o chefão no fim.
Só entram no jogo com ?preview no endereço (veja prepararPreview em src/estado.js). Pode rodar de novo à vontade.
"""
import json, os, re
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 64, 11
CHAO, PISO = 10, 9      # linha do chão e linha onde se pisa

def sala_base():
    g = [[" "] * W for _ in range(H)]
    for c in range(W): g[0][c] = g[CHAO][c] = "="
    for l in range(H): g[l][0] = g[l][W - 1] = "="
    return g

def pôr(g, l, c, txt):
    for i, ch in enumerate(txt): g[l][c + i] = ch

# --- trechos reutilizáveis (c = coluna onde começa) ---
def queda(g, c):      # plataformas que caem sobre espinhos com ritmo
    pôr(g, PISO, c, "vvvvvvv"); pôr(g, 7, c + 1, "ff"); pôr(g, 7, c + 4, "ff")
def mola(g, c):       # mola que leva a uma plataforma alta com um prêmio
    pôr(g, CHAO, c, "m"); pôr(g, 4, c + 3, "======"); pôr(g, 3, c + 5, "I")
def gelo(g, c, n=12): # chão de gelo terminando em espinhos
    pôr(g, CHAO, c, "i" * n); pôr(g, PISO, c + n - 2, "^^")
def esteira(g, c):    # esteira para um lado, depois para o outro, com espinho no encontro
    pôr(g, CHAO, c, ">" * 8 + "<" * 8); pôr(g, PISO, c + 7, "vv")
def serra(g, c):      # serra no chão, patrulhando
    pôr(g, PISO, c + 4, "w")
def serra_v(g, c):    # portão de serra vertical
    pôr(g, 5, c, "z")
def areia(g, c, n=9): pôr(g, PISO, c, "a" * n)
def agua(g, c, n=12): pôr(g, 8, c, "u" * n); pôr(g, PISO, c, "u" * n)
def tochas(g, cols):
    for c in cols: pôr(g, PISO, c, "o")
def pedra(g, c, n=3): pôr(g, CHAO, c, " " * n)           # buraco no chão (cai = reviver)
def refugio(g, c, n=5): pôr(g, 6, c, "=" * n)             # plataforma alta
def inim(g, c, ch): pôr(g, PISO, c, ch)

# nome, região, boss, clima, extras da sala, e como montar o meio (colunas 6..38)
MUNDOS = [
    ("floresta", "Floresta", "lenhador", "chuva", {}, lambda g: (queda(g, 14), mola(g, 28), inim(g, 24, "E"), inim(g, 38, "S"))),
    ("montanha", "Montanha", "zepelim", "neblina", dict(vento=dict(forca=75, ciclo=6, alterna=True)), lambda g: (gelo(g, 6), gelo(g, 24, 10), inim(g, 18, "S"), inim(g, 36, "E"))),
    ("caverna", "Caverna", "bruto", None, dict(escuro=True), lambda g: (tochas(g, [8, 22, 36]), queda(g, 12), serra(g, 26), inim(g, 34, "G"))),
    ("cidade", "Cidade", "aranha", None, {}, lambda g: (esteira(g, 7), serra(g, 26), mola(g, 33), inim(g, 24, "E"))),
    ("fabrica", "Fabrica", "cerebro", None, dict(corrente=-45), lambda g: (agua(g, 7), serra_v(g, 24), esteira(g, 28), inim(g, 22, "T"))),
    ("ferrovelho", "Ferro-Velho", "guindaste", "chuva", {}, lambda g: (mola(g, 8), queda(g, 18), esteira(g, 26), inim(g, 16, "P"))),
    ("deserto", "Deserto", "escorpiao", None, dict(vento=dict(forca=70, constante=True, dir=-1)), lambda g: (areia(g, 8), queda(g, 22), areia(g, 32, 6), inim(g, 19, "G"))),
    ("vulcao", "Vulcao", "golem", None, dict(mare=dict(ciclo=9, altura=2.2)), lambda g: (refugio(g, 7), refugio(g, 17), refugio(g, 27), refugio(g, 36, 4), inim(g, 14, "E"))),
    ("base", "Base", "general", None, dict(fuga=dict(vel=55, espera=3, ate=30)), lambda g: (serra(g, 10), serra_v(g, 22), esteira(g, 24), inim(g, 16, "T"))),
    ("torre", "Torre", "rei", "neblina", dict(escuro=1.2, vento=dict(forca=80, ciclo=6, alterna=True)), lambda g: (gelo(g, 6), tochas(g, [20, 34]), serra(g, 22), queda(g, 32), inim(g, 14, "S"))),
]

SALAS = {}
for i, (reg, nome, boss, clima, extras, montar) in enumerate(MUNDOS):
    g = sala_base()
    sid = "pv_" + reg
    primeira, ultima = i == 0, i == len(MUNDOS) - 1
    portas = {}
    if primeira: pôr(g, PISO, 3, "@"); pôr(g, PISO, 6, "H"); pôr(g, PISO, 9, "V")
    else:
        for l in (8, 9): g[l][0] = "1"
        portas["1"] = {"para": "pv_" + MUNDOS[i - 1][0], "entrada": "2"}
    if not ultima:
        for l in (8, 9): g[l][W - 1] = "2"
        portas["2"] = {"para": "pv_" + MUNDOS[i + 1][0], "entrada": "1"}
    montar(g)
    # a arena do chefão: chão limpo nas últimas colunas, o chefão no fim
    for c in range(40, W - 1):
        for l in range(1, CHAO): g[l][c] = " "
        g[CHAO][c] = "="
    pôr(g, PISO, 54, "C")
    itens = [{"itens": {"racao": 1}}] if "I" in "".join("".join(r) for r in g) else []
    sala = {"nome": f"Preview: {nome}", "regiao": reg}
    if clima: sala["clima"] = clima
    sala["chefe"] = boss
    if ultima: sala["final"] = True
    sala["origem"] = [i * W, 80]
    sala["mapa"] = ["".join(r) for r in g]
    sala["portas"] = portas
    if not ultima: sala["trancas"] = {"2": sid}
    else: pass
    for k, v in extras.items(): sala[k] = v
    if itens: sala["itens"] = itens
    SALAS[sid] = sala

def js(v):
    if isinstance(v, bool): return "true" if v else "false"
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, str): return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list): return "[" + ", ".join(js(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{ " + ", ".join((k if re.fullmatch(r"[A-Za-z_]\w*", k) else json.dumps(k)) + ": " + js(x) for k, x in v.items()) + " }"
    raise TypeError(v)

out = ["// PREVIEW (?preview no endereço): uma sala de cada mundo, cada uma com os perigos do mundo e o chefão no fim.",
       "// Gerado por tools/gerar_preview.py (não edite à mão). Só entra no jogo com ?preview; o jogo normal não usa este arquivo.",
       "export const SALAS_PREVIEW = {"]
for k, sl in SALAS.items():
    ordem = ["nome", "regiao", "clima", "chefe", "final", "escuro"]
    linha1 = ", ".join(f"{c}: {js(sl[c])}" for c in ordem if c in sl) + f", origem: {js(sl['origem'])},"
    corpo = [f"  {k}: {{", f"    {linha1}", "    mapa: ["]
    corpo += [f'      "{l}",' for l in sl["mapa"]]
    corpo += ["    ],", "    portas: " + js(dict(sorted(sl["portas"].items()))) + ","]
    for extra in ("trancas", "vento", "mare", "fuga", "corrente"):
        if extra in sl: corpo.append(f"    {extra}: " + js(sl[extra]) + ",")
    if sl.get("itens"): corpo.append("    itens: " + js(sl["itens"]) + ",")
    corpo.append("  },")
    out.append("\n".join(corpo))
out.append("};\nexport const PRIMEIRA_PREVIEW = \"pv_floresta\";\n")
open(os.path.join(RAIZ, "src", "preview.js"), "w", encoding="utf-8").write("\n".join(out))
print("salas de preview:", len(SALAS))
