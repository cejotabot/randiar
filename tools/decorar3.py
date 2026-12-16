#!/usr/bin/env python3
"""
DECORAR 3 (usado uma vez, guardado para registro): serras no ar (w alto) e verticais (z), correnteza na água
e mais salas com a lava que persegue.
Para refazer: `git checkout src/mundo.js` (já tem decorar 1 e 2) e rodar este.
"""
import json, os, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any("z" in "".join(s["mapa"]) for s in S.values()): raise SystemExit("já decorado (3): nada a fazer")

def G(sid): return [list(r) for r in S[sid]["mapa"]]
def P(sid, g): S[sid]["mapa"] = ["".join(r) for r in g]

# serra no ar: trilho horizontal 3 quadradinhos acima do chão, num trecho livre
for sid in ["cidade5", "fabrica3", "ferrovelho5", "base5", "torre5"]:
    g = G(sid); H, W = len(g), len(g[0])
    for l, c in [(l, c) for l in (H - 4, H - 5, H - 6) for c in range(10, W - 10)]:
        if all(g[ll][x] == " " for ll in (l - 1, l, l + 1) for x in range(c - 4, c + 5)) and not any(g[ll][x].isdigit() for ll in range(H) for x in range(c - 6, c + 7) if g[ll][x] != " ") \
           and not any(g[H - 2][x] in "HV" for x in range(c - 6, c + 7)):
            g[l][c] = "w"; break
    else: print("sem lugar para serra no ar em", sid); continue
    P(sid, g)

# serra vertical: um portão de serra que sobe e desce numa coluna livre
for sid in ["fabrica5", "base4", "ferrovelho4", "torre5"]:
    g = G(sid); H, W = len(g), len(g[0])
    for c in range(14, W - 14):
        if all(g[l][c] == " " for l in range(1, H - 1)) and not any(g[l][x] in "HVEBSDTRPGU" for l in range(1, H - 1) for x in range(c - 2, c + 3)):
            g[5][c] = "z"; break
    else: print("sem lugar para serra vertical em", sid); continue
    P(sid, g)

# correnteza e mais lavas que perseguem (em salas sem itens)
S["fabrica2"]["corrente"] = -45
S["ferrovelho3"]["corrente"] = 45
S["montanha2"]["fuga"] = dict(vel=70, espera=3)
S["base1"]["fuga"] = dict(vel=90, espera=3)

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
cab = cab.replace("| w serra em trilho |", "| w serra para os lados, z serra para cima e baixo |", 1).replace("(opcional) `fuga:", "(opcional) `corrente: -45` (empurra na água)  `fuga:", 1)
out = [cab + "export const SALAS = {"]
for k, sl in S.items():
    ordem = ["nome", "regiao", "clima", "chefe", "final", "secreta", "escuro"]
    linha1 = ", ".join(f"{c}: {js(sl[c])}" for c in ordem if c in sl) + f", origem: {js(sl['origem'])},"
    corpo = [f"  {k}: {{", f"    {linha1}", "    mapa: ["]
    corpo += [f'      "{l}",' for l in sl["mapa"]]
    corpo += ["    ],", "    portas: " + js(dict(sorted(sl["portas"].items()))) + ","]
    for extra in ("trancas", "vento", "mare", "fuga", "corrente"):
        if extra in sl: corpo.append(f"    {extra}: " + js(sl[extra]) + ",")
    if sl.get("itens"): corpo.append("    itens: " + js(sl["itens"]) + ",")
    corpo.append("  },")
    out.append("\n".join(corpo))
open(CAMINHO, "w", encoding="utf-8").write("\n".join(out) + "\n};\n")
print("salas:", len(S))
