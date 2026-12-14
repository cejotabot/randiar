// ============================================================
// JOGO DOS MOLEQUES - base do metroidvania
// Tudo em um arquivo, separado em seções.
// ============================================================
import kaplay from "./lib/kaplay.mjs";

// ---------- CONFIG ----------
const ALTURA = 360;    // altura da "tela" do jogo
// A largura se adapta ao formato da tela do celular, para o jogo ocupar tudo sem faixas pretas.
// (usa o lado maior / lado menor, assim não importa se abriu em pé ou deitado)
const formato = Math.max(innerWidth, innerHeight) / Math.min(innerWidth, innerHeight);
const LARGURA = Math.round(Math.min(Math.max(ALTURA * formato, 640), 900));
const T = 32;          // tamanho de cada quadradinho do mapa
const VEL = 160;       // velocidade de andar
const FORCA_PULO = 560;
const VIDA_MAX = 5;

kaplay({
  width: LARGURA,
  height: ALTURA,
  letterbox: true,     // mantém a proporção (faixas pretas só em telas muito diferentes)
  texFilter: "linear", // imagens pintadas ficam suaves (não "pixeladas")
  touchToMouse: false,
  background: [16, 24, 32],
  global: true,
});
setGravity(1400);

// ---------- PERSONAGENS ----------
// Os 3 cachorros que as crianças escolhem na tela inicial.
// Todas as imagens têm 128 de altura e olham para a esquerda.
const PERSONAGENS = ["rottweiler", "beagle", "pastor"];
for (const nome of PERSONAGENS) loadSprite(nome, `assets/characters/${nome}.png`);
const ALTURA_CAO = 40; // altura do cachorro dentro do jogo

// ---------- ESTADO (o que o jogo "lembra") ----------
const jogo = {
  habilidades: { puloDuplo: false },
  sala: "floresta1",
  moedas: 0,
  coletadas: [], // moedas já pegas (para não aparecerem de novo)
  personagem: "rottweiler",
};

// Salvar e carregar no celular (localStorage)
function salvar() {
  localStorage.setItem("moleques-save", JSON.stringify(jogo));
}
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem("moleques-save"));
    if (s) {
      Object.assign(jogo.habilidades, s.habilidades);
      jogo.sala = s.sala in SALAS ? s.sala : "floresta1"; // save antigo pode ter nome de sala que não existe mais
      jogo.moedas = s.moedas || 0;
      jogo.coletadas = s.coletadas || [];
      if (PERSONAGENS.includes(s.personagem)) jogo.personagem = s.personagem;
    }
  } catch (e) { /* sem save, tudo bem */ }
}

// ---------- ENTRADA (teclado + toque juntos) ----------
// Os botões de toque ficam no index.html. Aqui só lemos o estado deles.
const toque = { esq: false, dir: false, pulo: false, ataque: false };
const aperto = { pulo: false, ataque: false }; // "apertou agora" (só uma vez por toque)

for (const nome of ["esq", "dir", "pulo", "ataque"]) {
  const el = document.getElementById(nome);
  const liga = (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    toque[nome] = true;
    if (nome in aperto) aperto[nome] = true;
  };
  const desliga = (e) => { e.preventDefault(); toque[nome] = false; };
  el.addEventListener("pointerdown", liga);
  el.addEventListener("pointerup", desliga);
  el.addEventListener("pointercancel", desliga);
  el.addEventListener("lostpointercapture", desliga);
}
// Sem menu de "segurar" e tela cheia no primeiro toque
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("pointerdown", () => {
  if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen()
      .then(() => screen.orientation?.lock?.("landscape").catch(() => {}))
      .catch(() => {});
  }
}, { once: true });

