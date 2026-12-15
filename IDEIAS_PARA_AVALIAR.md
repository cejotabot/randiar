# 🐶 Jogo dos Moleques — Ideias para avaliar com os meninos

Este arquivo é para **ler junto com os meninos** e decidir o que vem a seguir.
Em cada ideia tem uma caixinha: marquem **[x]** nas que querem, e **[?]** nas que ficaram em dúvida.
Depois é só me mostrar o arquivo marcado que eu transformo no plano de trabalho.

Legenda de tamanho: 🟢 pequeno (uma noite) · 🟡 médio (alguns dias) · 🔴 grande (semanas)
Legenda de desenho: 🎨 precisa de desenho novo · ⚙️ só código

> Importante: eu ainda **não consegui jogar no celular**. Tudo foi testado por simulação.
> O primeiro passo de qualquer plano é **jogar e anotar o que ficou estranho** (veja a parte 1).

---

## 0. Como está o jogo hoje (resumo)

- 3 cachorros: **Rottweiler, Beagle e Pastor**, com animação (parado, andando, pulo, queda, agachar, mordida, dano).
- **Mordida** no lugar da faca: normal, no ar, para cima, para baixo (quica) e **super mordida** (segurar e soltar).
- **7 poderes** conquistados no mapa: pulo duplo, dash, escorregada, mordida no ar, mordida para cima, mordida para baixo, super mordida.
- **12 salas** ligadas (floresta → montanha → caverna) com saídas para os 4 lados, mapa no menu, **casinhas** (salvam e curam) e a **loja do gato**.
- **Robôs:** sentinela, soldado, bruto e **1 chefão**. As moedas só caem dos robôs. Às vezes cai um coração.
- **Itens:** ração, vacina (cura doenças dos robôs), carne (mordida mais forte), osso dourado (+1 vida).
- **Doenças:** ferrugem (anda devagar), pane (trava), vírus (comandos invertidos).
- **Controles:** cruz na esquerda; ✕ pula, □ morde, ○ dash, △ item. CIMA perto da casinha/loja entra nela.
- **24 sons** feitos por código, abertura, modo fácil, salva sozinho, funciona sem internet (app instalável).

---

## 1. PRIMEIRO: jogar e ajustar (o mais importante!)

Antes de qualquer coisa nova, joguem uns 20 minutos e respondam:

| Pergunta | Resposta dos meninos |
|---|---|
| O pulo está bom? Muito alto/baixo? | |
| Os botões estão no lugar certo e do tamanho certo? | |
| Os 4 botões da direita estão fáceis de achar sem olhar? | |
| O chefão está fácil, difícil ou do jeito certo? | |
| Alguma sala está injusta (espinho/buraco logo na entrada)? | |
| Ficaram perdidos em algum lugar? Onde? | |
| A animação do cachorro andando combina com a velocidade? | |
| Qual foi a parte mais divertida? | |
| Qual foi a parte mais chata? | |
| O botão de **tela cheia** funciona? Qual aparelho? | |

- [ ] 🟢 ⚙️ Ajustar botões (tamanho, posição, deixar o jogador escolher canhoto/destro)
- [ ] 🟢 ⚙️ Ajustar dificuldade com o que os meninos disserem
- [ ] 🟢 ⚙️ Corrigir qualquer bug que aparecer no celular

---

## 2. Decisões que só os meninos podem tomar

Respondam estas, que mudam o rumo do jogo:

1. **Qual é a história?** (veja a parte 8) Por que os robôs invadiram? Quem é o chefão final?
2. **O jogo é mais de lutar ou de explorar?** (mais robôs e chefões, ou mais segredos e mapa)
3. **Os 3 cachorros são iguais ou diferentes?** (veja a parte 3: cada um com um jeito)
4. **Quantos chefões e cenários queremos?** (hoje: 1 chefão, 3 regiões)
5. **Queremos fases/modos extras?** (desafio de tempo, arena infinita, etc.)
6. **Nome do jogo:** continua "Jogo dos Moleques" ou vamos criar um nome novo? (Ideias: *Cães de Ferro*, *Latidos da Sucata*, *Randiar*...)
7. **Quem é o gato da loja?** Ele tem nome? É amigo ou tem segredo?

