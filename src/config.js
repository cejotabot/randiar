// ============================================================
// CONFIG: todos os números e tabelas do jogo ficam aqui.
// Quer deixar o jogo mais fácil ou mais difícil? Mexa neste arquivo.
// ============================================================

export const ALTURA = 360; // altura da "tela" do jogo
// A largura se adapta ao formato da tela do aparelho, para o jogo ocupar tudo sem faixas pretas.
// Usa o tamanho da TELA (não da janela), assim já fica certo quando entrar em tela cheia.
const formato = Math.max(screen.width, screen.height) / Math.min(screen.width, screen.height);
export const LARGURA = Math.round(Math.min(Math.max(ALTURA * formato, 480), 900));

export const T = 32;            // tamanho de cada quadradinho do mapa
export const VEL = 160;         // velocidade de andar
export const FORCA_PULO = 560;
export const COYOTE = 0.1;      // tempo (s) que ainda dá para pular depois de sair da beirada
export const BUFFER_PULO = 0.12; // tempo (s) que o pulo "fica guardado" se apertar um pouco antes de pousar
export const DASH_VEL = 520, DASH_DUR = 0.2, DASH_ESPERA = 0.5;
export const DESLIZE_VEL = 230, DESLIZE_DUR = 0.45;
export const CAIXA_W = 28, CAIXA_H = 36, CAIXA_BAIXO = 20; // corpo do cachorro (em pé e escorregando)
export const VIDA_INICIAL = 5;
export const FOME_POR_GOLPE = 20, FOME_SUPER = 40; // a super mordida gasta 40 da barra
export const SUPER_SEGURAR = 0.5; // quanto tempo (s) segurar MORDE para carregar a super mordida
export const DOENCA_DURACAO = 20;     // segundos que uma doença dura
export const PRECOS = { racao: 8, vacina: 12, carne: 25, superRacao: 20, energia: 10, escudo: 15, ima: 12 };
// ---------- AMULETOS ----------
// Comprados uma vez na loja; dá para equipar só MAX_AMULETOS ao mesmo tempo (menu > Itens).
export const MAX_AMULETOS = 2;
export const AMULETOS = {
  coleira: { emoji: "📿", nome: "Coleira da Sorte", desc: "Os robôs soltam 50% mais moedas.", preco: 40 },
  bandana: { emoji: "🎀", nome: "Bandana Veloz", desc: "Você corre um pouco mais.", preco: 45 },
  botinhas: { emoji: "👟", nome: "Botinhas de Mola", desc: "Você pula um pouco mais alto.", preco: 50 },
  medalha: { emoji: "🏅", nome: "Medalha Valente", desc: "A primeira pancada de cada sala não machuca.", preco: 60 },
};
// ---------- MELHORIAS DE PODER E OSSO NA LOJA ----------
// Compra única. `requer` = só aparece depois de ganhar esse poder.
export const MELHORIAS = {
  dashLongo: { emoji: "💨", nome: "Dash longo", desc: "A arrancada vai 35% mais longe.", preco: 60, requer: "dash" },
  superForte: { emoji: "💥", nome: "Super mordida forte", desc: "A super mordida causa 4x de dano (em vez de 3x).", preco: 80, requer: "superMordida" },
  mordidaRapida: { emoji: "⚡", nome: "Mordida rápida", desc: "Dá mordidas 15% mais depressa.", preco: 50, requer: null },
};
export const OSSO_LOJA_PRECO = 120; // osso dourado (+1 de vida) à venda, só 1 vez
export const ESCUDO_DUR = 10;   // segundos sem levar dano (item "escudo")
export const IMA_DUR = 25;      // segundos em que as moedas vêm de longe (item "ímã")

// ---------- DIFICULDADE ----------
// danoMax = o máximo de vidas que um golpe tira (0 = não machuca), danoExtra = vidas a mais por golpe,
// invencivel = segundos sem levar dano depois de um golpe.
export const DIFICULDADES = {
  treino: { nome: "Treino (sem dano)", danoMax: 0, danoExtra: 0, invencivel: 1 },
  facil: { nome: "Fácil", danoMax: 1, danoExtra: 0, invencivel: 1.6 },
  normal: { nome: "Normal", danoMax: 99, danoExtra: 0, invencivel: 1 },
  dificil: { nome: "Cão de aço (difícil)", danoMax: 99, danoExtra: 1, invencivel: 0.8 },
};
export const ORDEM_DIFICULDADE = ["facil", "normal", "dificil", "treino"];