// ---------- FASES ----------
// Cada fase tem um fundo (inspirado nas imagens em assets/Cenarios) e cores próprias.
const ESTILOS = {
  floresta: { fundo: "fundo-floresta", pedra: [96, 84, 58], grama: [96, 170, 60], escuro: 0.15 },
  montanha: { fundo: "fundo-montanha", pedra: [112, 102, 108], grama: [96, 160, 64], escuro: 0.1 },
  caverna: { fundo: "fundo-caverna", pedra: [72, 56, 92], grama: [150, 110, 200], escuro: 0.3 },
};
// ---------- ROBÔS INIMIGOS ----------
// Cada tipo tem seu jeito (as descrições vieram da imagem das crianças).
//  alt = altura do desenho, caixa = [largura, altura] do corpo que bate nas coisas,
//  vel = velocidade andando, vida = golpes para derrotar, dano = vidas que tira ao encostar
const ROBOS = {
  sentinela: { alt: 28, caixa: [36, 22], vel: 70, vida: 1, dano: 1 }, // rápido e ágil, pula, alerta os outros
  soldado: { alt: 40, caixa: [20, 38], vel: 45, vida: 2, dano: 1 },   // o inimigo padrão, atira de longe
  bruto: { alt: 54, caixa: [40, 52], vel: 25, vida: 5, dano: 1 },     // lento, resistente, dá soco (2 de dano)
};

// Movimento dos bonecos: como cada um é uma imagem só, a gente balança, amassa e estica o desenho.
//   visual = o desenho, k = tamanho dele, yBase = onde fica o "pé" em relação ao corpo
function animar(visual, k, yBase, andando, noChao) {
  let sx = k, sy = k, pulinho = 0, giro = 0;
  if (!noChao) { sx = k * 0.93; sy = k * 1.07; }                 // no ar: estica
  else if (andando) {                                             // andando: balança e quica
    const s = Math.sin(time() * 18);
    sx = k * (1 + 0.04 * s); sy = k * (1 - 0.05 * s); pulinho = Math.abs(s) * 2.5; giro = s * 3;
  } else sy = k * (1 + 0.02 * Math.sin(time() * 3));              // parado: respira
  visual.scale = vec2(sx, sy);
  visual.pos.y = yBase - pulinho;
  visual.angle = giro;
}
for (const tipo in ROBOS) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);

for (const fase in ESTILOS) loadSprite(ESTILOS[fase].fundo, `assets/fundos/${fase}.jpg`);

// ---------- SALAS ----------
// Legenda: = pedra   b ponte de madeira   @ início do jogador   E soldado
//          S sentinela   B bruto (E = soldado)
//          P item pulo duplo   o moeda   ^ espinhos   L lava (morre na hora)
//          1 e 2 = portas (levam para outra sala)   F = bandeira (vai para a próxima fase)
const SALAS = {
  floresta1: {
    nome: "Floresta das Ruinas", fase: "floresta",
    mapa: [
      "================================================",
      "=                                              =",
      "=                                              =",
      "=                                              =",
      "=                                              =",
      "=              oo               oo             =",
      "=        oo   ====             ====            =",
      "=       ====                           oo      =",
      "=                    o   ====         ====     =",
      "=  @        S             E                 E  2",
      "====================   =========================",
    ],
    portas: { 2: { para: "floresta2", entrada: "1" } },
  },
  floresta2: {
    nome: "Floresta das Ruinas", fase: "floresta",
    mapa: [
      "================================================",
      "=                                              =",
      "=                                              =",
      "=                        P                     =",
      "=                       ====                   =",
      "=                    o        oo               =",
      "=                   ===       ==               =",
      "=                o                             =",
      "=            o  ===                            =",
      "1       S                           E  ^^  E  F=",
      "============   ===============   ===============",
    ],
    portas: { 1: { para: "floresta1", entrada: "2" }, F: { para: "montanha1", entrada: "@" } },
  },
  montanha1: {
    nome: "Montanha Enferrujada", fase: "montanha",
    mapa: [
      "========================================================",
      "=                                                      =",
      "=                                                      =",
      "=                                                      =",
      "=                                                      =",
      "=                            o                         =",
      "=                                       E oo           =",
      "=               ooo    S               =======         =",
      "=         ====bbbbbb========      ^^   =======         =",
      "=  @      ====      ========   ===============    B   2=",
      "==============      ========   =========================",
    ],
    portas: { 2: { para: "montanha2", entrada: "1" } },
  },
  montanha2: {
    nome: "Montanha Enferrujada", fase: "montanha",
    mapa: [
      "========================================================",
      "=                                                      =",
      "=                                                      =",
      "=                                                      =",
      "=                              oo                      =",
      "=                     o       ====                     =",
      "=                     E      E                         =",
      "=        o   o     ======                              =",
      "=             ^^   ======   ========       B           =",
      "1    S     ==============   ========   =========   E F =",
      "========   ==============   ========   =================",
    ],
    portas: { 1: { para: "montanha1", entrada: "2" }, F: { para: "caverna1", entrada: "@" } },
  },
  caverna1: {
    nome: "Caverna de Cristais", fase: "caverna",
    mapa: [
      "========================================================",
      "=                                                      =",
      "=                                                      =",
      "=                                                      =",
      "=                                                      =",
      "=             ooo                                      =",
      "=            =====                                     =",
      "=                        oo                     ooo   2=",
      "=              ^^       S                      =========",
      "=  @        ======   =======       B^^   E     =========",
      "=========LLL======LLL=======LLL=========================",
    ],
    portas: { 2: { para: "caverna2", entrada: "1" } },
  },
  caverna2: {
    nome: "Caverna de Cristais", fase: "caverna",
    mapa: [
      "========================================================",
      "=                                                      =",
      "=                                                      =",
      "=                                                      =",
      "=                             oo                       =",
      "=                                                      =",
      "=          o         oo                                =",
      "1           S          E ^^           oo               =",
      "=======             ==========              ^^E   B  F =",
      "=======      ^^     ==========       B    ==============",
      "=======LLL=======LLL==========LLL=======================",
    ],
    portas: { 1: { para: "caverna1", entrada: "2" }, F: { para: "fim", entrada: null } },
  },
};