---

## 3. Jogabilidade (como o jogo "se sente")

### 3.1 Cada cachorro diferente 🟡 ⚙️
Hoje os 3 são iguais. Ideia: cada um tem um ponto forte.

- [ ] **Rottweiler (forte):** mordida mais forte, mais vida, mas é um pouco mais lento.
- [ ] **Beagle (rápido):** corre mais, pula mais alto, mas morde mais fraco. Faro: **vê itens escondidos** brilhando de longe.
- [ ] **Pastor (equilibrado):** bom em tudo; a super mordida carrega mais rápido; late e **assusta** robôs pequenos.
- [ ] Cada cachorro com um **poder inicial só dele** (ex.: o Beagle já começa com farejar).

### 3.2 Combate mais divertido 🟡 ⚙️
- [ ] **Combo de mordidas:** 3 mordidas seguidas, a 3ª é mais forte e empurra o robô longe.
- [ ] **Defesa/esquiva:** botão (ou toque duplo) para "rolar" e desviar de ataques.
- [ ] **Contra-ataque:** morder no instante certo do soco do bruto deixa ele tonto.
- [ ] **Robôs tonteiam:** depois de levar muitos golpes ficam atordoados por 2 segundos (chance de dar a super mordida).
- [ ] **Pausinha no impacto** (a tela "segura" um instante quando a mordida acerta) — dá sensação de força.
- [ ] **Números de dano** voando na tela (opcional, pode desligar).
- [ ] **Medidor de combo** no canto: quanto mais seguido, mais moedas.
- [ ] **Mordida carregada** com 3 níveis (fraca, média, super).

### 3.3 Movimento 🟡 ⚙️
- [ ] **Pular na parede** (agarrar e subir paredes) — poder novo.
- [ ] **Planar** com as orelhas (Beagle!) caindo devagar.
- [ ] **Cavar** no chão para achar ossos e passar por baixo de paredes.
- [ ] **Nadar/mergulhar** em salas com água.
- [ ] **Gancho/corda** para balançar sobre buracos.
- [ ] **Escalar** cipós e correntes.
- [ ] **Rolar** pelo chão (tipo bolinha) para passar em túneis curtos.
- [ ] **Superfícies diferentes:** gelo (escorrega), lama (lento), esteira (empurra), plataforma que cai.

### 3.4 Perigos do cenário 🟡 ⚙️
- [ ] **Plataformas móveis** (sobem/descem/vão e voltam).
- [ ] **Portas com botão/alavanca** (pisar ou morder o botão abre a porta).
- [ ] **Blocos que quebram** com a mordida (não só a super).
- [ ] **Ventiladores** que empurram o cachorro (e o ajudam a subir).
- [ ] **Raios laser** que ligam e desligam em ritmo.
- [ ] **Esteiras rolantes** e **prensas** na fábrica.
- [ ] **Escuridão** na caverna: só vê perto (com lanterna/vagalumes como item).
- [ ] **Chuva/neblina/vento** de efeito visual.

### 3.5 Vida e dificuldade 🟢 ⚙️
- [ ] **Escolher dificuldade** no começo (Fácil / Normal / Difícil / "Cão de aço").
- [ ] **Perder moedas ao desmaiar** (e poder recuperar no lugar onde caiu) — opcional, só no Difícil.
- [ ] **Ajuda automática:** se morrer muito na mesma sala, o jogo oferece mais vida ou dica.
- [ ] **Modo sem dano** só para treinar/explorar.

---

## 4. Poderes (novos e melhores)

Hoje: pulo duplo, dash, escorregada, mordida no ar/cima/baixo, super mordida.

