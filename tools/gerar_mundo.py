#!/usr/bin/env python3
"""
GERAR MUNDO (usado uma vez, guardado para registro): amplia o mapa do jogo.
 - 6 salas por mundo (a 6ª é a sala do CHEFÃO, no fim do mundo; a saída fica trancada até vencer)
 - 1 sala secreta por mundo, atrás de uma parede rachada (y = qualquer mordida, x = super mordida), com item especial
 - chefões: lenhador (floresta), zepelim (montanha), bruto (caverna), aranha (cidade), cérebro (fábrica),
   guindaste (ferro-velho), escorpião (deserto), golem (vulcão), general (base), rei (torre, final)
Lê o mundo atual (src/mundo.js), muda e grava de volta. Rodar de novo NÃO é seguro (duplicaria): use git para voltar.
"""
import json, os, random, re, subprocess, zlib

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAMINHO = os.path.join(RAIZ, "src", "mundo.js")

def carregar():
    js = "import('./src/mundo.js').then(m=>console.log(JSON.stringify(m.SALAS)))"
    return json.loads(subprocess.check_output(["node", "-e", js], cwd=RAIZ, text=True), object_pairs_hook=dict)

S = carregar()
if "bosque" in S:
    raise SystemExit("o mundo já foi ampliado (existe 'bosque'): nada a fazer")

def rd(rows): return [list(r) for r in rows]
def wr(g): return ["".join(r) for r in g]
def rng(nome): return random.Random(zlib.crc32(nome.encode()))

# ---------------------------------------------------------------- salas à mão
def porta_rows(sala, d):
    rs = [r for r, l in enumerate(sala["mapa"]) if d in l]
    return min(rs), max(rs)

def nova(nome, regiao, origem, mapa, portas, itens=None, **extra):
    s = {"nome": nome, "regiao": regiao, "origem": origem, "mapa": mapa, "portas": portas}
    if itens: s["itens"] = itens
    s.update(extra)
    return s

# ---------- 1. ponte do céu mais comprida (+40) e Bosque do Lenhador entre as ruínas e a montanha
LB = 40
g = rd(S["ponte"]["mapa"])
seg_piso = []
for n, v in zip([5, 3, 6, 3, 5, 3, 6, 3, 6], "=_=_=_=_="): seg_piso += [("=" if v == "=" else " ")] * n
assert len(seg_piso) == LB
H = len(g)
for r in range(H):
    if r == 0: ins = ["="] * LB
    elif r == H - 1: ins = seg_piso
    else: ins = [" "] * LB
    g[r][15:15] = ins
for col, ch in ((10, "E"), (19, "T"), (28, "S"), (36, "E")):  # robôs na parte nova da ponte (linha de cima do piso)
    g[H - 2][15 + col] = ch
S["ponte"]["mapa"] = wr(g)
# tudo que fica à direita das ruínas (faixa de cima) anda LB para a direita
for k, s in S.items():
    if s["origem"][0] >= 136 and s["origem"][1] < 20 and k != "ponte":
        s["origem"][0] += LB

def sala_chefe(prefixo, nome_sala, regiao, origem, chefe, final=False, largura=40, id_trancado=None):
    W = largura; Hh = 11
    g = [[" "] * W for _ in range(Hh)]
    for c in range(W): g[0][c] = "="; g[Hh - 1][c] = "="
    for r in range(Hh): g[r][0] = "="; g[r][W - 1] = "="
    for r in (8, 9): g[r][0] = "1"
    if not final:
        for r in (8, 9): g[r][W - 1] = "2"
    for c in range(7, 11): g[7][c] = "="                 # degraus para fugir das ondas de choque
    for c in range(W - 14, W - 10): g[7][c] = "="
    g[9][W - 12] = "C"
    return g

def porta(para, entrada): return {"para": para, "entrada": entrada}

# Bosque (floresta): ruínas -> bosque -> montanha1
bos = sala_chefe("bosque", "Bosque do Lenhador", "floresta", [136, 0], "lenhador")
S["bosque"] = nova("Bosque do Lenhador", "floresta", [136, 0], wr(bos), {"1": porta("ruinas", "2"), "2": porta("montanha1", "1")}, chefe="lenhador", trancas={"2": "bosque"})
S["ruinas"]["portas"]["2"] = porta("bosque", "1")
S["montanha1"]["portas"]["1"] = porta("bosque", "2")

