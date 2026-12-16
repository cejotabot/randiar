// MONTAR A SALA: lê o desenho em letras (mundo.js) e cria chão, espinhos, inimigos, itens, portas...
import { T } from "./config.js";
import { jogo } from "./estado.js";
import { criarInimigo } from "./inimigos.js";
import { criarItem, criarCasinha, criarLoja } from "./objetos.js";

// letra do mapa -> robô
const LETRA_ROBO = { E: "soldado", S: "sentinela", B: "bruto", D: "drone", T: "torreta", R: "rolo", P: "escudo", G: "escavador", U: "sujao" };
const SOLIDOS = "=bxy"; // pedra, ponte, parede rachada e bloco fraco

export function criarMapa(ctx) {
  const { id, sala, estilo, celulas, W, H } = ctx;
  let numItem = 0; // qual item da lista `itens` da sala é o próximo "I"

  for (let l = 0; l < H; l++) {
    let c = 0;
    while (c < W) {
      const ch = celulas[l][c];
      if (ch === "=") {
        // junta as pedras vizinhas da mesma linha em um bloco só (deixa o jogo mais leve)
        let c2 = c;
        while (c2 + 1 < W && celulas[l][c2 + 1] === "=") c2++;
        criarPedras(l, c, c2);
        c = c2 + 1;
      } else {
        criarCelula(ch, l, c);
        c++;
      }
    }
  }

  function criarPedras(l, c0, c1) {
    const n = c1 - c0 + 1;
    const [pr, pg, pb] = estilo.pedra;
    const grama = [];
    for (let i = 0; i < n; i++) grama.push(l > 0 && !SOLIDOS.includes(celulas[l - 1][c0 + i]));
    add([
      pos(c0 * T, l * T), area({ shape: new Rect(vec2(0, 0), n * T, T) }), body({ isStatic: true }), "chao",
      {
        draw() {
          for (let i = 0; i < n; i++) {
            const v = (c0 + i + l) % 2 ? 8 : 0; // xadrez bem suave
            drawRect({ pos: vec2(i * T, 0), width: T, height: T, color: rgb(pr - v, pg - v, pb - v) });
            if (grama[i]) drawRect({ pos: vec2(i * T, 0), width: T, height: 7, color: rgb(...estilo.grama) });
          }
        },
      },
    ]);
  }

  function criarCelula(ch, l, c) {
    const x = c * T, y = l * T;
    const chave = `${id}:${c}:${l}`;
    if (ch === "x" || ch === "y") {
      if (jogo.quebradas.includes(chave)) { celulas[l][c] = " "; return; }
      const fraco = ch === "y"; // "y" quebra com qualquer mordida; "x" só com a super mordida
      add([
        pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), "chao", "rachada", ...(fraco ? ["fraca"] : []), { chave, lin: l, col: c }, // (não usar "c" ou "l" como nome: o Kaplay já tem um método c())
        {
          draw() {
            drawRect({ pos: vec2(0, 0), width: T, height: T, color: fraco ? rgb(150, 130, 105) : rgb(120, 105, 95) });
            drawLine({ p1: vec2(6, 0), p2: vec2(14, 14), width: 2, color: rgb(40, 30, 30) });
            drawLine({ p1: vec2(14, 14), p2: vec2(8, 26), width: 2, color: rgb(40, 30, 30) });
            drawLine({ p1: vec2(14, 14), p2: vec2(26, 20), width: 2, color: rgb(40, 30, 30) });
          },
        },
      ]);
    } else if (ch === "b") {
      add([rect(T, 14), pos(x, y), color(130, 85, 45), outline(2, rgb(70, 40, 20)), area(), body({ isStatic: true }), "chao"]);
    } else if (ch === "^") {
      // dois espinhos por quadradinho
      add([pos(x, y), area({ shape: new Rect(vec2(4, 14), 24, 18) }), "espinho", {
        draw() {
          for (let i = 0; i < 2; i++) {
            drawTriangle({ p1: vec2(i * 16, T), p2: vec2(i * 16 + 8, 12), p3: vec2(i * 16 + 16, T), color: rgb(205, 210, 220) });
          }
        },
      }]);
    } else if (ch === "L") {
      add([rect(T, T - 6), pos(x, y + 6), color(255, 110, 20), area(), "lava"]);
    } else if (LETRA_ROBO[ch]) {
      criarInimigo(ctx, LETRA_ROBO[ch], x + T / 2, y + T);
    } else if (ch === "C") {
      if (!jogo.derrotados.includes(id)) criarInimigo(ctx, "chefe", x + T / 2, y + T, sala.chefe);
    } else if (ch === "I") {
      const info = (sala.itens || [])[numItem];
      const idItem = `${id}:${numItem}`;
      numItem++;
      if (info && !jogo.coletados.includes(idItem)) criarItem(ctx, info, idItem, x + T / 2, y + T / 2);
    } else if (ch === "H") {
      ctx.marcas.H = { c, l };
      criarCasinha(ctx, x, y + T);
    } else if (ch === "V") {
      criarLoja(ctx, x, y + T);
    } else if (ch === "@") {
      ctx.marcas["@"] = { c, l };
    } else if (ch >= "1" && ch <= "9") {
      const g = ctx.grupos[ch] || (ctx.grupos[ch] = { c0: c, c1: c, l0: l, l1: l });
      g.c0 = Math.min(g.c0, c); g.c1 = Math.max(g.c1, c); g.l0 = Math.min(g.l0, l); g.l1 = Math.max(g.l1, l);
    }
  }

  // barreiras: uma saída trancada até um chefão ser derrotado (`trancas: { "2": "sala_do_chefe" }`)
  for (const [d, ate] of Object.entries(sala.trancas || {})) {
    const g = ctx.grupos[d];
    if (!g || jogo.derrotados.includes(ate)) continue;
    const col = g.c0 === 0 ? g.c1 + 4 : g.c0 - 3; // um pouco antes da porta (o cachorro nasce junto dela)
    add([
      pos(col * T, T), area({ shape: new Rect(vec2(0, 0), T / 2, (H - 2) * T) }), body({ isStatic: true }), "chao", "barreira",
      { height: (H - 2) * T, draw() {
        const h = (H - 2) * T, pulso = 0.5 + 0.2 * Math.sin(time() * 5);
        drawRect({ pos: vec2(0, 0), width: T / 2, height: h, color: rgb(255, 80, 190), opacity: pulso });
        for (let y = (time() * 60) % 24; y < h; y += 24) drawRect({ pos: vec2(0, y), width: T / 2, height: 3, color: rgb(255, 230, 250), opacity: 0.8 });
      } },
    ]);
  }

  // saídas: cada grupo de números vira um retângulo que leva para outra sala
  for (const ch in ctx.grupos) {
    const g = ctx.grupos[ch], destino = sala.portas[ch];
    if (!destino) continue;
    const extra = g.l1 === H - 1 ? T * 3 : 0; // saída de baixo: o sensor continua para fora da sala (não dá para "furar" ele caindo)
    add([
      pos(g.c0 * T, g.l0 * T), area({ shape: new Rect(vec2(0, 0), (g.c1 - g.c0 + 1) * T, (g.l1 - g.l0 + 1) * T + extra) }),
      "porta", { destino },
    ]);
  }
}