### 4.1 Poderes novos
- [ ] 🟡 **Pulo na parede** (ver 3.3)
- [ ] 🟡 **Latido sônico:** um latido que empurra robôs, quebra vidros e abre certas portas.
- [ ] 🟡 **Faro:** mostra o caminho dos segredos e ossos por alguns segundos.
- [ ] 🟡 **Cavar:** entra no chão e sai em outro ponto próximo.
- [ ] 🟡 **Bola de pelo (rolar):** vira bolinha e ataca rolando.
- [ ] 🔴 **Eletricidade:** carregar uma pilha para ligar máquinas e dar choque.
- [ ] 🟡 **Fogo/Gelo na mordida:** mordida elétrica, de fogo ou de gelo (cada robô fraco a um).
- [ ] 🟡 **Escudo de pelo:** protege de 1 golpe a cada 20 segundos.
- [ ] 🟡 **Tempo lento:** os robôs ficam em câmera lenta por 3 segundos (gasta fome).
- [ ] 🔴 **Chamar amigo:** um bichinho companheiro (passarinho/gatinho) que ajuda a pegar itens ou distrai robôs.

### 4.2 Melhorar os poderes que já existem
- [ ] 🟢 **Dash no ar** em qualquer direção (cima/baixo/diagonal).
- [ ] 🟢 **Super mordida mais útil no combate** (hoje serve mais para as paredes rachadas).
- [ ] 🟢 **Pulo duplo "bonito"** com efeito de nuvenzinha.
- [ ] 🟡 **Níveis dos poderes:** gastando ossos/moedas, o dash fica mais longo, a super mordida mais forte, etc.
- [ ] 🟡 **Obrigar cada poder em pelo menos um lugar:** hoje mordida no ar/cima/baixo e escorregada não são obrigatórias em nenhum caminho. Criar salas que só passam com elas.

---

## 5. Itens, loja e economia

### 5.1 Itens de uso
Hoje: ração (+2 vida), vacina, carne.
- [ ] 🟢 **Super ração** (cura tudo) mais cara.
- [ ] 🟢 **Água/Poção de energia:** enche a barra de fome (super mordida).
- [ ] 🟢 **Bomba de osso:** arremessa e explode (quebra paredes fracas e machuca robôs).
- [ ] 🟢 **Isca:** atrai robôs para longe.
- [ ] 🟢 **Escudo temporário** (10 segundos sem dano).
- [ ] 🟢 **Ímã de moedas** (suga as moedas da sala toda).
- [ ] 🟢 **Lanterna** para as cavernas escuras.
- [ ] 🟡 **Mapa do tesouro:** mostra onde tem segredo na região.

### 5.2 Amuletos e equipamentos 🟡 ⚙️🎨
Você equipa alguns e eles dão vantagens. Ideia: coleira, bandana, botinhas, medalhinha.
- [ ] **Coleira da Sorte:** mais moedas dos robôs.
- [ ] **Bandana Veloz:** corre um pouco mais.
- [ ] **Medalha Valente:** a primeira pancada de cada sala não machuca.
- [ ] **Botinhas de Mola:** pulo mais alto.
- [ ] **Colar de Ímã:** moedas vêm sozinhas de mais longe.
- [ ] **Capinha de chuva** (imune a gosma/água).
- [ ] Limite de **2–3 amuletos equipados** ao mesmo tempo (aí precisa escolher!).
- [ ] **Roupinhas só de enfeite** (chapéu, óculos) para personalizar cada cachorro. 🎨

### 5.3 Loja e dinheiro 🟡
- [ ] **Mais lojas** pelo mapa (hoje só vila e santuário), com **produtos diferentes** em cada uma.
- [ ] **Produtos que mudam** a cada visita (ou depois de derrotar chefão).
- [ ] **Vender** itens e coisas que acha.
- [ ] **Conversar com o gato:** ele conta histórias e dá dicas (e às vezes um desconto).
- [ ] **Ossos dourados** comprados em troca de muitas moedas (+1 vida), só 1 vez.
- [ ] **Moeda rara** que só os chefões soltam, para comprar amuletos.
- [ ] **Cofre** na casinha: guardar moedas para não perder ao desmaiar.

