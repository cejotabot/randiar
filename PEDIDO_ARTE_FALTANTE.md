# Pedido para a IA de arte — o que FALTA + trocar o que já está no jogo (copie tudo abaixo da linha)

Como usar: anexe `assets/referencias/` (3 cachorros e 3 robôs) e, para os cenários, anexe também 1 ou 2 fundos atuais de `assets/individuais/cenarios/` como exemplo do que **não** quero repetir (estão simples e feios). Peça **um bloco por vez** (A, B, C…). Regras de nome, pastas e tamanho completas: `PROMPT_PARA_IA_DE_ARTE.md`.

---

Você vai criar desenhos para um jogo 2D de cachorros contra robôs chamado **RANDIAR**. Preciso de **arquivos finais, prontos para entrar no jogo sem retoque**.

## ESTILO
Cartoon, **contorno preto grosso**, cores fortes e vivas, sombreado simples de 2 tons. Mesmos personagens das referências (Rottweiler preto/laranja com coleira vermelha, Beagle marrom/branco com coleira azul, Pastor alemão com coleira verde; robôs enferrujados cinza/laranja). **Nunca mude o desenho do personagem** entre quadros ou arquivos.

## REGRAS FIXAS (personagens, robôs, itens)
1. **Fundo branco puro (#FFFFFF), liso.** Sem cenário, sombra de chão ou degradê.
2. **SEM texto, números, legendas, títulos, molduras, linhas de grade, setas.** Só os desenhos.
3. Todo personagem olha para a **DIREITA (→)**.
4. **Folha = UMA LINHA** de quadros iguais, da esquerda para a direita, na ordem pedida. Quadro **512×512** (chefões **1024×1024**). Largura total = quadro × nº de quadros. Se a imagem não couber: 8 quadros por linha, lendo da esquerda p/ direita e de cima p/ baixo (e me avise). Sem sobras entre quadros.
5. Mesmo tamanho do personagem em todos os quadros, **pés sempre na mesma linha**, centro-baixo (folga ~16 px embaixo, margem ~20 px dos lados).
6. Ciclos (parado, andar, voar) **emendam**: último quadro leva ao primeiro.
7. Objetos soltos: 1 arquivo por objeto, 512×512, centralizado, margem ~40 px.
8. **Cada quadro deve ser um desenho de verdade, diferente do anterior.** Não repita o mesmo quadro para encher.

## ENTREGA
**Um .zip** com a raiz **`assets/novos/`** e só estas subpastas: `caes/ robos/ chefoes/ cenarios/ mundo/ icones/ marca/ efeitos/`. Nomes **exatos** abaixo (minúsculas, sem acento, `_`). Nada de arquivos extras, prévias ou pastas a mais. Se algo ficar de fora, **diga qual**.

---

## BLOCO A — Cachorro que falta · `assets/novos/caes/`
| Arquivo | Tamanho | Quadros |
|---|---|---|
| `pastor_anim2.png` | 11776×512 | 23 |

Pastor alemão (coleira verde), mesmos 23 quadros do Rottweiler/Beagle, nesta ordem: 1–2 dash (arrancada, em voo) · 3–4 escorregada de barriga com poeira · 5–6 super mordida carregando (olhos brilhando, aura amarela, ciclo) · 7–9 super mordida (pula, boca enorme, recuperação) · 10–12 mordida para cima · 13–15 mordida para baixo (mergulho de cabeça, quicando) · 16–19 comemorar (pulinho, língua de fora, ciclo de 4) · 20–21 pulo duplo (bolinha, estica) · 22–23 desmaiado (cambaleando, deitado com olhos em X).

## BLOCO B — Robôs que usam desenho provisório · `assets/novos/robos/`
Todos com os 16 quadros: 1–2 parado · 3–8 andar (6) · 9–11 atacar (3) · 12 dano (pintado de branco/vermelho claro) · 13–16 morrer (faíscas, peças soltando, **16 = montinho de peças parado**). Cada robô com uma cor principal diferente.

| Arquivo | Tamanho | Quadros | Desenho |
|---|---|---|---|
| `rolo_anim.png` | 8704×512 | 17 | robô que vira bola de espinhos; andar = rolando; atacar = fecha em bola; **17 = bola parada** |
| `escavador_anim.png` | 10240×512 | 20 | robô com broca na cabeça, cor de ferrugem; atacar = cabeçada; **17–20 = saindo do chão** (buraco, broca, corpo, de pé) |
| `sujao_anim.png` | 8192×512 | 16 | robô enferrujado com tanque de gosma verde vazando; atacar = cospe poça |

**Refazer com quadros diferentes** (hoje o jogo repete o mesmo desenho, parece parado):
| Arquivo | Tamanho | Quadros | Desenho |
|---|---|---|---|
| `drone_anim.png` | 8192×512 | 16 | helicóptero redondo; hélice em posições diferentes; atacar = abre a barriga e solta bombinha |
| `torreta_anim.png` | 8192×512 | 16 | canhão em tripé; 1–8 parado (respirando/girando o cano); atacar = atira em leque |
| `escudo_anim.png` | 9216×512 | 18 | robô com escudo grande; andar de verdade; atacar = bate com o escudo; **17 = escudo erguido; 18 = costas** (ponto fraco) |

## BLOCO C — Chefões (25 quadros, 25600×1024, desenho próprio de cada um) · `assets/novos/chefoes/`
Ordem dos 25 quadros: 1–2 parado · 3–8 andar/mover · 9–12 ataque 1 · 13–16 ataque 2 · 17 dano · 18–25 morrer/explodir (último = ruínas).
| Arquivo | Chefão |
|---|---|
| `chefe_bruto_anim.png` | robô gigante roxo, braços enormes (NÃO é um bruto repintado) |
| `chefe_aranha_anim.png` | **Aranha-Mãe**, aranha-robô enorme; ataque 1 = teia, 2 = solta ovos-robô |
| `chefe_zepelim_anim.png` | **Zepelim de Guerra** blindado com canhões; ataque 1 = bombas, 2 = mergulho |
| `chefe_cerebro_anim.png` | **Cérebro Central**, cérebro de metal em tanque de vidro com cabos; ataque 1 = ondas de robôs, 2 = raio |
| `chefe_rei_anim.png` | **Bruto-Rei**, bruto gigante com coroa e armadura que vai quebrando |

## BLOCO D — Mundo, itens e marca
`assets/novos/mundo/` (512×512): `casinha_acesa.png` (igual à casinha atual, luz acesa) · `gato_anim.png` (2560×512, 5 quadros: gato mercador laranja, 1–2 parado piscando, 3–5 falando) · `fragmento_coracao.png` (um quarto de coração).

`assets/novos/icones/` (512×512): `amuleto_coleira.png` (coleira com trevo de 4 folhas) · `amuleto_bandana.png` (bandana vermelha com riscos de velocidade).

`assets/novos/marca/`: `logo_randiar.png` (1024×512, logo "RANDIAR" com os 3 cachorros; aqui o texto faz parte do desenho) · `icone_app.png` (1024×1024, cara de cachorro, fundo colorido, quadrado **sem cantos arredondados**).

## BLOCO E — Efeitos com mais quadros · `assets/novos/efeitos/`
Quadros 512×512, uma linha, fundo branco, sem texto. Hoje só tenho 1 quadro de cada, pequeno e borrado.
`fx_mordida_anim.png` (3: arco pequeno, médio, sumindo) · `fx_super_mordida_anim.png` (4: mordida gigante amarela com estrelas) · `fx_combo_anim.png` (3: explosão laranja) · `fx_dash_anim.png` (3: rastro azul) · `fx_nuvem_pulo_anim.png` (4) · `fx_poeira_anim.png` (4) · `fx_tonto_anim.png` (4: estrelinhas girando) · `fx_escudo_anim.png` (3: bolha azul, ciclo) · `fx_ima_anim.png` (3: ondas) · `fx_cura_anim.png` (4: coraçõezinhos verdes subindo) · `fx_explosao_anim.png` (5: cresce e some) · `fx_faisca_acerto_anim.png` (3).

---

## BLOCO F — CENÁRIOS GRANDES E MELHORADOS · `assets/novos/cenarios/`
Os fundos atuais estão **simples, borrados e sem graça**. Quero refazer **todos**, bem mais bonitos.

**Formato:** JPG, **2560×1440** (16:9), qualidade alta, nítido (não pode parecer ampliado nem borrado). **Sem personagens, sem robôs, sem texto, sem placas com letras, sem moldura.**

**Como o jogo usa o fundo:** o personagem anda na frente, no chão. Por isso:
- **Três camadas de profundidade visíveis**: céu/horizonte distante (claro e suave), meio (prédios, montanhas, estruturas) e primeiro plano discreto nas bordas. Perspectiva lateral (visão de lado, como num jogo de plataforma), **não** vista de cima.
- **Centro e parte de baixo calmos** (pouco detalhe e sem objetos grandes), porque ali ficam o cachorro, os robôs e as plataformas. Detalhes fortes só nos cantos e no alto.
- Contraste moderado: o fundo **não pode brigar** com personagens de contorno preto. Sem brilhos estourados, sem listras de alto contraste.
- **Horizonte baixo** (cerca de 60–65% da altura) e **bordas esquerda/direita parecidas**, para o fundo poder se repetir sem corte feio.
- Estilo cartoon pintado, cores vivas, **mesmo estilo e a mesma paleta de cada região** (abaixo), com luz atmosférica e profundidade (névoa, fumaça, partículas flutuando).

Entregar **12 arquivos**:
| Arquivo | Região | O que desenhar |
|---|---|---|
| `fundo_floresta.jpg` | Floresta (começo) | floresta de dia, árvores grandes, raios de sol, folhas no ar, verde e amarelo |
| `fundo_montanha.jpg` | Montanha | picos rochosos, neve ao longe, céu azul-frio, neblina |
| `fundo_caverna.jpg` | Caverna/Mina | rocha escura, cristais azuis e roxos brilhando, vigas de madeira, poeira no ar |
| `fundo_cidade.jpg` | Cidade devastada | prédios quebrados, carros virados, céu cinza-alaranjado, fumaça |
| `fundo_fabrica.jpg` | Fábrica de robôs | canos, engrenagens, esteiras ao fundo, luz verde e vermelha, vapor |
| `fundo_ferrovelho.jpg` | Ferro-velho / esgoto | montanhas de sucata, poças verdes brilhando, neblina tóxica |
| `fundo_deserto.jpg` | Deserto | dunas, sol forte, ruínas de robôs semienterrados, céu laranja-amarelado |
| `fundo_vulcao.jpg` | Vulcão | rios de lava ao longe, rocha preta, céu vermelho com cinzas e brasas |
| `fundo_base.jpg` | Base inimiga | paredes metálicas, luzes de alerta vermelhas, painéis e telas apagadas |
| `fundo_torre.jpg` | Torre final | interior escuro, luzes roxas, janelões enormes, colunas |
| `fundo_cripta.jpg` | Cripta secreta | pedra antiga, tochas azuis, teias, névoa verde |
| `fundo_ceu.jpg` | Ponte do Céu | céu com nuvens, sol, ilhas flutuantes, tons rosa/azul |

**Extras (opcional, mas ajuda muito):** para cada região, um arquivo `camada_<regiao>.png` (**2560×720, PNG com fundo transparente**) só com os elementos do **primeiro plano/meio** (silhueta de árvores, prédios, sucata, estalactites) para eu mover mais devagar que o chão e criar efeito de profundidade. Em `assets/novos/cenarios/`.

---

## BLOCO G — REFAZER o que eu já recortei (para trocar pelo desenho bom)
Estes já estão no jogo, mas foram **recortados de pranchas pequenas**: ficaram borrados e alguns com poucos quadros. Quero **substituir todos** por versões nítidas, no mesmo estilo e nas mesmas regras dos blocos acima (fundo branco, sem texto, olhando para a direita, pés alinhados, quadros todos diferentes). **Mantenha exatamente o mesmo personagem das referências.**

`assets/novos/robos/` (16 quadros, 8192×512, mesma ordem do Bloco B: 1–2 parado · 3–8 andar · 9–11 atacar · 12 dano · 13–16 morrer):
`sentinela_anim.png` (alarme: sirene acende, "!" no ar) · `soldado_anim.png` (atira: prepara, dispara com clarão, recuo) · `bruto_anim.png` (soco: puxa o braço, braço atrás, soco esticado).

`assets/novos/caes/`:
- `rottweiler_anim2.png` e `beagle_anim2.png` — 11776×512, 23 quadros, mesma ordem do `pastor_anim2.png` do Bloco A.
- `rottweiler_anim.png`, `beagle_anim.png`, `pastor_anim.png` — **folha base**, 7680×512, **15 quadros**: 1–2 parado · 3–8 andando · 9 caindo · 10 pulando · 11 agachado · 12–14 mordida · 15 dano. (Hoje têm só 123 px de altura, ficam pixelados.)

`assets/novos/icones/` (512×512, 1 quadro, centralizado, margem ~40 px, fundo branco):
`item_escudo.png` (escudo/bolha azul) · `item_ima.png` (ímã vermelho e branco) · `item_agua_energia.png` (garrafa azul com raio) · `item_super_racao.png` (poção/ração dourada) · `amuleto_botinhas.png` (botinhas com molinha) · `amuleto_medalha.png` (medalha dourada com fita) · `sacola_moedas.png` (sacola de moedas).

`assets/novos/mundo/` (512×512): `casinha.png` (casinha de cachorro, luz apagada, par da `casinha_acesa.png`) · `loja.png` (barraquinha/balcão do gato mercador).

Os **12 efeitos** (Bloco E) e os **12 cenários** (Bloco F) também substituem os atuais.

## CONFERIDOR ANTES DE ENTREGAR
✔ nome exato e pasta certa · ✔ tamanho certo · ✔ nº de quadros certo e **todos diferentes** · ✔ sem texto/números/linhas · ✔ personagens olhando para a direita · ✔ pés alinhados · ✔ mesmo personagem em todos os quadros · ✔ fundo branco liso (menos cenários e camadas) · ✔ cenários nítidos, centro calmo, sem personagens.
