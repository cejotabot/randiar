# Plano de desenvolvimento — Randiar

> Para avaliar com os meninos: veja **IDEIAS_PARA_AVALIAR.md** (ideias completas com caixinhas para marcar).

Última atualização: depois da "noite de jogabilidade" (organização em módulos, controles novos, abertura).

## Onde estamos
**Já funciona (tudo testado só por simulação, falta jogar no celular):**
- 3 cachorros (Rottweiler, Beagle, Pastor) sem faca, desenhos novos olhando para a direita.
- Mordida normal, no ar, para cima, para baixo (quica) e super mordida (segurar □). Dash, pulo duplo, escorregada.
  Cada poder só funciona depois de ser conquistado no mapa.
- 12 salas ligadas (floresta → montanha → caverna), 4 direções, mapa no menu, casinhas (salvam e curam), loja do gato.
- Robôs: sentinela, soldado, bruto e o chefão. Moedas só caem deles; às vezes um coração.
- Itens: ração, vacina (cura doenças), carne (força). Osso dourado = +1 vida máxima.
- Controles: cruz à esquerda; ✕ pula, □ morde, ○ dash, △ item. CIMA perto da casinha/loja entra nela.
- Sons por código, abertura de 3 s, modo fácil, salvar sozinho, pausa automática ao sair do app.

## Primeira leva de melhorias (já feita, falta jogar no celular)
- Opções no menu: tamanho dos botões (P/M/G), modo canhoto, botões transparentes, vibração, dificuldade (Fácil / Normal / Cão de aço / Treino sem dano).
- Cada cachorro com seu jeito (`JEITOS` em config.js): Rottweiler morde +1 mas devagar; Beagle corre/pula mais com mordida curta; Pastor carrega a super mordida rápido.
- Combate: combo de 3 mordidas (a 3ª mais forte e empurra), pausinha no impacto, super mordida deixa o robô tonto.
- Poderes: dash no ar para cima/baixo/diagonal (segure CIMA/BAIXO), nuvenzinha no pulo duplo.
- Itens novos na loja (usados pelo menu > Itens): super ração, água de energia, escudo (10 s), ímã de moedas (25 s). Ainda com emoji no lugar de desenho.
- Revisão automática (ruflo): robôs não caem de plataformas, chefão não cria sentinelas na parede, queda/lava respeitam Treino e escudo, respiro ao entrar na sala, save mais robusto, direcional não solta com 2 dedos.

## Segunda leva (feita, falta jogar no celular)
- Mapa do menu com zoom: botões + e −, "Eu" (centraliza em você), "Tudo", arrastar com o dedo, pinça com 2 dedos, roda do mouse; com zoom aparece o nome das salas.
- 4 salas novas que fazem as salas de cima/baixo continuarem para os lados: Poço → Túneis das Raízes → Mina Esquecida (osso dourado + loja); Copas → Ponte do Céu → Mirante → Picos Ventosos (casinha, loja, super ração e água).
- Amuletos (compra única na loja, 2 equipados no menu > Itens): Coleira da Sorte, Bandana Veloz, Botinhas de Mola, Medalha Valente.
- Mais 2 lojas (Mina e Picos).

## Terceira leva (feita, falta jogar no celular)
- Números de dano voando nos robôs (dá para desligar em Opções) e medidor "COMBO x2/x3" no HUD.
- Ajuda automática: depois de desmaiar 3 vezes na mesma sala, a volta vem com escudo de 15 s.
- Modo Cão de aço (difícil): ao desmaiar perde metade das moedas, que ficam numa sacola onde pisou por último; pegue de volta.

## Quarta leva (feita, falta jogar no celular)
- Robôs ficam tontos por 1,2 s depois de 3 golpes seguidos (menos de 1,5 s entre eles).
- Loja: osso dourado (+1 vida, só 1 vez, 120 moedas) e melhorias de poder de compra única: Dash longo, Super mordida forte, Mordida rápida (`MELHORIAS` em config.js).

## Quinta leva (feita, falta jogar no celular)
- Beagle **planeia**: segurando PULA no ar, cai devagar. A frase de cada cachorro aparece na tela de escolha.
- Bloco novo **`y`** (bloco fraco): quebra com qualquer mordida (o `x` continua só com a super mordida).
- **Toca Secreta** (osso dourado + casinha) nos Picos Ventosos: plugue de bloco fraco e túnel baixo, só passa quebrando o bloco e **escorregando**. Primeira sala que exige a escorregada.

## Sexta leva (feita, falta jogar no celular)
- **Cofre** na casinha: com o cachorro perto dela, abra o menu > Itens e guarde ou retire as moedas (moedas no cofre não vão para a sacola ao desmaiar).
- **Vender** itens na loja por metade do preço.
- **Clima** visual (chuva na Trilha e no Poço; neblina nos Picos, Ponte do Céu e Mirante), com opção para desligar em Opções (`clima:` em `src/mundo.js`).

## Setima leva (feita, falta jogar no celular)
- **Contra-ataque:** morder o bruto ou o chefão na hora em que ele puxa o braço para socar o deixa tonto por 2,2 s ("CONTRA!").
- **Fragmentos de coração** (4 = +1 vida máxima): um na Clareira, um na Ponte do Céu, um nos Túneis e um na Mina. Contador no menu > Itens.

## Oitava leva: jogo pronto para as imagens novas (feita)
- **`npm run arte`** (tools/processar_arte.py): processa o que estiver em `assets/novos/` (tira o fundo branco, recorta, reduz) e escreve `src/arte.js`. O jogo usa o desenho novo quando existe e o antigo quando não.
- Código já ligado: robôs animados (andar/atacar/dano/morrer), chefão com folha própria, folha 2 dos cachorros (dash, escorregada, super mordida, mordida cima/baixo, comemorar, pulo duplo, desmaiado), ícones de itens/amuletos, casinha/loja/gato, sacola, fragmento, logo, ícone do app e fundos de regiões novas.
- **6 robôs novos funcionando** com desenho provisório: drone (voa e solta bomba), torreta (leque), rolo (vira bola), escudo (de frente não leva dano; por trás ou super mordida), escavador (sai do chão), sujão (poça de gosma = ferrugem). Letras no mapa: D T R P G U.