### 5.4 Colecionáveis 🟡
- [ ] **Ossos dourados** escondidos (+1 vida) — meta: encontrar todos.
- [ ] **Fragmentos de coração** (4 fragmentos = +1 vida) para dar mais trabalho de achar.
- [ ] **Figurinhas/cartas** dos robôs (aparecem num "álbum" depois de derrotar o primeiro de cada tipo).
- [ ] **Latinhas/peças de robô** para trocar por upgrades.
- [ ] **Troféus/conquistas:** "Derrote 50 sentinelas", "Chegue ao fim sem morrer", "Ache todos os ossos".

---

## 6. Inimigos e chefões

### 6.1 Os 6 robôs novos já planejados 🎨 ⚙️
| Robô | Como ataca | O que ensina ao jogador |
|---|---|---|
| **Drone** | voa e solta bombinhas | mordida para cima |
| **Torreta** | fica parada e atira em várias direções | desviar/usar escudos |
| **Rolo** | vira bola e rola no chão | pular na hora certa |
| **Escudo** | só leva dano por trás ou com super mordida | dash por trás |
| **Escavador** | sai do chão de surpresa | prestar atenção no chão |
| **Sujão (tóxico)** | deixa poças de gosma que dão doença | vacina e cuidado |

- [ ] Quero todos os 6   [ ] Só alguns: ______________________________

### 6.2 Mais ideias de robôs 🟡 🎨
- [ ] **Minhoca-robô** que vem do subsolo (cavernas).
- [ ] **Aranha-robô** que anda no teto e solta fios.
- [ ] **Morcego-robô** (cavernas) que mergulha em linha reta.
- [ ] **Robô-bombeiro** que joga água e empurra.
- [ ] **Robô-kamikaze** que corre e explode.
- [ ] **Robô-enfermeiro** que **cura** os outros (derrote ele primeiro!).
- [ ] **Robô invisível** que pisca; só dá para ver por uma lanterna/faro.
- [ ] **Robôs "elite"** (versão dourada, mais forte e que solta mais moedas).
- [ ] **Robô-espelho** que copia os movimentos do cachorro.
- [ ] Robôs que **atacam em grupo** com um líder (derrote o líder e o grupo foge).

### 6.3 Chefões 🔴 🎨
Hoje: 1 chefão (um bruto gigante roxo). Os 3 planejados:
- [ ] **Aranha-Mãe** (caverna): sobe no teto, solta teias e ovos de robôzinhos.
- [ ] **Zepelim de Guerra** (montanha/cidade): voa, joga bombas, precisa de mordida para cima/dash.
- [ ] **Cérebro Central** (fábrica): fica no meio, manda ondas de robôs, vulnerável só em certos momentos.
- [ ] **Bruto-Rei** (chefão final): versão enorme com armadura que vai quebrando.
- [ ] **Chefões em 3 fases** (muda de jeito de atacar quando a vida cai).
- [ ] **Mini-chefes** no meio do caminho (1 por região) que dão um poder ou osso.
- [ ] **Chefão secreto** opcional, muito difícil, com uma recompensa especial.
- [ ] Cada chefão tem **uma música própria** e uma **entrada dramática** (porta que fecha, nome na tela).

---

## 7. Mundo, regiões e salas

### 7.1 Regiões novas 🔴 🎨
Os desenhos novos já chegaram (cenários): **Cidade Devastada**, **Fábrica de Robôs**, **Ferro-velho/Esgoto tóxico**.
- [ ] Criar **cada uma** com 8–12 salas, robôs próprios e chefão.
- [ ] **Ordem sugerida:** Floresta → Montanha → Caverna → Cidade → Fábrica → Ferro-velho → Torre final.
- [ ] Uma **região secreta** (ex.: Jardim dos ossos) só alcançada com todos os poderes.
- [ ] **Região de água/lago** (precisa do poder de nadar).
- [ ] **Região no céu/nuvens** (precisa de planar/pulo na parede).