// ---------- CENA DA SALA ----------
// Uma única cena serve para todas as salas.
scene("sala", ({ id, entrada }) => {
  const sala = SALAS[id];
  const estilo = ESTILOS[sala.fase];
  jogo.sala = id;
  salvar();

  const largura = sala.mapa[0].length * T;
  const altura = Math.max(sala.mapa.length * T, ALTURA);
  let inicio = vec2(T * 2, T * 8);
  let vida = VIDA_MAX;
  let invencivel = 0;

  // --- fundo da fase (mexe devagarzinho com a câmera) ---
  // a imagem de fundo (800x450) é esticada o quanto precisar para cobrir a tela toda
  const zoomFundo = Math.max(LARGURA / 800, ALTURA / 450);
  const LARG_FUNDO = 800 * zoomFundo, ALT_FUNDO = 450 * zoomFundo;
  const fundo = add([sprite(estilo.fundo), scale(zoomFundo), pos(0, -(ALT_FUNDO - ALTURA) / 2), fixed(), z(-10)]);
  add([rect(LARGURA, ALTURA), pos(0, 0), color(0, 0, 0), opacity(estilo.escuro), fixed(), z(-9)]);

  // --- montar o mapa lendo cada letra ---
  sala.mapa.forEach((linha, l) => {
    [...linha].forEach((c, col) => {
      const x = col * T, y = l * T;
      const chave = `${id}:${col}:${l}`; // identifica este objeto no save
      if (c === "=") {
        const variacao = (col + l) % 2 ? 8 : 0; // xadrez bem suave
        const [r, g, b] = estilo.pedra;
        add([rect(T, T), pos(x, y), color(r - variacao, g - variacao, b - variacao), area(), body({ isStatic: true }), "chao"]);
        // tira de "grama" em cima das pedras que têm ar acima
        if (sala.mapa[l - 1]?.[col] !== "=") {
          add([rect(T, 7), pos(x, y), color(...estilo.grama), z(1)]);
        }
      } else if (c === "b") {
        add([rect(T, 14), pos(x, y), color(130, 85, 45), outline(2, rgb(70, 40, 20)), area(), body({ isStatic: true }), "chao"]);
      } else if (c === "E" || c === "S" || c === "B") {
        criarInimigo({ E: "soldado", S: "sentinela", B: "bruto" }[c], x + T / 2, y + T);
      } else if (c === "P" && !jogo.habilidades.puloDuplo) {
        add([rect(16, 16), pos(x + T / 2, y + T / 2), anchor("center"), color(255, 220, 60), area(), "item"]);
      } else if (c === "o" && !jogo.coletadas.includes(chave)) {
        add([circle(7), pos(x + T / 2, y + T / 2), color(255, 205, 40), outline(2, rgb(170, 110, 0)), area(), "moeda", { chave }]);
      } else if (c === "^") {
        // dois espinhos por quadradinho
        add([pos(x, y), area({ shape: new Rect(vec2(4, 14), 24, 18) }), "espinho", {
          draw() {
            for (let i = 0; i < 2; i++) {
              drawTriangle({ p1: vec2(i * 16, T), p2: vec2(i * 16 + 8, 12), p3: vec2(i * 16 + 16, T), color: rgb(205, 210, 220) });
            }
          },
        }]);
      } else if (c === "L") {
        add([rect(T, T - 6), pos(x, y + 6), color(255, 110, 20), area(), "lava"]);
      } else if (c === "F") {
        // bandeira: mastro + pano vermelho
        const destino = sala.portas.F;
        add([rect(4, 64), pos(x + 14, y - 32), color(120, 90, 50), area({ shape: new Rect(vec2(-12, 0), 28, 64) }), "porta", { destino }]);
        add([rect(24, 16), pos(x + 18, y - 30), color(200, 40, 50), z(1)]);
      } else if (c in sala.portas) {
        const destino = sala.portas[c];
        add([rect(T, T * 2), pos(x, y - T), color(120, 60, 160), area(), "porta", { destino }]);
        // se chegamos por essa porta, o jogador nasce perto dela
        if (entrada === c) inicio = vec2(x + (col < 15 ? T * 2 : -T), y);
      } else if (c === "@" && entrada === "@") {
        inicio = vec2(x + T / 2, y);
      }
    });
  });

  // --- robôs inimigos ---
  // Todos andam de um lado pro outro. Quando um sentinela vê o jogador, ele dá o alarme e
  // todos os robôs da sala correm atrás do jogador por uns segundos.
  // O "corpo" (que bate nas coisas) é separado do "visual" (o desenho, que balança).
  function criarInimigo(tipo, x, yChao) {
    const cfg = ROBOS[tipo];
    const [cw, ch] = cfg.caixa;
    const k = cfg.alt / 128;
    const e = add([
      pos(x, yChao - ch / 2 - 1), anchor("center"), area({ shape: new Rect(vec2(0, 0), cw, ch) }), body(),
      "inimigo",
      {
        tipo, dir: 1, x0: x, vida: cfg.vida, vidaMax: cfg.vida, dano: cfg.dano, alerta: 0,
        tiro: 1.5, pulo: rand(0.5, 2), soco: 0, esperaSoco: 1, punho: null,
        // barrinha de vida (só para quem aguenta mais de 1 golpe e já levou dano)
        draw() {
          if (this.vidaMax > 1 && this.vida < this.vidaMax) {
            drawRect({ pos: vec2(-20, -ch / 2 - 14), width: 40, height: 4, color: rgb(40, 0, 0) });
            drawRect({ pos: vec2(-20, -ch / 2 - 14), width: (40 * this.vida) / this.vidaMax, height: 4, color: rgb(230, 50, 50) });
          }
        },
      },
    ]);
    const visual = e.add([sprite("robo-" + tipo), scale(k), color(255, 255, 255), anchor("bot"), pos(0, ch / 2), rotate(0)]);

    // levar um golpe do jogador
    e.tomarDano = () => {
      e.vida--;
      visual.color = rgb(255, 90, 90); // pisca em vermelho
      wait(0.12, () => visual.exists() && (visual.color = rgb(255, 255, 255)));
      e.pos.x += jogador.dir * (tipo === "bruto" ? 4 : 14); // empurrãozinho (o bruto quase não sai do lugar)
      if (e.vida <= 0) destroy(e);
    };

    // soco do bruto: o punho é uma caixa na frente dele por um instante
    function socar() {
      e.punho = add([
        rect(34, 30), pos(e.pos.add(e.dir * 38, 0)), anchor("center"),
        color(255, 140, 40), opacity(0.6), area(), "soco", { dano: 2 },
      ]);
      e.punho.onUpdate(() => {
        if (!e.exists()) return destroy(e.punho);
        e.punho.pos = e.pos.add(e.dir * 38, 0);
      });
    }

    e.onUpdate(() => {
      e.alerta = Math.max(0, e.alerta - dt());
      const dx = jogador.pos.x - e.pos.x;
      const dy = Math.abs(jogador.pos.y - e.pos.y);
      let vel = cfg.vel;

      if (e.alerta > 0) {
        // alarme ligado: corre atrás do jogador (sem se afastar demais do seu cantinho)
        e.dir = Math.sign(dx) || e.dir;
        vel = cfg.vel * 1.8;
        if (Math.abs(e.pos.x - e.x0) > 220 && Math.sign(e.pos.x - e.x0) === e.dir) vel = 0;
      } else if (Math.abs(e.pos.x - e.x0) > 80) {
        e.dir = -Math.sign(e.pos.x - e.x0);
      }

      if (tipo === "sentinela") {
        if (e.alerta <= 0 && Math.abs(dx) < 190 && dy < 70) {
          // viu o jogador: dá o alarme!
          get("inimigo").forEach((o) => (o.alerta = 5));
          const aviso = add([text("!", { size: 24 }), pos(e.pos.x, e.pos.y - 26), anchor("center"), color(255, 60, 60), z(50)]);
          wait(0.8, () => destroy(aviso));
        }
        // o sentinela vive pulando (e pula mais quando está em alerta)
        e.pulo -= dt();
        if (e.pulo <= 0 && e.isGrounded()) {
          e.jump(380);
          e.pulo = e.alerta > 0 ? rand(0.5, 1) : rand(1.2, 2.4);
        }
      }

      if (tipo === "soldado" && Math.abs(dx) < 240 && dy < 70) {
        // vê o jogador: para, olha para ele e atira
        e.dir = Math.sign(dx) || e.dir;
        vel = 0;
        e.tiro -= dt();
        if (e.tiro <= 0) {
          e.tiro = 1.8;
          const dirTiro = e.dir;
          const bala = add([
            rect(12, 5), pos(e.pos.x + dirTiro * 26, e.pos.y - 4), anchor("center"),
            color(255, 80, 60), area(), "bala",
          ]);
          bala.onUpdate(() => bala.move(dirTiro * 190, 0));
          bala.onCollide("chao", () => destroy(bala));
          wait(1.6, () => bala.exists() && destroy(bala));
        }
      }

      let avanco = 0; // quanto o desenho "se joga" para frente no soco
      if (tipo === "bruto") {
        e.esperaSoco -= dt();
        if (e.soco > 0) {
          // soco em andamento: primeiro puxa o braço (laranja), depois bate
          e.soco -= dt();
          vel = 0;
          if (e.soco > 0.25) {
            visual.color = rgb(255, 190, 90);
            avanco = -5;
          } else {
            visual.color = rgb(255, 255, 255);
            avanco = 10;
            if (!e.punho || !e.punho.exists()) socar();
          }
          if (e.soco <= 0) {
            e.esperaSoco = 1.8;
            if (e.punho) destroy(e.punho);
            e.punho = null;
          }
        } else if (e.esperaSoco <= 0 && Math.abs(dx) < 80 && dy < 50) {
          e.soco = 0.55;
          e.dir = Math.sign(dx) || e.dir;
        }
      }

      e.move(e.dir * vel, 0);
      visual.flipX = e.dir < 0; // os desenhos olham para a direita
      animar(visual, k, ch / 2, vel > 0, e.isGrounded());
      visual.pos.x = avanco * e.dir;
      if (e.pos.y > altura + 200) destroy(e); // caiu num buraco
    });
    return e;
  }

  // --- jogador ---
  // O "corpo" (caixa que bate no chão) é separado do "visual" (o desenho, que balança ao andar).
  // A caixa é menor que o desenho: a faca e o rabo não contam.
  const CAIXA_W = 28, CAIXA_H = 36;
  const kCao = ALTURA_CAO / 128;
  const jogador = add([
    pos(inicio), anchor("center"), area({ shape: new Rect(vec2(0, 0), CAIXA_W, CAIXA_H) }), body(),
    "jogador", { dir: 1, pulos: 0 },
  ]);
  const visualCao = jogador.add([
    sprite(jogo.personagem), scale(kCao), anchor("bot"), pos(0, CAIXA_H / 2), opacity(1), rotate(0),
  ]);
  jogador.onGround(() => (jogador.pulos = 0));

  function pular() {
    if (jogador.isGrounded()) {
      jogador.jump(FORCA_PULO);
      jogador.pulos = 1;
    } else if (jogo.habilidades.puloDuplo && jogador.pulos < 2) {
      jogador.jump(FORCA_PULO);
      jogador.pulos = 2;
    }
  }

  function atacar() {
    const golpe = add([
      rect(28, 20), pos(jogador.pos.add(jogador.dir * 26, 0)), anchor("center"),
      color(255, 255, 255), opacity(0.7), area(), "golpe",
    ]);
    golpe.onUpdate(() => (golpe.pos = jogador.pos.add(jogador.dir * 26, 0)));
    const acertados = new Set(); // cada robô leva no máximo 1 dano por golpe
    golpe.onCollide("inimigo", (e) => {
      if (acertados.has(e)) return;
      acertados.add(e);
      e.tomarDano();
    });
    wait(0.15, () => destroy(golpe));
  }

  // teclado (para testar no computador)
  onKeyPress(["space", "up", "w"], pular);
  onKeyPress(["z", "x", "j"], atacar);

  jogador.onUpdate(() => {
    // andar (teclado ou toque)
    let mov = 0;
    if (isKeyDown("left") || isKeyDown("a") || toque.esq) mov -= 1;
    if (isKeyDown("right") || isKeyDown("d") || toque.dir) mov += 1;
    jogador.move(mov * VEL, 0);
    if (mov !== 0) jogador.dir = mov;
    visualCao.flipX = jogador.dir > 0; // o desenho olha para a esquerda
    animar(visualCao, kCao, CAIXA_H / 2, mov !== 0, jogador.isGrounded());

    // botões de toque que contam só uma vez
    if (aperto.pulo) { aperto.pulo = false; pular(); }
    if (aperto.ataque) { aperto.ataque = false; atacar(); }

    // piscar quando levou dano
    invencivel = Math.max(0, invencivel - dt());
    visualCao.opacity = invencivel > 0 && Math.floor(time() * 20) % 2 ? 0.3 : 1;

    // câmera segue o jogador, sem sair da sala
    const cx = clamp(jogador.pos.x, LARGURA / 2, Math.max(largura - LARGURA / 2, LARGURA / 2));
    const cy = altura - ALTURA / 2;
    typeof setCamPos === "function" ? setCamPos(cx, cy) : camPos(cx, cy);

    // o fundo anda mais devagar que a câmera (efeito de profundidade)
    const progresso = largura > LARGURA ? (cx - LARGURA / 2) / (largura - LARGURA) : 0;
    fundo.pos.x = -progresso * (LARG_FUNDO - LARGURA);

    // caiu da sala
    if (jogador.pos.y > altura + 100) morrer();
  });

  // --- eventos ---
  jogador.onCollide("porta", (p) => {
    if (p.destino.para === "fim") go("fim");
    else go("sala", { id: p.destino.para, entrada: p.destino.entrada });
  });

  jogador.onCollide("item", (i) => {
    destroy(i);
    jogo.habilidades.puloDuplo = true;
    salvar();
    aviso("Pulo duplo! Pule de novo no ar");
  });

  jogador.onCollide("moeda", (m) => {
    destroy(m);
    jogo.coletadas.push(m.chave);
    jogo.moedas++;
    salvar();
  });

  // dano (inimigo ou espinho): perde 1 de vida e fica invencível por 1 segundo
  function machucar(dano = 1) {
    if (invencivel > 0) return;
    invencivel = 1;
    vida -= dano;
    jogador.jump(250);
    if (vida <= 0) morrer();
  }
  jogador.onCollide("inimigo", (e) => machucar(e.dano));
  jogador.onCollide("espinho", () => machucar(1));
  jogador.onCollide("bala", (b) => { destroy(b); machucar(1); });
  jogador.onCollide("soco", (s) => machucar(s.dano));
  jogador.onCollide("lava", () => morrer());

  function morrer() {
    go("sala", { id, entrada: primeiraEntrada(id) });
  }

  // --- interface (fica parada na tela) ---
  const textoVida = add([text("", { size: 16 }), pos(12, 10), fixed(), color(255, 255, 255), z(100)]);
  textoVida.onUpdate(() => (textoVida.text = `Vida: ${vida}   Moedas: ${jogo.moedas}`));

  function aviso(msg, cor = [255, 220, 60]) {
    const t = add([text(msg, { size: 16 }), pos(LARGURA / 2, 50), anchor("center"), fixed(), color(...cor), z(100)]);
    wait(3, () => destroy(t));
  }
  aviso(sala.nome, [255, 255, 255]); // mostra o nome da fase ao entrar
});

