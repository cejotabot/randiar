# 🎨 Randiar — Lista de desenhos e animações para criar

Este arquivo é para **entregar a outra IA de imagem** (ou a quem for desenhar).
Cada item diz: **nome do arquivo**, **tamanho**, **quantos quadros** e **o que cada quadro mostra**.
Se o arquivo for entregue do jeito descrito aqui, eu (Claude) coloco no jogo só copiando e ligando — sem refazer nada.

> Como usar: peça uma **folha de cada vez** (um arquivo por pedido), cole a **REGRA GERAL** abaixo + o item da lista,
> e anexe as imagens de referência da pasta `assets/referencias/` para manter o mesmo estilo.

---

## 0. REGRA GERAL (vale para TUDO)

**Estilo:** cartoon grosso, **contorno preto grosso**, cores fortes e vivas, sombreado simples (2 tons). Igual aos cachorros e robôs que já existem
(veja `assets/referencias/*_reference.png`, `rottweiler_idle.png`, `robots_cartoon_concept.png`).

**Fundo:** **branco puro (#FFFFFF), liso, sem sombra no chão, sem degradê, sem cenário.** (Eu removo o branco e deixo transparente. Se a IA conseguir PNG transparente, melhor ainda.)

**Direção:** todo personagem, robô e chefão **olha para a DIREITA** (→). Eu espelho por código para olhar à esquerda.

**Folha de quadros (sprite sheet) — a parte mais importante:**
1. **Uma única linha**, quadros lado a lado, **da esquerda para a direita, na ordem da tabela**.
2. **Todos os quadros do mesmo tamanho exato** (uma grade certinha, sem sobrepor e sem espaço sobrando no fim).
   Tamanho de cada quadro (célula): **512 × 512 px** (cachorros, robôs, itens grandes) · **1024 × 1024 px** (chefões).
   Então a folha tem largura = 512 × (número de quadros). Ex.: 16 quadros → 8192 × 512.
   *(Se a IA não aguentar imagem tão larga: entregue em linhas, mas **sempre com 8 quadros por linha**, na ordem de leitura, e me diga.)*
3. **O personagem não pode mudar de tamanho entre quadros** (mesma altura de corpo) e **os pés ficam sempre na mesma linha**, no **centro-baixo** da célula (deixe ~16 px de folga embaixo).
4. **Nada passa da borda da célula** (rabo, braço, faísca): deixe ~20 px de margem.
5. **Mesmo personagem em todos os quadros:** mesmas cores, mesma roupa/coleira, mesmo contorno.
6. Se o movimento for um ciclo (andar, voar, parado), o **último quadro deve "emendar" com o primeiro**.

**Ícones e objetos soltos:** um arquivo por objeto, fundo branco, centralizado, tamanho **512 × 512 px**, com ~40 px de margem.

**Cenários:** **JPG 1600 × 900 px**, sem personagens, sem texto, sem interface, horizonte baixo (o chão do jogo cobre a parte de baixo).

**Onde colocar os arquivos:** pasta **`assets/novos/`** (crie se não existir), com o **nome exato** da tabela. Depois me avise: *"coloquei os desenhos X em assets/novos"* e eu integro e testo.

---

## 1. PROMPT BASE (copie e complete)

```
Folha de sprites de jogo 2D estilo cartoon, contorno preto grosso, cores fortes.
Fundo branco puro liso, sem sombra no chão. Uma única linha com N quadros iguais,
lado a lado, da esquerda para a direita. Personagem sempre olhando para a DIREITA,
mesmo tamanho em todos os quadros, pés na mesma linha. Mesmo personagem da imagem de
referência anexa (mesmas cores e traços). Quadros: <LISTA DOS QUADROS DA TABELA>.
```

---

## 2. PRIORIDADE 1 — Robôs que já existem (hoje são imagem parada)

Hoje: `assets/inimigos/sentinela.png`, `soldado.png`, `bruto.png`.
**Entregar uma folha por robô** com **16 quadros** (célula 512×512), mesma ordem para os três:

| Quadros | Animação | O que mostrar |
|---|---|---|
| 1–2 | **parado** | respirando/balançando de leve (ciclo) |
| 3–8 | **andar** | ciclo de caminhada de 6 quadros |
| 9–11 | **atacar** | sentinela: **dá o alarme** (sirene acende, "!" no ar) · soldado: **atira** (prepara, dispara com clarão, recuo) · bruto: **soco** (puxa o braço, braço para trás, soco esticado) |
| 12 | **dano** | tomando golpe, apertando os olhos, pintado de branco/vermelho claro |
| 13–16 | **morrer** | faíscas, peças soltando, cai e fica em pedaços (último quadro = montinho de peças, parado) |

Arquivos: `assets/novos/sentinela_anim.png`, `soldado_anim.png`, `bruto_anim.png` (cada uma 8192 × 512).
Extra (opcional): sentinela **pulando** (2 quadros: agachado, esticado no ar) → `sentinela_pulo.png` (1024 × 512).

---

## 3. PRIORIDADE 1 — Cachorros: quadros que faltam

Hoje cada cachorro tem 15 quadros: parado (2), andando (6), caindo, pulando, agachado, mordida (3), dano.
**Entregar uma folha NOVA por cachorro** (`rottweiler`, `beagle`, `pastor`), com **23 quadros**, mantendo **exatamente o mesmo cachorro** da folha atual (`assets/characters/<nome>_anim.png` serve de referência):

| Quadros | Animação | O que mostrar |
|---|---|---|
| 1–2 | **dash** | corpo esticado e baixo, orelhas para trás, riscos de velocidade (1 = arrancada, 2 = em voo) |
| 3–4 | **escorregada** | deslizando de barriga, patas dianteiras à frente, poeira |
| 5–6 | **super mordida carregando** | encolhido, olhos brilhando, aura amarela (ciclo) |
| 7–9 | **super mordida (golpe)** | pula para frente com a boca bem aberta, mordida gigante, recuperação |
| 10–12 | **mordida para cima** | cabeça apontada para cima, boca abrindo e fechando |
| 13–15 | **mordida para baixo** | mergulhando de cabeça para baixo, boca aberta, quicando |
| 16–19 | **comemorar** | pulinho de alegria, língua de fora, rabo balançando (ciclo de 4) |
| 20–21 | **pulo duplo** | encolhido em bolinha, depois esticando de novo |
| 22–23 | **desmaiado** | cambaleando, depois deitado de lado com olhinhos em "X" |

Arquivos: `assets/novos/rottweiler_anim2.png`, `beagle_anim2.png`, `pastor_anim2.png` (cada uma 11776 × 512, ou 3 linhas de 8).

---

## 4. PRIORIDADE 2 — 6 robôs novos

Cada um com folha de **16 quadros** (mesma ordem da seção 2: parado 2 · andar 6 · atacar 3 · dano 1 · morrer 4),
**mais** os quadros extras indicados. Mesmo estilo dos robôs atuais (cartoon, contorno preto grosso, cada um com uma cor principal diferente).

| Arquivo (`assets/novos/…`) | Robô | Visual | "andar" significa | "atacar" significa | Extras (depois dos 16) |
|---|---|---|---|---|---|
| `drone_anim.png` | **Drone** | robô-helicóptero redondo, hélice em cima, barriga com compartimento de bombas | **voar** (hélice girando, sobe e desce) | abre a barriga e **solta bombinha** | — |
| `torreta_anim.png` | **Torreta** | canhão em tripé baixo, não anda | (repetir "parado") | **atira** em leque (prepara, dispara, recuo) | — |
| `rolo_anim.png` | **Rolo** | robô que vira bola de metal com espinhos | **rolando** como bola (6 quadros girando) | **vira bola**: encolhe e fecha | quadro 17: **bola parada** |
| `escudo_anim.png` | **Escudo** | robô com escudo grande de metal na frente | andar com escudo erguido | **bate com o escudo** | quadro 17: **escudo erguido (bloqueando)**; 18: **costas** (ponto fraco, vista de trás ainda olhando à direita) |
| `escavador_anim.png` | **Escavador** | robô com broca na cabeça, cor de ferrugem | andar | **dá cabeçada com a broca** | quadros 17–20: **saindo do chão** (buraco, broca aparecendo, corpo saindo, de pé) |
| `sujao_anim.png` | **Sujão (tóxico)** | robô enferrujado com tanque de gosma verde nas costas e vazando | andar pingando | **cospe poça de gosma** | — |

Projéteis e objetos desses robôs (fundo branco, 512×512 cada, um arquivo por item):
`bomba.png` (bombinha do drone) · `bomba_explosao.png` (folha de 4 quadros 2048×512) · `tiro_torreta.png` · `gosma_poca.png` *(já existe `assets/efeitos/gosma_verde.png`, pode refazer)*.

---

## 5. PRIORIDADE 2 — Chefões (célula 1024 × 1024)

Cada chefão: **folha de 25 quadros** (25600 × 1024; ou 5 linhas de 5), nesta ordem:

| Quadros | Animação |
|---|---|
| 1–2 | **parado** (ciclo) |
| 3–8 | **mover** (andar/voar/rastejar, ciclo de 6) |
| 9–12 | **ataque 1** (tiros / teia / bombas — o ataque principal; prepara → dispara → recupera) |
| 13–16 | **ataque 2** (ataque forte: pulo e onda de choque / ovos / mergulho) |
| 17 | **dano** |
| 18–19 | **furioso** (versão enfurecida: olhos vermelhos, fumaça, ciclo de 2) |
| 20–25 | **derrota** (explosões, cai e desmonta; último quadro = destroços) |

| Arquivo | Chefão | Onde aparece | Visual |
|---|---|---|---|
| `chefe_bruto_anim.png` | **Chefão atual** (hoje é o bruto pintado de roxo) | Arena | robô gigante roxo, braços enormes — **desenho próprio**, não um bruto colorido |
| `chefe_aranha_anim.png` | **Aranha-Mãe** | Caverna | aranha-robô enorme, teias, ovos-robô na barriga; ataque 1 = **teia**, ataque 2 = **solta ovos** |
| `chefe_zepelim_anim.png` | **Zepelim de Guerra** | Montanha / Cidade | zepelim blindado com canhões; ataque 1 = **bombas**, ataque 2 = **mergulho** |
| `chefe_cerebro_anim.png` | **Cérebro Central** | Fábrica | cérebro de metal em tanque de vidro com cabos; ataque 1 = **ondas de robôs**, ataque 2 = **raio** |
| `chefe_rei_anim.png` | **Bruto-Rei** (final) | Torre final | bruto gigante com coroa e armadura que **vai quebrando** — em "dano" mostrar peça da armadura caindo |

Extra para o **Bruto-Rei**: 3 versões da armadura (inteira, meio quebrada, quase sem) → `chefe_rei_fase1.png`, `fase2.png`, `fase3.png` (cada um um quadro de "parado", 1024×1024).

---

## 6. PRIORIDADE 2 — Cenários (fundos)

Hoje temos 3 (floresta, montanha, caverna, 800×450). Os 3 novos já têm conceito em `assets/Cenarios/`. Entregar em **JPG 1600 × 900**:

| Arquivo | Região |
|---|---|
| `assets/novos/fundo_cidade.jpg` | **Cidade Devastada**: prédios quebrados, carros virados, céu cinza-alaranjado |
| `assets/novos/fundo_fabrica.jpg` | **Fábrica de Robôs**: canos, engrenagens, esteiras ao fundo, luz verde/vermelha |
| `assets/novos/fundo_ferrovelho.jpg` | **Ferro-velho / Esgoto tóxico**: montanhas de sucata, poças verdes brilhando |
| `assets/novos/fundo_torre.jpg` | **Torre final**: interior escuro, luzes roxas, janelões |
| `assets/novos/fundo_ceu.jpg` | **Céu / Ponte do Céu**: nuvens, sol, ilhas flutuantes |

Dica: calmo no centro e **sem detalhes brilhantes demais** (o jogo escurece um pouco o fundo para o cachorro aparecer).

**Opcional — texturas do chão** (quadradinho que se repete, **256×256, sem emenda**, para eu trocar as cores lisas): `chao_<regiao>.png` (pedra) e `grama_<regiao>.png` (faixa de grama/topo 256×64) para cada região: floresta, montanha, caverna, cidade, fabrica, ferrovelho.

---

## 7. PRIORIDADE 3 — Mundo: casinha, loja, gato e peças das fases

| Arquivo (`assets/novos/…`) | Tamanho | O que é |
|---|---|---|
| `casinha.png` | 512×512 | casinha de cachorro, **apagada** (luz desligada) *(já existe `assets/ui/casinha_descanso.png`, pode refazer)* |
| `casinha_acesa.png` | 512×512 | a mesma, **acesa** (já salvou aqui) |
| `loja.png` | 768×512 | barraquinha do gato mercador **sem o gato** (balcão, toldo listrado) *(existe `assets/ui/lojinha_gato.png`)* |
| `gato_anim.png` | 5 quadros 512×512 | **gato mercador**: parado (2, piscando), falando (3). Pelo laranja, simpático. Fica atrás do balcão |
| `placa.png` | 512×512 | placa de madeira de aviso |
| `plataforma_pedra.png`, `plataforma_madeira.png` | 512×128 | plataformas (se repetem na horizontal) |
| `porta_fechada.png`, `porta_aberta.png` | 512×768 | porta de metal |
| `alavanca_anim.png` | 2 quadros 512×512 | alavanca desligada / ligada |
| `botao_chao_anim.png` | 2 quadros 512×256 | botão de pisar, solto / apertado |
| `caixa.png` | 512×512 | caixa de madeira empurrável |
| `espinho.png` | 512×256 | fileira de espinhos de metal |
| `lava_anim.png` | 4 quadros 512×512 | lava borbulhando (ciclo; se repete na horizontal) |
| `ponte.png` | 512×128 | ponte de madeira |
| `parede_rachada.png` | 512×512 | bloco de pedra rachado (quebra com a super mordida) |
| `parede_rachada_quebra_anim.png` | 4 quadros 512×512 | o bloco **se quebrando** em pedaços |
| `jaula.png` | 512×512 | jaula com filhote preso (resgate, futuro) |

---

## 8. PRIORIDADE 3 — Itens, amuletos, ícones (um arquivo por ícone, 512×512)

**Itens que já existem no jogo (hoje o jogo mostra emoji; preciso do desenho):**

| Arquivo (`assets/novos/…`) | Item |
|---|---|
| `item_super_racao.png` | **Super ração** (cura tudo) — saco/tigela dourada |
| `item_agua_energia.png` | **Água de energia** — garrafa azul com raio |
| `item_escudo.png` | **Escudo** — bolha/escudo azul de pelo |
| `item_ima.png` | **Ímã de moedas** — ímã vermelho e branco com moedinhas |
| `amuleto_coleira.png` | **Coleira da Sorte** — coleira com trevo de 4 folhas |
| `amuleto_bandana.png` | **Bandana Veloz** — bandana vermelha com riscos de velocidade |
| `amuleto_botinhas.png` | **Botinhas de Mola** — botinhas com molinha |
| `amuleto_medalha.png` | **Medalha Valente** — medalha dourada com fita |
| `sacola_moedas.png` | **Sacola de moedas** perdidas (modo difícil) |

**Itens planejados (ideias futuras):** `item_bomba_osso.png` · `item_isca.png` · `item_lanterna.png` · `item_mapa_tesouro.png` · `fragmento_coracao.png` · `moeda_rara.png` · `peca_robo.png` · `figurinha_robo.png` · `chapeu_enfeite.png` · `oculos_enfeite.png`

**Poderes novos (ícone 72×72 final; entregar 512×512):** `poder_pulo_parede.png` · `poder_latido.png` · `poder_faro.png` · `poder_cavar.png` · `poder_bola_de_pelo.png` · `poder_eletricidade.png` · `poder_fogo_gelo.png` · `poder_escudo_pelo.png` · `poder_tempo_lento.png` · `poder_amigo.png`

---

## 9. PRIORIDADE 3 — Efeitos (célula 512×512, fundo branco; fundo preto também serve para brilhos)

| Arquivo | Quadros | O que mostrar |
|---|---|---|
| `fx_mordida_anim.png` | 3 | arco de mordida (dentes/ risco branco) — pequeno, médio, sumindo |
| `fx_super_mordida_anim.png` | 4 | mordida gigante amarela com estrelas |
| `fx_combo_anim.png` | 3 | explosão laranja da 3ª mordida |
| `fx_dash_anim.png` | 3 | rastro de velocidade azul |
| `fx_nuvem_pulo_anim.png` | 4 | nuvenzinha branca do pulo duplo |
| `fx_poeira_anim.png` | 4 | poeira de pouso/escorregada |
| `fx_tonto_anim.png` | 4 | estrelinhas girando em círculo (robô tonto) |
| `fx_escudo_anim.png` | 3 | bolha azul brilhando em volta do cachorro (ciclo) |
| `fx_ima_anim.png` | 3 | ondas de ímã |
| `fx_cura_anim.png` | 4 | coraçõezinhos/brilho verde subindo |
| `fx_explosao_anim.png` | 5 | explosão de robô (cresce e some) *(refazer `explosao_robo.png`)* |
| `fx_faisca_acerto_anim.png` | 3 | faísca de acerto *(refazer `faisca_acerto.png`)* |
| `fx_onda_choque.png` | 1 | onda de choque do chefão no chão *(existe `onda_choque.png`)* |
| `fx_teia.png`, `fx_ovo.png`, `fx_raio.png` | 1 cada | projéteis dos chefões novos |
| `fx_chuva_anim.png`, `fx_neblina.png` | 4 / 1 | clima (opcional) |

---

## 10. PRIORIDADE 3 — Tela, logo e interface

| Arquivo | Tamanho | O que é |
|---|---|---|
| `logo_randiar.png` | 1024×512 | **logo "RANDIAR"** com os 3 cachorros, estilo cartoon, **fundo transparente/branco** |
| `tela_titulo.jpg` | 1600×900 | arte da tela de título (3 cachorros contra os robôs) |
| `tela_fim.jpg` | 1600×900 | arte de "Parabéns!": cachorros comemorando |
| `abertura_1.jpg` … `abertura_4.jpg` | 1600×900 | **4 quadros da história de abertura** (qual é a história: decidam com os meninos! veja `IDEIAS_PARA_AVALIAR.md`, parte 8) |
| `retrato_rottweiler.png`, `retrato_beagle.png`, `retrato_pastor.png`, `retrato_gato.png` | 512×512 | rostos para os diálogos |
| `hud_vida_cheia.png`, `hud_vida_vazia.png` | 512×512 | coraçãozinho ou ossinho de vida (cheio / vazio) |
| `hud_barra_fome_moldura.png` | 1024×128 | moldura da barra de fome em forma de **osso** (o miolo transparente; eu encho com cor por código) |
| `hud_moeda.png` | 512×512 | moeda em forma de pata *(existe `moeda_pata.png`)* |
| `botao_pulo.png`, `botao_morder.png`, `botao_dash.png`, `botao_item.png` | 512×512 | ícones dos 4 botões de toque (pata pulando, mordida, raio, mochila) — **sem o círculo do botão**, só o desenho |
| `icone_app.png` | 1024×1024 | ícone do app (cara de um cachorro com fundo colorido), **quadrado, sem cantos arredondados** |

---

## 11. COMO INTEGRA (o jogo já está preparado!)

**Já está tudo pronto no jogo para receber estes desenhos.** Quando um arquivo chega, o jogo passa a usá-lo sozinho; enquanto não chega, continua com o desenho antigo (nada quebra).

**Passo a passo:**
1. Coloque os arquivos **com o nome exato** da tabela na pasta `assets/novos/`.
2. Rode, na pasta do projeto: **`npm run arte`** (ou `python3 tools/processar_arte.py`). Ele:
   - tira o fundo branco (quadro por quadro, sem apagar o branco de dentro dos olhos),
   - recorta a folha nos quadros e reduz para o tamanho do jogo,
   - grava em `assets/arte/` e escreve a lista `src/arte.js`,
   - atualiza o modo offline (`sw.js`) e sobe a versão do cache,
   - se existir `icone_app.png`, gera os ícones do app.
   `python3 tools/processar_arte.py --so sentinela_anim` processa só um arquivo; `--teste` só confere.
3. Rode `npm run teste`, abra o jogo e confira. Se estiver bom: commit e push.
   (Ou apenas me diga *"coloquei X em assets/novos"* que eu faço os passos 2 e 3.)

**O que o jogo já usa sozinho quando o arquivo existir** (nome do arquivo → onde aparece):

| Arquivo | Onde aparece |
|---|---|
| `sentinela_anim`, `soldado_anim`, `bruto_anim` | os 3 robôs atuais, animados (parado, andar, atacar, dano, morrer) |
| `drone_anim`, `torreta_anim`, `rolo_anim`, `escudo_anim`, `escavador_anim`, `sujao_anim` | os **6 robôs novos**, que **já existem no jogo** com desenho provisório (outro robô pintado): Ponte do Céu (drone), Túneis (escavador, sujão), Mina (escudo, rolo), Picos (torreta) |
| `chefe_bruto_anim` | o chefão da arena (no lugar do bruto roxo) |
| `rottweiler_anim2`, `beagle_anim2`, `pastor_anim2` | dash, escorregada, super mordida (carregando e golpe), mordida para cima/baixo, comemorar ao pegar item, pulo duplo, desmaiado |
| `item_super_racao`, `item_agua_energia`, `item_escudo`, `item_ima`, `amuleto_coleira`, `amuleto_bandana`, `amuleto_botinhas`, `amuleto_medalha` | menu Itens e loja (no lugar dos emojis) |
| `casinha`, `casinha_acesa`, `loja`, `gato_anim`, `sacola_moedas`, `fragmento_coracao` | casinha (apagada/acesa), barraquinha com o gato, sacola do modo difícil, fragmento de coração |
| `logo_randiar` | título da abertura |
| `icone_app` | ícone do app (192, 512 e o da tela de início do iPhone) |
| `fundo_cidade`, `fundo_fabrica`, `fundo_ferrovelho`, `fundo_torre`, `fundo_ceu` | já liberam as **regiões** com esses nomes (`regiao: "cidade"` etc. em `src/mundo.js`); só faltam as **salas** novas |

**O que ainda precisa de código meu depois que o desenho chegar** (me avise): os outros chefões (Aranha-Mãe, Zepelim, Cérebro Central, Bruto-Rei — o comportamento de cada um), efeitos `fx_*`, peças do mundo (porta, alavanca, caixa, plataformas), ícones de poderes novos, quadros da história e telas de título/fim.

**Se algo vier fora do combinado** (quadros de tamanhos diferentes, personagem virado para a esquerda, número de quadros diferente), o script avisa o erro (`ERRO: ...`) e segue com os outros arquivos. Em caso de dúvida, **mande 1 folha de teste primeiro** (ex.: `sentinela_anim.png`).

### Ordem sugerida de pedidos (mais ganho primeiro)
1. `sentinela_anim`, `soldado_anim`, `bruto_anim` (robôs andando/atacando/morrendo)
2. `rottweiler_anim2`, `beagle_anim2`, `pastor_anim2` (dash, super mordida, comemorar…)
3. `chefe_bruto_anim` (chefão com desenho próprio)
4. Itens e amuletos (seção 8) — são só 9 ícones e acabam com os emojis
5. `casinha`, `loja`, `gato_anim`
6. `logo_randiar` e `icone_app`
7. Fundos novos (cidade, fábrica, ferro-velho) + 6 robôs novos
8. Chefões novos, efeitos, história de abertura

---

## 12. CONFERÊNCIA RÁPIDA (antes de me mandar)

- [ ] Fundo branco liso, sem sombra no chão?
- [ ] Olhando para a **direita**?
- [ ] Todos os quadros do **mesmo tamanho** e personagem do **mesmo tamanho** em todos?
- [ ] Pés **na mesma linha** em todos os quadros?
- [ ] Ordem dos quadros **igual à tabela**? Número de quadros **igual**?
- [ ] Nome do arquivo **igual ao da tabela**?
- [ ] Mesmas cores e traços do personagem original?
