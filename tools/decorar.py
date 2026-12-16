#!/usr/bin/env python3
"""
DECORAR (usado uma vez, guardado para registro): põe os terrenos novos nas salas do mundo.
  i gelo | > < esteira | f chão que cai | v espinho com ritmo | a areia | m mola | o tocha
  + vento (`vento`) e escuro (`escuro`) em algumas salas, e o Lampião (poder) no fim dos Túneis.
Cada mundo tem "o seu jeito". Lê src/mundo.js, muda e grava de volta (rodar de novo não é seguro: use git para voltar).
"""
import json, os, random, re, subprocess, zlib

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")

def carregar():
    js = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
    return json.loads(subprocess.check_output(["node", "-e", js], cwd=RAIZ, text=True), object_pairs_hook=dict)

S = carregar()
if any("v" in "".join(s["mapa"]) or "o" in "".join(s["mapa"]) for s in S.values()):
    raise SystemExit("o mundo já foi decorado: nada a fazer")

def rng(nome): return random.Random(zlib.crc32(nome.encode()))

# o que cada mundo usa: plataformas (f gelo i), chão (esteiras, gelo, areia), espinhos com ritmo
JEITO = {
    "floresta":   dict(plat={"f": .35}, chao={}, espinhos=1),
    "montanha":   dict(plat={"i": .45}, chao={"i": 1}, espinhos=1),
    "caverna":    dict(plat={"f": .35}, chao={}, espinhos=2),
    "cidade":     dict(plat={"f": .2}, chao={">": 1, "<": 1}, espinhos=2),
    "fabrica":    dict(plat={"f": .2}, chao={">": 2, "<": 2}, espinhos=2),
    "ferrovelho": dict(plat={"f": .35}, chao={">": 1, "<": 1}, espinhos=1),
    "deserto":    dict(plat={"f": .35}, chao={"a": 2}, espinhos=1),
    "vulcao":     dict(plat={"f": .5}, chao={}, espinhos=2),
    "base":       dict(plat={"f": .2}, chao={">": 1, "<": 1}, espinhos=2),
    "torre":      dict(plat={"i": .5}, chao={"i": 1}, espinhos=2),
}
PULAR = {"vila", "trilha"}  # a vila fica como está; a trilha já tem seu jeito (veja abaixo)

def livre(g, l, c): return 0 <= l < len(g) and 0 <= c < len(g[0]) and g[l][c] == " "

def decorar(sid, s):
    if s.get("secreta") or s.get("chefe") or sid in ("vila",):
        return
    g = [list(r) for r in s["mapa"]]
    H, W = len(g), len(g[0])
    r = rng(sid)
    j = JEITO[s["regiao"]] if s["regiao"] in JEITO else None
    if not j: return
    # --- plataformas: trechos de "=" no meio da sala (não colados nas paredes, sem item/bicho em cima) ---
    tipos = list(j["plat"].items())
    for l in range(2, H - 1):
        c = 1
        while c < W - 1:
            if g[l][c] != "=": c += 1; continue
            c2 = c
            while c2 + 1 < W and g[l][c2 + 1] == "=": c2 += 1
            escada = "5" in s["portas"] and c <= 13 and l in (5, 7)  # a escada até a sala secreta fica firme
            if not escada and c > 0 and c2 < W - 1 and g[l][c - 1] == " " and g[l][c2 + 1] == " " and c2 - c + 1 >= 3:
                em_cima = "".join(g[l - 1][c:c2 + 1]).strip()
                if not em_cima and l + 1 < H and all(g[l + 1][x] in " " for x in range(c, c2 + 1)):
                    for t, p in tipos:
                        if r.random() < p:
                            for x in range(c, c2 + 1): g[l][x] = t
                            break
            c = c2 + 1
    # --- trechos do chão: esteira, gelo, areia ---
    piso = H - 1
    for t, n in j["chao"].items():
        for _ in range(n):
            for _ in range(20):
                tam = r.randint(5, 8)
                c0 = r.randint(6, max(6, W - 7 - tam))
                if t == "a":   # areia: cobre o ar logo acima do chão
                    if all(g[piso][x] == "=" and g[piso - 1][x] == " " for x in range(c0, c0 + tam)):
                        for x in range(c0, c0 + tam): g[piso - 1][x] = "a"
                        break
                else:           # esteira/gelo: troca o chão
                    if all(g[piso][x] == "=" and g[piso - 1][x] == " " for x in range(c0, c0 + tam)):
                        for x in range(c0, c0 + tam): g[piso][x] = t
                        break
    # --- espinhos com ritmo: 3 seguidos no chão, longe de portas e bichos ---
    for _ in range(j["espinhos"]):
        for _ in range(30):
            c0 = r.randint(7, max(7, W - 11))
            if all(g[piso][x] in "=if><" and g[piso - 1][x] == " " and all(g[piso - 2][y] == " " for y in range(c0 - 1, c0 + 4)) for x in range(c0, c0 + 3)) \
               and not any(g[piso - 1][x] != " " for x in range(c0 - 2, c0 + 5)) \
               and not any(g[y][x].isdigit() for y in range(piso - 2, piso + 1) for x in range(max(0, c0 - 5), min(W, c0 + 8))):
                for x in range(c0, c0 + 3): g[piso - 1][x] = "v"
                break
    s["mapa"] = ["".join(r_) for r_ in g]