// Ao morrer, volta para o início da sala ("@") ou pela primeira porta dela
function primeiraEntrada(id) {
  if (SALAS[id].mapa.some((linha) => linha.includes("@"))) return "@";
  return Object.keys(SALAS[id].portas)[0];
}

// ---------- FIM DO JOGO ----------
scene("fim", () => {
  add([text("Parabens!", { size: 40 }), pos(LARGURA / 2, 120), anchor("center"), color(255, 220, 60)]);
  add([text(`Voce terminou as fases!\nMoedas: ${jogo.moedas}`, { size: 20, align: "center" }), pos(LARGURA / 2, 200), anchor("center")]);
  add([text("Toque para jogar de novo", { size: 16 }), pos(LARGURA / 2, 290), anchor("center"), color(180, 180, 180)]);
  const recomecar = () => {
    jogo.sala = "floresta1";
    jogo.moedas = 0;
    jogo.coletadas = [];
    jogo.habilidades.puloDuplo = false;
    salvar();
    go("sala", { id: "floresta1", entrada: "@" });
  };
  // espera um pouquinho para um toque sem querer não pular o fim
  wait(1, () => {
    onKeyPress("space", recomecar);
    document.addEventListener("pointerdown", recomecar, { once: true });
  });
});

// ---------- COMEÇAR ----------
carregar();

// ---------- TELA INICIAL (escolher o personagem) ----------
// A tela é feita em HTML (no index.html). Aqui só ligamos os cliques.
let imagensProntas = false;
let comecarQuandoPronto = null;
onLoad(() => {
  imagensProntas = true;
  if (comecarQuandoPronto) comecarQuandoPronto();
});

function comecar() {
  go("sala", { id: jogo.sala, entrada: primeiraEntrada(jogo.sala) });
}

for (const carta of document.querySelectorAll(".carta")) {
  if (carta.dataset.nome === jogo.personagem) carta.classList.add("ultimo"); // destaca o último escolhido
  carta.addEventListener("click", () => {
    jogo.personagem = carta.dataset.nome;
    salvar();
    document.body.classList.add("jogando"); // esconde a escolha e mostra os botões de toque
    if (imagensProntas) comecar();
    else comecarQuandoPronto = comecar;
  });
}

// ---------- PWA: registra o service worker (modo offline) ----------
if ("serviceWorker" in navigator) {
  // Se já tinha uma versão instalada e chegou uma nova, recarrega sozinho para usar a nova.
  const jaTinhaVersao = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (jaTinhaVersao) location.reload();
  });
  navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {});
}