# Cume (montanha): montanha2 -> cume -> caverna1  (caverna1, caverna2, santuario e arena andam LB)
S["caverna1"]["origem"][0] += 40; S["caverna2"]["origem"][0] += 40; S["santuario"]["origem"][0] += 40; S["arena"]["origem"][0] += 40
cume_x = S["montanha2"]["origem"][0] + len(S["montanha2"]["mapa"][0])
cum = sala_chefe("cume", "Cume do Zepelim", "montanha", [cume_x, 0], "zepelim")
S["cume"] = nova("Cume do Zepelim", "montanha", [cume_x, 0], wr(cum), {"1": porta("montanha2", "2"), "2": porta("caverna1", "1")}, chefe="zepelim", trancas={"2": "cume"})
S["montanha2"]["portas"]["2"] = porta("cume", "1")
S["caverna1"]["portas"]["1"] = porta("cume", "2")
S["arena"]["chefe"] = "bruto"
S["arena"]["nome"] = "Arena do Chefao"

# mina: a saída para a cidade só abre quando o chefão da arena cai (a plataforma da direita sai do caminho da barreira)
m = rd(S["mina"]["mapa"])
m[7][27] = " "; m[7][23] = "I"
for c in range(26, 30): m[8][c] = " "
for c in range(22, 26): m[8][c] = "="
S["mina"]["mapa"] = wr(m)
S["mina"]["trancas"] = {"2": "arena"}

# toca (montanha): ganha um segundo item, especial
t = rd(S["toca"]["mapa"]); t[5][11] = "I"; S["toca"]["mapa"] = wr(t)
S["toca"]["itens"] = [{"osso": True}, {"melhoria": "mordidaRapida"}]
S["toca"]["secreta"] = True

# ---------------------------------------------------------------- segredos
def escada_secreta(g, parede):
    """degraus + parede rachada + porta 5 na parede esquerda (linhas 3-4). parede: 'y' (qualquer mordida) ou 'x' (super mordida)"""
    W = len(g[0])
    for c in range(8, 13): assert g[7][c] == " ", ("degrau baixo ocupado", c)
    for c in range(1, 6): assert g[5][c] == " ", ("degrau alto ocupado", c)
    for c in range(8, 13): g[7][c] = "="
    for c in range(1, 6): g[5][c] = "="
    for r in (3, 4):
        assert g[r][1] == " " and g[r][0] == "=", (r, g[r][:3])
        g[r][0] = "5"; g[r][1] = parede

def sala_secreta(nome, regiao, origem, itens, volta, entrada_host):
    W, Hh = 24, 9
    g = [[" "] * W for _ in range(Hh)]
    for c in range(W): g[0][c] = "="; g[Hh - 1][c] = "="
    for r in range(Hh): g[r][0] = "="; g[r][W - 1] = "="
    for r in (6, 7): g[r][0] = "1"
    cols = {1: [11], 2: [8, 15], 3: [6, 11, 16]}[len(itens)]
    for c in cols: g[7][c] = "I"
    return nova(nome, regiao, origem, wr(g), {"1": porta(volta, entrada_host)}, itens, secreta=True)

def prender_secreta(host, sid, nome, regiao, itens, parede, y_origem):
    g = rd(S[host]["mapa"]); escada_secreta(g, parede); S[host]["mapa"] = wr(g)
    S[host]["portas"]["5"] = porta(sid, "1")
    ox = S[host]["origem"][0]
    S[sid] = sala_secreta(nome, regiao, [ox, y_origem], itens, host, "5")

# floresta: Clareira Inicial (perto de onde tudo começa, para as crianças acharem)
prender_secreta("vila", "floresta_segredo", "Esconderijo da Floresta", "floresta",
                [{"amuleto": "coleira"}, {"itens": {"superRacao": 2}}], "y", 40)
prender_secreta("caverna1", "caverna_segredo", "Esconderijo da Caverna", "caverna",
                [{"carneRara": True}, {"fragmento": True}], "y", 40)

