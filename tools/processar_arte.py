#!/usr/bin/env python3
"""
PROCESSAR ARTE: pega os desenhos brutos entregues em assets/novos/ (veja ARTE_PARA_CRIAR.md)
e prepara tudo para o jogo:
  1. tira o fundo branco (vira transparente), quadro por quadro;
  2. reduz para o tamanho certo do jogo;
  3. grava em assets/arte/;
  4. escreve src/arte.js (a lista do que existe: o jogo só usa o que está na lista);
  5. atualiza a lista de arquivos do sw.js (modo offline) e sobe a versão do cache;
  6. se vier icone_app.png, gera os ícones do app.

Uso (na pasta do projeto):   python3 tools/processar_arte.py            (processa tudo que está em assets/novos)
                             python3 tools/processar_arte.py --so sentinela_anim   (só esse arquivo)
                             python3 tools/processar_arte.py --teste   (só confere, não grava nada)
Precisa só do Python 3 com Pillow (pip install pillow).
"""
import json, os, re, sys, math
from PIL import Image, ImageChops, ImageDraw, ImageFilter

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENTRADA = os.path.join(RAIZ, "assets", "novos")
SAIDA = os.path.join(RAIZ, "assets", "arte")
MANIFESTO = os.path.join(RAIZ, "src", "arte.js")

# quantos quadros tem cada folha (nome sem extensão). Fora desta lista: deduz pela proporção (quadros quadrados em 1 linha).
QUADROS = {
    "sentinela_anim": 16, "soldado_anim": 16, "bruto_anim": 16, "sentinela_pulo": 2,
    "rottweiler_anim2": 23, "beagle_anim2": 23, "pastor_anim2": 23,
    "grilo_anim": 16, "peixe_anim": 16, "chefe_golpe_lenhador": 4, "chefe_golpe_bruto": 4, "chefe_golpe_zepelim": 4, "chefe_golpe_aranha": 4, "chefe_golpe_cerebro": 4, "chefe_golpe_guindaste": 4, "chefe_golpe_escorpiao": 4, "chefe_golpe_golem": 4, "chefe_golpe_general": 4, "chefe_golpe_rei": 4, "lancador_anim": 16, "bobina_anim": 16, "sucateiro_anim": 16,
    "drone_anim": 16, "torreta_anim": 16, "rolo_anim": 17, "escudo_anim": 18, "escavador_anim": 20, "sujao_anim": 16,
    "chefe_bruto_anim": 25, "chefe_aranha_anim": 25, "chefe_zepelim_anim": 25, "chefe_cerebro_anim": 25, "chefe_rei_anim": 25,
    "gato_anim": 5, "alavanca_anim": 2, "botao_chao_anim": 2, "lava_anim": 4, "parede_rachada_quebra_anim": 4, "bomba_explosao": 4,
    "fx_mordida_anim": 3, "fx_super_mordida_anim": 4, "fx_combo_anim": 3, "fx_dash_anim": 3, "fx_nuvem_pulo_anim": 4,
    "fx_poeira_anim": 4, "fx_tonto_anim": 4, "fx_escudo_anim": 3, "fx_ima_anim": 3, "fx_cura_anim": 4,
    "fx_explosao_anim": 5, "fx_faisca_acerto_anim": 3, "fx_chuva_anim": 4,
}
# folhas com personagem: escala fixa (todos os quadros e folhas do mesmo personagem ficam do mesmo tamanho)
ESCALA_FIXA = {"normal": 150 / 512, "chefe": 300 / 1024}     # célula 512 -> 150 px ; célula 1024 -> 300 px
ALT_PERSONAGEM = {"normal": 128, "chefe": 256}                # altura (px, depois de reduzir) de um personagem "em pé"
LARGURA_ICONE = 96                                           # ícones soltos: lado maior
FUNDO_W, FUNDO_H = 800, 450

erros, avisos = [], []

def preencher_fundo(d, w, h):
    """Marca com 128 todo pixel 0 (quase branco) ligado às bordas da imagem (preenchimento por linhas, rápido)."""
    pilha = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    while pilha:
        x, y = pilha.pop()
        i = y * w + x
        if d[i] != 0:
            continue
        x0 = x
        while x0 > 0 and d[i - (x - x0) - 1] == 0:
            x0 -= 1
        x1 = x
        while x1 < w - 1 and d[i + (x1 - x) + 1] == 0:
            x1 += 1
        base = y * w
        for xx in range(x0, x1 + 1):
            d[base + xx] = 128
        for yy in (y - 1, y + 1):
            if 0 <= yy < h:
                b2 = yy * w
                anterior = False
                for xx in range(x0, x1 + 1):
                    livre = d[b2 + xx] == 0
                    if livre and not anterior:
                        pilha.append((xx, yy))
                    anterior = livre