## Nona leva: desenhos novos entregues (feita)
- Do Randiar_Assets_Completo.zip: robôs animados (sentinela, soldado, bruto), folha 2 do Rottweiler e do Beagle, casinha, loja e 3 cenários. Preparados por `tools/preparar_pranchas.py` + `npm run arte`.
- 6 salas novas (ramo opcional pela porta da direita da Mina): Cidade Devastada x2, Fábrica de Robôs x2, Ferro-Velho Tóxico x2, com os robôs novos e 4 fragmentos de coração (agora são 8 no total).
- Segunda remessa do zip: drone, torreta e escudo (poucos quadros repetidos para completar 16), ícones de escudo/ímã/energia/super ração/botinhas/medalha e sacola de moedas.
- Ainda sem desenho utilizável (no zip só há versões minúsculas e de estilo diferente): folha 2 do Pastor, chefão animado, escavador/rolo/sujão, amuletos coleira/bandana, logo e ícone do app.

## Decima primeira leva: cenarios e efeitos das pranchas (feita)
- 5 cenarios novos (torre, deserto, base, vulcao, cripta) cortados das miniaturas das pranchas (ficam um pouco macios).
- 8 salas novas depois do Ferro-Velho: Deserto de Sucata x2, Vulcao Furioso x2 (com lava), Base dos Robos x2, Torre Final e Cripta Final (fim do ramo). Agora sao 31 salas e 8 fragmentos de coracao + 1 na torre/cripta.
- Efeitos com desenho: explosao, faisca de acerto, cura, mordida (arco), super mordida, combo, dash, nuvem do pulo duplo e estrelinhas do robo tonto. Cada um so aparece se o arquivo fx_*.png existir.
- Ferramenta: `tools/preparar_pranchas.py` recorta tudo das pranchas do zip; `npm run arte` prepara para o jogo.

## Como evoluir (receitas)
| Quero... | Mexer em... |
|---|---|
| deixar mais fácil/difícil (vida, dano, moedas, preços, velocidade) | `src/config.js` |
| criar uma sala nova | `src/mundo.js` (desenho em letras + `portas`), depois `npm run mundo` e `npm run alcance` |
| criar um poder novo | `PODERES` em `config.js`, estado em `estado.js`, uso em `jogador.js`, item `{poder:"nome"}` numa sala |
| criar um robô novo | `ROBOS` em `config.js`, imagem em `assets/inimigos/`, comportamento em `inimigos.js` |
| trocar o desenho de alguém | substituir o PNG (fundo transparente, ~128 px de altura, olhando para a direita) |
| novo som | `src/sons.js` |
| publicar | trocar `CACHE` em `sw.js` (e listar arquivos novos) e dar push |

## Próximos passos (em ordem)

### 1. Jogar e ajustar (o mais importante!)
- [ ] Jogar tudo no celular: o pulo está bom? os buracos do dash são justos? o chefão está difícil demais?
- [ ] Ajustar botões (tamanho/posição) depois de ver na mão.
- [ ] Botão de tela cheia: ainda sem diagnóstico (qual aparelho/navegador? mensagem no botão?).

### 2. Arte (depende das crianças + IA de imagem)
- [ ] Animações de verdade: folhas de quadros por cachorro (parado, andando, pulando, mordida, dano).
- [ ] Robôs animados (andar, atacar, levar dano).
- [ ] 6 inimigos novos: drone voador, torreta, rolo (bola que rola), escudo, escavador, sujão (tóxico).
- [ ] 3 chefões novos (Aranha-Mãe, Zepelim de Guerra, Cérebro Central) + trocar o roxo atual.
- [ ] 3 cenários novos (Cidade Devastada, Fábrica de Robôs, Ferro-velho/Esgoto) + salas novas.
- [ ] Ícones dos poderes e itens; efeitos (mordida, dash, super mordida); logo.

### 3. Conteúdo e jogabilidade
Achados da avaliação independente (ainda por fazer):
- [ ] Exigir cada poder em pelo menos um obstáculo (hoje mordida no ar/cima/baixo e escorregada não são obrigatórias).
- [ ] Dica visível para quem pula o poço do pulo duplo e chega na montanha1 sem ele ("algo mais alto pede pulo duplo").
- [ ] Caverna1: plataforma da coluna 13-17 colada nos espinhos (apertado); espinhos da montanha1 e bruto da caverna1 logo após um poço.
- [ ] Chefão: tiros em leque raramente acertam quem está perto; criar um padrão baixo na fase 2.
- [ ] Super mordida ainda é pouco útil em combate (hoje serve para paredes rachadas).
- [ ] Mais salas e 2º/3º chefão (cada um dá um poder ou osso dourado).
- [ ] Inimigos que usam os poderes novos (voadores pedem mordida para cima; escudo pede mordida de costas/super).
- [ ] Mordida para baixo e para cima exigidas em algum caminho (hoje nenhum caminho obriga).
- [ ] Salas secretas (paredes rachadas com ossos), atalhos entre casinhas.
- [ ] Conversas com o gato da loja e um NPC com história; história original curta.
- [ ] Mais doenças/itens (escudo temporário, ímã de moedas) e melhorias compradas (mais fome, mais força).
- [ ] Chefões com 3 fases e padrões de ataque diferentes.

### 4. Acabamento
- [ ] Música de fundo por região (por código ou arquivos curtos).
- [ ] Menu de pausa com opções de volume e ajuste de botões (tamanho/lado).
- [ ] Vibração configurável; placar de tempo/colecionáveis na tela final.
- [ ] Ícone e tela de abertura do app instalado (splash).

### 5. Qualidade e código
- [ ] Teste em navegador de verdade automatizado (Playwright) quando houver um ambiente que rode Chrome.
- [ ] Separar `cenas.js` em `cena-sala.js` e `cena-fim.js` se crescer; criar `src/dados/` para tabelas grandes.
- [ ] Tipos com JSDoc nas funções públicas (ajuda o editor a achar erros).
- [ ] Lista de arquivos do `sw.js` gerada automaticamente (script).

