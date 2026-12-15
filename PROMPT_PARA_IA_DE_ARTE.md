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

## COMO ENTREGAR (pastas e nomes)
Entregue **um único .zip** que, ao ser descompactado dentro da pasta do projeto, cria exatamente esta árvore.
**A pasta raiz do zip é `assets/novos/`.** Use **só estas subpastas** e coloque cada arquivo na subpasta indicada, com o **nome EXATO** (minúsculas, sem acento, sem espaço):

```
assets/novos/
├── caes/            pastor_anim2.png
├── robos/           drone_anim.png  torreta_anim.png  rolo_anim.png  escudo_anim.png
│                    escavador_anim.png  sujao_anim.png
├── chefoes/         chefe_bruto_anim.png  chefe_aranha_anim.png  chefe_zepelim_anim.png
│                    chefe_cerebro_anim.png  chefe_rei_anim.png
├── cenarios/        fundo_torre.jpg  fundo_ceu.jpg
├── mundo/           casinha_acesa.png  gato_anim.png  fragmento_coracao.png
├── icones/          amuleto_coleira.png  amuleto_bandana.png
│                    (opcional, 512x512 em alta: item_super_racao.png  item_agua_energia.png  item_escudo.png
│                     item_ima.png  amuleto_medalha.png  amuleto_botinhas.png  sacola_moedas.png)
├── marca/           logo_randiar.png  icone_app.png
└── efeitos/         fx_mordida_anim.png  fx_super_mordida_anim.png  fx_combo_anim.png  fx_dash_anim.png
                     fx_nuvem_pulo_anim.png  fx_poeira_anim.png  fx_tonto_anim.png  fx_escudo_anim.png
                     fx_ima_anim.png  fx_cura_anim.png  fx_explosao_anim.png  fx_faisca_acerto_anim.png
```

Regras da entrega:
- **Não** crie outras pastas nem renomeie arquivos. **Dois arquivos nunca podem ter o mesmo nome**, mesmo em pastas diferentes.
- **Não** junte vários desenhos numa prancha só e **não** inclua prévias, atlas, contatos ou arquivos extras.
- Cada arquivo já no **tamanho e nº de quadros** da tabela, **sem texto/números/linhas** (veja as regras acima). Assim nada precisa ser recortado nem editado depois.
- Se faltar algo, **diga qual arquivo ficou de fora** em vez de mandar errado.

## ORDEM DOS QUADROS
**Robôs (16 quadros):** 1–2 parado · 3–8 andar (6) · 9–11 atacar (3) · 12 dano (pintado de branco/vermelho claro) · 13–16 morrer (o 16 = montinho de peças).
**Cachorros, folha 2 (23 quadros):** 1–2 dash · 3–4 escorregada de barriga (com poeira) · 5–6 super mordida carregando (aura amarela) · 7–9 super mordida (golpe, boca enorme) · 10–12 mordida para cima · 13–15 mordida para baixo (mergulho) · 16–19 comemorar (pulinho, língua de fora) · 20–21 pulo duplo (bolinha e esticando) · 22–23 desmaiado (tonto, depois deitado com olhos em X).
**Chefões (25 quadros de 1024×1024):** 1–2 parado · 3–8 mover · 9–12 ataque 1 · 13–16 ataque 2 · 17 dano · 18–19 furioso (olhos vermelhos, fumaça) · 20–25 derrota (o 25 = destroços).

## ARQUIVOS QUE FALTAM (todos em `assets/novos/`)