### 7.2 Estrutura do mapa 🟡 ⚙️
- [ ] **Atalhos:** portas que só abrem do lado de lá e ligam casinhas.
- [ ] **Viagem rápida** entre casinhas já visitadas (um "ônibus"/"túnel").
- [ ] **Mapa melhor:** mostrar portas trancadas, itens que faltam, segredos (depois de comprar um mapa).
- [ ] **Salas secretas** atrás de paredes rachadas.
- [ ] **Salas de desafio** (pular sem errar, ou matar todos os robôs em 30 segundos) que dão ossos/amuletos.
- [ ] **Salas de descanso** com um lago/jardim bonito (só para respirar).
- [ ] **Arena** onde se luta contra ondas de robôs para ganhar moedas.
- [ ] **Placas de aviso** (dicas escritas, tipo "cuidado: espinhos").
- [ ] **Salas que mudam** depois de um evento (ex.: ponte cai depois do chefão).

### 7.3 Quebra-cabeças 🟡 ⚙️
- [ ] Alavancas e botões que abrem portas.
- [ ] Empurrar caixas.
- [ ] Sequência de botões na ordem certa.
- [ ] Carregar uma peça de uma sala até outra.
- [ ] Salas "só de latido" onde o som abre portas.

---

## 8. História e personagens

> Hoje o jogo **não tem história**. Isso é uma ótima oportunidade para os meninos criarem.

Perguntas para inventar juntos:
- Por que os robôs vieram? (Um cientista maluco? Uma máquina que enlouqueceu? Alienígenas?)
- Quem somos? Cães de guarda de uma vila? Um grupo de resgate?
- O que o chefão final quer?
- O que o gato da loja esconde?
- Os 3 cães já se conhecem? São irmãos? Amigos?

Ideias:
- [ ] 🟡 **Cena de abertura curta** (3–4 quadros desenhados) contando o problema.
- [ ] 🟡 **Diálogos** curtos com o gato da loja, um vovô-cachorro, um passarinho que dá dicas.
- [ ] 🟡 **Diário/álbum** com as histórias achadas (papéis espalhados pelo mapa).
- [ ] 🟡 **Finais diferentes** (por exemplo: final normal, final com todos os ossos).
- [ ] 🟢 **Créditos** com o nome dos meninos como criadores. 🎨
- [ ] 🟡 **Personagens que mudam o mapa** quando resgatados (resgatar filhotes presos em jaulas que aparecem na vila).
- [ ] 🔴 **Vila que cresce:** a cada chefão derrotado e filhote resgatado, a vila ganha uma loja/casa nova.

---

## 9. Modos, metas e desafios

- [ ] 🟢 **Contador de tempo** da partida e **placar** na tela final (moedas, ossos, tempo, mortes).
- [ ] 🟡 **Modo "Speedrun"**: terminar o mais rápido possível.
- [ ] 🟡 **Modo "Sem dano":** uma vida só.
- [ ] 🟡 **Arena infinita:** ondas de robôs cada vez mais difíceis, com ranking local.
- [ ] 🟡 **Desafio do dia** (uma sala diferente a cada dia).
- [ ] 🟡 **Missões** do gato: "traga 3 peças de robô" → recompensa.
- [ ] 🟡 **Dois jogadores** no mesmo aparelho (um cachorro cada, tela dividida ou cooperativo). 🔴 se for em dois aparelhos.
- [ ] 🟢 **Nova partida+:** depois de zerar, recomeçar com tudo mas com robôs mais fortes.
- [ ] 🟡 **Conquistas** (lista na parte 5.4).

---

## 10. Arte e animação (o que desenhar)

### 10.1 Já temos ✔
- Os 3 cachorros animados (15 quadros cada), os 3 robôs (imagem parada), 3 cenários novos, ícones dos poderes, itens, efeitos.

