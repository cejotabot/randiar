// ============================================================
// CONFIG: todos os números e tabelas do jogo ficam aqui.
// Quer deixar o jogo mais fácil ou mais difícil? Mexa neste arquivo.
// ============================================================

import { ARTE } from "./arte.js"; // lista dos desenhos novos que já existem (gerada por tools/processar_arte.py)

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
export const VIDAS_FASES = 5;   // vidas do modo Fases (acabaram: volta ao mapa e ganha 5 de novo)
export const KIT_FASES = ["mordidaAr", "puloDuplo", "mordidaCima"];   // poderes que o modo Fases já dá no começo (os outros vêm dos chefões)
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
// ---------- ANIMAÇÕES DAS FOLHAS NOVAS (veja ARTE_PARA_CRIAR.md: a ORDEM dos quadros é esta) ----------
// Robôs: 16 quadros. 0-1 parado, 2-7 andar, 8-10 atacar, 11 dano, 12-15 morrer.
export const ANIM_ROBO = {
  parado: { from: 0, to: 1, loop: true, speed: 3 },
  andar: { from: 2, to: 7, loop: true, speed: 10 },
  atacar: { from: 8, to: 10, speed: 9 },
  dano: { from: 11, to: 11 },
  morrer: { from: 12, to: 15, speed: 9 },
};
// quadros extras de alguns robôs (depois dos 16)
export const ANIM_ROBO_EXTRA = {
  rolo_anim: { bola: { from: 16, to: 16 } },
  escudo_anim: { bloqueio: { from: 16, to: 16 }, costas: { from: 17, to: 17 } },
  escavador_anim: { surgir: { from: 16, to: 19, speed: 8 } },
};
// Chefões: 25 quadros. 0-1 parado, 2-7 mover, 8-11 ataque 1, 12-15 ataque 2, 16 dano, 17-18 furioso, 19-24 derrota.
export const ANIM_CHEFE = {
  parado: { from: 0, to: 1, loop: true, speed: 3 },
  andar: { from: 2, to: 7, loop: true, speed: 8 },
  atacar: { from: 8, to: 11, speed: 9 },
  atacar2: { from: 12, to: 15, speed: 9 },
  dano: { from: 16, to: 16 },
  furioso: { from: 17, to: 18, loop: true, speed: 8 },
  morrer: { from: 19, to: 24, speed: 8 },
};
// Cachorros, folha 2 (assets/arte/<nome>_anim2.png): 23 quadros.
export const ANIM_CAO2 = {
  dash: { from: 0, to: 1, loop: true, speed: 12 },
  escorregada: { from: 2, to: 3, loop: true, speed: 10 },
  carregando: { from: 4, to: 5, loop: true, speed: 12 },
  super: { from: 6, to: 8, speed: 14 },
  cima: { from: 9, to: 11, speed: 14 },
  baixo: { from: 12, to: 14, speed: 14 },
  comemorar: { from: 15, to: 18, loop: true, speed: 10 },
  puloDuplo: { from: 19, to: 20, speed: 12 },
  desmaiado: { from: 21, to: 22, speed: 4 },
};
export const ANIM_GATO = { parado: { from: 0, to: 1, loop: true, speed: 2 }, falando: { from: 2, to: 4, loop: true, speed: 8 } };
// Devolve as animações de uma folha pelo nome do arquivo (sem extensão). Folhas "comuns": todos os quadros em ciclo.
export function animacoesDe(nome, quadros) {
  if (nome.endsWith("_anim2")) return ANIM_CAO2;
  if (nome.startsWith("chefe_golpe_")) return { todos: { from: 0, to: 3, loop: false, speed: 1 } }; // (4 poses do golpe de assinatura; o quadro é escolhido pelo código)
  if (nome.startsWith("chefe_")) return ANIM_CHEFE;
  if (nome === "gato_anim") return ANIM_GATO;
  if (["sentinela", "soldado", "bruto", "drone", "torreta", "rolo", "escudo", "escavador", "sujao", "grilo", "peixe", "lancador", "bobina", "sucateiro"].some((r) => nome === r + "_anim")) {
    return { ...ANIM_ROBO, ...(ANIM_ROBO_EXTRA[nome] || {}) };
  }
  return { todos: { from: 0, to: Math.max(0, quadros - 1), loop: true, speed: 8 } };
}
// tamanho do desenho novo na tela (px do jogo) para ícones soltos de itens
export const ARTE_ITEM = {
  superRacao: "item_super_racao", energia: "item_agua_energia", escudo: "item_escudo", ima: "item_ima",
  coleira: "amuleto_coleira", bandana: "amuleto_bandana", botinhas: "amuleto_botinhas", medalha: "amuleto_medalha",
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
  paredeGarra: { icone: "garra", nome: "Garras de parede", dica: "Encostado na parede no ar, aperte PULA para pular dela (segure para a parede para escorregar devagar)" },
  folego: { icone: "folego", nome: "Fôlego", dica: "Você aguenta muito mais tempo debaixo d'água" },
  lampiao: { icone: "lampiao", nome: "Lampião", dica: "Ilumina bem mais nos lugares escuros" },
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
  // Base de todos os chefões (cada chefão muda o que quiser em CHEFES, logo abaixo)
  chefe: { alt: 120, caixa: [70, 104], vel: 40, vida: 15, dano: 1, moedas: 60, coracao: 0, imagem: "bruto", cor: [200, 140, 255], folha: "chefe_bruto_anim" },

  // ----- robôs novos (usam o desenho de outro robô, pintado, até chegarem os desenhos deles) -----
  // letra no mapa: D drone, T torreta, R rolo, P escudo, G escavador, U sujão
  drone: { alt: 40, caixa: [36, 28], vel: 60, vida: 2, dano: 1, moedas: 5, coracao: 0.1, imagem: "sentinela", cor: [120, 180, 255] },      // voa e solta bombinhas
  torreta: { alt: 40, caixa: [34, 32], vel: 0, vida: 3, dano: 1, moedas: 6, coracao: 0.1, imagem: "soldado", cor: [170, 170, 190] },      // parada, atira em leque
  rolo: { alt: 34, caixa: [34, 30], vel: 40, vida: 2, dano: 1, moedas: 5, coracao: 0.1, imagem: "sentinela", cor: [255, 170, 60] },       // vira bola e rola
  escudo: { alt: 48, caixa: [26, 44], vel: 40, vida: 3, dano: 1, moedas: 8, coracao: 0.15, imagem: "soldado", cor: [120, 200, 120] },     // escudo na frente: ataque por trás ou super mordida
  escavador: { alt: 40, caixa: [34, 30], vel: 50, vida: 3, dano: 1, moedas: 7, coracao: 0.1, imagem: "bruto", cor: [190, 140, 90] },       // sai do chão de surpresa
  sujao: { alt: 46, caixa: [28, 42], vel: 35, vida: 3, dano: 1, moedas: 7, coracao: 0.1, imagem: "soldado", cor: [150, 220, 80] },        // deixa poças de gosma (ferrugem)
  // ----- robôs novos dos 4 mundos que só tinham 4 tipos (letra no mapa: J grilo, M lançador, W bobina, X sucateiro) -----
  peixe: { alt: 40, caixa: [38, 24], vel: 55, vida: 2, dano: 1, moedas: 4, coracao: 0.1, imagem: "sentinela", cor: [90, 140, 210] },          // Peixe-robô: só nada dentro d'água (letra p no mapa); persegue o cachorro que nada
  grilo: { alt: 36, caixa: [30, 26], vel: 35, vida: 3, dano: 1, moedas: 6, coracao: 0.1, imagem: "sentinela", cor: [140, 230, 90] },        // Floresta: agacha, salta em arco e fica cansado ao pousar
  lancador: { alt: 52, caixa: [34, 46], vel: 18, vida: 4, dano: 1, moedas: 9, coracao: 0.15, imagem: "bruto", cor: [150, 175, 215] },      // Montanha: joga pedras em arco (avisa levantando o braço)
  bobina: { alt: 50, caixa: [26, 46], vel: 0, vida: 4, dano: 1, moedas: 9, coracao: 0.15, imagem: "soldado", cor: [110, 190, 255] },       // Cidade: parada; marca o chão e cai um raio onde o cachorro estava
  sucateiro: { alt: 48, caixa: [30, 44], vel: 28, vida: 4, dano: 1, moedas: 9, coracao: 0.15, imagem: "bruto", cor: [205, 140, 90] },     // Ferro-velho: arremessa pneus que rolam pelo chão (pule!)
};
export const LETRA_ROBO_NOVO = { J: "grilo", M: "lancador", W: "bobina", X: "sucateiro" };