def tirar_fundo(im, tol=38):
    """Fundo branco -> transparente (só o branco ligado às bordas; olhos e brilhos brancos de dentro ficam)."""
    im = im.convert("RGBA")
    w, h = im.size
    if all(im.getpixel(p)[3] == 0 for p in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]):
        return im                                           # já vem transparente
    r, g, b, _ = im.split()
    minimo = ImageChops.darker(ImageChops.darker(r, g), b)
    mascara = minimo.point(lambda v: 0 if v > 255 - tol else 255)   # 0 = quase branco, 255 = desenho
    dados = bytearray(mascara.tobytes())
    preencher_fundo(dados, w, h)                                    # 128 = fundo ligado à borda
    alfa = Image.frombytes("L", (w, h), bytes(dados)).point(lambda v: 0 if v == 128 else 255)
    # tira o "halo" branco da borda: encolhe 1 px e suaviza
    alfa = alfa.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    im.putalpha(alfa)
    return im

def tirar_bolsoes(q, limite=20):
    """Chefões: o fundo branco que ficou preso entre as pernas / embaixo da capa (não está ligado à borda) vira transparente.
    Só na parte de baixo do quadro e só manchas grandes (olhos, ovos e brilhos brancos ficam)."""
    w, h = q.size
    px = q.load()
    claro = lambda x, y: px[x, y][3] > 0 and min(px[x, y][:3]) > 222
    visto = set()
    y0 = int(h * 0.55)
    for y in range(y0, h):
        for x in range(w):
            if (x, y) in visto or not claro(x, y):
                continue
            comp, pilha = [], [(x, y)]
            visto.add((x, y))
            while pilha:
                cx, cy = pilha.pop()
                comp.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and y0 <= ny < h and (nx, ny) not in visto and claro(nx, ny):
                        visto.add((nx, ny)); pilha.append((nx, ny))
            if len(comp) >= limite:
                for cx, cy in comp:
                    r, g, b, _ = px[cx, cy]; px[cx, cy] = (r, g, b, 0)
    return q

def cortar_conteudo(im, margem=2):
    caixa = im.split()[3].getbbox()
    if not caixa:
        return im
    x0, y0, x1, y1 = caixa
    return im.crop((max(0, x0 - margem), max(0, y0 - margem), min(im.width, x1 + margem), min(im.height, y1 + margem)))