### 10.2 Falta (em ordem de prioridade)
1. 🎨 **Animação dos robôs** (sentinela, soldado, bruto): andar (4–6 quadros), atacar (3), levar dano (1), morrer (3–4).
2. 🎨 **O chefão atual com desenho próprio** (hoje é o bruto pintado de roxo) + animação.
3. 🎨 **Cachorros:** quadros de **dash**, **escorregada**, **super mordida (brilhando)**, **mordida para cima/para baixo**, **comemorando** (ao pegar item).
4. 🎨 **Os 6 robôs novos** (parado + andar + atacar + dano).
5. 🎨 **Os 3 chefões novos** + Bruto-Rei.
6. 🎨 **Casinha** e **lojinha do gato** (já existe um desenho; falta ligar) e o **gato** em si (parado + conversando).
7. 🎨 **Plataformas, espinhos, lava, portas, alavancas, caixas** no estilo dos desenhos (hoje são formas simples).
8. 🎨 **Fundos em camadas** (céu, montanhas ao longe, árvores perto) para dar profundidade.
9. 🎨 **HUD bonito:** moldura das vidas (corações/ossinhos), barra de fome em forma de osso, moedas em pata.
10. 🎨 **Tela de título, logo, tela de fim, ilustrações da história.**
11. 🎨 **Ícone do app** e imagem de divulgação.

### 10.3 Dicas para gerar os desenhos (para a IA de imagem)
- Fundo **branco liso** (sem sombra no chão), personagem inteiro, **olhando para a direita**.
- Mesmo tamanho e posição dos **pés** em todos os quadros da mesma animação.
- Estilo único para todo o jogo: **cartoon grosso com contorno preto**, cores fortes (como os cachorros novos).
- Peçam as folhas (quadros lado a lado) numa linha só, com **espaço entre os quadros**.

---

## 11. Sons e música

Hoje: 24 sons de efeito feitos por código (não tem música).
- [ ] 🟡 **Música de fundo por região** (floresta calma, montanha de aventura, caverna misteriosa, fábrica de máquinas).
- [ ] 🟡 **Música de chefão** e **música de vitória**.
- [ ] 🟢 **Sons de passos** (diferentes por chão: grama, pedra, metal).
- [ ] 🟢 **Latidos diferentes** por cachorro (o Rottweiler grave, o Beagle agudo).
- [ ] 🟢 **Sons ambiente** (vento, goteira na caverna, máquinas na fábrica).
- [ ] 🟢 **Volume separado** de música e efeitos no menu.
- [ ] 🟡 **Música gerada por código** (sem arquivo, pesa nada) ou **arquivos curtos** em loop.
- [ ] 🟡 **Voz/efeito falado** do gato ("Bem-vindo!") — pode ser um som engraçado sem palavras.

---

## 12. Controles, tela e acessibilidade

- [ ] 🟢 **Tamanho dos botões** ajustável no menu (pequeno / médio / grande).
- [ ] 🟢 **Trocar lado** dos controles (canhoto).
- [ ] 🟢 **Botões mais transparentes** ou escondíveis.
- [ ] 🟢 **Vibração** configurável.
- [ ] 🟡 **Controle bluetooth/gamepad** (PlayStation/Xbox) funcionando.
- [ ] 🟡 **Mostrar as teclas** na tela quando jogando no computador.
- [ ] 🟢 **Textos maiores** e opção de letras para quem tem dificuldade de leitura.
- [ ] 🟢 **Modo daltonismo** (formas além de cores nos itens e perigos).
- [ ] 🟡 **Tutorial** curto no começo (uma salinha onde ensina cada botão).
- [ ] 🟢 **Botão de tela cheia:** descobrir por que não funcionava em alguns aparelhos.
- [ ] 🟡 **Idiomas** (português e inglês) caso queiram mostrar para amigos de fora.

---

## 13. Qualidade, publicação e "jogo de verdade"

