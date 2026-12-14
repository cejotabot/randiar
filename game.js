// ============================================================
// JOGO DOS MOLEQUES - base do metroidvania
// Tudo em um arquivo, separado em seções.
// ============================================================
import kaplay from "./lib/kaplay.mjs";

// ---------- CONFIG ----------
const LARGURA = 640;   // tamanho da "tela" do jogo (16:9)
const ALTURA = 360;
const T = 32;          // tamanho de cada quadradinho do mapa
const VEL = 160;       // velocidade de andar
const FORCA_PULO = 560;
const VIDA_MAX = 5;

kaplay({
  width: LARGURA,
  height: ALTURA,
  letterbox: true,     // mantém a proporção, com faixas pretas se precisar
  crisp: true,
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
  sala: "inicio",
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
      jogo.sala = s.sala || "inicio";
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

// ---------- SALAS ----------
// Legenda: = chão/parede   @ início do jogador   E inimigo   P item pulo duplo
//          1 e 2 = portas (levam para outra sala)
const SALAS = {
  inicio: {
    mapa: [
      "==============================",
      "=                            =",
      "=                            =",
      "=                            =",
      "=                            =",
      "=                            =",
      "=             ===            =",
      "=     ===                    =",
      "=                            =",
      "=   @        E               2",
      "==============================",
    ],
    portas: { 2: { para: "caverna", entrada: "1" } },
  },
  caverna: {
    mapa: [
      "==============================",
      "=                            =",
      "=                            =",
      "=                        P   =",
      "=                      ====  =",
      "=                            =",
      "=         ===                =",
      "=                  ===       =",
      "=                            =",
      "1       E        E           =",
      "==============================",
    ],
    portas: { 1: { para: "inicio", entrada: "2" } },
  },
};

// ---------- CENA DA SALA ----------
// Uma única cena serve para todas as salas.
scene("sala", ({ id, entrada }) => {
  const sala = SALAS[id];
  jogo.sala = id;
  salvar();

  const largura = sala.mapa[0].length * T;
  const altura = Math.max(sala.mapa.length * T, ALTURA);
  let inicio = vec2(T * 2, T * 8);
  let vida = VIDA_MAX;
  let invencivel = 0;

  // --- montar o mapa lendo cada letra ---
  sala.mapa.forEach((linha, l) => {
    [...linha].forEach((c, col) => {
      const x = col * T, y = l * T;
      if (c === "=") {
        add([rect(T, T), pos(x, y), color(70, 90, 110), area(), body({ isStatic: true }), "chao"]);
      } else if (c === "E") {
        criarInimigo(x + T / 2, y + T / 2);
      } else if (c === "P" && !jogo.habilidades.puloDuplo) {
        add([rect(16, 16), pos(x + T / 2, y + T / 2), anchor("center"), color(255, 220, 60), area(), "item"]);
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

  // --- inimigo: anda de um lado pro outro ---
  function criarInimigo(x, y) {
    const e = add([
      rect(24, 24), pos(x, y), anchor("center"), color(220, 60, 70),
      area(), body(), "inimigo", { dir: 1, x0: x },
    ]);
    e.onUpdate(() => {
      e.move(e.dir * 50, 0);
      if (Math.abs(e.pos.x - e.x0) > 80) e.dir *= -1;
    });
  }

  // --- jogador ---
  const jogador = add([
    sprite(jogo.personagem), scale(ALTURA_CAO / 128), pos(inicio), anchor("center"),
    // caixa de colisão menor que o desenho (a faca não conta)
    area({ shape: new Rect(vec2(-50, -60), 100, 120) }),
    body(), opacity(1), "jogador", { dir: 1, pulos: 0 },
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
    golpe.onCollide("inimigo", (e) => destroy(e));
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
    jogador.flipX = jogador.dir > 0; // o desenho olha para a esquerda

    // botões de toque que contam só uma vez
    if (aperto.pulo) { aperto.pulo = false; pular(); }
    if (aperto.ataque) { aperto.ataque = false; atacar(); }

    // piscar quando levou dano
    invencivel = Math.max(0, invencivel - dt());
    jogador.opacity = invencivel > 0 && Math.floor(time() * 20) % 2 ? 0.3 : 1;

    // câmera segue o jogador, sem sair da sala
    const cx = clamp(jogador.pos.x, LARGURA / 2, Math.max(largura - LARGURA / 2, LARGURA / 2));
    const cy = altura - ALTURA / 2;
    typeof setCamPos === "function" ? setCamPos(cx, cy) : camPos(cx, cy);

    // caiu da sala
    if (jogador.pos.y > altura + 100) morrer();
  });

  // --- eventos ---
  jogador.onCollide("porta", (p) => go("sala", { id: p.destino.para, entrada: p.destino.entrada }));

  jogador.onCollide("item", (i) => {
    destroy(i);
    jogo.habilidades.puloDuplo = true;
    salvar();
    aviso("Pulo duplo! Pule de novo no ar");
  });

  jogador.onCollide("inimigo", () => {
    if (invencivel > 0) return;
    invencivel = 1;
    vida--;
    jogador.jump(250);
    if (vida <= 0) morrer();
  });

  function morrer() {
    go("sala", { id: jogo.sala, entrada: id === "inicio" ? "@" : primeiraEntrada(id) });
  }

  // --- interface (fica parada na tela) ---
  const textoVida = add([text("", { size: 16 }), pos(12, 10), fixed(), color(255, 255, 255)]);
  textoVida.onUpdate(() => (textoVida.text = "Vida: " + vida));

  function aviso(msg) {
    const t = add([text(msg, { size: 16 }), pos(LARGURA / 2, 50), anchor("center"), fixed(), color(255, 220, 60)]);
    wait(3, () => destroy(t));
  }
});

// Ao morrer em uma sala sem "@", volta pela primeira porta dela
function primeiraEntrada(id) {
  return Object.keys(SALAS[id].portas)[0];
}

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
  go("sala", { id: jogo.sala, entrada: jogo.sala === "inicio" ? "@" : primeiraEntrada(jogo.sala) });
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
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