// GOLPES NOVOS DOS CHEFÕES (uma tabela só): o que cada chefão aprende na FÚRIA (metade da vida) e no FRENESI (último terço).
//   colunas = 3 marcas no chão perto do cachorro enchem de vermelho e viram pilares (4 no frenesi): ande para fora da marca
//   anel    = explosão de tiros em todas as direções (8; 12 no frenesi): fique entre dois tiros ou pule
// O aviso dura AVISO_GOLPE_NOVO segundos e o vermelho enche EXATAMENTE até o quadro do golpe. A vida do chefão não muda.
export const AVISO_GOLPE_NOVO = 0.9;
export const GOLPES_NOVOS = {
  lenhador: { furia: ["colunas"], frenesi: ["anel"] },
  bruto: { furia: ["anel"], frenesi: ["colunas"] },
  zepelim: { furia: ["anel"], frenesi: ["colunas"] },
  aranha: { furia: ["colunas"], frenesi: ["anel"] },
  cerebro: { furia: ["anel"], frenesi: ["colunas"] },
  guindaste: { furia: ["colunas"], frenesi: ["anel"] },
  escorpiao: { furia: ["anel"], frenesi: ["colunas"] },
  golem: { furia: ["colunas"], frenesi: ["anel"] },
  general: { furia: ["anel", "colunas"], frenesi: [] },
  rei: { furia: ["colunas"], frenesi: ["anel"] },
};