# ---------------------------------------------------------------- mundos novos (cidade ... torre)
MUNDOS = [
    # id, nome, clima, robôs (peso), chefe, segredo (parede, itens), nome do chefão
    ("cidade", "Cidade Devastada", None, {"E": 4, "S": 3, "R": 2, "U": 2, "D": 1}, "aranha", ("x", [{"amuleto": "bandana"}, {"itens": {"superRacao": 2}}]), "Covil da Aranha-Mae"),
    ("fabrica", "Fabrica de Robos", None, {"R": 3, "P": 3, "T": 3, "D": 2, "E": 2}, "cerebro", ("x", [{"melhoria": "dashLongo"}, {"itens": {"escudo": 2}}]), "Sala do Cerebro"),
    ("ferrovelho", "Ferro-Velho Toxico", "chuva", {"U": 4, "G": 3, "E": 2, "R": 2, "S": 2}, "guindaste", ("x", [{"amuleto": "botinhas"}, {"itens": {"ima": 2}}]), "Patio do Guindaste"),
    ("deserto", "Deserto de Sucata", None, {"E": 3, "S": 2, "G": 3, "B": 2, "T": 2, "R": 2}, "escorpiao", ("x", [{"carneRara": True}, {"osso": True}]), "Duna do Escorpiao"),
    ("vulcao", "Vulcao Furioso", None, {"P": 3, "E": 3, "U": 2, "S": 2, "D": 2, "B": 1}, "golem", ("x", [{"melhoria": "superForte"}, {"itens": {"energia": 3}}]), "Cratera do Golem"),
    ("base", "Base dos Robos", None, {"T": 3, "P": 3, "E": 3, "B": 2, "D": 2, "S": 1}, "general", ("x", [{"amuleto": "medalha"}, {"osso": True}]), "Quartel do General"),
    ("torre", "Torre Final", "neblina", {"P": 2, "T": 2, "G": 2, "U": 2, "B": 3, "D": 2, "E": 2}, "rei", ("x", None), "Salao do Bruto-Rei"),
]
EXTRAS = {  # itens das salas 3, 4 e 5 de cada mundo (a sala 5 tem a casinha, antes do chefão)
    0: [[{"fragmento": True}], [{"osso": True}], [{"fragmento": True}, {"itens": {"racao": 2, "vacina": 1}}]],
    1: [[{"fragmento": True}], [{"itens": {"superRacao": 1, "energia": 1}}], [{"osso": True}, {"fragmento": True}]],
    2: [[{"fragmento": True}], [{"itens": {"escudo": 1, "ima": 1}}], [{"fragmento": True}, {"itens": {"racao": 2, "vacina": 1}}]],
    3: [[{"fragmento": True}], [{"osso": True}], [{"fragmento": True}, {"itens": {"superRacao": 1}}]],
    4: [[{"fragmento": True}], [{"itens": {"energia": 2, "escudo": 1}}], [{"osso": True}, {"fragmento": True}]],
    5: [[{"fragmento": True}], [{"itens": {"superRacao": 2}}], [{"fragmento": True}, {"itens": {"vacina": 2, "racao": 2}}]],
    6: [[{"fragmento": True}], [{"osso": True}], [{"fragmento": True}, {"itens": {"superRacao": 2, "escudo": 1}}]],
}

