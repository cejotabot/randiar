#!/usr/bin/env python3
"""
DECORAR 9 (usado uma vez, guardado para registro): REFAZ O TERRENO DOS MUNDOS e deixa as plataformas de cima perigosas.
 - Vulcão: mais poças de lava no chão (e buracos de lava nas plataformas compridas).
 - Deserto: areia (a) por cima do chão e das plataformas.   - Montanha: gelo (i) no chão e nas plataformas; a Torre perde o gelo.
 - Vento: sopra só nas linhas de cima da sala (vento.altoAte) em todos os mundos (menos salas de chefão, secretas, escuras e de passagem entre mundos).
 - Plataformas de cima: ganham robôs (e um drone no ar) para não dar para atravessar a fase só pulando por cima.
 - Salas de chefão: sem plataformas (andaimes) - a arena fica só com o chão.
Para refazer: `git checkout src/mundo.js` (já tem decorar 1 a 8) e rodar este. Sorteio fixo.
"""
import json, os, random, re, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")
js_ = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
S = json.loads(subprocess.check_output(["node", "-e", js_], cwd=RAIZ, text=True), object_pairs_hook=dict)
if any("altoAte" in s.get("vento", {}) for s in S.values()): raise SystemExit("já decorado (9): nada a fazer")
random.seed(20261224)
SOL = "=bxyfi<>mj"
ENT = set("ESBCIHV@TRPGUQNJMWXFAOZKYvo^L")
STAT = {"mortos": 0, "lava": 0, "areia": 0, "gelo": 0, "robos": 0, "drones": 0, "vento": 0}

def grade(s): return [list(l) for l in s["mapa"]]
def proteg(g):
    """cantos perto das saídas (algarismos): não mexer"""
    H, W = len(g), len(g[0]); p = set()
    for r in range(H):
        for c in range(W):
            if g[r][c].isdigit():
                for rr in range(r - 3, r + 4):
                    for cc in range(c - 3, c + 4): p.add((rr, cc))
    return p
def voltar(s, g): s["mapa"] = ["".join(l) for l in g]

# ---------- 1. salas de chefão: tira os andaimes ----------
# a única saída de chefão pelo teto (Ruínas Altas -> Copas) só dava para alcançar por andaimes: o buraco do teto é fechado nas duas salas
for sid, d in (("ruinas", "3"), ("copas", "3")):
    S[sid]["mapa"] = [l.replace(d, "=") for l in S[sid]["mapa"]]
    del S[sid]["portas"][d]
for k, s in S.items():
    if not s.get("chefe"): continue
    g = grade(s); H, W = len(g), len(g[0]); pr = proteg(g)
    for r in range(1, H - 1):
        for c in range(1, W - 1):
            if g[r][c] in "=bfi<>m": g[r][c] = " "; STAT["mortos"] += 1
    # o que ficou sem chão (item, robô, casinha...) desce para o chão da arena
    for r in range(H - 2):
        for c in range(1, W - 1):
            ch = g[r][c]
            if ch in "ESBIHVTRPGUQNJMWXFAOZKY" and g[r + 1][c] not in SOL:
                g[r][c] = " "
                rr = r
                while rr + 1 < H - 1 and g[rr + 1][c] not in SOL: rr += 1
                # procura uma casa livre no chão perto da coluna
                for dc in (0, 1, -1, 2, -2, 3, -3):
                    cc = c + dc
                    if 1 <= cc < W - 1 and g[H - 2][cc] == " " and g[H - 1][cc] in SOL:
                        g[H - 2][cc] = ch; break
    voltar(s, g)

# ---------- ajudas ----------
def plataformas(g, rmax, minimo):
    """trechos de chão acima da linha rmax: (linha, c0, c1)"""
    H, W = len(g), len(g[0]); out = []
    for r in range(2, rmax + 1):
        c = 1
        while c < W - 1:
            if g[r][c] in "=bi":
                c2 = c
                while c2 + 1 < W - 1 and g[r][c2 + 1] in "=bi": c2 += 1
                if c2 - c + 1 >= minimo: out.append((r, c, c2))
                c = c2 + 1
            else: c += 1
    return out