for sid, s in S.items(): decorar(sid, s)

# ---------- mãos à obra: o que não cabe em regra ----------
def pôr(sid, l, c, txt):
    g = [list(r) for r in S[sid]["mapa"]]
    for i, ch in enumerate(txt): g[l][c + i] = ch
    S[sid]["mapa"] = ["".join(r) for r in g]

# trilha: a primeira aula de chão que cai (no mapa a plataforma da direita; o resto é igual)
pôr("trilha", 6, 31, "ffff")
# mola: um trampolim no chão de algumas salas altas (leva a plataformas lá em cima)
for sid, l, c in [("poco", 20, 9), ("mirante", 16, 14), ("cidade2", 15, 14)]:
    if sid in S and S[sid]["mapa"][l][c] == " " and S[sid]["mapa"][l + 1][c - 1:c + 2] == "===": pôr(sid, l + 1, c, "m")

# vulcão 4: a maré de lava (as plataformas altas ficam firmes: é onde se fica a salvo)
S["vulcao4"]["mare"] = dict(ciclo=9, altura=2.2)
g4 = S["vulcao4"]["mapa"]
S["vulcao4"]["mapa"] = [g4[i].replace("f", "=") if i in (5, 7) else g4[i] for i in range(len(g4))]
# cidade2: Garras de parede (poder novo), numa plataforma de baixo
pôr("cidade2", 13, 8, "=====")
pôr("cidade2", 12, 10, "I")
S["cidade2"]["itens"] = [{"fragmento": True}, {"poder": "paredeGarra"}]

# ventos
S["picos"]["vento"] = dict(forca=75, ciclo=6)
S["mirante"]["vento"] = dict(forca=65, ciclo=7, alterna=True)
S["ponte"]["vento"] = dict(forca=70, ciclo=6, alterna=True)
S["deserto4"]["vento"] = dict(forca=90, ciclo=5, dir=-1)
S["torre2"]["vento"] = dict(forca=80, ciclo=6, alterna=True)
S["torre4"]["vento"] = dict(forca=100, constante=True, dir=-1)

# escuro (com tochas pelo caminho): túneis (aí está o Lampião), mina, cripta e torre4
def tochas(sid, cols):
    g = [list(r) for r in S[sid]["mapa"]]
    H = len(g)
    for c in cols:
        l = H - 2
        while l > 0 and g[l][c] != " ": l -= 1
        if g[H - 2][c] == " " and g[H - 1][c] == "=": g[H - 2][c] = "o"
    S[sid]["mapa"] = ["".join(r) for r in g]
S["tuneis"]["escuro"] = True; tochas("tuneis", [12, 22, 33])
S["mina"]["escuro"] = True;   tochas("mina", [8, 16, 27])
S["cripta"]["escuro"] = True; tochas("cripta", [12])
S["torre4"]["escuro"] = 1.2;  tochas("torre4", [10, 24, 38])
# o Lampião: ao fim dos Túneis, em cima da plataforma do meio
pôr("tuneis", 7, 24, "=====")
pôr("tuneis", 6, 26, "I")
S["tuneis"]["itens"] = [{"fragmento": True}, {"poder": "lampiao"}]

# ---------------------------------------------------------------- gravar
def js(v):
    if isinstance(v, bool): return "true" if v else "false"
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, str): return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list): return "[" + ", ".join(js(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{ " + ", ".join((k if re.fullmatch(r"[A-Za-z_]\w*", k) else json.dumps(k)) + ": " + js(x) for k, x in v.items()) + " }"
    raise TypeError(v)

orig = open(CAMINHO, encoding="utf-8").read()
cab = orig[: orig.index("export const SALAS = {")]
cab = cab.replace("//   1 a 9  saídas:", "//   Terrenos: i gelo (escorrega) | > < esteira | m mola | f chão que cai | a areia (devagar) | v espinho com ritmo | o tocha\n//   (opcional) `vento: { forca, ciclo, alterna, constante, dir }` (empurra no ar)  e  `escuro: true` (só se vê em volta do cachorro; o Lampião ajuda)\n//   1 a 9  saídas:", 1)
out = [cab + "export const SALAS = {"]
for k, sl in S.items():
    ordem = ["nome", "regiao", "clima", "chefe", "final", "secreta", "escuro"]
    linha1 = ", ".join(f"{c}: {js(sl[c])}" for c in ordem if c in sl) + f", origem: {js(sl['origem'])},"
    corpo = [f"  {k}: {{", f"    {linha1}", "    mapa: ["]
    corpo += [f'      "{l}",' for l in sl["mapa"]]
    corpo += ["    ],", "    portas: " + js(dict(sorted(sl["portas"].items()))) + ","]
    if "trancas" in sl: corpo.append("    trancas: " + js(sl["trancas"]) + ",")
    if "vento" in sl: corpo.append("    vento: " + js(sl["vento"]) + ",")
    if "mare" in sl: corpo.append("    mare: " + js(sl["mare"]) + ",")
    if sl.get("itens"): corpo.append("    itens: " + js(sl["itens"]) + ",")
    corpo.append("  },")
    out.append("\n".join(corpo))
open(CAMINHO, "w", encoding="utf-8").write("\n".join(out) + "\n};\n")
print("salas:", len(S))