## Decisões já tomadas
- Só a faca dos cachorros saiu; robôs seguem com tiro e soco.
- Carne: temporária na loja, permanente e rara escondida no mapa.
- Sons gerados por código (WebAudio), sem arquivos.
- Moedas só de inimigos (mais difícil = mais moedas).
- Código sem "build": abrir o index.html por um servidor simples já funciona.

## Lote 12 — desenhos individuais
- `python3 tools/separar_individuais.py` gera `assets/individuais/` (um PNG por quadro, em `caes/ robos/ cenarios/ efeitos/ icones/ mundo/`, nomes tipo `03_andar1.png`). O jogo NÃO usa essa pasta; é só para conferir e guardar.
- Corrigido: o soldado tinha faixas de título ("PARADO", "ATACAR – TIRO") coladas no topo dos quadros; limpas na prancha `assets/novos/soldado_anim.png`.

## Lote 13 — Pastor, drone, escudo e torreta
- `tools/preparar_pastor.py`: monta `pastor_anim2` a partir da linha "pastor_anim" do atlas (21 poses, encaixadas nos 23 papéis; baixa resolução).
- `tools/enriquecer_robos.py`: drone/escudo/torreta só têm 1–3 poses desenhadas; cria balanço, avanço, dano vermelho e queda com explosão. Poses originais guardadas em `assets/novos/_base/`.
- `Randiar_Assets_Por_Quadro_Final.zip` (lixeira) foi conferido: só recortes menores do mesmo material, nada melhor.

## Lote 14 — cenários novos gerados pelo ChatGPT/Codex
- 12 fundos (floresta, montanha, caverna, cidade, fábrica, ferro-velho, deserto, vulcão, base, torre, cripta, céu), 1672×941, em `assets/novos/cenarios/fundo_<região>.jpg`; o `npm run arte` reduz para 800×450.
- As regiões antigas (floresta, montanha, caverna) agora também usam o desenho novo (`src/config.js`).
- Gerados com o Codex CLI (`~/.cache/codex-cli`, login ChatGPT); imagens saem em `~/.codex/generated_images/<sessão>/`.

## Lote 15 — chefões e gato (gerados pelo Codex)
- `chefe_bruto_anim` (25 quadros, o chefão da arena) e `gato_anim` (5 quadros) já estão no jogo. Ferramenta: `tools/montar_grade.py` (grade → folha de uma linha).
- Aranha-Mãe, Zepelim, Cérebro Central e Bruto-Rei estão prontos como grade 5x5 em `assets/novos/_reserva/chefoes/` (pasta com `_` = o `npm run arte` ignora). O jogo só tem 1 tipo de chefe; para usar os outros é preciso criar a luta de cada um (ataques) em `src/config.js`/`src/inimigos.js` e então montar a folha: `python3 tools/montar_grade.py <grade.png> 5 5 chefe_<nome>_anim 1024`.
- Cuidado ao pedir 2 imagens ao Codex ao mesmo tempo: o arquivo mais novo em `~/.codex/generated_images` pode ser o do outro pedido.

## Lote 16 — versões melhores (Codex)
- Sentinela/soldado/bruto, folhas base dos 3 cães e `pastor_anim2` refeitos a partir das referências em `assets/referencias/` (o Codex aceita a imagem anexada; o pedido deve vir ANTES de `-i`, porque `-i` aceita vários arquivos).
- `tools/montar_caes_base.py` grava `assets/characters/<cão>_anim.png` (15 células 133x123, igual à folha antiga). `tools/montar_grade.py --sem-sombra` apaga a sombra cinza do chão.
- `tools/preparar_pastor.py` (a folha borrada do atlas) foi removido: o `pastor_anim2` agora vem do Codex.
- As folhas 2 do Rottweiler e do Beagle NÃO foram trocadas: as que já estavam no jogo estão corretas (as novas vieram com a ordem deslocada).

## Lote 17 — ícones, loja e efeitos (Codex)
- Ícones dos 7 itens/amuletos, a loja e os 12 efeitos (`fx_*`) refeitos; efeitos recortados de uma folha 4x3 (um quadro cada, não animados). `fx_ima` agora aparece enquanto o ímã dura (src/jogador.js).

## Lote 18 — 10 mundos, 10 chefões, 9 segredos (70 salas)
- Cada mundo tem 6 salas (a 6ª é a do chefão, no fim) e uma sala secreta atrás de parede rachada (`y` = qualquer mordida; `x` = super mordida). Floresta ficou com 7 (ganhou o Bosque do chefão além das 6) e a montanha tem a Toca Secreta já contada nas suas 6.
- Chefões (CHEFES em src/config.js): lenhador (floresta), zepelim (montanha), bruto (caverna/arena), aranha (cidade), cérebro (fábrica), guindaste (ferro-velho), escorpião (deserto), golem (vulcão), general (base), rei (torre, final). Cada um combina ataques: soco, salto+ondas, tiros em leque, carga, bombas, ajudantes.
- Saída da sala do chefão fica trancada por uma barreira rosa (`trancas` em mundo.js) até ele cair; a saída da mina para a cidade espera o chefão da arena. Chefão do meio solta um osso dourado; só o da torre (`final: true`) leva à tela final.
- Itens especiais dos segredos: amuletos (`{amuleto}`), melhorias da loja (`{melhoria}`), carne rara, osso, super ração...
- `tools/gerar_mundo.py` criou as salas novas (usado uma vez: não rodar de novo). Segredos ficam numa faixa própria do mapa (y=40), sem alinhamento.
- Controle da direita: morder, dash, agachar e item em arco; o pulo é uma bola grande no meio.
- `testes/alcance.mjs` agora aguenta cadeias longas (300 rodadas) e só reexplora sala quando ganha poder novo.

