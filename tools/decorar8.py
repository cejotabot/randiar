#!/usr/bin/env python3
"""
DECORAR 8 (usado uma vez, guardado para registro): MAIS ROBÔS DE ELITE em todos os mundos.
Troca um robô comum por sua versão elite (dourada, coroa, bem mais forte): E->Q, P->N, J->F, M->A, W->O, X->Z, B->K, R->Y.
No máximo 1 elite por sala, nunca na 1ª sala do mundo; a quantidade por mundo está em META (conta os que já existiam).
Para refazer: `git checkout src/mundo.js` (já tem decorar 1 a 7) e rodar este. Sorteio fixo.
"""
import json, os, random, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any(ch in "FAOZKY" for s in S.values() for l in s["mapa"] for ch in l): raise SystemExit("já decorado (8): nada a fazer")
random.seed(20261223)
ELITE = {"E": "Q", "P": "N", "J": "F", "M": "A", "W": "O", "X": "Z", "B": "K", "R": "Y"}
META = {"floresta": 1, "montanha": 2, "caverna": 2, "cidade": 3, "fabrica": 3, "ferrovelho": 3, "deserto": 3, "vulcao": 3, "base": 3, "torre": 4}
EL = set(ELITE.values()) - {"Q", "N"} | {"Q", "N"}
feitos = {}
for regiao, meta in META.items():
    salas = [k for k, s in S.items() if s["regiao"] == regiao and not (s.get("secreta") or s.get("chefe") or s.get("final")) and k != "vila"]
    ja = sum(1 for k in salas for l in S[k]["mapa"] for ch in l if ch in EL)
    com_elite = {k for k in salas if any(ch in EL for l in S[k]["mapa"] for ch in l)}
    quer = max(0, meta - ja)
    pode = [k for k in salas[1:] if k not in com_elite]            # nunca a 1ª sala do mundo
    random.shuffle(pode); n = 0; onde = []
    def tenta(sid, longe):
        g = [list(r) for r in S[sid]["mapa"]]
        cands = [(r, c) for r, l in enumerate(g) for c, ch in enumerate(l) if ch in ELITE and 4 < c < len(l) - 5 and r >= 3
                 and all(g[rr][c] in " o" for rr in ((r - 1, r - 2) if ch == "B" else (r - 1,)))   # elite é maior (até ~1,2x): o bruto precisa de 2 quadradinhos livres em cima, os outros de 1
                 and not any(g[r][x] in EL for x in range(max(0, c - longe), min(len(l), c + longe + 1)))]
        if not cands: return False
        novos = [x for x in cands if g[x[0]][x[1]] in "JMWX"]            # prefere os robôs novos (cada tipo de elite precisa aparecer)
        r, c = random.choice(novos or cands); g[r][c] = ELITE[g[r][c]]
        S[sid]["mapa"] = ["".join(l) for l in g]; onde.append(sid); return True
    GARANTE = {"cidade": "W", "ferrovelho": "X"}              # bobina e sucateiro elite precisam aparecer em algum lugar do mundo deles
    if regiao in GARANTE:
        for sid in salas[1:]:
            g = [list(r) for r in S[sid]["mapa"]]
            ach = [(r, c) for r, l in enumerate(g) for c, ch in enumerate(l) if ch == GARANTE[regiao] and r >= 3 and all(g[rr][c] in " o" for rr in (r - 1,))]
            if ach:
                r, c = random.choice(ach); g[r][c] = ELITE[GARANTE[regiao]]
                S[sid]["mapa"] = ["".join(l) for l in g]; onde.append(sid); n += 1; break
    for sid in pode:                                            # 1ª passada: no máximo 1 elite por sala
        if n >= quer: break
        n += tenta(sid, 99)
    for sid in salas[1:]:                                       # 2ª passada (se faltou): 2 por sala, com 12+ quadradinhos entre eles
        if n >= quer: break
        n += tenta(sid, 12)
    feitos[regiao] = (ja, n, onde)
for r, v in feitos.items(): print(r, "já tinha", v[0], "+", v[1], v[2])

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
cab = cab.replace("Q  capitão (soldado de elite)", "F A O Z K Y  elites do grilo, lançador, bobina, sucateiro, bruto e rolo\n//   Q  capitão (soldado de elite)", 1)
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
