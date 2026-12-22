#!/usr/bin/env python3
"""
Pede ao Codex/GPT a arte do CENÁRIO que antes era desenhada pelo código: blocos, espinhos, portas secretas, tiros e ondas.
Um pedido por vez. Saída: <pasta de trabalho>/out/<nome>.png. Depois: python3 tools/cortar_cenario.py <nome>.png ...
Uso: python3 tools/gerar_cenario_gpt.py [nome ...]
"""
import subprocess, sys, os, glob, shutil, time
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = "/home/jota/.cache/codex-cli/node_modules/.bin/codex"; GER = os.path.expanduser("~/.codex/generated_images")
TRABALHO = os.environ.get("TRABALHO", "/tmp/claude-1000/s/059328147684/scratchpad/cdx"); os.makedirs(TRABALHO + "/out", exist_ok=True)
REF = [RAIZ + "/assets/referencias/soldado_reference.png", RAIZ + "/assets/referencias/sentinela_reference.png"]
BASE = ("Estilo cartoon com contorno preto grosso, cores fortes e vivas, sombreado simples de 2 tons, igual aos robôs das imagens de referência anexadas, "
        "para um jogo 2D de cachorros contra robôs chamado RANDIAR. Fundo BRANCO PURO (#FFFFFF), liso, sem sombra no chão, sem cenário. "
        "Sem texto, sem letras, sem números, sem legendas, sem linhas de grade, sem setas, sem moldura. ")
PEDIDOS = {
 "blocos_grade": BASE + "Imagem quadrada com uma GRADE de 4 colunas x 3 linhas = 12 BLOCOS/OBJETOS de cenário de plataforma, vistos DE FRENTE (lado), cada um bem desenhado e centrado na sua célula, "
   "ocupando quase toda a célula, sem encostar na borda, sem personagens. Os blocos são QUADRADOS (formato de bloco de jogo de plataforma). Ordem de leitura (esquerda para a direita, de cima para baixo): "
   "1 = bloco quadrado de PEDRA cinza-marrom com textura de tijolos grandes; 2 = o mesmo bloco de pedra com uma camada de GRAMA verde no topo; 3 = bloco quadrado de GELO azul-claro brilhante com rachaduras brancas e brilho no canto; "
   "4 = bloco de pedra escura com RACHADURAS grossas e fundas (parede que quebra com uma super mordida); 5 = bloco de tijolos soltos e esfarelando, cor de areia, com rachaduras finas (quebra com qualquer mordida); "
   "6 = bloco de ESTEIRA de fábrica, metal escuro com setas amarelas de borracha apontando para a direita (sem letras); 7 = MOLA vermelha de metal sobre base cinza, comprimida, quadrada; "
   "8 = bloco de tábuas de madeira velhas soltas e tortas (chão que cai); 9 = PORTÃO de grade de ferro cinza com barras verticais; 10 = INTERRUPTOR de chão: base de metal com alavanca vermelha e uma lâmpada amarela; "
   "11 = ESPINHOS de metal prateado, 3 pontas afiadas saindo de uma base preta (perigo); 12 = ESPINHOS ativos de metal brilhante com pontas vermelho-alaranjadas, maiores e mais ameaçadores. ",
 "tiros_grade": BASE + "Imagem quadrada com uma GRADE de 4 colunas x 3 linhas = 12 PROJÉTEIS e OBJETOS, cada um centrado na sua célula, sem encostar na borda, sem personagens, todos apontando para a DIREITA quando tiverem direção. "
   "Ordem de leitura (esquerda para a direita, de cima para baixo): 1 = tiro do chefão: cápsula de plasma vermelha brilhante com núcleo amarelo e rastro; 2 = tiro verde de ácido (cápsula verde-limão com rastro); "
   "3 = tiro azul de energia (cápsula azul-clara com rastro); 4 = tiro laranja de torreta (pequeno, com rastro curto); 5 = BOMBA redonda preta com pavio aceso e brilho vermelho; "
   "6 = onda de choque rasteira: uma labareda baixa e larga de energia laranja correndo pelo chão; 7 = SERRA circular de metal com dentes afiados; 8 = bola de lava borbulhando (laranja e amarela); "
   "9 = PORTA de saída de metal com moldura, entreaberta com luz amarela; 10 = passagem secreta: parede de pedra com uma fenda que brilha em dourado e algumas pedrinhas caindo; "
   "11 = TOCHA de parede com chama laranja; 12 = MOEDA dourada redonda com um brilho (sem símbolo ou letra). ",
}
def main():
    nomes = sys.argv[1:] or list(PEDIDOS)
    for nome in nomes:
        destino = f"{TRABALHO}/out/{nome}.png"
        if os.path.exists(destino): print("ja existe", nome, flush=True); continue
        antes = set(glob.glob(GER + "/*/*.png"))
        prompt = "Gere UMA imagem com a ferramenta de geração de imagens, com este pedido: " + PEDIDOS[nome]
        print("==", nome, flush=True); t0 = time.time()
        try:
            subprocess.run([C, "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", TRABALHO, prompt, "-i", *REF], capture_output=True, text=True, timeout=600)
        except subprocess.TimeoutExpired: print("tempo esgotado", nome, flush=True)
        novos = sorted(set(glob.glob(GER + "/*/*.png")) - antes, key=os.path.getmtime)
        if not novos: print("sem imagem", nome, flush=True); continue
        shutil.copy(novos[-1], destino); print("salvo", nome, f"{time.time()-t0:.0f}s", flush=True)
    print("FIM", flush=True)
main()