## Lote 19 — terrenos, ambiente e poderes novos (sem arte nova: tudo desenhado pelo código)
- Letras novas no mapa (`src/terreno.js`, `src/mapa.js`): `i` gelo (escorrega), `>` `<` esteira, `m` mola, `f` chão que cai (treme, cai, volta em 3 s), `a` areia (devagar, não é sólida), `v` espinho com ritmo (liga/desliga, avisa vermelho), `o` tocha.
- Salas ganham `vento: { forca, ciclo, alterna, constante, dir }` (empurra no ar; riscos brancos avisam), `escuro: true|número` (só se vê um círculo em volta do cachorro; tochas aumentam o círculo) e `mare: { ciclo, altura }` (lava que sobe e desce: vulcão 4).
- Poderes novos: **Lampião** (acha nos Túneis; círculo de luz maior) e **Garras de parede** (acha na Cidade 2; pulo da parede e escorregar devagar). Ícones em `assets/ui/poder_lampiao.png` e `poder_garra.png`.
- `tools/decorar.py` espalhou os terrenos por mundo (floresta: chão que cai; montanha/torre: gelo e vento; cidade/fábrica/base: esteiras e espinhos; deserto: areia e vento; vulcão: chão que cai e maré). Usado uma vez; para refazer: `git checkout src/mundo.js` e rodar de novo.
- Cada terreno mostra uma dica na primeira vez (`dica:<nome>` em `jogo.coletados`).
- Testes: `testes/terreno.mjs` (vento, ritmo, chão sob os pés), passos novos em `fumaca.mjs` (chão que cai, mola, espinho). `alcance.mjs` trata gelo/esteira/queda/mola como chão (aproximação: não simula escorregar nem o tempo da queda).
- Ainda não existe: nada da lista acima (ver Lote 20).

## Lote 20 — serra, água, raio, fuga de lava e mais casinhas
- `w` serra em trilho: patrulha até 4 quadradinhos para cada lado, machuca como espinho (cidade 4, fábrica 4 e 5, ferro-velho 4, base 3 e 4, vulcão 5).
- `u` água: flutua devagar, PULA = braçada, barra azul de fôlego no HUD (7 s; o poder **Fôlego** dá 20 s e está submerso na Cidade 2). Sem ar: -1 de vida a cada 1,2 s. Poças também na fábrica 2 e no ferro-velho 3.
- `fuga: { vel, espera }`: parede de lava atrás do cachorro (vulcão 3). Nasce do lado oposto à entrada.
- Raio: clarão branco de vez em quando nas salas de chuva (só visual).
- Checkpoints: casinhas novas em cidade 3 e 4, fábrica 3 e 4, ferro-velho 3, deserto 3, base 3, torre 3 e vulcão 4 (agora 28 casinhas).
- `tools/decorar2.py` fez tudo isso (usado uma vez; refazer = `git checkout src/mundo.js`, `decorar.py`, `decorar2.py`).
- O que ficou de fora: serra no ar (só no chão), lava de fuga em mais salas, água com correnteza.

## Lote 21 — fechando a lista
- `z` serra vertical (base 4, torre 5) e serras no ar (cidade 5, torre 5...). `corrente` na água (fábrica 2 vai para a esquerda, ferro-velho 3 para a direita). Lavas de fuga também na montanha 2 e na base 1.
- `testes/equilibrio.mjs` (entra no `npm run teste`): limite de perigos por sala e nada colado nas saídas.
- `tools/decorar3.py` fez isso (usado uma vez).
- Os números (perigos, vento, luz, lava) foram conferidos no Lote 23 com um jogador automático no navegador; ajuste fino depende de gente jogando.

## Lote 22 — modo ?preview (apresentação de tudo)
- Abra o jogo com `?preview` no endereço: 10 salas (uma de cada mundo, `pv_floresta` ... `pv_torre`), cada uma com os perigos do mundo e o chefão no fim. Vencer o chefão abre a porta da próxima; o Bruto-Rei termina o jogo (e recomeça o preview).
- Todos os poderes, 200 moedas, itens de sobra; nada é salvo. Se morrer (ou cair), volta para onde estava uns 1,5 s antes, com a vida cheia; o chefão mantém a vida que tinha.
- Arquivos: `src/preview.js` (gerado por `tools/gerar_preview.py`; pode rodar de novo), `prepararPreview` em `src/estado.js`, `reviverPreview` em `src/jogador.js`. As salas só entram no jogo com `?preview` (o jogo normal e o `?teste` não mudaram).
- `fuga` agora aceita `ate` (coluna onde a lava pára), usado na sala da base para não invadir a arena do chefão.
- Testes: `fumaca.mjs` passa por todas as salas do preview e confere a volta após a morte e a vida do chefão; `validar_mundo.mjs` valida as salas do preview.
- O escuro agora é desenhado com pedaços de anel (sem pontilhado). Capturas reais feitas com Firefox sem janela (Marionette).