- [ ] 🟢 **Jogar no celular e anotar bugs** (veja parte 1).
- [ ] 🟡 **Testes automáticos em navegador de verdade** (precisa de um computador onde o Chrome funcione para testes).
- [ ] 🟢 **Contador de FPS** (para ver se tem travada em celular fraco).
- [ ] 🟡 **Deixar mais leve** para celulares antigos (menos efeitos se estiver travando).
- [ ] 🟡 **Salvar em vários "slots"** (um save por menino!).
- [ ] 🟡 **Salvar na nuvem** (para continuar em outro aparelho).
- [ ] 🟡 **Loja de apps:** colocar na Play Store/App Store (precisa de conta e empacotar o PWA).
- [ ] 🟢 **Página de divulgação** com vídeo e link para jogar (para mostrar aos amigos).
- [ ] 🟢 **Botão "Compartilhar"** com o link do jogo.
- [ ] 🟡 **Estatísticas anônimas** de onde as pessoas morrem mais (para balancear) — só se concordarem.
- [ ] 🟢 **Organização do código:** já está em pastas (`src/`); manter assim e documentar cada passo.

---

## 14. Roteiro sugerido (marcos)

### Marco 1 — "Jogo redondinho" (1–2 semanas)
Objetivo: o que já existe ficar **gostoso de jogar** no celular.
- Jogar e ajustar (parte 1) · tutorial curto · animação dos 3 robôs · casinha/loja/gato em desenho
- Diferenciar os 3 cachorros (3.1) · obrigar cada poder em algum lugar (4.2) · HUD bonito · música em 1 região
- Contador de tempo e placar final

### Marco 2 — "Mais mundo" (2–4 semanas)
- **Região nova #1:** Cidade Devastada (8–10 salas) · 2 robôs novos (drone e torreta) · 1 chefão novo (Zepelim)
- Poder novo (pulo na parede) · amuletos (3 a 5) · mais lojas · viagem rápida entre casinhas
- Álbum de robôs e conquistas

### Marco 3 — "Fábrica e segredos" (4–8 semanas)
- **Região nova #2:** Fábrica (esteiras, prensas, lasers) · robôs rolo e escudo · chefão Cérebro Central
- Quebra-cabeças (alavancas/caixas) · mini-chefes · salas de desafio · missões do gato
- Música para todas as regiões

### Marco 4 — "História e final" (4–8 semanas)
- **Região nova #3:** Ferro-velho/Esgoto · robôs escavador e sujão · chefão Aranha-Mãe
- Torre final + Bruto-Rei · cenas de história e finais · créditos com o nome dos meninos
- Modo difícil / nova partida+

### Marco 5 — "Lançamento" (2–4 semanas)
- Testes em vários celulares · dois jogadores (se der) · idiomas · página de divulgação · Play Store

> Os tempos são **estimativas**; dependem de quanto desenho (🎨) os meninos conseguirem pedir à IA e de quantas horas por semana vamos trabalhar.

---

## 15. Minha sugestão (se tiverem que escolher poucas coisas)

As 10 ideias de **maior retorno** (mais diversão pelo menor esforço):
1. 🟢 Jogar no celular e ajustar controles/dificuldade
2. 🟢 Tutorial curtinho no começo
3. 🟡 Cada cachorro com um jeito diferente
4. 🟡 Animação dos robôs (andar, atacar, morrer)
5. 🟡 Obrigar cada poder em algum caminho + 3 ou 4 salas secretas
6. 🟢 Música de fundo (nem que seja só uma região)
7. 🟡 Mais lojas + amuletos
8. 🟡 Primeira região nova (Cidade Devastada) com 2 robôs e 1 chefão
9. 🟢 Placar final com tempo e ossos
10. 🟡 História curtinha + o gato falando

---

## 16. Folha de votação (resuma aqui)

Cada menino marca as **5 ideias favoritas** de todo o arquivo:

| Menino | 1ª | 2ª | 3ª | 4ª | 5ª |
|---|---|---|---|---|---|
| _______ | | | | | |
| _______ | | | | | |
| _______ | | | | | |

**Ideias novas dos meninos** (escrevam aqui as que não estão neste arquivo!):

- 
- 
- 
- 