// ---------- PERSONAGENS ----------
// Os 3 cachorros que as crianças escolhem na tela inicial. As imagens têm 128 de altura.
export const PERSONAGENS = ["rottweiler", "beagle", "pastor"];
// Folhas de animação dos cachorros (assets/characters/<nome>_anim.png): 15 quadros lado a lado.
// Quadros: 0-1 parado, 2-7 andando, 8 caindo, 9 pulando, 10 agachado, 11-13 mordida, 14 dano.
export const ANIM_CAO = { quadros: 15, escala: 0.34 }; // escala: tamanho do desenho dentro do jogo
export const ANIMACOES_CAO = {
  parado: { from: 0, to: 1, loop: true, speed: 2.5 },
  andar: { from: 2, to: 7, loop: true, speed: 14 },
  queda: { from: 8, to: 8 },
  pulo: { from: 9, to: 9 },
  agachar: { from: 10, to: 10 },
  mordida: { from: 11, to: 13, speed: 16 },
  dano: { from: 14, to: 14 },
};
// O jeito de cada cachorro (multiplicadores; 1 = igual aos outros).
//   dano = dano extra da mordida, espera = tempo entre mordidas, alcance = tamanho da mordida,
//   puloK = força do pulo, velK = velocidade de andar, superK = tempo para carregar a super mordida,
//   fomeK = quanta fome cada mordida enche.
// Obs.: velocidade e pulo nunca ficam abaixo de 1, para todas as salas continuarem possíveis com qualquer um.
export const JEITOS = {
  rottweiler: { frase: "Forte: mordida +1, mas morde mais devagar", dano: 1, espera: 1.3, alcance: 1.1, puloK: 1, velK: 1, superK: 1, fomeK: 1 },
  beagle: { frase: "Rápido: corre e pula mais, PLANA segurando PULA no ar", planar: true, dano: 0, espera: 0.85, alcance: 0.8, puloK: 1.06, velK: 1.12, superK: 1, fomeK: 1 },
  pastor: { frase: "Equilibrado: super mordida carrega rápido", dano: 0, espera: 1, alcance: 1, puloK: 1, velK: 1, superK: 0.6, fomeK: 1.3 },
};
export const ARTE_OLHA_ESQUERDA = false; // os desenhos atuais olham para a direita

// ---------- PODERES ----------
// Cada poder é ganho num lugar do mapa (letra I em mundo.js) e libera caminhos novos.
// Enquanto o poder não é ganho, o botão dele não faz nada.
export const PODERES = {
  mordidaAr: { icone: "mordida_pulando", nome: "Mordida no ar", dica: "Morda enquanto pula" },
  puloDuplo: { icone: "pulo_duplo", nome: "Pulo duplo", dica: "Aperte PULA de novo no ar" },
  mordidaCima: { icone: "mordida_cima", nome: "Mordida para cima", dica: "Segure CIMA e morda" },
  mordidaBaixo: { icone: "mordida_baixo", nome: "Mordida para baixo", dica: "No ar, segure BAIXO e morda: quica nos inimigos e espinhos" },
  dash: { icone: "dash", nome: "Dash", dica: "Aperte o botão redondo para dar uma arrancada" },
  escorregada: { icone: "escorregada", nome: "Escorregada", dica: "Segure BAIXO e ande no chão para escorregar por túneis baixos" },
  superMordida: { icone: "super_mordida", nome: "Super mordida", dica: "Segure MORDE e solte (gasta fome). Quebra paredes rachadas" },
};

// ---------- ROBÔS INIMIGOS ----------
//  alt = altura do desenho, caixa = [largura, altura] do corpo que bate nas coisas,
//  vel = velocidade, vida = golpes para derrotar, dano = vidas que tira ao encostar,
//  moedas = quantas moedas solta (quanto mais difícil, mais moedas),
//  coracao = chance (0 a 1) de soltar um coração de cura
export const ROBOS = {
  sentinela: { alt: 34, caixa: [38, 24], vel: 70, vida: 1, dano: 1, moedas: 2, coracao: 0.05 },  // rápido, pula, alerta os outros
  soldado: { alt: 44, caixa: [22, 40], vel: 45, vida: 2, dano: 1, moedas: 4, coracao: 0.12 },    // atira de longe
  bruto: { alt: 60, caixa: [46, 56], vel: 25, vida: 5, dano: 1, moedas: 12, coracao: 0.3 },      // lento, resistente, dá soco
  // O chefão usa o desenho do bruto, bem maior e roxo. É só trocar `imagem` quando as crianças desenharem o dele!
  chefe: { alt: 120, caixa: [70, 104], vel: 40, vida: 15, dano: 1, moedas: 60, coracao: 0, imagem: "bruto", cor: [200, 140, 255] },
};

// ---------- REGIÕES (cores e fundos) ----------
export const ESTILOS = {
  floresta: { fundo: "fundo-floresta", pedra: [96, 84, 58], grama: [96, 170, 60], escuro: 0.15 },
  montanha: { fundo: "fundo-montanha", pedra: [112, 102, 108], grama: [96, 160, 64], escuro: 0.1 },
  caverna: { fundo: "fundo-caverna", pedra: [72, 56, 92], grama: [150, 110, 200], escuro: 0.3 },
};

// Doenças causadas por alguns robôs
export const DOENCAS = {
  ferrugem: "Ferrugem: você anda devagar",
  pane: "Pane elétrica: você trava de vez em quando",
  virus: "Vírus: os comandos de lado ficam invertidos",
};