## Lote 23 — jogador automático no navegador (Firefox sem janela + Marionette)
- Um robô aperta teclas (anda, pula, morde, dash) em cada sala do `?preview`. Resultado (robô "batendo botão", todos os poderes): vence floresta, montanha, caverna, fábrica, ferro-velho, deserto, vulcão, base e torre; na cidade chegou a 1 de vida do chefão em 90 s. Mortes por sala: 0 a 7 (deserto, vulcão e base são as mais duras para ele).
- Achados: o texto flutuante "BLOQ"/"CONTRA!" saía como NaN (corrigido em `numeroFlutuante`); o Bruto-Rei caía em 21 s (vida 32 → 44, agora ~40 s).
- Para repetir: servir a pasta com `Cache-Control: no-store`, abrir o Firefox com um perfil novo (`dom.serviceWorkers.enabled=false`), e controlar por Marionette (porta 2828). Cuidado: o service worker e o cache do navegador guardam arquivos velhos do jogo.
- Conferência extra: a Cidade foi vencida pelo robô em 2 tentativas (21 s sem mortes; 36 s com 4 mortes). No jogo normal (sem preview, save limpo) o robô andou vila → trilha → poço → túneis, ganhou a mordida no ar, sem erros no console.
- Varredura no navegador (`?teste`): o robô entrou em todas as 70 salas do jogo normal, 12 s em cada (anda, pula, morde, dash). Zero erros no console. Duas salas pareciam paradas (`deserto4`, `vulcao_segredo`), mas era defeito do robô (lia a sala anterior no 1º quadro), não do jogo. Os danos que ele levou não dizem nada sobre dificuldade (ele anda às cegas).
- Seguem dependendo de gente jogando: se o jogo é divertido, se as salas estão justas para crianças, o tamanho de cada chefão na tela.
- Lote 24 (olhando os chefões na tela, no navegador): o fundo branco que ficava preso entre as pernas da Aranha-Mãe e embaixo da capa do General aparecia como mancha; `processar_arte.py` agora apaga esses "bolsões" nos chefões. Chefões ficaram 20% maiores (alt e caixa de colisão em `config.js`), porque pareciam pequenos perto do cenário.
- Rejogado com os chefões 20% maiores (robô, `?preview`): os 10 caem. Na montanha o Zepelim ficou alto demais (robô não o alcançava); `voa` 64 → 56 e depois ele caiu em 2 de 2 tentativas (51 s e 58 s). Mortes por sala 0–6; os números continuam parecidos com antes do aumento.
- Fechamento do Lote 24: `node testes/alcance.mjs` rodado de novo depois dos chefões maiores → "ALCANCE: tudo alcançável". A "vida do chefão acima do máximo" vista pelo robô era ele atravessando a porta aberta e lutando com os chefões das salas seguintes do preview (defeito de leitura do robô, não do jogo).

## Roteiro para jogar com as crianças (único passo que falta, só gente consegue)
1. Abrir `?preview` (10 salas, uma por mundo, chefão no fim, todos os poderes, volta um instante antes de morrer). Anotar: qual sala/chefão ficou fácil demais, difícil demais, confuso ou feio.
2. Jogar o jogo normal por uns 20 minutos. Anotar onde travaram, onde morreram várias vezes e onde riram ou pediram "de novo".
3. Mandar as anotações no formato "sala X: muito difícil/fácil porque Y". Cada uma vira um ajuste de número (perigos, vento, luz, velocidade da lava, vida do chefão).

## Lote 25 — abertura nova (imagens pedidas ao GPT via Codex)
- GPT criou 5 imagens (originais em `assets/novos/abertura/`, script de pedido em `tools/gerar_abertura_gpt.py`): cenário do título (pôr do sol, fábrica de robôs), cenário do acampamento e retratos do Rottweiler, Beagle e Pastor. Versões leves em `assets/abertura/`.
- Abertura: cenário com zoom lento, logo grande, brasas subindo, cachorros correndo no gramado, "TOQUE PARA COMEÇAR" brilhando; dura ~5 s depois que o cenário carrega (antes o relógio podia acabar antes da imagem aparecer em aparelho lento).
- Escolha do personagem: acampamento à noite com fogueira, cartas com retrato, entram subindo e levantam ao passar o mouse/toque.
- Conferido no Firefox em 1280x720 e 844x390 (tamanho de celular deitado).

## Lote 26 — velocidade (meta: abertura rápida, jogo sem lag)
- **Peso da partida: ~21 MB → ~4 MB.** Todos os desenhos de `assets/arte` e as folhas dos cachorros viraram WebP (4x menores, mesma aparência). `tools/processar_arte.py` já gera WebP e apaga o PNG velho.
- **Chefões sob demanda:** as 10 folhas (11 MB em PNG) não carregam mais na partida. Cada uma chega em segundo plano quando o jogador entra no mundo dele; se ele chegar antes na sala do chefão, aparece "Carregando o chefão..." por um instante (`carregarChefe` em `assets.js`, ligado ao `go` em `main.js`).
- **Abertura rápida:** ~2,4 s (antes 3,2 s e, em aparelho lento, podia acabar antes da imagem aparecer). Logo e cenário vêm direto no HTML com pré-carga; os módulos do jogo carregam em paralelo (`modulepreload`).
- **Menos trabalho por quadro:** o escuro (caverna/torre) era ~330 polígonos por quadro; agora é uma imagem de degradê pré-desenhada + 4 retângulos. O chão e a lava só desenham o que aparece na tela.
- Medido no Firefox sem GPU (lento de propósito): caverna escura 22 → 30 quadros/s; floresta ~26, montanha ~30, vulcão ~32 (uma cena vazia já faz só 46 nesse computador). Robô jogou 3 salas do preview depois das mudanças sem erro.

