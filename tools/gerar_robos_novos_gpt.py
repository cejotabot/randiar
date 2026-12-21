#!/usr/bin/env python3
"""
Pede ao Codex/GPT (CLI logado no ChatGPT) a arte dos ROBÔS NOVOS e dos EFEITOS NOVOS (passo 6/7 da auditoria).
Roda UM pedido por vez (o Codex confunde se forem dois juntos). Cada imagem sai em  <pasta de trabalho>/out/<nome>.png.
Depois: python3 tools/montar_grade.py out/<robo>_grade.png 4 4 <robo>_anim 512   e   `npm run arte`.
Uso: python3 tools/gerar_robos_novos_gpt.py [nome ...]      (sem nome: faz todos que ainda não existem)
"""
import subprocess, sys, os, glob, shutil, time
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = "/home/jota/.cache/codex-cli/node_modules/.bin/codex"; GER = os.path.expanduser("~/.codex/generated_images")
TRABALHO = os.environ.get("TRABALHO", "/tmp/claude-1000/s/059328147684/scratchpad/cdx"); os.makedirs(TRABALHO + "/out", exist_ok=True)
REF = [RAIZ + "/assets/referencias/soldado_reference.png", RAIZ + "/assets/referencias/sentinela_reference.png"]
BASE = ("Estilo cartoon com contorno preto grosso, cores fortes e vivas, sombreado simples de 2 tons, igual aos robôs das imagens de referência anexadas, "
        "para um jogo 2D de cachorros contra robôs chamado RANDIAR. Fundo BRANCO PURO (#FFFFFF), liso, sem sombra no chão, sem cenário. "
        "Sem texto, sem letras, sem números, sem legendas, sem linhas de grade, sem setas, sem moldura. ")
GRADE = (BASE + "Imagem quadrada com uma GRADE de 4 colunas x 4 linhas = 16 quadros do MESMO robô, todos do mesmo tamanho, cada um centrado na sua célula, "
         "pés sempre na mesma altura da célula, o robô olha sempre para a DIREITA, nada encosta na borda da célula, mesmas cores e mesmo contorno em todos os quadros. "
         "Ordem de leitura (esquerda para a direita, de cima para baixo): quadros 1 e 2 = parado (respirando, duas poses quase iguais); quadros 3 a 8 = andar (6 passos de um ciclo que emenda); "
         "quadros 9, 10 e 11 = o ataque em 3 tempos (preparar, golpe, terminar); quadro 12 = levando dano (corpo pintado de branco/vermelho claro, tombando para trás); "
         "quadros 13 a 16 = morrer (faíscas, peças soltando, o quadro 16 é um montinho de peças parado no chão). Cada quadro é um desenho diferente do anterior. ATENÇÃO: as 16 células TÊM que ter desenho, nenhuma pode ficar vazia; os quadros 3 a 8 são SEIS poses de caminhada diferentes (todas na segunda linha e metade da terceira se for preciso, mas sempre na ordem pedida). Se faltar espaço, faça cada quadro um pouco menor para caber. ")
PEDIDOS = {
 "grilo_grade": GRADE + "O ROBÔ: um GRILO-ROBÔ da floresta, pequeno e compacto (do tamanho de um cachorro pequeno), corpo de metal verde-folha com manchas de musgo, duas antenas, olhos vermelhos brilhantes, "
   "pernas traseiras ENORMES em forma de mola. Ataque: 9 = agacha encolhendo as molas, 10 = salta esticado no ar, 11 = cai com as pernas abertas.",
 "lancador_grade": GRADE + "O ROBÔ: um ROBÔ-PEDREIRO da montanha, corpo robusto cinza-azulado com neve nos ombros, capacete de mineiro com lanterna, um braço-catapulta ENORME. "
   "Ataque: 9 = leva o braço-catapulta para trás carregando uma pedra, 10 = braço no alto soltando a pedra, 11 = braço abaixado, fumaça.",
 "bobina_grade": GRADE + "O ROBÔ: um ROBÔ-BOBINA da cidade, um 'poste' de metal curto sobre duas pernas, uma bobina de cobre enrolada no tronco e uma esfera azul-elétrica brilhante no topo da cabeça, olhos amarelos. "
   "Ataque: 9 = a esfera carrega e brilha, 10 = dispara um raio para baixo (faíscas azuis e brancas), 11 = solta fumaça e faíscas.",
 "sucateiro_grade": GRADE + "O ROBÔ: um ROBÔ-SUCATEIRO do ferro-velho, enferrujado, remendado, com pneus velhos pendurados nos ombros e um braço grande de garra. "
   "Ataque: 9 = pega um pneu do ombro, 10 = ergue o pneu e arremessa para a frente, 11 = braço esticado sem o pneu.",
 "efeitos_grade": BASE + "Imagem com uma GRADE de 4 colunas x 3 linhas = 12 EFEITOS/OBJETOS diferentes (cada um bem desenhado, centrado na sua célula, sem encostar na borda, sem personagens). "
   "Ordem de leitura (esquerda para a direita, de cima para baixo): 1 = pilar de terra e metal rachando o chão e subindo (vista de lado); 2 = coluna de raio azul e branco vertical; "
   "3 = anel de energia vermelho-alaranjado (aro brilhante vazado); 4 = bola de energia laranja (projétil com rastro); 5 = pedra grande e áspera cinza; "
   "6 = pneu preto velho com ferrugem visto de lado; 7 = coroa dourada pequena; 8 = explosão de choque elétrico com faíscas azuis; "
   "9 = marca de perigo no chão (elipse vermelha achatada com um '!' desenhado em amarelo SEM ser texto: use só um traço e um ponto); 10 = nuvem de poeira marrom de impacto no chão; "
   "11 = aura dourada brilhante em forma de chama suave; 12 = bolha de escudo azul-claro rachando. ",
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
