#!/usr/bin/env python3
"""
Pede ao Codex/GPT as POSES DOS GOLPES DE ASSINATURA de cada chefão (4 quadros por chefão, grade 2x2) e o PEIXE-ROBÔ (16 quadros).
Cada chefão usa o seu 1º quadro (assets/novos/chefoes/chefe_<nome>_anim.png) como referência. Um pedido por vez.
Saída: <pasta de trabalho>/out/golpe_<nome>_grade.png  e  peixe_grade.png.   Uso: python3 tools/gerar_golpes_chefoes_gpt.py [nome ...]
Depois: python3 tools/montar_grade.py out/golpe_<nome>_grade.png 2 2 golpe_<nome>_anim 512   e   python3 tools/processar_arte.py --so golpe_<nome>_anim
"""
import subprocess, sys, os, glob, shutil, time
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = "/home/jota/.cache/codex-cli/node_modules/.bin/codex"; GER = os.path.expanduser("~/.codex/generated_images")
TRABALHO = os.environ.get("TRABALHO", "/tmp/claude-1000/s/059328147684/scratchpad/cdx"); os.makedirs(TRABALHO + "/out", exist_ok=True)
BASE = ("Estilo cartoon com contorno preto grosso, cores fortes e vivas, sombreado simples de 2 tons, exatamente igual ao personagem da imagem de referência anexada, "
        "para um jogo 2D de cachorros contra robôs chamado RANDIAR. Fundo BRANCO PURO (#FFFFFF), liso, sem sombra no chão, sem cenário. "
        "Sem texto, sem letras, sem números, sem legendas, sem linhas de grade, sem setas, sem moldura. ")
GRADE4 = (BASE + "Imagem quadrada com uma GRADE de 2 colunas x 2 linhas = 4 poses do MESMO personagem da referência (mesmo desenho, mesmas cores, mesmo tamanho, olhando para a DIREITA), cada uma centrada na sua célula, "
          "pés na mesma altura, sem encostar na borda da célula. Ordem de leitura: pose 1 = PREPARANDO o golpe (corpo recuado, carregando); pose 2 = o GOLPE no ponto mais forte; pose 3 = continuação do golpe (efeito saindo); pose 4 = RECUPERANDO (voltando ao normal, cansado). O golpe: ")
GOLPES = {
 "lenhador": "ergue o braço e arremessa um machado-serra giratório de metal para a frente (na pose 3 o machado já saiu da mão).",
 "bruto": "levanta os dois punhos bem alto e bate no chão com toda a força, o corpo todo se jogando para baixo (poeira e pedrinhas voando).",
 "zepelim": "inclina o corpo todo de nariz para baixo, mergulhando, com os propulsores acesos (na pose 3 está bem inclinado, quase vertical).",
 "aranha": "ergue o corpo sobre as patas e cospe bolas de teia branca grudenta em arco para a frente.",
 "cerebro": "o olho/lente central carrega uma energia vermelha e dispara um raio laser vermelho reto para a frente (o raio sai na pose 3).",
 "guindaste": "estende o braço do guindaste com um ímã gigante azul na ponta, ondas azuis puxando para dentro.",
 "escorpiao": "afunda o corpo na areia (só a cauda e as garras aparecem) e depois salta, com a cauda levantada para picar.",
 "golem": "ergue os dois braços sobre a cabeça e lança bolas de lava (pose 3: bolas de lava saindo das mãos, rachaduras laranja brilhando no corpo).",
 "general": "aponta o bastão de comando para o céu mandando bombardear, a outra mão no peito, postura firme de comandante.",
 "rei": "ergue os dois punhos e ruge, com aura vermelha de energia em volta e o chão rachando.",
}
PEDIDOS = {f"golpe_{k}_grade": GRADE4 + v for k, v in GOLPES.items()}
PEDIDOS["peixe_grade"] = ("Estilo cartoon com contorno preto grosso, cores fortes e vivas, sombreado simples de 2 tons, igual aos robôs das imagens de referência, para um jogo 2D de cachorros contra robôs chamado RANDIAR. "
  "Fundo BRANCO PURO (#FFFFFF), liso, sem cenário, sem texto, sem letras, sem linhas de grade, sem moldura. Imagem quadrada com uma GRADE de 4 colunas x 4 linhas = 16 quadros do MESMO PEIXE-ROBÔ (piranha de metal azul-aço, "
  "dentes de serra prateados, olho vermelho brilhante, nadadeira-hélice no rabo, rebites e ferrugem leve), todos do mesmo tamanho, centrado na célula, olhando sempre para a DIREITA, nada encosta na borda. "
  "Ordem de leitura: quadros 1 e 2 = parado boiando (duas poses quase iguais); quadros 3 a 8 = nadar (6 quadros de um ciclo que emenda, rabo e hélice mexendo); quadros 9, 10 e 11 = ataque em 3 tempos (recua, avança abrindo a boca com os dentes, fecha a boca); "
  "quadro 12 = levando dano (corpo branco/vermelho claro); quadros 13 a 16 = morrer (faíscas, bolhas, peças soltando; o 16 é um montinho de peças afundando). TODAS as 16 células têm desenho diferente, nenhuma vazia.")
REF_PEIXE = [RAIZ + "/assets/referencias/soldado_reference.png", RAIZ + "/assets/referencias/sentinela_reference.png"]
def main():
    nomes = sys.argv[1:] or list(PEDIDOS)
    for nome in nomes:
        destino = f"{TRABALHO}/out/{nome}.png"
        if os.path.exists(destino): print("ja existe", nome, flush=True); continue
        refs = REF_PEIXE if nome == "peixe_grade" else [f"{TRABALHO}/ref/{nome.split('_')[1]}.png"]
        antes = set(glob.glob(GER + "/*/*.png"))
        prompt = "Gere UMA imagem com a ferramenta de geração de imagens, com este pedido: " + PEDIDOS[nome]
        print("==", nome, flush=True); t0 = time.time()
        try:
            subprocess.run([C, "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", TRABALHO, prompt, "-i", *refs], capture_output=True, text=True, timeout=600)
        except subprocess.TimeoutExpired: print("tempo esgotado", nome, flush=True)
        novos = sorted(set(glob.glob(GER + "/*/*.png")) - antes, key=os.path.getmtime)
        if not novos: print("sem imagem", nome, flush=True); continue
        shutil.copy(novos[-1], destino); print("salvo", nome, f"{time.time()-t0:.0f}s", flush=True)
    print("FIM", flush=True)
main()