REG = {k: s["regiao"] for k, s in S.items()}
def passagem(k):  # sala que liga um mundo a outro
    return any(REG.get(d["para"]) != REG[k] for d in S[k]["portas"].values())

# ---------- 2. vulcão: lava ----------
for k, s in S.items():
    if s["regiao"] != "vulcao" or s.get("secreta"): continue
    g = grade(s); H, W = len(g), len(g[0]); pr = proteg(g)
    chao = H - 1
    # espinhos rítmicos do chão (vvv) viram poças de lava (o chão debaixo some)
    c = 1
    while c < W - 1:
        if g[chao - 1][c] == "v" and g[chao][c] == "=":
            c2 = c
            while c2 + 1 < W - 1 and g[chao - 1][c2 + 1] == "v" and g[chao][c2 + 1] == "=": c2 += 1
            if 2 <= c2 - c + 1 <= 4 and random.random() < 0.7 and all((chao, x) not in pr for x in range(c, c2 + 1)) and all(g[chao][x] == "=" for x in (c - 2, c - 1, c2 + 1, c2 + 2)):
                for x in range(c, c2 + 1): g[chao][x] = "L"; g[chao - 1][x] = " "; STAT["lava"] += 1
            c = c2 + 1
        else: c += 1
    for _ in range(400):
        inner = [c for c in range(1, W - 1)]
        tem = sum(1 for c in inner if g[chao][c] == "L")
        if tem >= 0.28 * len(inner): break
        larg = random.choice([3, 3, 4]) if False else random.choice([2, 3, 3])
        c0 = random.randint(4, W - 5 - larg); cols = range(c0, c0 + larg)
        # precisa de chão firme (3+) dos dois lados, nada em cima e nada perto de saída
        ok = all(g[chao][c] == "=" and g[chao - 1][c] == " " and (chao, c) not in pr for c in cols)
        ok = ok and all(g[chao][c] in "=" for c in range(c0 - 2, c0)) and all(g[chao][c] in "=" for c in range(c0 + larg, c0 + larg + 2))
        ok = ok and all(g[chao - 1][c] in " " for c in range(c0 - 1, c0 + larg + 1))
        ok = ok and not any(g[rr][c] in "vf^" for rr in (chao - 1,) for c in range(c0 - 1, c0 + larg + 1))
        ok = ok and not any(g[chao][c] == "L" for c in range(c0 - 3, c0 + larg + 3))
        if not ok: continue
        for c in cols: g[chao][c] = "L"; STAT["lava"] += 1
    for (r, c0, c1) in plataformas(g, H - 4, 8):
        if random.random() < 0.6:
            m = (c0 + c1) // 2
            if all((r, c) not in pr and g[r][c] == "=" and g[r - 1][c] == " " for c in (m, m + 1)):
                for c in (m, m + 1): g[r][c] = "L"; STAT["lava"] += 1
    voltar(s, g)

# ---------- 3. deserto: areia ----------
for k, s in S.items():
    if s["regiao"] != "deserto" or s.get("secreta"): continue
    g = grade(s); H, W = len(g), len(g[0]); pr = proteg(g)
    for r in range(2, H):
        c = 3
        while c < W - 3:
            if g[r][c] == "=" and g[r - 1][c] == " " and (r, c) not in pr:
                # trecho de chão firme: areia só onde há chão por perto (areia antes de um buraco encurta o pulo)
                n = random.choice([6, 8, 10, 12])
                cols = [x for x in range(c, min(W - 3, c + n)) if g[r][x] == "=" and g[r - 1][x] == " " and (r, x) not in pr
                        and all(g[r][y] in SOL for y in range(x - 2, x + 3))]
                if len(cols) >= 3 and random.random() < 0.85:
                    for x in cols: g[r - 1][x] = "a"; STAT["areia"] += 1
                c += n + random.randint(1, 3)
            else: c += 1
    voltar(s, g)