def sala_comum(mid, idx, nome, clima, pesos, wj, itens, com_casinha=False, com_loja=False, segredo=None):
    r = rng(f"{mid}{idx}")
    W = r.choice([40, 44, 48, 52])
    Hh = 11
    g = [[" "] * W for _ in range(Hh)]
    for c in range(W): g[0][c] = "="; g[Hh - 1][c] = "="
    for rr in range(Hh): g[rr][0] = "="; g[rr][W - 1] = "="
    for rr in (8, 9): g[rr][0] = "1"; g[rr][W - 1] = "2"
    livre = lambda c: g[9][c] == " " and g[10][c] == "="
    # lava nos poços do vulcão
    if mid == "vulcao":
        for _ in range(2):
            c0 = r.randint(10, W - 14)
            if all(g[10][c] == "=" for c in range(c0 - 3, c0 + 6)):
                for c in range(c0, c0 + 3): g[10][c] = "L"
    zona0 = 14 if segredo else 8
    if segredo: escada_secreta(g, segredo)
    # plataformas: o 1º degrau fica em linha 7; o 2º (opcional) em linha 5
    ncl = max(len(itens), 3)
    larg = (W - 8 - zona0) // ncl
    plataformas = []
    for i in range(ncl):
        z0 = zona0 + i * larg
        n1 = r.randint(4, 6); c1 = r.randint(z0, max(z0, z0 + larg - n1 - 1))
        for c in range(c1, min(c1 + n1, W - 6)): g[7][c] = "="
        alto = None
        if r.random() < 0.65 and c1 + n1 + 2 < W - 6:
            n2 = r.randint(3, 4); c2 = c1 + n1 - 1
            for c in range(c2, min(c2 + n2, W - 6)): g[5][c] = "="
            alto = (c2, min(c2 + n2, W - 6) - 1)
        plataformas.append((c1, c1 + n1 - 1, alto))
    # itens em cima das plataformas (alto, se houver); a lista `itens` segue a ordem de leitura dos I
    colocados = []
    for i, it in enumerate(itens):
        c1, c1b, alto = plataformas[i]
        if alto: rr, cc = 4, (alto[0] + alto[1]) // 2
        else: rr, cc = 6, (c1 + c1b) // 2
        g[rr][cc] = "I"; colocados.append((rr, cc, it))
    itens = [it for _, _, it in sorted(colocados, key=lambda t: (t[0], t[1]))]
    # casinha e loja
    ocupado = set(range(0, 5)) | set(range(W - 6, W))
    def lugar(largura, de, ate):
        for _ in range(60):
            c = r.randint(de, ate)
            if all(livre(x) and x not in ocupado for x in range(c - 1, c + largura + 1)): return c
        raise SystemExit(f"sem lugar em {mid}{idx}: largura {largura} de {de} a {ate}; ocupado={sorted(ocupado)}; piso={''.join(g[9])}")
    if com_casinha:
        c = lugar(1, 7, 14); g[9][c] = "H"; ocupado |= set(range(c - 1, c + 3))
    if com_loja:
        c = lugar(2, 7, 14); g[9][c] = "V"; ocupado |= set(range(c - 1, c + 4))
    # espinhos (grupos de 2)
    for _ in range(r.randint(1, 2) if mid != "vulcao" else 1):
        c = lugar(2, 9, W - 12)
        g[9][c] = "^"; g[9][c + 1] = "^"; ocupado |= set(range(c - 1, c + 3))
    # robôs no chão (cada vez mais, até a sala 5)
    n = 2 + idx // 2 + (1 if idx >= 4 else 0)
    letras = [k for k, w in pesos.items() for _ in range(w)]
    for _ in range(n):
        k = r.choice(letras)
        if k == "D":
            c = r.randint(10, W - 10); g[r.choice([3, 4])][c] = "D"
        else:
            try: c = lugar(1, 9, W - 9)
            except SystemExit: continue
            g[9][c] = k; ocupado |= set(range(c - 2, c + 3))
    return nova(nome, S_regiao[mid], None, wr(g), {}, itens, **({"clima": clima} if clima else {}))

S_regiao = {m[0]: m[0] for m in MUNDOS}

def ordenar_itens(mapa, itens_por_cluster):
    """a lista `itens` da sala segue a ordem de leitura das letras I (de cima para baixo, da esquerda para a direita)"""
    pos = [(r, c) for r, l in enumerate(mapa) for c, ch in enumerate(l) if ch == "I"]
    return pos