## Lote 27 — jogo mais divertido (inspirado em Mario e Hollow Knight)
Ordem: 1 sensação, 2 motivo para explorar, 3 surpresa em cada sala, 4 chefões marcantes.
- **Lote 27.1 (feito):** pisão (cair em cima do robô: 1 de dano e quique, como no Mario; proteção de 0,3 s depois); som da moeda sobe de tom a cada moeda seguida (até 8 degraus). Já existiam: congelar ao acertar, tremer a tela, mordida para baixo que quica, robô tonto, combo de 3.
- **Lote 27.2 (feito):** contador "Tesouros: 2/8" no HUD (por mundo; conta fragmento, osso, poder, amuleto, melhoria e carne rara); ao pegar o último tesouro do mundo: "Mundo completo!" (+100 moedas e vida cheia, uma vez por mundo). Sombra da morte: no modo Normal, ao desmaiar, 1/4 das moedas fica numa sacola onde caiu (Difícil: metade; Fácil e Treino: nada); basta voltar lá para pegar.
- **Lote 27.4 (feito, fora de ordem):** chefões com aviso antes dos golpes grandes (ficam parados, piscam amarelo e aparece um "!" por ~0,4 s: tiros, salto, bombas e carga) e golpe novo na fase furiosa (quem não tinha carga ganha carga; quem voa ou já tinha ganha chuva de bombas). O robô ainda vence os 5 chefões testados (floresta, deserto, fábrica, cidade e torre), agora com menos mortes: mais justo e mais legível.
- **Lote 27.3 (feito, falta jogar):** (a) **moedas em arco** (`src/arcos.js`): arcos sobre buracos do chão e fileiras sobre plataformas guiam os pulos, como no Mario; valem 1; pegar todas dá +5 e elas não voltam mais naquela sala. (b) **interruptor + portão**: letra `k` (botão vermelho no chão, perto da entrada) abre os portões `j` que trancam um fragmento de coração; 8 salas (vila, cidade3, fábrica2, ferro-velho1, deserto1, vulcão3, base3, torre1). Quem já pegou aquele tesouro não vê portão (`trancado: N` na sala). `tools/decorar4.py` é o registro de como foi feito.
- **Como testar daqui para frente (decisão de 2026-12-17):** o notebook é lento, então eu escrevo o código, rodo só os testes rápidos (`npm run teste`, `npm run mundo`) e chamo um revisor; quem testa de verdade são vocês no celular e me mandam o retorno. O `alcance.mjs` com portão como parede (`J_SOLIDO=1`) ficou sem terminar: rodar quando o notebook estiver livre.
- **O que vocês podem conferir no celular:** pisão em cima do robô; moedas em arco (sobem de tom); "Tesouros: x/y" e "Mundo completo!"; sacola de moedas ao desmaiar no modo Normal; aviso "!" antes dos golpes dos chefões e golpe novo na fase furiosa; interruptor e portões na vila (fragmento perto da casinha) e nas outras 7 salas.
- **Lote 27.3b (feito, falta jogar):** **guardiões (mini-chefes)**: mesmo desenho do chefão do mundo, 75% do tamanho e ~40% da vida; ao vencer soltam um coração e moedas (sem barreira nem osso). 8 salas: ruinas (floresta), caverna2, cidade5, fabrica5, ferrovelho5, deserto1, base5, torre5 (`tools/decorar5.py 7` e depois `decorar5.py 6`). Montanha e vulcão ficaram sem guardião. Escolhidas sem vento, escuro, lava de fuga, maré ou correnteza (`tools/decorar5.py`).  Os testes `fumaca.mjs` e `validar_mundo.mjs` distinguem guardião (`mini_...`) de chefão.
- **Lote 27.4b (feito, falta jogar):** (a) **desafio nas 10 salas secretas** (`src/desafio.js`): o tesouro só aparece depois de vencer 3 ondas de robôs (suaves em floresta, montanha e caverna; mais pesadas nos outros mundos); se sair no meio, recomeça; depois de vencido, nunca mais. (b) **chefões em 3 fases**: ao chegar em 1/3 da vida entram em FRENESI (mais rápidos, golpes ~40% mais seguidos, tiros em leque dobrado, pulo na entrada). Guardiões não têm frenesi.
- **Ainda não feito:** `alcance.mjs` com portão como parede (`J_SOLIDO=1`) — rodar quando o notebook estiver livre.
- Conferido no Firefox (2026-12-17, sem erros no console): desafio da sala secreta (onda 1 aparece, tesouro escondido), guardiões das ruínas, caverna2, ferro-velho5 e base5. O primeiro chefão de cada tipo leva alguns segundos para carregar em computador lento.

## Lote 28 — sons de verdade e música por mundo (2026-12-17)
- **Efeitos** (`assets/sons/*.mp3`, 19 arquivos, 104 KB, do Kenney, CC0): moeda (sobe de tom em sequência), mordida, super mordida, acerto, bloqueio, dano, robô explodindo, item, poder, cura, compra, negado, clique, porta, tiro, soco, onda, chefão, deslizar. `src/sons.js` carrega depois do primeiro toque; enquanto não carrega (ou se falhar) vale o som feito por código. Pulo, pulo duplo, dash, alarme, descansar e vitória continuam feitos por código.
- **Música** (`assets/musica/<mundo>.mp3`, 11 faixas CC0 de ~300 KB, até 75 s em loop): `src/musica.js`, volume 0,16, troca com suavidade só quando muda de mundo, para ao sair do app e obedece o botão "Som". Só baixa a faixa do mundo atual; guarda no cache na primeira vez (funciona offline depois).
- Créditos e links em `CREDITOS.md`; scripts `tools/preparar_sons.sh` e `tools/preparar_musica.sh`.
- Conferido no Firefox: os 19 efeitos decodificam; a música do mundo carrega e troca de mundo; sem erros no console. **Não ouvi nada** (sem caixa de som): o volume e a escolha das faixas precisam ser julgados no celular.
- **Olhar no celular:** a música está baixinha o bastante? Algum efeito alto ou estranho (ex.: explosão do robô)? A faixa combina com o mundo? Alguma faixa dá "pulinho" feio ao repetir? Se quiser trocar uma faixa, é só pôr outro MP3 com o mesmo nome em `assets/musica/`.

