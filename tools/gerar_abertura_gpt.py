import subprocess, sys, os, glob, shutil, time
C = "/home/jota/.cache/codex-cli/node_modules/.bin/codex"; GER = "/home/jota/.codex/generated_images"
BASE = ("Estilo cartoon com contorno preto grosso, cores fortes e vivas, sombreado simples, para um jogo 2D de cachorros contra robôs chamado RANDIAR. "
        "Sem texto, sem letras, sem números, sem moldura, sem marca d'água. ")
CENA = BASE + "Cenário de fundo largo 16:9 (1536x1024), SEM nenhum personagem em primeiro plano. "
RETR = BASE + "Retrato de busto (cabeça e ombros) de um cachorro herói sorrindo, olhando de frente, com coleira, num fundo branco puro e liso, centralizado, quadrado 1:1, sem sombra no chão. "
PEDIDOS = {
 "titulo_fundo": CENA + "Cena épica ao entardecer: colina gramada em primeiro plano (o terço de baixo fica livre e simples para personagens correrem), floresta à esquerda, ao fundo uma cidade-fortaleza de robôs com chaminés soltando fumaça e luzes vermelhas, céu laranja e roxo com um sol enorme, nuvens, algumas faíscas e pequenas folhas voando. Clima de aventura.",
 "escolha_fundo": CENA + "Acampamento dos cachorros à noite: clareira com fogueira acesa ao centro-baixo, barraca e casinhas de cachorro, floresta e montanhas ao fundo, céu estrelado azul-escuro com lua grande, vaga-lumes. Cores mais escuras e calmas no alto (para texto branco ler bem) e o chão livre na parte de baixo.",
 "retrato_rottweiler": RETR + "Um rottweiler preto com manchas laranja-marrom no focinho e sobrancelhas, coleira vermelha, expressão corajosa e forte.",
 "retrato_beagle": RETR + "Um beagle marrom e branco com orelhas grandes caídas, coleira azul, expressão esperta e alegre.",
 "retrato_pastor": RETR + "Um pastor alemão preto e dourado com orelhas em pé, coleira verde, expressão leal e atenta.",
}
for nome in (sys.argv[1:] or list(PEDIDOS)):
    destino = f"out/{nome}.png"
    if os.path.exists(destino): print("ja existe", nome, flush=True); continue
    antes = set(glob.glob(GER + "/*/*.png"))
    prompt = "Gere UMA imagem com a ferramenta de geração de imagens, com este pedido: " + PEDIDOS[nome]
    print("==", nome, flush=True); t0 = time.time()
    try: subprocess.run([C, "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", "/tmp/claude-1000/s/059328147684/scratchpad/cdx", prompt], capture_output=True, text=True, timeout=420)
    except subprocess.TimeoutExpired: print("tempo esgotado", nome, flush=True)
    novos = sorted(set(glob.glob(GER + "/*/*.png")) - antes, key=os.path.getmtime)
    if not novos: print("sem imagem", nome, flush=True); continue
    shutil.copy(novos[-1], destino); print("salvo", nome, f"{time.time()-t0:.0f}s", flush=True)
print("FIM", flush=True)