# ordem da corrente: cidade1..., e o antigo "cripta" vira o segredo da torre
cadeia = []
cripta = S.pop("cripta")
antigos = {m[0]: [k for k in S if re.fullmatch(m[0] + r"\d", k)] for m in MUNDOS}
for j, (mid, nome, clima, pesos, chefe, (parede, itens_seg), nome_chefe) in enumerate(MUNDOS):
    existentes = sorted(antigos[mid])
    sala_ids = list(existentes)
    n_novas = 5 - len(existentes)   # as salas normais que faltam (a 6ª é a do chefão)
    for i in range(len(existentes) + 1, 6):
        id_ = f"{mid}{i}"
        eh_casinha = (i == 5); eh_loja = (i == 3)
        segredo = parede if i == 3 else None
        its = EXTRAS[j][i - 3] if i >= 3 else None
        if mid == "torre":   # a torre começa com 1 sala: as salas 2 e 3 também ganham itens simples
            its = its or [{"fragmento": True}]
        s = sala_comum(mid, i, nome, clima, pesos, j, its or [], com_casinha=eh_casinha, com_loja=eh_loja, segredo=segredo)
        S[id_] = s
        sala_ids.append(id_)
    cid = f"{mid}_chefe"
    final = (mid == "torre")
    ch = sala_chefe(mid, nome_chefe, mid, [0, 0], chefe, final=final, largura=44 if final else 40)
    S[cid] = nova(nome_chefe, mid, [0, 0], wr(ch), {}, chefe=chefe, **({"final": True} if final else {"trancas": {"2": cid}}))
    sala_ids.append(cid)
    cadeia.append((mid, sala_ids))
    if itens_seg:
        # a sala secreta de cada mundo fica pendurada na sala 3 (a que tem a parede rachada)
        pass

# ligar a corrente (portas e origens)
ant = "mina"
for mid, ids in cadeia:
    for id_ in ids:
        S[id_]["portas"] = {}
        if ant:
            S[ant]["portas"]["2"] = porta(id_, "1")
            S[id_]["portas"]["1"] = porta(ant, "2")
        ant = id_
ultimo = cadeia[-1][1][-1]
S[ultimo]["portas"].pop("2", None)
# origens em fila, com as portas alinhadas
x, y = S["mina"]["origem"][0] + len(S["mina"]["mapa"][0]), S["mina"]["origem"][1]
ant = "mina"
for mid, ids in cadeia:
    for id_ in ids:
        a = S[ant]
        ra = porta_rows(a, "2")[0] if ant != "mina" else 8
        rb = porta_rows(S[id_], "1")[0]
        y = a["origem"][1] + ra - rb
        S[id_]["origem"] = [a["origem"][0] + len(a["mapa"][0]), y]
        ant = id_

# segredos dos mundos novos: sala 3 de cada um
for j, (mid, nome, clima, pesos, chefe, (parede, itens_seg), _) in enumerate(MUNDOS):
    host = f"{mid}3"
    sid = f"{mid}_segredo"
    ox = S[host]["origem"][0]
    if itens_seg:
        S[sid] = sala_secreta("Esconderijo Secreto", mid, [ox, 40], itens_seg, host, "5")
        S[host]["portas"]["5"] = porta(sid, "1")
# a torre: o segredo é a antiga cripta (agora só tesouros)
S["cripta"] = sala_secreta("Cripta Secreta", "cripta", [S["torre3"]["origem"][0], 40], [{"fragmento": True}, {"carneRara": True}, {"osso": True}], "torre3", "5")
S["torre3"]["portas"]["5"] = porta("cripta", "1")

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
cab = cab.replace("//   1 a 9  saídas:", "//   (chefões) a sala tem `chefe: \"nome\"` (veja CHEFES em config.js) e `trancas: { \"2\": \"id_da_sala\" }` (saída fechada até o chefão dessa sala cair).\n//   `final: true` = o chefão dessa sala acaba o jogo.  `secreta: true` = sala escondida (atrás de parede rachada: y = qualquer mordida, x = super mordida).\n//   1 a 9  saídas:")
out = [cab + "export const SALAS = {"]
for k, sl in S.items():
    ordem = ["nome", "regiao", "clima", "chefe", "final", "secreta"]
    linha1 = ", ".join(f"{c}: {js(sl[c])}" for c in ordem if c in sl) + f", origem: {js(sl['origem'])},"
    corpo = [f"  {k}: {{", f"    {linha1}", "    mapa: ["]
    corpo += [f'      "{l}",' for l in sl["mapa"]]
    corpo += ["    ],", "    portas: " + js(dict(sorted(sl["portas"].items()))) + ","]
    if "trancas" in sl: corpo.append("    trancas: " + js(sl["trancas"]) + ",")
    if sl.get("itens"): corpo.append("    itens: " + js(sl["itens"]) + ",")
    corpo.append("  },")
    out.append("\n".join(corpo))
open(CAMINHO, "w", encoding="utf-8").write("\n".join(out) + "\n};\n")
print("salas:", len(S))
