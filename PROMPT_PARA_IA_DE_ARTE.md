# Prompt para a IA de arte (copie tudo abaixo da linha)

Como usar: anexe junto as imagens de `assets/referencias/` (os 3 cachorros e os 3 robôs) e peça **uma folha por vez**
(cole este texto + a linha do arquivo que quer, da lista da seção "ARQUIVOS").

---

Você vai criar os desenhos de um jogo 2D de cachorros contra robôs chamado **RANDIAR**.
Preciso de **arquivos finais, prontos para entrar no jogo sem nenhum retoque** — não pranchas de conceito.

## ESTILO
Cartoon, **contorno preto grosso**, cores fortes, sombreado simples. Igual às imagens de referência anexas
(mesmos cachorros: Rottweiler preto/laranja com coleira vermelha, Beagle marrom/branco com coleira azul,
Pastor alemão com coleira verde; robôs enferrujados cinza/laranja). **Nunca mude o desenho do personagem** entre quadros ou entre arquivos.

## REGRAS QUE NÃO PODEM SER QUEBRADAS
1. **Fundo branco puro (#FFFFFF), liso.** Sem cenário, sem sombra no chão, sem degradê. (PNG transparente também serve.)
2. **SEM texto, SEM números, SEM legendas, SEM títulos, SEM molduras, SEM linhas de grade, SEM setas.**
   (Na entrega anterior vieram rótulos, números e bordas desenhados junto — isso estraga o recorte. A imagem deve conter **só os desenhos**.)
3. **Todo personagem olha para a DIREITA (→).**
4. **Folha de quadros = UMA LINHA**, quadros lado a lado da esquerda para a direita, **na ordem que eu listar**.
   - Cada quadro tem **exatamente o mesmo tamanho**: **512×512 px** (cachorros, robôs, itens) ou **1024×1024 px** (chefões).
   - Largura total = tamanho do quadro × nº de quadros. Ex.: 16 quadros → **8192×512**. 23 quadros → **11776×512**. 25 quadros de chefão → **25600×1024**.
   - Se não conseguir uma imagem tão larga: **8 quadros por linha**, lendo da esquerda para a direita e de cima para baixo (e me diga).
   - Sem espaço sobrando entre quadros nem no fim.
5. **O personagem tem o mesmo tamanho em todos os quadros** e **os pés ficam sempre na mesma linha**, no **centro-baixo** do quadro (folga de ~16 px embaixo). Nada encosta na borda (margem ~20 px).
6. Animações em ciclo (parado, andar, voar) devem **emendar**: o último quadro leva ao primeiro.
7. Ícones e objetos soltos: **1 arquivo por objeto**, 512×512, centralizado, ~40 px de margem.
8. Cenários: **JPG 1600×900**, sem personagens, sem texto, horizonte baixo, centro calmo, sem brilhos fortes demais.

## COMO ENTREGAR: PASTAS E NOMES (leia com atenção)
Entregue **um único .zip** cuja pasta raiz é **`assets/novos/`**. Dentro dela, **só estas 8 subpastas**:
`caes/` · `robos/` · `chefoes/` · `cenarios/` · `mundo/` · `icones/` · `marca/` · `efeitos/`

**Regras de nome (valem para todos os arquivos):**
- Use **exatamente** o nome da tabela abaixo, na pasta indicada. **Letras minúsculas, sem acento, sem espaço, com `_` entre palavras.**
- A extensão é a da tabela (`.png` ou `.jpg`). Não troque.
- Sufixo **`_anim`** = folha de quadros em uma linha. Sufixo **`_anim2`** = segunda folha dos cachorros. Prefixo **`fundo_`** = cenário. Prefixo **`fx_`** = efeito. Prefixo **`chefe_`** = chefão. `amuleto_` e `item_` = ícones.
- **Dois arquivos nunca podem ter o mesmo nome**, mesmo em pastas diferentes.
- **Um desenho (ou uma folha) por arquivo.** Não junte vários numa prancha; não inclua prévias, atlas, contatos nem arquivos extras; não crie outras pastas.
- Se faltar algo, **diga qual arquivo ficou de fora** em vez de mandar errado.

### TABELA MESTRA (caminho completo · tamanho · quadros · o que desenhar)

**`assets/novos/caes/`**
| Arquivo | Tamanho | Quadros | O que desenhar |
|---|---|---|---|
| `pastor_anim2.png` | 11776×512 | 23 | Pastor alemão (coleira verde), mesma ordem de "Cachorros, folha 2" acima, mesmo estilo do Rottweiler/Beagle |

**`assets/novos/robos/`** (todos 16 quadros na ordem dos robôs, salvo extras indicados)
| Arquivo | Tamanho | Quadros | O que desenhar |
|---|---|---|---|
| `drone_anim.png` | 8192×512 | 16 | robô-helicóptero redondo com hélice; "andar" = voar; "atacar" = abre a barriga e solta bombinha |
| `torreta_anim.png` | 8192×512 | 16 | canhão em tripé; não anda (quadros de andar = repetir parado); "atacar" = atira em leque |
| `rolo_anim.png` | 8704×512 | 17 | robô que vira bola com espinhos; "andar" = rolando; "atacar" = fecha em bola; **17 = bola parada** |
| `escudo_anim.png` | 9216×512 | 18 | robô com escudo grande; "atacar" = bate com o escudo; **17 = escudo erguido; 18 = costas** (ponto fraco, ainda olhando à direita) |
| `escavador_anim.png` | 10240×512 | 20 | robô com broca na cabeça, cor de ferrugem; "atacar" = cabeçada; **17–20 = saindo do chão** (buraco, broca, corpo, de pé) |
| `sujao_anim.png` | 8192×512 | 16 | robô enferrujado com tanque de gosma verde vazando; "atacar" = cospe poça |

**`assets/novos/chefoes/`** (25 quadros, 25600×1024, na ordem dos chefões)
| Arquivo | O que desenhar |
|---|---|
| `chefe_bruto_anim.png` | chefão da arena: robô gigante roxo, braços enormes (desenho próprio, não um bruto repintado) |
| `chefe_aranha_anim.png` | **Aranha-Mãe**: aranha-robô enorme; ataque 1 = teia, ataque 2 = solta ovos-robô |
| `chefe_zepelim_anim.png` | **Zepelim de Guerra**: blindado com canhões; ataque 1 = bombas, ataque 2 = mergulho |
| `chefe_cerebro_anim.png` | **Cérebro Central**: cérebro de metal em tanque de vidro com cabos; ataque 1 = ondas de robôs, ataque 2 = raio |
| `chefe_rei_anim.png` | **Bruto-Rei**: bruto gigante com coroa e armadura que vai quebrando |

**`assets/novos/cenarios/`** (JPG 1600×900, sem personagens e sem texto)
| Arquivo | O que desenhar |
|---|---|
| `fundo_torre.jpg` | interior escuro de torre, luzes roxas, janelões |
| `fundo_ceu.jpg` | céu, nuvens, sol, ilhas flutuantes |

**`assets/novos/mundo/`**
| Arquivo | Tamanho | Quadros | O que desenhar |
|---|---|---|---|
| `casinha_acesa.png` | 512×512 | 1 | casinha de cachorro com a luz **acesa** (igual à casinha atual, só acesa) |
| `gato_anim.png` | 2560×512 | 5 | gato mercador laranja, sem balcão: 1–2 parado (piscando), 3–5 falando |
| `fragmento_coracao.png` | 512×512 | 1 | pedaço (quarto) de coração |

**`assets/novos/icones/`** (512×512, 1 quadro, centralizado, margem ~40 px)
| Arquivo | O que desenhar |
|---|---|
| `amuleto_coleira.png` | coleira com trevo de 4 folhas |
| `amuleto_bandana.png` | bandana vermelha com riscos de velocidade |
| `item_super_racao.png` *(opcional)* | saco/tigela dourada de ração |
| `item_agua_energia.png` *(opcional)* | garrafa azul com raio |
| `item_escudo.png` *(opcional)* | escudo/bolha azul |
| `item_ima.png` *(opcional)* | ímã vermelho e branco |
| `amuleto_medalha.png` *(opcional)* | medalha dourada com fita |
| `amuleto_botinhas.png` *(opcional)* | botinhas com molinha |
| `sacola_moedas.png` *(opcional)* | sacola de moedas |

**`assets/novos/marca/`**
| Arquivo | Tamanho | O que desenhar |
|---|---|---|
| `logo_randiar.png` | 1024×512 | logo "RANDIAR" com os 3 cachorros, fundo branco/transparente (aqui o texto "RANDIAR" faz parte do desenho) |
| `icone_app.png` | 1024×1024 | cara de um cachorro com fundo colorido, quadrado, **sem cantos arredondados** |

**`assets/novos/efeitos/`** (quadros de 512×512, uma linha; largura = 512 × quadros)
| Arquivo | Quadros | O que desenhar |
|---|---|---|
| `fx_mordida_anim.png` | 3 | arco de mordida (risco branco/dentes): pequeno, médio, sumindo |
| `fx_super_mordida_anim.png` | 4 | mordida gigante amarela com estrelas |
| `fx_combo_anim.png` | 3 | explosão laranja da 3ª mordida |
| `fx_dash_anim.png` | 3 | rastro de velocidade azul |
| `fx_nuvem_pulo_anim.png` | 4 | nuvenzinha branca do pulo duplo |
| `fx_poeira_anim.png` | 4 | poeira de pouso/escorregada |
| `fx_tonto_anim.png` | 4 | estrelinhas girando em círculo |
| `fx_escudo_anim.png` | 3 | bolha azul brilhando (ciclo) |
| `fx_ima_anim.png` | 3 | ondas de ímã |
| `fx_cura_anim.png` | 4 | coraçõezinhos/brilho verde subindo |
| `fx_explosao_anim.png` | 5 | explosão de robô: cresce e some |
| `fx_faisca_acerto_anim.png` | 3 | faísca de acerto |

## CONFERIDOR ANTES DE ENTREGAR
Para cada arquivo, confirme: ✔ nome exato e pasta certa · ✔ tamanho certo · ✔ nº de quadros certo · ✔ sem texto/números/linhas · ✔ olhando para a direita · ✔ pés alinhados · ✔ mesmo personagem em todos os quadros · ✔ fundo branco liso.
