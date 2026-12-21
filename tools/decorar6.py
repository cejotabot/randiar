#!/usr/bin/env python3
"""
DECORAR 6 (usado uma vez, guardado para registro): mais robôs por sala (cada mundo um pouco mais cheio) e robôs de ELITE
(letras Q = capitão, N = blindado) nos mundos do meio e do fim.
Para refazer: `git checkout src/mundo.js` (já tem decorar 1 a 5) e rodar este. O sorteio é fixo (sempre dá o mesmo resultado).
"""
import json, os, random, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any(ch in "QN" for s in S.values() for l in s["mapa"] for ch in l): raise SystemExit("já decorado (6): nada a fazer")
random.seed(20261221)
ROBOS = "ESBDTRPGU"
CHAO_PROIBIDO = "^LwzvkjHV@IC<>ifma"          # nada disso perto de um robô novo
ALVO = {"floresta": 4.0, "caverna": 4.8, "montanha": 4.8, "cidade": 5.2, "fabrica": 5.6, "ferrovelho": 5.6, "deserto": 6.0, "vulcao": 6.0, "base": 6.4, "torre": 6.8}
ELITE_CHANCE = {"floresta": 0.0, "caverna": 0.3, "montanha": 0.4, "cidade": 0.5, "fabrica": 0.5, "ferrovelho": 0.6, "deserto": 0.6, "vulcao": 0.7, "base": 0.8, "torre": 1.0}
def G(sid): return [list(r) for r in S[sid]["mapa"]]
def P(sid, g): S[sid]["mapa"] = ["".join(r) for r in g]
# quais robôs cada mundo já usa (os novos seguem o mesmo repertório)
REP = {}
for s in S.values():
    for l in s["mapa"]:
        for ch in l:
            if ch in ROBOS: REP.setdefault(s["regiao"], {}); REP[s["regiao"]][ch] = REP[s["regiao"]].get(ch, 0) + 1
def livre(g, H, W, r, c, raio, dist_porta, cabeca=2):
    """r = linha onde o robô fica de pé (precisa de piso embaixo: chão ou plataforma de 3+ quadradinhos)."""
    if g[r][c] != " " or r + 1 >= H or any(g[r + 1][x] not in "=b" for x in (c - 1, c, c + 1)): return False
    for l in range(r - cabeca + 1, r + 1):                      # cabeça livre (2 quadradinhos; elite é maior: 3)
        if l < 1 or g[l][c] not in " o": return False
    for l in range(max(0, r - 3), min(H, r + 2)):
        for x in range(max(0, c - raio), min(W, c + raio + 1)):
            if l != r + 1 and (g[l][x] in CHAO_PROIBIDO or g[l][x].isdigit()): return False
    for l in range(H):                                          # longe das portas e do ponto de partida
        for x in range(max(0, c - dist_porta), min(W, c + dist_porta + 1)):
            if g[l][x].isdigit() or g[l][x] == "@": return False
    return True
def longe_de_robos(g, r, c, dist):
    return not any(g[l][x] in ROBOS + "QNC" for l in range(max(0, r - 2), min(len(g), r + 3)) for x in range(max(0, c - dist), min(len(g[0]), c + dist + 1)))
novos = {}; elites = 0
for sid, s in S.items():
    if sid == "vila" or s.get("secreta") or s.get("chefe") or s.get("final") or s["regiao"] not in ALVO: continue
    if any(s.get(k) for k in ("fuga", "mare")): continue
    g = G(sid); H, W = len(g), len(g[0]); chao = H - 2
    atual = sum(1 for l in g for ch in l if ch in ROBOS)
    quer = round(ALVO[s["regiao"]] + random.choice([-1, 0, 0, 1]))
    faltam = max(0, min(3, quer - atual))
    rep = REP.get(s["regiao"], {"E": 1, "S": 1})
    pool = [ch for ch in rep if ch in "ESBPRGU"]                # só quem anda no chão (drone voa, torreta é parada: já existem)
    pool = pool or ["E", "S"]
    pesos = [rep[ch] for ch in pool]
    pos = [(r, c) for r in range(2, H - 1) for c in range(4, W - 4)]; random.shuffle(pos)
    colocados = 0
    for r, c in pos:
        if colocados >= faltam: break
        if livre(g, H, W, r, c, 1, 4) and longe_de_robos(g, r, c, 5):
            g[r][c] = random.choices(pool, weights=pesos)[0]; colocados += 1
    # elite
    if random.random() < ELITE_CHANCE[s["regiao"]]:
        random.shuffle(pos)
        for r, c in pos:
            if livre(g, H, W, r, c, 2, 5, 3) and longe_de_robos(g, r, c, 6):
                g[r][c] = "N" if (s["regiao"] not in ("floresta", "caverna", "montanha") and random.random() < 0.4) else "Q"
                elites += 1; break
    if os.environ.get("DEPURAR"): print(sid, "atual", atual, "quer", quer, "faltam", faltam, "colocou", colocados, "pool", pool)
    if colocados or any(ch in "QN" for l in g for ch in l): P(sid, g); novos[sid] = colocados
print("robôs novos:", sum(novos.values()), "em", len(novos), "salas | elites:", elites)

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
cab = cab.replace("U  sujão", "U  sujão\n//   Q  capitão (soldado de elite)   N  blindado (escudo de elite): dourados, com coroa, bem mais fortes", 1)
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