// Os robôs comuns ficam mais resistentes a cada mundo (a vida do ROBOS vale para a Floresta). O bruto nunca passa de ×2.
// (os mundos seguem a ordem do jogo; testes/equilibrio.mjs confere que os números só sobem)
export const ESCALA_MUNDO = { floresta: 1, caverna: 1.2, montanha: 1.4, cidade: 1.6, fabrica: 1.8, ferrovelho: 2, deserto: 2.2, vulcao: 2.4, base: 2.6, torre: 3, cripta: 3 };
// Dano a mais que os robôs e os chefões dão em cada mundo (espinho, lava e falta de ar continuam em 1). Na dificuldade Fácil o golpe nunca passa de 1.
export const BONUS_DANO_MUNDO = { deserto: 1, vulcao: 1, base: 1, torre: 1, cripta: 1 };
// Menos corações "de graça": fragmentos de coração para fechar 1 vida a mais (eram 4) e chance de um robô soltar coração (×0,7)
export const FRAGMENTOS_POR_VIDA = 6;
export const CORACAO_DROP = 0.7;
// ROBÔS DE ELITE (letras Q e N no mapa): o robô de sempre, mas dourado, com coroa, mais forte e que recompensa mais.
//   Q = capitão (soldado elite: atira mais rápido)   N = blindado (escudo elite)
export const ELITE = { vida: 2.5, dano: 2, vel: 1.15, tamanho: 1.2, moedas: 3, coracao: 0.5, cor: [255, 215, 110] };
// (mais elites: F grilo, A lançador, O bobina, Z sucateiro, K bruto, Y rolo; o elite de cada um faz algo a mais)
//   grilo elite: 2 saltos seguidos   lançador: 3 pedras   bobina: 3 raios   sucateiro: 2 pneus (um para cada lado)   bruto: soco mais seguido   rolo: rola mais e descansa menos
export const LETRA_ELITE = { Q: "soldado", N: "escudo", F: "grilo", A: "lancador", O: "bobina", Z: "sucateiro", K: "bruto", Y: "rolo" };

// Pisão (pular em cima) no CHEFÃO: bate só um pouco (a mordida é o jeito certo de lutar) e, se o cachorro pisar 2 vezes em 4 s, o chefão
// levanta ESPINHOS nas costas por uns segundos: pisar nele nessa hora machuca o cachorro.
export const DANO_PISAO_CHEFAO = 0.34, PISAO_ESPINHOS = { pisoes: 2, janela: 4, duracao: 3.2 };