### Prioridade 1 — cachorros e robôs
| Arquivo | Tamanho | O que é |
|---|---|---|
| `pastor_anim2.png` | 11776×512 (23 quadros) | Pastor alemão, folha 2 (mesma ordem dos cachorros acima; mesmo estilo do Rottweiler/Beagle já entregues) |
| `drone_anim.png` | 8192×512 (16) | robô-helicóptero redondo com hélice; "andar" = voar; "atacar" = abre a barriga e solta bombinha |
| `torreta_anim.png` | 8192×512 (16) | canhão em tripé; não anda ("andar" = repetir parado); "atacar" = atira em leque |
| `rolo_anim.png` | 8704×512 (17) | robô que vira bola com espinhos; "andar" = rolando; "atacar" = fecha em bola; **quadro 17 = bola parada** |
| `escudo_anim.png` | 9216×512 (18) | robô com escudo grande; "atacar" = bate com o escudo; **17 = escudo erguido (bloqueando); 18 = costas** (ponto fraco; ainda olhando à direita) |
| `escavador_anim.png` | 10240×512 (20) | robô com broca na cabeça, cor de ferrugem; "atacar" = cabeçada; **17–20 = saindo do chão** (buraco, broca, corpo, de pé) |
| `sujao_anim.png` | 8192×512 (16) | robô enferrujado com tanque de gosma verde vazando; "atacar" = cospe poça |
| `chefe_bruto_anim.png` | 25600×1024 (25) | chefão da arena: robô gigante roxo, braços enormes (desenho próprio, não um bruto repintado) |

### Prioridade 2 — outros chefões, cenários, mundo
| Arquivo | Tamanho | O que é |
|---|---|---|
| `chefe_aranha_anim.png` | 25600×1024 | **Aranha-Mãe**: aranha-robô enorme; ataque 1 = teia, ataque 2 = solta ovos-robô |
| `chefe_zepelim_anim.png` | 25600×1024 | **Zepelim de Guerra**: blindado com canhões; ataque 1 = bombas, ataque 2 = mergulho |
| `chefe_cerebro_anim.png` | 25600×1024 | **Cérebro Central**: cérebro de metal em tanque de vidro; ataque 1 = ondas de robôs, ataque 2 = raio |
| `chefe_rei_anim.png` | 25600×1024 | **Bruto-Rei**: bruto gigante com coroa e armadura que vai quebrando |
| `fundo_torre.jpg` | 1600×900 | interior escuro de torre, luzes roxas, janelões |
| `fundo_ceu.jpg` | 1600×900 | céu, nuvens, sol, ilhas flutuantes |
| `casinha_acesa.png` | 512×512 | a casinha de cachorro com a luz **acesa** (igual à `casinha.png` já entregue) |
| `gato_anim.png` | 2560×512 (5) | gato mercador laranja, **sem balcão**: 2 parado (piscando) + 3 falando |
| `fragmento_coracao.png` | 512×512 | pedaço de coração (quarto de coração) |

### Prioridade 3 — ícones
| Arquivo | O que é |
|---|---|
| `amuleto_coleira.png` | coleira com trevo de 4 folhas |
| `amuleto_bandana.png` | bandana vermelha com riscos de velocidade |
| `logo_randiar.png` | 1024×512, logo "RANDIAR" com os 3 cachorros, fundo branco/transparente |
| `icone_app.png` | 1024×1024, cara de cachorro com fundo colorido, quadrado, **sem cantos arredondados** |
| `item_super_racao.png`, `item_agua_energia.png`, `item_escudo.png`, `item_ima.png`, `amuleto_medalha.png`, `amuleto_botinhas.png`, `sacola_moedas.png` | (opcional) versões em **512×512** em alta resolução; as atuais vieram pequenas |

### Efeitos (opcional; quadros de 512×512, uma linha)
`fx_mordida_anim.png` (3) · `fx_super_mordida_anim.png` (4) · `fx_combo_anim.png` (3) · `fx_dash_anim.png` (3) · `fx_nuvem_pulo_anim.png` (4) · `fx_poeira_anim.png` (4) · `fx_tonto_anim.png` (4) · `fx_escudo_anim.png` (3) · `fx_ima_anim.png` (3) · `fx_cura_anim.png` (4) · `fx_explosao_anim.png` (5) · `fx_faisca_acerto_anim.png` (3)

## CONFERIDOR ANTES DE ENTREGAR
Para cada arquivo, confirme: ✔ nome exato · ✔ tamanho certo · ✔ nº de quadros certo · ✔ sem texto/números/linhas · ✔ olhando para a direita · ✔ pés alinhados · ✔ mesmo personagem em todos os quadros · ✔ fundo branco liso.
