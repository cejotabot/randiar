// MONTAR A SALA: lê o desenho em letras (mundo.js) e cria chão, espinhos, inimigos, itens, portas...
import { T, LARGURA, LETRA_ELITE, LETRA_ROBO_NOVO } from "./config.js";
import { jogo, sessao } from "./estado.js";
import { faseAtual } from "./fases.js";
import { criarInimigo } from "./inimigos.js";
import { criarItem, criarCasinha, criarLoja } from "./objetos.js";
import { SOLIDOS, ritmoEspinho } from "./terreno.js";
import { ARTE } from "./arte.js";

// desenhos do cenário feitos pelo Codex (assets/novos/cenario/cen_*.png); se faltar algum, o código desenha à moda antiga
const CEN = (nome) => (ARTE["cen_" + nome] ? "arte-cen_" + nome : null);

// letra do mapa -> robô
const LETRA_ROBO = { E: "soldado", S: "sentinela", B: "bruto", D: "drone", T: "torreta", R: "rolo", P: "escudo", G: "escavador", U: "sujao", ...LETRA_ROBO_NOVO };

export function criarMapa(ctx) {
  const { id, sala, estilo, celulas, W, H } = ctx;
  ctx.quedas = {};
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
      } else if (ch === "a") {
        let c2 = c;
        while (c2 + 1 < W && celulas[l][c2 + 1] === "a") c2++;
        criarAreia(l, c, c2);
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
    const SP_PEDRA = CEN("pedra"), SP_GRAMA = CEN("grama") || SP_PEDRA;
    const mx = Math.max(pr, pg, pb, 1), tinta = rgb(...[pr, pg, pb].map((v) => Math.round((v / mx * 255 + 255) / 2))); // cor do mundo, bem suave, por cima do desenho
    for (let i = 0; i < n; i++) grama.push(l > 0 && !SOLIDOS.includes(celulas[l - 1][c0 + i]));
    add([
      pos(c0 * T, l * T), area({ shape: new Rect(vec2(0, 0), n * T, T) }), body({ isStatic: true }), z(2), "chao",
      {
        draw() {
          // só desenha os quadradinhos que aparecem na tela (salas largas têm centenas)
          const cm = ctx.cam, a = cm ? Math.max(0, Math.floor((cm.x - LARGURA / 2 - c0 * T) / T) - 1) : 0, b = cm ? Math.min(n, Math.ceil((cm.x + LARGURA / 2 - c0 * T) / T) + 1) : n;
          for (let i = a; i < b; i++) {
            if (SP_PEDRA) { drawSprite({ sprite: grama[i] ? SP_GRAMA : SP_PEDRA, pos: vec2(i * T, 0), width: T, height: T, color: tinta }); continue; }
            const v = (c0 + i + l) % 2 ? 8 : 0; // xadrez bem suave
            drawRect({ pos: vec2(i * T, 0), width: T, height: T, color: rgb(pr - v, pg - v, pb - v) });
            if (grama[i]) drawRect({ pos: vec2(i * T, 0), width: T, height: 7, color: rgb(...estilo.grama) });
          }
        },
      },
    ]);
  }


  // AREIA: é chão (fica na mesma linha do chão, bem rente a ele) e deixa o cachorro lento. Desenhada só onde aparece na tela.
  function criarAreia(l, c0, c1) {
    const n = c1 - c0 + 1;
    add([
      pos(c0 * T, l * T), area({ shape: new Rect(vec2(0, 0), n * T, T) }), body({ isStatic: true }), z(2), "chao", "areia",
      {
        draw() {
          const cm = ctx.cam, a = cm ? Math.max(0, Math.floor((cm.x - LARGURA / 2 - c0 * T) / T) - 1) : 0, b = cm ? Math.min(n, Math.ceil((cm.x + LARGURA / 2 - c0 * T) / T) + 1) : n;
          for (let i = a; i < b; i++) {
            const x0 = i * T, v = (c0 + i + l) % 2 ? 8 : 0;
            drawRect({ pos: vec2(x0, 0), width: T, height: T, color: rgb(214 - v, 180 - v, 108 - v) });
            drawRect({ pos: vec2(x0, 0), width: T, height: 5, color: rgb(236, 208, 140) });                     // faixa clara no topo (a superfície)
            for (let k = 0; k < 3; k++) drawCircle({ pos: vec2(x0 + 5 + k * 11 + ((c0 + i) % 3) * 2, 12 + (k % 2) * 8), radius: 2, color: rgb(176, 142, 84), opacity: 0.8 }); // grãos
            drawRect({ pos: vec2(x0 + ((time() * 10 + i * 13) % 30), 1), width: 6, height: 2, color: rgb(255, 245, 200), opacity: 0.45 + 0.3 * Math.sin(time() * 3 + i) }); // brilho da areia
            drawLine({ p1: vec2(x0 + 3, 22), p2: vec2(x0 + 17, 20), width: 2, color: rgb(190, 156, 92), opacity: 0.7 });
          }
        },
      },
    ]);
  }

  // chão que cai: treme quando o cachorro pisa, cai e volta depois de uns segundos
  function criarQueda(l, c) {
    const x = c * T, y = l * T;
    const obj = add([pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), z(2), "chao", "queda", {
      estado: 0, t: 0,
      pisar() { if (this.estado === 0) { this.estado = 1; this.t = 0.5; } },
      draw() {
        const tr = this.estado === 1 ? Math.sin(time() * 70) * 2 : 0;
        if (CEN("cai")) { drawSprite({ sprite: CEN("cai"), pos: vec2(tr, 0), width: T, height: T }); return; }
        drawRect({ pos: vec2(tr, 0), width: T, height: T, color: rgb(150, 112, 78) });
        drawRect({ pos: vec2(tr, 0), width: T, height: 5, color: rgb(190, 150, 100) });
        drawLine({ p1: vec2(tr + 6, 8), p2: vec2(tr + 14, 20), width: 2, color: rgb(60, 40, 30) });
        drawLine({ p1: vec2(tr + 14, 20), p2: vec2(tr + 10, 30), width: 2, color: rgb(60, 40, 30) });
        drawLine({ p1: vec2(tr + 22, 6), p2: vec2(tr + 26, 16), width: 2, color: rgb(60, 40, 30) });
      },
    }]);
    ctx.quedas[`${l},${c}`] = obj;
    obj.onUpdate(() => {
      if (obj.estado !== 1) return;
      obj.t -= dt();
      if (obj.t > 0) return;
      // cai: some do mapa, deixa um pedaço caindo e volta daqui a pouco
      celulas[l][c] = " "; delete ctx.quedas[`${l},${c}`];
      const resto = add([pos(x, y), z(6), { v: 0, draw() { if (CEN("cai")) drawSprite({ sprite: CEN("cai"), pos: vec2(0, 0), width: T, height: T, opacity: Math.max(0, 1 - this.v / 500) }); else drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(150, 112, 78), opacity: Math.max(0, 1 - this.v / 500) }); } }]);
      resto.onUpdate(() => { resto.v += 900 * dt(); resto.pos.y += resto.v * dt(); if (resto.v > 520) destroy(resto); });
      destroy(obj);
      const voltar = () => {
        if (ctx.saindo) return;
        const j = ctx.jogador;
        if (j && j.exists() && Math.abs(j.pos.x - (x + T / 2)) < T && Math.abs(j.pos.y - (y + T / 2)) < T * 1.3) { wait(0.5, voltar); return; }
        celulas[l][c] = "f"; criarQueda(l, c);
      };
      wait(3, voltar);
    });
  }

  // serra em trilho: vai e volta até bater numa pedra (w = para os lados, z = para cima e para baixo), no máximo 4 quadradinhos
  function criarSerra(l, c, vertical) {
    const livre = (ll, cc) => ll >= 0 && ll < H && cc >= 0 && cc < W && !SOLIDOS.includes(celulas[ll][cc]) && !"123456789".includes(celulas[ll][cc]);
    const ini = vertical ? l : c;
    const ok = (k) => (vertical ? livre(k, c) : livre(l, k));
    let a = ini, b = ini;
    while (a > ini - 4 && ok(a - 1)) a--;
    while (b < ini + 4 && ok(b + 1)) b++;
    const pa = a * T + 16, pb = b * T + 16;
    const serra = add([pos(vertical ? c * T + 16 : ini * T + 16, vertical ? ini * T + 16 : l * T + 16), anchor("center"), area({ shape: new Rect(vec2(-12, -12), 24, 24) }), "espinho", z(7), {
      sentido: 1, giro: 0,
      draw() {
        const o = (vertical ? this.pos.y : this.pos.x);
        drawLine({ p1: vertical ? vec2(0, pa - o) : vec2(pa - o, 0), p2: vertical ? vec2(0, pb - o) : vec2(pb - o, 0), width: 3, color: rgb(90, 90, 105), opacity: 0.8 });
        if (CEN("serra")) { drawSprite({ sprite: CEN("serra"), pos: vec2(0, 0), anchor: "center", width: 42, height: 42, angle: this.giro * 57.3 }); return; }
        drawCircle({ pos: vec2(0, 0), radius: 15, color: rgb(205, 210, 225) });
        for (let k = 0; k < 8; k++) {
          const ang = this.giro + k * Math.PI / 4;
          drawTriangle({ p1: vec2(Math.cos(ang - 0.2) * 14, Math.sin(ang - 0.2) * 14), p2: vec2(Math.cos(ang) * 21, Math.sin(ang) * 21), p3: vec2(Math.cos(ang + 0.2) * 14, Math.sin(ang + 0.2) * 14), color: rgb(235, 235, 245) });
        }
        drawCircle({ pos: vec2(0, 0), radius: 4, color: rgb(70, 70, 85) });
      },
    }]);
    serra.onUpdate(() => {
      serra.giro += dt() * 14;
      if (pb <= pa) return;
      const eixo = vertical ? "y" : "x";
      serra.pos[eixo] += serra.sentido * 80 * dt();
      if (serra.pos[eixo] >= pb) { serra.pos[eixo] = pb; serra.sentido = -1; }
      if (serra.pos[eixo] <= pa) { serra.pos[eixo] = pa; serra.sentido = 1; }
    });
  }

  function criarCelula(ch, l, c) {
    const x = c * T, y = l * T;
    if (ch === "p") { // peixe-robô: nada dentro da água (o quadradinho continua sendo água)
      celulas[l][c] = "u"; ch = "u";
      criarInimigo(ctx, "peixe", x + T / 2, y + T / 2 + 13);
    }
    const chave = `${id}:${c}:${l}`;
    if (ch === "x" || ch === "y") {
      if (jogo.quebradas.includes(chave)) { celulas[l][c] = " "; return; }
      const fraco = ch === "y"; // "y" quebra com qualquer mordida; "x" só com a super mordida
      add([
        pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), z(2), "chao", "rachada", ...(fraco ? ["fraca"] : []), { chave, lin: l, col: c }, // (não usar "c" ou "l" como nome: o Kaplay já tem um método c())
        {
          draw() {
            if (CEN(fraco ? "fraca" : "rachada")) { drawSprite({ sprite: CEN(fraco ? "fraca" : "rachada"), pos: vec2(0, 0), width: T, height: T }); return; }
            drawRect({ pos: vec2(0, 0), width: T, height: T, color: fraco ? rgb(150, 130, 105) : rgb(120, 105, 95) });
            drawLine({ p1: vec2(6, 0), p2: vec2(14, 14), width: 2, color: rgb(40, 30, 30) });
            drawLine({ p1: vec2(14, 14), p2: vec2(8, 26), width: 2, color: rgb(40, 30, 30) });
            drawLine({ p1: vec2(14, 14), p2: vec2(26, 20), width: 2, color: rgb(40, 30, 30) });
          },
        },
      ]);
    } else if ((ch === "j" || ch === "k") && sala.trancado !== undefined && jogo.coletados.includes(`${id}:${sala.trancado}`)) {
      celulas[l][c] = " "; // o tesouro daqui já foi pego: sem portão e sem interruptor
    } else if (ch === "j") {
      // portão: fica fechado até pisar no interruptor (letra k) da sala
      (ctx.portoes = ctx.portoes || []).push(add([pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), z(2), "chao", "portao", {
        lin: l, col: c,
        draw() {
          if (CEN("portao")) { drawSprite({ sprite: CEN("portao"), pos: vec2(0, 0), width: T, height: T }); drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(255, 120, 200), opacity: 0.06 + 0.06 * Math.sin(time() * 3 + y) }); return; } // pulsa de leve
          drawRect({ pos: vec2(2, 0), width: T - 4, height: T, color: rgb(70, 78, 92) });
          for (let i = 0; i < 3; i++) drawRect({ pos: vec2(5 + i * 9, 2), width: 4, height: T - 4, color: rgb(170, 180, 200) });
          drawRect({ pos: vec2(2, 6), width: T - 4, height: 3, color: rgb(120, 130, 150) });
          drawRect({ pos: vec2(2, T - 10), width: T - 4, height: 3, color: rgb(120, 130, 150) });
        },
      }]));
    } else if (ch === "k") {
      // interruptor: ao pisar, abre os portões (letra j) da sala
      add([pos(x, y), area({ shape: new Rect(vec2(2, 14), T - 4, T - 14) }), "interruptor", {
        ligado: false,
        draw() {
          if (CEN("interruptor") && !this.ligado) drawCircle({ pos: vec2(16, 10), radius: 9 + 2 * Math.sin(time() * 4), color: rgb(255, 230, 90), opacity: 0.25 }); // pisca chamando
          if (CEN("interruptor")) { drawSprite({ sprite: CEN("interruptor"), pos: vec2(0, 0), width: T, height: T, color: this.ligado ? rgb(150, 255, 170) : rgb(255, 255, 255), opacity: this.ligado ? 0.8 : 1 }); return; }
          drawRect({ pos: vec2(4, T - 8), width: T - 8, height: 8, color: rgb(90, 95, 110) });
          drawRect({ pos: vec2(10, T - 8 - (this.ligado ? 4 : 10)), width: 12, height: this.ligado ? 4 : 10, color: this.ligado ? rgb(80, 220, 110) : rgb(235, 70, 70) });
          if (!this.ligado) drawCircle({ pos: vec2(16, T - 22 - Math.abs(Math.sin(time() * 4)) * 3), radius: 4, color: rgb(255, 240, 120) });
        },
      }]);
    } else if (ch === "i") {
      add([pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), z(2), "chao", "gelo", {
        draw() {
          if (CEN("gelo")) { drawSprite({ sprite: CEN("gelo"), pos: vec2(0, 0), width: T, height: T }); const g = (time() * 0.8 + x * 0.013) % 2; if (g < 0.5) drawRect({ pos: vec2(4 + g * 40, 3), width: 7, height: 2, color: rgb(255, 255, 255), opacity: 0.8 * (1 - g * 2) }); return; } // brilho que passa no gelo
          drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(150, 205, 235) });
          drawRect({ pos: vec2(0, 0), width: T, height: 6, color: rgb(235, 250, 255) });
          drawLine({ p1: vec2(6, 14), p2: vec2(14, 8 + 8), width: 2, color: rgb(235, 250, 255), opacity: 0.8 });
          drawLine({ p1: vec2(18, 26), p2: vec2(28, 18), width: 2, color: rgb(235, 250, 255), opacity: 0.8 });
        },
      }]);
    } else if (ch === ">" || ch === "<") {
      const sentido = ch === ">" ? 1 : -1;
      add([pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), z(2), "chao", "esteira", {
        draw() {
          if (CEN("esteira")) { drawSprite({ sprite: CEN("esteira"), pos: vec2(0, 0), width: T, height: T, flipX: sentido < 0 }); drawRect({ pos: vec2(((time() * 22 * sentido) % T + T) % T - 4, T - 6), width: 8, height: 2, color: rgb(255, 220, 90), opacity: 0.7 }); return; } // faixa que corre no sentido da esteira
          drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(70, 74, 86) });
          drawRect({ pos: vec2(0, 0), width: T, height: 8, color: rgb(40, 42, 50) });
          const f = ((time() * 28 * sentido) % 16 + 16) % 16;
          for (let i = -1; i < 3; i++) {
            const bx = i * 16 + f - 6;
            if (bx < -2 || bx > T - 4) continue;
            drawTriangle({ p1: vec2(bx, 2), p2: vec2(bx + 8 * sentido, 4), p3: vec2(bx, 6), color: rgb(255, 200, 60) });
          }
          drawRect({ pos: vec2(0, 20), width: T, height: 2, color: rgb(30, 32, 40) });
        },
      }]);
    } else if (ch === "m") {
      const mola = add([pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), z(2), "chao", "mola", {
        sobe: 0,
        draw() {
          if (CEN("mola")) { const h = T - this.sobe * 8 - 1.5 * (0.5 + 0.5 * Math.sin(time() * 5 + x)); drawSprite({ sprite: CEN("mola"), pos: vec2(0, T - h), width: T, height: h }); return; }
          drawRect({ pos: vec2(0, 12), width: T, height: T - 12, color: rgb(90, 90, 110) });
          const h = 12 - this.sobe * 6;
          drawRect({ pos: vec2(2, 12 - h + 6), width: T - 4, height: 6, color: rgb(240, 70, 70) });
          for (let k = 0; k < 3; k++) drawLine({ p1: vec2(6, 12 - h + 12 + k * (h / 3)), p2: vec2(T - 6, 12 - h + 12 + k * (h / 3) + 2), width: 2, color: rgb(200, 200, 215) });
        },
      }]);
      mola.onUpdate(() => { mola.sobe = Math.max(0, mola.sobe - dt() * 5); });
      ctx.molas = ctx.molas || {}; ctx.molas[`${l},${c}`] = mola;
    } else if (ch === "f") {
      criarQueda(l, c);
    } else if (ch === "v") {
      const e = add([pos(x, y), area({ shape: new Rect(vec2(4, 14), 24, 18) }), "espinho_r", {
        ativo: false,
        draw() {
          const k = this.aviso ? 0.35 + 0.1 * Math.sin(time() * 40) : this.ativo ? 1 : 0.12;
          if (CEN("espinho_r")) { const h = Math.max(6, T * (0.2 + 0.8 * k)); drawSprite({ sprite: CEN("espinho_r"), pos: vec2(0, T - h), width: T, height: h, opacity: this.ativo || this.aviso ? 1 : 0.55 }); return; }
          drawRect({ pos: vec2(0, T - 4), width: T, height: 4, color: rgb(90, 90, 100) });
          for (let i = 0; i < 2; i++) drawTriangle({ p1: vec2(i * 16, T - 4), p2: vec2(i * 16 + 8, T - 4 - 20 * k), p3: vec2(i * 16 + 16, T - 4), color: this.ativo ? rgb(235, 235, 245) : rgb(255, 120, 90) });
        },
      }]);
      e.onUpdate(() => { const r = ritmoEspinho(time(), c); e.ativo = r.ativo; e.aviso = !r.ativo && r.aviso; });
    } else if (ch === "w" || ch === "z") {
      criarSerra(l, c, ch === "z");
    } else if (ch === "u") {
      const topo = l === 0 || celulas[l - 1][c] !== "u";
      add([pos(x, y), z(1), { // água por TRÁS do chão (a superfície fica rente ao chão), o desenho do cachorro fica por cima
        draw() {
          drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(40, 120, 220), opacity: 0.42 });
          drawRect({ pos: vec2(((time() * 14 + c * 9) % 40) - 4, 10 + 6 * ((c + l) % 3)), width: 14, height: 2, color: rgb(210, 235, 255), opacity: 0.35 }); // brilho que desliza
          if (topo) drawRect({ pos: vec2(0, 1 + 2 * Math.sin(time() * 3 + c)), width: T, height: 3, color: rgb(200, 230, 255), opacity: 0.8 });
        },
      }]);
      add([pos(x, y), z(14), { draw() { drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(40, 120, 220), opacity: 0.14 }); } }]); // leve tom azul por cima de quem está dentro d'água
    } else if (ch === "o") {
      (ctx.tochas = ctx.tochas || []).push({ x: x + 16, y: y + 8 });
      add([pos(x, y), z(91), {
        draw() {
          const f = 1 + 0.15 * Math.sin(time() * 9 + c);
          if (ctx.sala.escuro) for (let k = 3; k >= 1; k--) drawCircle({ pos: vec2(16, 10), radius: 34 * k * f, color: rgb(255, 190, 90), opacity: 0.12 });
          if (CEN("tocha")) drawCircle({ pos: vec2(16, 10), radius: 22 + 3 * Math.sin(time() * 9 + x), color: rgb(255, 170, 60), opacity: 0.16 }); // luz tremendo
          if (CEN("tocha")) { drawSprite({ sprite: CEN("tocha"), pos: vec2(16, 16), anchor: "center", width: 26 * (0.95 + 0.05 * f), height: 40 }); return; }
          drawRect({ pos: vec2(14, 14), width: 4, height: 18, color: rgb(90, 60, 40) });
          drawCircle({ pos: vec2(16, 9), radius: 7 * f, color: rgb(255, 150, 40) });
          drawCircle({ pos: vec2(16, 8), radius: 4 * f, color: rgb(255, 235, 140) });
        },
      }]);
    } else if (ch === "b") {
      add([rect(T, 14), pos(x, y), color(130, 85, 45), outline(2, rgb(70, 40, 20)), area(), body({ isStatic: true }), z(2), "chao"]);
    } else if (ch === "^") {
      // dois espinhos por quadradinho
      add([pos(x, y), area({ shape: new Rect(vec2(4, 14), 24, 18) }), "espinho", {
        draw() {
          if (CEN("espinho")) { drawSprite({ sprite: CEN("espinho"), pos: vec2(0, 0), width: T, height: T }); const g = (time() * 1.6 + x * 0.05) % 3; if (g < 1) drawCircle({ pos: vec2(8 + 16 * (x % 2 ? 0.2 : 0.8), 12 + g * 4), radius: 2 + (1 - g) * 2, color: rgb(255, 255, 255), opacity: 0.8 * (1 - g) }); return; } // brilhinho que passa pela ponta
          for (let i = 0; i < 2; i++) {
            drawTriangle({ p1: vec2(i * 16, T), p2: vec2(i * 16 + 8, 12), p3: vec2(i * 16 + 16, T), color: rgb(205, 210, 220) });
          }
        },
      }]);
    } else if (ch === "L") {
      add([rect(T, T - 6), pos(x, y + 6), color(255, 110, 20), area(), "lava"]);
    } else if (LETRA_ROBO[ch]) {
      criarInimigo(ctx, LETRA_ROBO[ch], x + T / 2, y + T);
    } else if (LETRA_ELITE[ch]) {
      criarInimigo(ctx, LETRA_ELITE[ch], x + T / 2, y + T, "elite");
    } else if (ch === "C") {
      if (!jogo.derrotados.includes(id)) {
        const boss = criarInimigo(ctx, "chefe", x + T / 2, y + T, sala.chefe);
        const r = sessao.respawn; // (modo preview: ao reviver, o chefão continua com a vida que tinha)
        if (ctx.entrada === "R" && r && r.id === id && r.bossVida > 0) boss.vida = Math.min(boss.vidaMax, r.bossVida);
      }
    } else if (ch === "I") {
      const info = (sala.itens || [])[numItem];
      const idItem = `${id}:${numItem}`;
      numItem++;
      if (info && !jogo.coletados.includes(idItem) && !(sessao.modo === "fases" && info.poder)) {   // (modo Fases: poder só vem do chefão)
        // sala secreta: o tesouro só aparece depois do desafio de ondas (veja desafio.js)
        if (sala.secreta && !jogo.coletados.includes("desafio:" + id)) (ctx.itensOcultos = ctx.itensOcultos || []).push({ info, idItem, x: x + T / 2, y: y + T / 2 });
        else criarItem(ctx, info, idItem, x + T / 2, y + T / 2);
      }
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

  // maré de lava (`mare: { ciclo, altura }`): a lava sobe e desce sobre o chão; fique nas plataformas altas quando ela sobe
  if (sala.mare) {
    const { ciclo = 9, altura = 2.2 } = sala.mare, t0 = time();
    const lava = add([pos(0, 0), area({ shape: new Rect(vec2(0, 0), 1, 1) }), "lava", z(8), {
      nivel: 0,
      draw() {
        const h = this.nivel * altura * T, top = (H - 1) * T - h;
        if (h > 1) {
          drawRect({ pos: vec2(0, top), width: W * T, height: h, color: rgb(255, 100, 20), opacity: 0.88 });
          const cm = ctx.cam, xa = cm ? Math.max(0, Math.floor((cm.x - LARGURA / 2) / 24) * 24) : 0, xb = cm ? Math.min(W * T, cm.x + LARGURA / 2 + 24) : W * T;
          for (let x = xa; x < xb; x += 24) drawCircle({ pos: vec2(x + 12, top + 2 * Math.sin(time() * 3 + x)), radius: 9, color: rgb(255, 170, 50), opacity: 0.9 });
        } else if (this.aviso) {
          for (let x = 0; x < W * T; x += 40) drawCircle({ pos: vec2(x + 10, (H - 1) * T - 3 - 3 * Math.abs(Math.sin(time() * 8 + x))), radius: 4, color: rgb(255, 150, 40), opacity: 0.9 }); // borbulha antes de subir
        }
      },
    }]);
    lava.onUpdate(() => {
      const ph = ((time() - t0) % ciclo) / ciclo;
      lava.aviso = ph > 0.3 && ph < 0.42;
      lava.nivel = ph < 0.42 ? 0 : ph < 0.55 ? (ph - 0.42) / 0.13 : ph < 0.82 ? 1 : 1 - (ph - 0.82) / 0.18;
      const h = lava.nivel * altura * T;
      lava.area.shape = h > 4 ? new Rect(vec2(0, (H - 1) * T - h), W * T, h) : new Rect(vec2(0, 0), 1, 1);
    });
  }

  // fuga: uma parede de lava corre atrás do cachorro (`fuga: { vel, espera }`): é só correr para a saída
  if (sala.fuga) {
    const { vel = 80, espera = 3 } = sala.fuga, t0 = time();
    const g = ctx.grupos[ctx.entrada];
    const daDireita = !!(g && g.c0 === W - 1 || (g && g.c1 === W - 1));
    const larg = 4 * T;
    const lava = add([pos(daDireita ? W * T : -larg, 0), area({ shape: new Rect(vec2(0, 0), larg, H * T) }), "lava", z(8), {
      draw() {
        drawRect({ pos: vec2(0, 0), width: larg, height: H * T, color: rgb(255, 100, 20), opacity: 0.9 });
        const borda = daDireita ? 0 : larg;
        for (let y = 0; y < H * T; y += 22) drawCircle({ pos: vec2(borda + (daDireita ? -1 : 1) * (4 + 5 * Math.sin(time() * 4 + y)), y), radius: 12, color: rgb(255, 180, 60) });
        drawRect({ pos: vec2(daDireita ? -30 : larg, 0), width: 30, height: H * T, color: rgb(255, 120, 30), opacity: 0.25 });
      },
    }]);
    lava.onUpdate(() => {
      const t = time() - t0;
      if (t < espera) return;
      lava.pos.x += (daDireita ? -1 : 1) * vel * dt();
      if (sala.fuga.ate != null) { // a lava pára numa coluna (para não invadir a arena do chefão)
        if (!daDireita) lava.pos.x = Math.min(lava.pos.x, sala.fuga.ate * T - larg);
        else lava.pos.x = Math.max(lava.pos.x, sala.fuga.ate * T);
      }
    });
  }

  // barreiras: uma saída trancada até um chefão ser derrotado (`trancas: { "2": "sala_do_chefe" }`)
  for (const [d, ate] of Object.entries(sala.trancas || {})) {
    const g = ctx.grupos[d];
    if (!g || jogo.derrotados.includes(ate) || jogo.coletados.includes(ate + ":chefe") || sessao.modo === "fases") continue;   // (no modo Fases não há barreira: o chefão é o fim da fase)
    const col = g.c0 === 0 ? g.c1 + 4 : g.c0 - 3; // um pouco antes da porta (o cachorro nasce junto dela)
    add([
      pos(col * T, T), area({ shape: new Rect(vec2(0, 0), T / 2, (H - 2) * T) }), body({ isStatic: true }), z(2), "chao", "barreira",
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
      "porta", { destino, digito: ch },
    ]);
    // modo Fases: a saída que termina a fase ganha uma bandeira
    const f = sessao.modo === "fases" ? faseAtual() : null;
    if (f && !f.chefe && f.fim.sala === ctx.id && f.fim.porta === ch) {
      const cx = ((g.c0 + g.c1 + 1) / 2) * T, base = (g.l1 + 1) * T, topo = Math.max(8, g.l0 * T - T);
      add([pos(cx, base), z(6), { draw() {
        const h = base - topo, bate = Math.sin(time() * 4) * 3;
        drawRect({ pos: vec2(-2, -h), width: 4, height: h, color: rgb(235, 235, 235) });
        drawPolygon({ pts: [vec2(2, -h), vec2(34 + bate, -h + 12), vec2(2, -h + 24)], color: rgb(255, 210, 60) });
        drawCircle({ pos: vec2(0, -h), radius: 5, color: rgb(255, 255, 255) });
      } }]);
    }
  }
}
