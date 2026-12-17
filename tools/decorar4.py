#!/usr/bin/env python3
"""
DECORAR 4 (usado uma vez, guardado para registro): interruptor (k) + portão (j) trancando um fragmento de coração, uma sala por mundo.
Para refazer: `git checkout src/mundo.js` (já tem decorar 1, 2 e 3) e rodar este.
"""
import json, os, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any("k" in "".join(s["mapa"]) for s in S.values()): raise SystemExit("já decorado (4): nada a fazer")

def G(sid): return [list(r) for r in S[sid]["mapa"]]
def P(sid, g): S[sid]["mapa"] = ["".join(r) for r in g]


# INTERRUPTOR + PORTÃO: um tesouro (fragmento de coração) fica trancado por portões (j); o interruptor (k) fica no chão, perto da entrada.
ESCOLHIDAS = {}
for sid, s in S.items():
    if s.get("secreta") or s.get("chefe") or s.get("final") or s["regiao"] in ESCOLHIDAS: continue
    g = G(sid); H, W = len(g), len(g[0])
    itens = s.get("itens") or []
    n = 0; alvo = None
    for l in range(H):
        for c in range(W):
            if g[l][c] == "I":
                if n < len(itens) and itens[n].get("fragmento"): alvo = (l, c)
                n += 1
    if not alvo: continue
    l, c = alvo
    if any(g[ll][x].isdigit() for ll in range(H) for x in range(max(0, c - 4), min(W, c + 5))): continue
    if g[l + 1][c] not in "=b": continue
    caixa = [(l, c - 1), (l, c + 1), (l - 1, c - 1), (l - 1, c), (l - 1, c + 1)]
    if not all(0 <= a < H and 0 <= b < W and g[a][b] in " =b" for a, b in caixa): continue
    if sum(g[a][b] == " " for a, b in caixa) < 2: continue
    # interruptor: cantinho do chão mais perto do começo da sala (@ ou porta 1), livre de perigos
    ini = next(((a, b) for a in range(H) for b in range(W) if g[a][b] in "@1"), (H - 2, 3))
    cand = [(abs(b - ini[1]), b) for b in range(2, W - 2) if g[H - 2][b] == " " and g[H - 1][b] in "=b"
            and all(g[H - 2][x] in " " for x in range(b - 2, b + 3)) and not any(g[ll][x].isdigit() for ll in range(H) for x in range(b - 2, b + 3))
            and not any(g[ll][b] in "^LHVwz" for ll in range(H)) and abs(b - c) > 5]
    if not cand: print("sem lugar para interruptor em", sid); continue
    cand.sort(); cb = cand[min(len(cand) - 1, 3)][1]
    for a, b in caixa:
        if g[a][b] == " ": g[a][b] = "j"
    g[H - 2][cb] = "k"
    P(sid, g); ESCOLHIDAS[s["regiao"]] = sid
print("interruptor + portão em:", ESCOLHIDAS)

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