// ---------- CHEFÕES ----------
// Um por mundo (a sala do chefão diz qual com `chefe: "nome"` em mundo.js). Tudo que não for dito vale o do ROBOS.chefe.
//   voa = fica no ar (em px acima do chão)     parar = chega tão perto e para
//   ataques (cada um é opcional; `cada: [calmo, furioso]` = segundos entre usos):
//     soco, salto {cada, dupla} (pula e solta ondas de choque), tiros {vys, cada, vel, cor} (leque; vys = velocidade vertical de cada bala),
//     carga {cada, vel, dur} (arranca em linha reta), bombas {cada, qtd, espaco, chuva} (caem; chuva = vêm do teto),
//     invoca {tipo, cada, max} (chama robôs ajudantes)
const LEQUE5 = [-90, -45, 0, 45, 90];
export const CHEFES = {
  bruto: { nome: "CHEFÃO", dica: "Pedras caem do teto: fuja das marcas no chão!", folha: "chefe_bruto_anim", ataques: { soco: true, salto: { cada: [5.5, 3.5] }, assin: { nome: "desabamento", cada: [7, 4.5] } } },
  lenhador: { nome: "LENHADOR-ROBÔ", dica: "O machado vai e volta: pule por cima dele!", folha: "chefe_lenhador_anim", alt: 150, caixa: [79, 130], vel: 42, vida: 12, moedas: 40,
    ataques: { soco: true, salto: { cada: [6, 4] }, assin: { nome: "machado", cada: [6.5, 4.2] } } },
  zepelim: { nome: "ZEPELIM DE GUERRA", dica: "Ele solta bombas e mergulha onde você está!", folha: "chefe_zepelim_anim", alt: 132, caixa: [120, 67], vel: 55, vida: 14, moedas: 55, voa: 56, parar: 30,
    ataques: { bombas: { cada: [2.4, 1.5], qtd: 3, espaco: 50 }, assin: { nome: "mergulho", cada: [8, 5.5] } } },
  aranha: { nome: "ARANHA-MÃE", dica: "Ela joga teia no chão (devagar!) e chama as filhotes", folha: "chefe_aranha_anim", alt: 120, caixa: [132, 72], vel: 45, vida: 16, moedas: 70,
    ataques: { salto: { cada: [4.5, 3] }, assin: { nome: "teia", cada: [6, 4] }, invoca: { tipo: "sentinela", cada: [10, 7], max: 3 } } },
  cerebro: { nome: "CÉREBRO CENTRAL", dica: "Ele não anda: pule o laser baixo (no frenesi, abaixe no alto!)", folha: "chefe_cerebro_anim", alt: 144, caixa: [96, 120], vel: 0, parar: 0, vida: 18, moedas: 85,
    ataques: { tiros: { vys: LEQUE5, cada: [2.6, 1.7], vel: 190, cor: [120, 200, 255], minDx: 0 }, invoca: { tipo: "drone", cada: [9, 6], max: 2 }, assin: { nome: "laser", cada: [6.5, 4.5] } } },
  guindaste: { nome: "GARRA-GUINDASTE", dica: "O ímã puxa você! Use o dash para fugir", folha: "chefe_guindaste_anim", alt: 144, caixa: [120, 120], vel: 35, vida: 20, moedas: 95,
    ataques: { soco: true, bombas: { chuva: true, qtd: 4, cada: [3.6, 2.4], espaco: 70 }, assin: { nome: "garra", cada: [7, 4.8] } } },
  escorpiao: { nome: "ESCORPIÃO-ROBÔ", dica: "Ele arranca e some na areia: ele sai onde você estava!", folha: "chefe_escorpiao_anim", alt: 108, caixa: [132, 77], vel: 50, vida: 22, moedas: 110,
    ataques: { soco: true, carga: { cada: [4.2, 3], vel: 310, dur: 0.7 }, assin: { nome: "emboscada", cada: [7.5, 5] } } },
  golem: { nome: "GOLEM DE LAVA", dica: "Bolas de lava deixam fogo no chão!", folha: "chefe_golem_anim", alt: 156, caixa: [96, 139], vel: 38, vida: 24, moedas: 125,
    ataques: { soco: true, salto: { cada: [5, 3.2], dupla: true }, assin: { nome: "lava", cada: [6, 4] } } },
  general: { nome: "GENERAL ROBÔ", dica: "Ele atira, chama soldados e bombardeia o chão!", folha: "chefe_general_anim", alt: 144, caixa: [72, 130], vel: 55, vida: 26, moedas: 140,
    ataques: { soco: true, tiros: { vys: LEQUE5, cada: [2.8, 1.8], vel: 230 }, assin: { nome: "artilharia", cada: [6.5, 4.5] }, invoca: { tipo: "soldado", cada: [10, 7], max: 3 } } },
  rei: { nome: "BRUTO-REI", dica: "O chefão final! Use tudo o que aprendeu", folha: "chefe_rei_anim", alt: 168, caixa: [101, 149], vel: 50, vida: 44, moedas: 250, furiaInvoca: "soldado",
    ataques: { soco: true, salto: { cada: [4.5, 3], dupla: true }, tiros: { vys: LEQUE5, cada: [3, 2], vel: 210 }, carga: { cada: [6, 4], vel: 300, dur: 0.6 }, assin: { nome: "combo", cada: [7, 4.5] }, invoca: { tipo: "bruto", cada: [16, 11], max: 1 } } },
};