def quadros_da_folha(im, n):
    """Corta a folha em n células quadradas (1 linha, ou 8 por linha)."""
    w, h = im.size
    if w == n * h:
        cel, cols = h, n
    else:
        cols = min(n, 8)
        rows = math.ceil(n / cols)
        cel = w // cols
        if cel * cols != w or cel * rows > h + 1:
            raise ValueError(f"tamanho {w}x{h} não bate com {n} quadros (esperado {n}*{h}x{h}, ou 8 por linha)")
    cel_h = cel
    return [im.crop(((i % cols) * cel, (i // cols) * cel_h, (i % cols) * cel + cel, (i // cols) * cel_h + cel_h)) for i in range(n)], cel

def processar_folha(caminho, nome, n):
    im = Image.open(caminho)
    quadros, cel = quadros_da_folha(im.convert("RGBA"), n)
    tipo = "chefe" if nome.startswith("chefe_") or cel >= 900 else "normal"
    alvo = max(8, round(cel * ESCALA_FIXA[tipo]))
    saida = Image.new("RGBA", (alvo * n, alvo), (0, 0, 0, 0))
    vazios = []
    for i, q in enumerate(quadros):
        q = tirar_fundo(q.resize((alvo, alvo), Image.LANCZOS))   # (reduz antes de tirar o fundo: bem mais rápido)
        if tipo == "chefe": q = tirar_bolsoes(q)
        if not q.split()[3].getbbox():
            vazios.append(i + 1)
        saida.paste(q, (i * alvo, 0))
    if vazios:
        avisos.append(f"{nome}: quadros vazios {vazios}")
    return saida, {"w": alvo, "h": alvo, "n": n, "alt": ALT_PERSONAGEM[tipo]}

def processar_icone(caminho, nome):
    im = Image.open(caminho)
    if max(im.size) > 1024:
        im = im.resize((round(im.width * 1024 / max(im.size)), round(im.height * 1024 / max(im.size))), Image.LANCZOS)
    im = cortar_conteudo(tirar_fundo(im))
    k = LARGURA_ICONE / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    return im, {"w": im.width, "h": im.height, "n": 1}

def processar_fundo(caminho, nome):
    im = Image.open(caminho).convert("RGB").resize((FUNDO_W, FUNDO_H), Image.LANCZOS)
    return im, {"w": FUNDO_W, "h": FUNDO_H, "n": 1, "ext": "jpg"}

def processar_logo(caminho, nome):
    im = Image.open(caminho)
    if im.width > 1400:
        im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    im = cortar_conteudo(tirar_fundo(im))
    k = 640 / im.width
    im = im.resize((640, max(1, round(im.height * k))), Image.LANCZOS)
    return im, {"w": im.width, "h": im.height, "n": 1}

def gerar_icones_app(caminho):
    im = Image.open(caminho).convert("RGBA")
    lado = min(im.size)
    im = im.crop(((im.width - lado) // 2, (im.height - lado) // 2, (im.width - lado) // 2 + lado, (im.height - lado) // 2 + lado))
    for destino, tam in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)]:
        im.resize((tam, tam), Image.LANCZOS).save(os.path.join(RAIZ, "assets", destino))
    print("  ícones do app atualizados")

def main():
    teste = "--teste" in sys.argv
    so = sys.argv[sys.argv.index("--so") + 1] if "--so" in sys.argv else None
    if not os.path.isdir(ENTRADA):
        print("Pasta assets/novos não existe. Crie e coloque os desenhos lá."); return 1
    manifesto = {}
    if os.path.exists(MANIFESTO):                       # mantém o que já foi processado antes
        m = re.search(r"ARTE = (\{.*\});", open(MANIFESTO, encoding="utf-8").read(), re.S)
        if m:
            manifesto = json.loads(m.group(1))
    if not teste:
        os.makedirs(SAIDA, exist_ok=True)
    feitos = 0
    # lê assets/novos e também as subpastas (robos/, caes/, ...); pastas que começam com "_" são ignoradas
    achados = []
    for pasta, subs, arqs in os.walk(ENTRADA):
        subs[:] = sorted(d for d in subs if not d.startswith("_"))
        achados += [os.path.join(pasta, a) for a in sorted(arqs)]
    vistos = {}
    for caminho in achados:
        arq = os.path.basename(caminho)
        nome, ext = os.path.splitext(arq)
        if ext.lower() not in (".png", ".jpg", ".jpeg", ".webp") or (so and nome != so):
            continue
        if nome in vistos:
            erros.append(f"{arq}: nome repetido ({vistos[nome]} e {caminho}); usei o primeiro")
            continue
        vistos[nome] = caminho
        try:
            if nome == "icone_app":
                if not teste: gerar_icones_app(caminho)
                continue
            if nome.startswith("fundo_"):
                im, info = processar_fundo(caminho, nome)
            elif nome.startswith("logo_") or nome.startswith("tela_") or nome.startswith("abertura_"):
                if nome.startswith("logo_"): im, info = processar_logo(caminho, nome)
                else: im, info = processar_fundo(caminho, nome)
            elif nome in QUADROS or nome.endswith("_anim") or nome.endswith("_anim2"):
                n = QUADROS.get(nome)
                if n is None:
                    w, h = Image.open(caminho).size
                    n = round(w / h)
                    if n < 2: raise ValueError("não sei quantos quadros tem (coloque em QUADROS no tools/processar_arte.py)")
                im, info = processar_folha(caminho, nome, n)
            else:
                im, info = processar_icone(caminho, nome)
            if info.get("ext") != "jpg":
                info["ext"] = "webp"                      # desenhos com transparência saem em WebP (4x menores que PNG)
            ext_out = info["ext"]
            if not teste:
                opcoes = {"quality": 84} if ext_out == "jpg" else {"quality": 90, "alpha_quality": 100, "method": 4} if ext_out == "webp" else {}
                im.save(os.path.join(SAIDA, f"{nome}.{ext_out}"), **opcoes)
                for velho in ("png",):                    # tira a versão antiga, para não sobrar arquivo repetido
                    v = os.path.join(SAIDA, f"{nome}.{velho}")
                    if os.path.exists(v): os.remove(v)
            manifesto[nome] = info
            feitos += 1
            print(f"  ok  {nome}  ({info['n']} quadro(s), {info['w']}x{info['h']})")
        except Exception as e:                           # um arquivo ruim não derruba os outros
            erros.append(f"{arq}: {e}")
    if teste:
        print(f"[teste] {feitos} arquivo(s) conferidos, nada gravado")
    else:
        # só mantém no manifesto o que realmente existe em assets/arte
        manifesto = {k: v for k, v in manifesto.items() if os.path.exists(os.path.join(SAIDA, f"{k}.{v.get('ext', 'png')}"))}
        with open(MANIFESTO, "w", encoding="utf-8") as f:
            f.write("// GERADO por tools/processar_arte.py — não edite à mão.\n// Lista dos desenhos novos que já estão em assets/arte (o jogo só usa o que está aqui).\n")
            f.write("export const ARTE = " + json.dumps(manifesto, indent=1, sort_keys=True) + ";\n")
        atualizar_sw(manifesto)
    for a in avisos: print("  AVISO:", a)
    for e in erros: print("  ERRO:", e)
    return 1 if erros else 0

def atualizar_sw(manifesto):
    caminho = os.path.join(RAIZ, "sw.js")
    s = open(caminho, encoding="utf-8").read()
    arquivos = ", ".join(json.dumps(f"assets/arte/{k}.{v.get('ext', 'png')}") for k, v in sorted(manifesto.items()))
    bloco = "// ARTE-INICIO\n" + (f"  {arquivos},\n" if arquivos else "") + "  // ARTE-FIM"
    s = re.sub(r"// ARTE-INICIO.*?// ARTE-FIM", lambda m: bloco, s, flags=re.S)
    s = re.sub(r'const CACHE = "moleques-v(\d+)"', lambda m: f'const CACHE = "moleques-v{int(m.group(1)) + 1}"', s)
    open(caminho, "w", encoding="utf-8").write(s)

if __name__ == "__main__":
    sys.exit(main())