## Lote 29 — MODO FASES (estilo Super Mario) — passo 1: Floresta (2026-12-17)
Decisões do usuário: **vidas sim**, **mundos abrem um por vez**, **poderes vêm dos chefões**. O modo Aventura continua igual, ao lado.
- Depois de escolher o cachorro, aparece "FASES (novo!)" ou "AVENTURA". `?fases` no endereço vai direto para o modo Fases. Os dois modos têm saves separados (`moleques-save-2` e `moleques-save-fases`).
- **Mapa-múndi** (`src/mapamundi.js`): 10 mundos num caminho; joystick escolhe, MORDE entra, X volta, ou toca no ponto. Cada mundo tem seu mapinha de fases. Mundos sem fases ainda aparecem "em breve".
- **Fases** (`src/fases.js`, lista `FASES`): cada fase é uma sequência das MESMAS salas do jogo (campos `salas`, `inicio`, `fim`). Termina na bandeira (saída marcada) ou, na última, ao derrotar o chefão. Portas para fora da fase ficam fechadas ("Por aqui não").
- **Floresta (feita):** 1-1 Clareira (vila, secreta, trilha), 1-2 Copas das Árvores (ruínas, copas, ponte), 1-3 Poço das Raízes, 1-B Bosque do Lenhador (chefão, dá o **DASH**).
- **Vidas:** 5. Desmaiar = −1 vida e recomeça a fase (da casinha, se descansou numa da fase). Zerou: volta ao mapa com 5 vidas. 100 moedas = +1 vida. Cair no buraco continua só tirando coração.
- **Poderes:** o modo Fases começa com mordida no ar, pulo duplo e mordida para cima (`KIT_FASES` em config.js); os itens de poder somem das salas; cada chefão dá um poder (campo `premio` da fase do chefão). Barreiras rosas não existem nesse modo.
- **Como acrescentar um mundo:** (1) escolher as salas e a ordem; (2) acrescentar as fases em `FASES` (a última com `chefe: true` e `premio`); (3) conferir que as salas são passáveis só com os poderes já ganhos nos chefões anteriores. Ordem proposta de poderes: lenhador→dash, bruto→mordidaBaixo, zepelim→escorregada, aranha→superMordida, cérebro→lampião, guindaste→garras de parede, escorpião→fôlego; golem, general e rei dão vida extra (a confirmar com cada mundo).
- Teste: passo "modo Fases" em `testes/fumaca.mjs`. Falta: arte própria do mapa-múndi (hoje usa os fundos dos mundos), bandeira de fim de fase desenhada pelo GPT, e converter os outros 9 mundos.

### 2026-12-21: modo Fases DESLIGADO
O usuário testou e **não gostou das fases do jeito que ficaram** ("pode deixar como mundo antigo"). O jogo volta a abrir direto na Aventura, sem tela de escolha. O código do modo Fases (`src/fases.js`, `src/mapamundi.js`, ganchos em jogador/inimigos/mapa/hud) continua no projeto, mas só abre com `?fases` no endereço. Não converter os outros mundos sem o usuário pedir. Se for apagar de vez, tirar também `iniciar("fases")` de main.js e os ganchos `sessao.modo === "fases"`.

## Lote 30 — mais difícil e mais divertido (da auditoria gamedev-craft, 2026-12-21)
Skills instaladas em `.claude/skills/` (não vão para o GitHub). Auditoria: chefões caíam em 2–12 s, robôs comuns de 1 mordida, vida do cachorro até ~37 corações, curva de dificuldade irregular.
- **Passo 1 (feito) — chefões:** a vida sai de `LUTA_CHEFAO` em config.js (segundos de mordida contínua do beagle). Luta real ≈ segundos ÷ 0,45 (`UPTIME_LUTA`, chute: o cachorro desvia). Vidas: lenhador 38, bruto 42, zepelim 44, aranha 46, cérebro 48, guindaste 50, escorpião 53, golem 55, general 59, rei 126. Lutas reais ~15–37 s (rei ~51–110 s). Guardiões: 30% da vida do chefão. O `testes/equilibrio.mjs` confere limites por cachorro. Avisos e fases (fúria 1/2, frenesi 1/3) mantidos. Os avisos antes dos golpes (0,35–0,55 s) são mais curtos que os 0,9 s sugeridos pela skill; mantidos de propósito para não ficar fácil de novo.
- **Passo 2 (feito) — robôs comuns:** vida cresce por mundo (`ESCALA_MUNDO` ×1 a ×3, bruto no máximo ×2); `tools/decorar6.py` colocou 47 robôs a mais (chão e plataformas) e 5 robôs de ELITE: letras `Q` (capitão, atira mais rápido) e `N` (blindado); dourados com coroa, vida ×2,5, dano 2, maiores. Média: floresta 3,4 robôs/sala → torre 6,3. Revisor: sem bugs.
- **Passo 3 (feito) — dano e corações:** `BONUS_DANO_MUNDO`: +1 de dano de robô/chefão (contato, tiro, soco, onda) do Deserto em diante (Fácil continua em 1; espinho/lava/ar em 1). Fragmentos de coração: 6 por vida (eram 4; saves antigos seguem valendo). Robô solta coração com 70% da chance de antes (`CORACAO_DROP`). Revisor: só a onda do chefão, já corrigida.
- **Passo 4 (feito) — recuperação:** desmaiar numa sala de chefão ainda não vencido volta para a porta da MESMA sala, sem perder moedas (a luta agora dura 15–110 s; antes voltava da casinha e perdia 1/4 das moedas). Fora de chefão nada mudou (casinha, sacola, ajudinha no 3º desmaio). Teste novo na fumaça.
- **Passo 6 (feito) — golpes novos dos chefões:** `GOLPES_NOVOS` em config.js (uma tabela: o que cada chefão aprende na fúria e no frenesi). Dois golpes: `colunas` (3 marcas no chão perto do cachorro, 4 no frenesi; seguem na 1ª metade do aviso, travam na 2ª, enchem de vermelho e viram pilares) e `anel` (aro que cresce e depois 8 tiros em círculo, 12 no frenesi). Aviso de 0,9 s (`AVISO_GOLPE_NOVO`), a vida dos chefões não mudou. Guardiões não aprendem. Testes: fumaça confere que nada sai antes de 0,75 s e que sai até 1 s; equilíbrio confere a tabela. Visto no Firefox (lenhador).
- **Passo 7 (feito) — 4 robôs novos + arte do Codex:** um robô novo em cada mundo que só tinha 4 tipos, com golpe próprio e aviso: `grilo` (letra J, Floresta: agacha 0,5 s, salta em arco, fica cansado 1,1 s ao pousar), `lancador` (M, Montanha: levanta o braço 0,6 s e joga pedra em arco), `bobina` (W, Cidade: marca o chão e 0,7 s depois cai um raio onde o cachorro estava), `sucateiro` (X, Ferro-velho: arremessa pneu que rola e volta uma vez). Config em `ROBOS` + `LETRA_ROBO_NOVO` (config.js); lógica em inimigos.js; `tools/decorar7.py` trocou 18 robôs comuns pelos novos (sorteio fixo). Arte pedida ao Codex (`tools/gerar_robos_novos_gpt.py`; folhas 4x4 → `tools/montar_grade.py`): `grilo_anim`, `lancador_anim`, `bobina_anim`, `sucateiro_anim` (16 quadros) e 12 efeitos `fx_pilar fx_raio fx_aro fx_bola fx_pedra fx_pneu fx_coroa fx_choque fx_marca fx_impacto fx_aura fx_bolha` (`tools/cortar_efeitos.py`). Os efeitos já aparecem nas colunas/anel dos chefões, nos robôs novos e na coroa/aura do elite; sem o desenho, o código desenha a forma simples. `fx_bolha` ficou guardado, sem uso ainda.
- **Passo 8 (feito) — mais elites:** 8 tipos de elite (`LETRA_ELITE` em config.js): Q capitão (soldado), N blindado (escudo) e novos F grilo (2 saltos seguidos), A lançador (3 pedras), O bobina (3 raios), Z sucateiro (2 pneus, um para cada lado), K bruto (soco mais seguido), Y rolo (rola mais, descansa 1,2 s). `tools/decorar8.py`: 27 elites em 70 salas (Floresta 1, Caverna e Montanha 2, os outros 3; nunca na 1ª sala do mundo). Elite bate com 2 corações (não soma o bônus de dano do mundo). Testes: fumaça confere cada elite (vida, dano e o golpe a mais), equilíbrio confere pelo menos 1 por mundo e nenhum na 1ª sala. Letras de A a Z do mapa acabaram (todas usadas): novos tipos de robô vão precisar de outro sistema (ex.: dois caracteres ou um campo na sala).

