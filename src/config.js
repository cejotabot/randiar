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
export const PRECOS = { racao: 8, vacina: 12, carne: 25 };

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
