#!/usr/bin/env python3
"""
DECORAR 7 (usado uma vez, guardado para registro): um robô NOVO em cada um dos 4 mundos que só tinham 4 tipos:
  J grilo (Floresta), M lançador (Montanha), W bobina (Cidade), X sucateiro (Ferro-velho).
Troca alguns robôs comuns (E, S, B) por eles, sem mexer no resto da sala. Sorteio fixo.
Para refazer: `git checkout src/mundo.js` (já tem decorar 1 a 6) e rodar este.
"""
import json, os, random, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any(ch in "JMWX" for s in S.values() for l in s["mapa"] for ch in l): raise SystemExit("já decorado (7): nada a fazer")
random.seed(20261222)
MUNDO = {"floresta": ("J", 5), "montanha": ("M", 5), "cidade": ("W", 5), "ferrovelho": ("X", 5)}   # letra, quantos no mundo
SO_NO_CHAO = "WX"          # bobina e sucateiro: só no chão da sala (a marca do raio e o pneu andam no chão)
feitos = {}
for regiao, (letra, quer) in MUNDO.items():
    salas = [k for k, s in S.items() if s["regiao"] == regiao and not (s.get("secreta") or s.get("chefe") or s.get("final")) and k != "vila"]
    cand = []
    for sid in salas:
        g = [list(r) for r in S[sid]["mapa"]]; H = len(g)
        for r, linha in enumerate(g):
            for c, ch in enumerate(linha):
                if ch in "ESB" and 5 < c < len(linha) - 6 and (letra not in SO_NO_CHAO or r == H - 2):
                    cand.append((sid, r, c))
    random.shuffle(cand)
    por_sala = {}; n = 0
    for sid, r, c in cand:
        if n >= quer: break
        if por_sala.get(sid, 0) >= 2: continue
        g = [list(l) for l in S[sid]["mapa"]]
        if any(g[r][x] == letra for x in range(max(0, c - 8), min(len(g[r]), c + 9))): continue   # nunca dois colados
        g[r][c] = letra; S[sid]["mapa"] = ["".join(l) for l in g]
        por_sala[sid] = por_sala.get(sid, 0) + 1; n += 1
    feitos[regiao] = (letra, n, por_sala)
for r, v in feitos.items(): print(r, v)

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
cab = cab.replace("Q  capitão (soldado de elite)", "J  grilo   M  lançador   W  bobina   X  sucateiro (robôs novos)\n//   Q  capitão (soldado de elite)", 1)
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