## Lote 31 — mundos refeitos (tools/decorar9.py)
- Vulcão: mais lava (29 -> 63 quadradinhos, poças no chão e buracos nas plataformas). Deserto: areia por cima do chão (25 -> 79). Montanha: gelo (0 -> 172); a Torre perdeu o gelo.
- Vento só nas linhas de cima da sala (`vento.altoAte`), em todos os mundos menos caverna, chefões, secretas e salas de passagem.
- Plataformas de cima ganham robôs (+37) e drones no ar (+14), para não dar para passar só pulando por cima.
- Salas de chefão sem andaimes (243 blocos tirados). O buraco do teto das Ruínas Altas para Copas foi fechado (só se chegava por andaimes).
- Testes novos em `testes/validar_mundo.mjs` (terreno por mundo, arena limpa, vento com altoAte).

## Lote 32 — desenhos novos do cenário (Codex) + aviso do iPhone na entrada
- `tools/gerar_cenario_gpt.py` pediu 2 folhas ao Codex; `tools/cortar_cenario.py` corta em `assets/novos/cenario/cen_*.png` (24 desenhos) e `processar_arte.py` converte.
- Blocos: pedra, grama, gelo, parede rachada, bloco fraco, esteira, mola, chão que cai, portão, interruptor, espinho fixo e espinho de ritmo. Também tocha e serra (em `src/mapa.js`; se faltar o desenho, volta ao desenho antigo do código).
- Tiros: do chefão (escolhe vermelho/verde/azul/laranja pela cor do golpe), da torreta, do soldado, bomba do drone e onda de choque (`src/inimigos.js`, `tiroComp`).
- Sem uso ainda: `cen_porta`, `cen_passagem`, `cen_bola_lava`, `cen_moeda`.
- Abertura: caixa amarela "Está no iPhone?" com os 3 passos (só aparece no Safari do iPhone, fora do app instalado).

## Lote 33 — chefões diferentes e pisão controlado
- Cada chefão tem um golpe de assinatura (`ataques.assin` em CHEFES; código no bloco "GOLPES DE ASSINATURA" de `src/inimigos.js`): lenhador = machado que vai e volta; bruto = pedras do teto; zepelim = mergulho; aranha = teia (poças que atrasam); cérebro = laser baixo (pule) e alto no frenesi (abaixe); guindaste = ímã que puxa (dash escapa); escorpião = some e sai onde você estava; golem = bolas de lava e fogo no chão; general = bombardeio em fileira; rei = sorteia um deles. Todos avisam 0,9 s. Tiros em leque repetidos foram tirados de vários chefões.
- Pisão no chefão: `DANO_PISAO_CHEFAO` = 0,34; 2 pisões em 4 s levantam espinhos nas costas por 3,2 s (pisar machuca). `testes/equilibrio.mjs` confere que só pular leva pelo menos 3x mais tempo que morder.
- Revisor: marcas respeitam a largura do chefão (não trava na parede), guias do laser somem se o chefão morrer, o ímã para na morte, chefão escondido não soca, pisão não conta nos "3 golpes seguidos".

## Lote 34 — jogos salvos, areia no chão, peixes-robô, poses dos golpes dos chefões
- **Cadernos**: 3 jogos salvos na tela de escolha (o 1º é o save antigo), "Código do jogo" (texto RANDIAR1:… para levar o save a outro aparelho/Safari→app), botões "Salvar agora" e "Trocar de jogo" no menu. Código em `src/cadernos.js` e `src/estado.js`.
- **Areia** agora é chão (linha do chão, `a` está em SOLIDOS; deixa lento quem pisa). Água desenhada atrás do chão.
- **Peixe-robô** (letra `p` dentro da água; `src/inimigos.js` tipo `peixe`): nada só em água, persegue o cachorro que nada. Desenhos feitos pelo Codex (`peixe_anim`).
- **Poses dos golpes de assinatura** (`chefe_golpe_<nome>`, 4 quadros, Codex): trocam o desenho do chefão durante o golpe. Carregam junto com o chefão (`carregarChefe`).

## Lote 35 — Sala de Testes (etapa 1)
Botão "🧪 Sala de Testes" em Opções abre o modo `?preview` (todos os poderes, sem salvar, **sem dano**). Lá dentro o botão vira "Sair" e aparece um painel "Ir para:" com todas as salas (👑 = tem chefão). Próximas etapas: salão-museu (pisos, armadilhas, robôs lado a lado) e chefão de treino com botão de golpes.
