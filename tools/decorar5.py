#!/usr/bin/env python3
"""
DECORAR 5 (usado uma vez, guardado para registro): um guardião (mini-chefe, letra C numa sala sem chefão) por mundo.
Para refazer: `git checkout src/mundo.js` (já tem decorar 1 a 4) e rodar este.
"""
import json, os, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
FEITOS = {s["regiao"] for s in S.values() if s.get("chefe", "").startswith("mini_")}
if len(FEITOS) >= 10: raise SystemExit("já decorado (5): nada a fazer")

def G(sid): return [list(r) for r in S[sid]["mapa"]]
def P(sid, g): S[sid]["mapa"] = ["".join(r) for r in g]



BOSS = {s["regiao"]: s["chefe"] for s in S.values() if s.get("chefe") and not s["chefe"].startswith("mini_")}
SUBST = {"bruto": "guindaste", "rei": "general"}       # chefões sem versão mini
import sys
RUN = int(sys.argv[1]) if len(sys.argv) > 1 else 7
POS = {r: None for r in FEITOS}
# prefere salas do meio do mundo (3 ou 4); depois as outras
ORDEM = sorted(S, key=lambda k: (0 if k[-1] in "34" else 1, list(S).index(k)))
for sid in ORDEM:
    s = S[sid]
    if any(s.get(k) for k in ("vento", "escuro", "fuga", "mare", "corrente")): continue
    if s.get("secreta") or s.get("chefe") or s.get("final") or sid == "vila" or s["regiao"] in POS: continue
    g = G(sid); H, W = len(g), len(g[0])
    chao = H - 2
    livres = [c for c in range(W) if g[chao][c] in " EBSDTRPGU" and g[H - 1][c] in "=b" and all(g[l][c] in " oEBSDTRPGU" for l in range(chao - 2, chao))]
    # trecho de 10 quadradinhos seguidos livres (sem perigo nem porta) no chão
    achou = None
    for c0 in range(3, W - 13):
        if all(c in livres for c in range(c0, c0 + RUN)) and not any(g[ll][x].isdigit() or g[ll][x] in "^Lwzvkj@HV" for ll in range(chao - 3, H) for x in range(c0 - 2, c0 + RUN + 2)):
            achou = c0; break
    if achou is None: continue
    meio = achou + RUN // 2
    for c in range(achou, achou + RUN): g[chao][c] = " "
    g[chao][meio] = "C"
    chave = BOSS.get(s["regiao"]); chave = SUBST.get(chave, chave)
    S[sid]["chefe"] = "mini_" + chave
    P(sid, g); POS[s["regiao"]] = (sid, chave)
print("guardiões:", POS)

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
cab = cab.replace("| u água", "| k interruptor, j portão (abre ao pisar no k) | u água", 1).replace("(opcional) `fuga:", "(opcional) `corrente: -45` (empurra na água)  `fuga:", 1)
out = [cab + "export const SALAS = {"]
for k, sl in S.items():
    ordem = ["nome", "regiao", "clima", "chefe", "final", "secreta", "escuro"]
    linha1 = ", ".join(f"{c}: {js(sl[c])}" for c in ordem if c in sl) + f", origem: {js(sl['origem'])},"
    corpo = [f"  {k}: {{", f"    {linha1}", "    mapa: ["]
    corpo += [f'      "{l}",' for l in sl["mapa"]]
    corpo += ["    ],", "    portas: " + js(dict(sorted(sl["portas"].items()))) + ","]
    for extra in ("trancas", "vento", "mare", "fuga", "corrente", "trancado"):
        if extra in sl: corpo.append(f"    {extra}: " + js(sl[extra]) + ",")
    if sl.get("itens"): corpo.append("    itens: " + js(sl["itens"]) + ",")
    corpo.append("  },")
    out.append("\n".join(corpo))
open(CAMINHO, "w", encoding="utf-8").write("\n".join(out) + "\n};\n")
print("salas:", len(S))
