#!/usr/bin/env python3
"""
DECORAR 2 (usado uma vez, guardado para registro): serras em trilho (w), água (u) com o poder Fôlego,
lava que persegue (`fuga`) e mais casinhas (checkpoints) nas salas do meio dos mundos.
Para refazer: `git checkout src/mundo.js`, rodar tools/decorar.py e depois este.
"""
import json, os, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any("w" in "".join(s["mapa"]) for s in S.values()): raise SystemExit("já decorado (2): nada a fazer")

def G(sid): return [list(r) for r in S[sid]["mapa"]]
def P(sid, g): S[sid]["mapa"] = ["".join(r) for r in g]

# serras: no chão, patrulham 4 quadradinhos para cada lado (pule por cima)
for sid, ini in [("cidade4", 20), ("fabrica4", 16), ("fabrica5", 30), ("ferrovelho4", 14), ("base3", 22), ("base4", 30), ("vulcao5", 28)]:
    g = G(sid); H, W = len(g), len(g[0]); piso = H - 1
    for c in list(range(ini, W - 8)) + list(range(8, ini)):
        if all(g[piso][x] == "=" for x in range(c - 4, c + 5)) and all(g[piso - 1][x] == " " for x in range(c - 1, c + 2)) and not any(g[l][x].isdigit() for l in (piso - 1, piso - 2) for x in range(c - 6, c + 7)):
            g[piso - 1][c] = "w"; break
    else: print("sem lugar para serra em", sid); continue
    P(sid, g)

# água: cidade2 (rolo fundo com o tesouro Fôlego), fábrica 2 e ferro-velho 3 (poças de passagem)
def agua(sid, l0, l1, c0, c1):
    g = G(sid)
    for l in range(l0, l1 + 1):
        for c in range(c0, c1 + 1):
            if g[l][c] == " ": g[l][c] = "u"
    P(sid, g)
agua("cidade2", 13, 15, 1, 30)
g = G("cidade2"); g[15][17] = "I"; P("cidade2", g)   # tesouro submerso: Fôlego
S["cidade2"]["itens"] = [{"fragmento": True}, {"poder": "paredeGarra"}, {"poder": "folego"}]
agua("fabrica2", 8, 9, 9, 26)
agua("ferrovelho3", 8, 9, 10, 28)

# lava que persegue
S["vulcao3"]["fuga"] = dict(vel=85, espera=3)

# mais casinhas (checkpoints)
for sid in ["cidade3", "fabrica3", "ferrovelho3", "deserto3", "base3", "torre3", "vulcao4", "cidade4", "fabrica4"]:
    g = G(sid); H, W = len(g), len(g[0]); l = H - 2
    if any("H" in "".join(r) for r in g): continue
    for c in range(9, W - 9):
        if all(g[l][x] == " " and g[l + 1][x] == "=" and g[l - 1][x] == " " for x in range(c - 1, c + 2)):
            g[l][c] = "H"; break
    else: print("sem lugar para casinha em", sid); continue
    P(sid, g)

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
cab = cab.replace("| o tocha\n", "| o tocha | w serra em trilho | u água (fôlego!)\n//   (opcional) `fuga: { vel, espera }` (parede de lava que persegue)  e  `mare: { ciclo, altura }` (lava que sobe e desce)\n", 1)
out = [cab + "export const SALAS = {"]
for k, sl in S.items():
    ordem = ["nome", "regiao", "clima", "chefe", "final", "secreta", "escuro"]
    linha1 = ", ".join(f"{c}: {js(sl[c])}" for c in ordem if c in sl) + f", origem: {js(sl['origem'])},"
    corpo = [f"  {k}: {{", f"    {linha1}", "    mapa: ["]
    corpo += [f'      "{l}",' for l in sl["mapa"]]
    corpo += ["    ],", "    portas: " + js(dict(sorted(sl["portas"].items()))) + ","]
    for extra in ("trancas", "vento", "mare", "fuga"):
        if extra in sl: corpo.append(f"    {extra}: " + js(sl[extra]) + ",")
    if sl.get("itens"): corpo.append("    itens: " + js(sl["itens"]) + ",")
    corpo.append("  },")
    out.append("\n".join(corpo))
open(CAMINHO, "w", encoding="utf-8").write("\n".join(out) + "\n};\n")
print("salas:", len(S))