// ---------- DURAÇÃO DA LUTA DOS CHEFÕES ----------
// Em vez de escolher a vida "no olho", escolhemos QUANTOS SEGUNDOS de mordida contínua o chefão aguenta (para o beagle,
// que é o cachorro do meio) e a vida sai da conta. Na luta de verdade o cachorro desvia, pula e espera os avisos, então
// morde só uns 45% do tempo (UPTIME): luta real ≈ segundos ÷ 0,45. O teste testes/equilibrio.mjs confere os limites.
export const UPTIME_LUTA = 0.45;
// dano por segundo de um cachorro mordendo sem parar (dano da mordida = 1 de força + o dano do jeito dele; espera = 0,28 s × jeito)
export const dpsMordida = (jeito, extraDano = 0, rapida = false) => (1 + jeito.dano + extraDano) / (0.28 * jeito.espera * (rapida ? 0.85 : 1));
export const LUTA_CHEFAO = { // segundos de mordida contínua (beagle) — sobe a cada mundo; o Bruto-Rei é a luta final
  lenhador: 9, bruto: 10, zepelim: 10.5, aranha: 11, cerebro: 11.5, guindaste: 12, escorpiao: 12.5, golem: 13, general: 14, rei: 30,
};
for (const [k, seg] of Object.entries(LUTA_CHEFAO)) CHEFES[k].vida = Math.round(dpsMordida(JEITOS.beagle) * seg);

// GUARDIÕES (mini-chefes): o mesmo desenho do chefão do mundo, menor e mais fraco, no meio do caminho.
// Ao vencer: solta moedas e um coração (sem barreira e sem osso). Veja `mini` em venceu() (inimigos.js).
for (const k of Object.keys(CHEFES)) {
  if (k === "bruto" || k === "rei") continue;
  const b = CHEFES[k];
  CHEFES["mini_" + k] = { ...b, mini: true, nome: "GUARDIÃO", dica: "Ele guarda o caminho. Vença para ganhar um coração!",
    vida: Math.max(5, Math.round(b.vida * 0.3)), alt: Math.round(b.alt * 0.75), caixa: [Math.round(b.caixa[0] * 0.75), Math.round(b.caixa[1] * 0.75)],
    moedas: Math.round(b.moedas * 0.4), ataques: { ...b.ataques, ...(b.ataques.assin ? { assin: { ...b.ataques.assin, cada: b.ataques.assin.cada.map((v) => v * 1.6) } } : {}) } };
}


// ---------- REGIÕES (cores e fundos) ----------
export const ESTILOS = {
  floresta: { fundo: "fundo-floresta", pedra: [96, 84, 58], grama: [96, 170, 60], escuro: 0.15 },
  montanha: { fundo: "fundo-montanha", pedra: [112, 102, 108], grama: [96, 160, 64], escuro: 0.1 },
  caverna: { fundo: "fundo-caverna", pedra: [72, 56, 92], grama: [150, 110, 200], escuro: 0.3 },
};

// Regiões novas: só existem quando o fundo delas já foi entregue (assets/novos/fundo_<região>.jpg)
const REGIOES_NOVAS = {
  cidade: { pedra: [96, 92, 100], grama: [150, 140, 110], escuro: 0.15 },
  fabrica: { pedra: [80, 84, 92], grama: [200, 90, 70], escuro: 0.2 },
  ferrovelho: { pedra: [88, 78, 60], grama: [120, 190, 70], escuro: 0.2 },
  torre: { pedra: [70, 56, 92], grama: [190, 120, 220], escuro: 0.3 },
  ceu: { pedra: [150, 160, 190], grama: [255, 255, 255], escuro: 0 },
  deserto: { pedra: [168, 112, 70], grama: [225, 185, 95], escuro: 0.05 },
  vulcao: { pedra: [74, 52, 52], grama: [255, 120, 40], escuro: 0.2 },
  base: { pedra: [78, 90, 112], grama: [220, 70, 70], escuro: 0.1 },
  cripta: { pedra: [64, 42, 86], grama: [200, 90, 230], escuro: 0.3 },
};
for (const [nome, estilo] of Object.entries(REGIOES_NOVAS)) {
  if (ARTE["fundo_" + nome]) ESTILOS[nome] = { fundo: "fundo-" + nome, arteFundo: true, ...estilo };
}
// as 3 regiões antigas também trocam o fundo quando existe desenho novo (assets/novos/fundo_<região>.png|jpg)
for (const nome of ["floresta", "montanha", "caverna"]) {
  if (ARTE["fundo_" + nome]) ESTILOS[nome].arteFundo = true;
}

// Doenças causadas por alguns robôs
export const DOENCAS = {
  ferrugem: "Ferrugem: você anda devagar",
  pane: "Pane elétrica: você trava de vez em quando",
  virus: "Vírus: os comandos de lado ficam invertidos",
};