# ---------- 4. montanha: gelo / torre: sem gelo ----------
for k, s in S.items():
    if s["regiao"] == "torre":
        g = grade(s)
        for r in range(len(g)):
            for c in range(len(g[0])):
                if g[r][c] == "i": g[r][c] = "="
        voltar(s, g)
    if s["regiao"] != "montanha" or s.get("secreta"): continue
    g = grade(s); H, W = len(g), len(g[0]); pr = proteg(g)
    for r in range(2, H):
        c = 2
        while c < W - 2:
            if g[r][c] == "=" and (r, c) not in pr:
                n = random.choice([5, 6, 8, 10])
                cols = [x for x in range(c, min(W - 2, c + n)) if g[r][x] == "=" and (r, x) not in pr and g[r - 1][x] not in "^" and g[r - 1][x] != "v"]
                if len(cols) >= 4 and random.random() < 0.7:
                    for x in cols: g[r][x] = "i"; STAT["gelo"] += 1
                c += n + random.randint(1, 3)
            else: c += 1
    voltar(s, g)

# ---------- 5. vento nas linhas de cima ----------
FORCA = {"floresta": 45, "montanha": 70, "caverna": 0, "cidade": 55, "fabrica": 55, "ferrovelho": 60, "deserto": 65, "vulcao": 65, "base": 65, "torre": 80}
for k, s in S.items():
    H = len(s["mapa"]); alto = H - 3
    if s.get("vento"):
        s["vento"]["altoAte"] = alto; STAT["vento"] += 1; continue
    if s.get("chefe") or s.get("secreta") or s.get("escuro") or s["regiao"] in ("caverna", "cripta") or passagem(k): continue
    g = grade(s)
    if not plataformas(g, alto - 1, 3): continue                 # sem andar de cima: o vento não serviria de nada
    s["vento"] = {"forca": FORCA[s["regiao"]], "ciclo": 6, "alterna": True, "altoAte": alto}; STAT["vento"] += 1

# ---------- 6. bichos nos andares de cima ----------
POOL = {"floresta": "ESJ", "montanha": "ESMJ", "caverna": "ESJ", "cidade": "ESWM", "fabrica": "ESWT", "ferrovelho": "ESXJ", "deserto": "ESJM", "vulcao": "ESPM", "base": "ESPTM", "torre": "ESPMW"}
MAXIMO = {"floresta": 2, "montanha": 3, "caverna": 3, "cidade": 3, "fabrica": 4, "ferrovelho": 4, "deserto": 4, "vulcao": 4, "base": 4, "torre": 4}
for k, s in S.items():
    if s.get("chefe") or s.get("secreta") or s["regiao"] == "cripta": continue
    g = grade(s); H, W = len(g), len(g[0]); pr = proteg(g)
    plats = plataformas(g, H - 4, 3)
    if not plats: continue
    def vazio_em_cima(r, c): return g[r - 1][c] == " " and g[r - 2][c] in " o" if r >= 2 else False
    # quantos robôs já andam por cima?
    ja = sum(1 for (r, c0, c1) in plats for c in range(c0, c1 + 1) if g[r - 1][c] in "ESBDTRPGUJMWXQNFAOZKY")
    quer = min(MAXIMO[s["regiao"]], max(1, len(plats))) - ja
    random.shuffle(plats)
    for (r, c0, c1) in plats:
        if quer <= 0: break
        if sum(1 for c in range(c0, c1 + 1) if g[r - 1][c] in "ESBDTRPGUJMWXQNFAOZKY"): continue
        cols = [c for c in range(c0 + 1, c1) if (r, c) not in pr and vazio_em_cima(r, c) and g[r][c] in "=bi"
                and all(g[r - 1][x] == " " for x in range(c - 1, c + 2)) and g[r - 1][c] == " "]
        if not cols: continue
        c = random.choice(cols)
        g[r - 1][c] = random.choice(POOL[s["regiao"]]); STAT["robos"] += 1; quer -= 1
    # um drone no ar do andar de cima (só salas largas e em mundos mais para a frente)
    if s["regiao"] not in ("floresta", "montanha") and W >= 30 and not any("D" in "".join(l) for l in g) and random.random() < 0.7:
        alvos = [(r, c) for r in (2, 3) for c in range(4, W - 4, 3) if all(g[r][x] == " " and g[r + 1][x] == " " for x in range(c - 1, c + 2)) and (r, c) not in pr]
        if alvos:
            r, c = random.choice(alvos); g[r][c] = "D"; STAT["drones"] += 1
    voltar(s, g)

print(STAT)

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
