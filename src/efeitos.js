// EFEITOS: faíscas, poeira, o balanço dos bonecos e a transição entre salas.
import { LARGURA, ALTURA } from "./config.js";
import { opcoes } from "./opcoes.js";
import { ARTE } from "./arte.js";
import { ESCURO_CAIXA } from "./assets.js";

// efeitos antigos que já têm desenho novo (se o arquivo foi entregue)
const TROCA_ARTE = { explosao_robo: "fx_explosao", faisca_acerto: "fx_faisca_acerto", brilho_cura: "fx_cura" };

// Faíscas que pulam e somem (acertos, itens, explosões)
export function faiscas(x, y, cor = [255, 255, 255], n = 6) {
  for (let i = 0; i < n; i++) {
    const f = add([rect(4, 4), pos(x, y), anchor("center"), color(...cor), opacity(1), z(40),
      { vx: rand(-140, 140), vy: rand(-220, -20), t: 0.35 }]);
    f.onUpdate(() => {
      const d = dt();
      f.t -= d;
      f.pos.x += f.vx * d; f.pos.y += f.vy * d; f.vy += 600 * d;
      f.opacity = Math.max(0, f.t / 0.35);
      if (f.t <= 0) destroy(f);
    });
  }
}

// Desenho de efeito que cresce e some (explosão, faísca, brilho de cura)
// `nome` pode ser um efeito antigo ("faisca_acerto") ou um desenho novo ("fx_mordida"); sem o desenho, não faz nada.
// `espelhar` vira o desenho para a esquerda; `sobe` faz o efeito subir (px/s).
export function efeito(nome, x, y, tamanho = 48, dur = 0.35, espelhar = false, sobe = 0) {
  const chave = ARTE[nome] ? nome : ARTE[TROCA_ARTE[nome]] ? TROCA_ARTE[nome] : null;
  if (!chave && !TROCA_ARTE[nome] && nome.startsWith("fx_")) return;
  const larg = chave ? ARTE[chave].w : 128;
  const e = add([sprite(chave ? "arte-" + chave : "fx-" + nome), pos(x, y), anchor("center"), opacity(1), scale(0.3), z(45), { t: dur }]);
  e.onUpdate(() => {
    e.t -= dt();
    const k = 1 - Math.max(0, e.t) / dur;               // 0 -> 1
    const m = (tamanho / larg) * (0.4 + 0.8 * k);       // cresce
    e.scale = vec2(espelhar ? -m : m, m);
    e.pos.y -= sobe * dt();
    e.opacity = 1 - k * k;                              // some
    if (e.t <= 0) destroy(e);
  });
}

// Número de dano que sobe e some (o jogador pode desligar nas opções)
export function numeroFlutuante(x, y, valor, cor = [255, 255, 255]) {
  if (!opcoes.numeros) return;
  const n = add([text(typeof valor === "string" ? valor : String(Math.round(valor * 10) / 10), { size: 14 }), pos(x, y - 16), anchor("center"), color(...cor), opacity(1), z(60), { t: 0.7 }]);
  n.onUpdate(() => {
    const d = dt();
    n.t -= d;
    n.pos.y -= 42 * d;
    n.opacity = Math.max(0, n.t / 0.7);
    if (n.t <= 0) destroy(n);
  });
}

// Poeirinha ao pousar ou deslizar
export function poeira(x, y, n = 4) {
  for (let i = 0; i < n; i++) {
    const f = add([circle(rand(2, 4)), pos(x + rand(-8, 8), y), anchor("center"), color(210, 200, 180), opacity(0.7), z(8),
      { vx: rand(-40, 40), vy: rand(-40, -10), t: 0.4 }]);
    f.onUpdate(() => {
      const d = dt();
      f.t -= d;
      f.pos.x += f.vx * d; f.pos.y += f.vy * d;
      f.opacity = Math.max(0, f.t / 0.4) * 0.7;
      if (f.t <= 0) destroy(f);
    });
  }
}

// Movimento dos bonecos: como cada um é uma imagem só, a gente balança, amassa e estica o desenho.
//   visual = o desenho, k = tamanho dele, yBase = onde fica o "pé" em relação ao corpo
export function animar(visual, k, yBase, andando, noChao) {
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

// Tela preta que clareia ao entrar numa sala
export function aparecerDevagar() {
  const cortina = add([rect(LARGURA, ALTURA), pos(0, 0), color(0, 0, 0), opacity(1), fixed(), z(200)]);
  cortina.onUpdate(() => {
    cortina.opacity -= dt() * 4;
    if (cortina.opacity <= 0) destroy(cortina);
  });
}

// Clima da sala (só visual): "chuva" ou "neblina". Pode ser desligado nas opções (celular fraco).
export function criarClima(tipo) {
  if (!tipo || !opcoes.clima) return;
  if (tipo === "chuva") {
    for (let i = 0; i < 45; i++) {
      const g = add([rect(2, rand(10, 18)), pos(rand(0, LARGURA), rand(0, ALTURA)), color(170, 200, 255), opacity(0.45), fixed(), z(60), { v: rand(380, 520) }]);
      g.onUpdate(() => {
        g.pos.y += g.v * dt(); g.pos.x -= 60 * dt();
        if (g.pos.y > ALTURA) { g.pos.y = -20; g.pos.x = rand(0, LARGURA + 60); }
      });
    }
    add([rect(LARGURA, ALTURA), pos(0, 0), color(20, 30, 60), opacity(0.12), fixed(), z(59)]); // céu fechado
    // raios de vez em quando: clarão branco na tela
    const clarao = add([rect(LARGURA, ALTURA), pos(0, 0), color(235, 240, 255), opacity(0), fixed(), z(62), { espera: rand(6, 12), t: 0 }]);
    clarao.onUpdate(() => {
      clarao.espera -= dt();
      if (clarao.espera <= 0) { clarao.espera = rand(7, 14); clarao.t = 0.35; }
      if (clarao.t > 0) { clarao.t -= dt(); clarao.opacity = clarao.t > 0.2 ? 0.55 : clarao.t > 0.12 ? 0.05 : clarao.t > 0 ? 0.35 : 0; }
      else clarao.opacity = Math.max(0, clarao.opacity - dt() * 3);
    });
  } else if (tipo === "neblina") {
    for (let i = 0; i < 7; i++) {
      const n = add([rect(rand(220, 380), rand(50, 90), { radius: 40 }), pos(rand(-100, LARGURA), rand(0, ALTURA - 60)), color(235, 240, 250), opacity(0.13), fixed(), z(60), { v: rand(8, 22) }]);
      n.onUpdate(() => { n.pos.x += n.v * dt(); if (n.pos.x > LARGURA + 20) n.pos.x = -n.width - 20; });
    }
  }
}

// Vento (só desenho): riscos brancos correm pela tela. `ctx.ventoAtual` é preenchido pelo jogador a cada quadro.
export function criarVento(ctx) {
  if (!ctx.vento) return;
  for (let i = 0; i < 22; i++) {
    const r = add([rect(rand(18, 44), 2), pos(rand(0, LARGURA), rand(0, ALTURA)), color(235, 245, 255), opacity(0), fixed(), z(61), { }]);
    r.onUpdate(() => {
      const v = ctx.ventoAtual;
      if (!v || (!v.f && !v.aviso)) { r.opacity = Math.max(0, r.opacity - dt() * 2); return; }
      const lado = v.f ? Math.sign(v.f) : v.aviso;
      const forte = v.f ? 1 : 0.35;
      r.opacity = 0.5 * forte;
      r.pos.x += lado * (v.f ? 520 : 180) * dt();
      if (r.pos.x > LARGURA + 60) r.pos.x = -60;
      if (r.pos.x < -60) r.pos.x = LARGURA + 60;
    });
  }
}

// Escuro: só se vê um círculo em volta do cachorro. O Lampião aumenta o círculo. Tochas do mapa iluminam em volta delas.
export function criarEscuro(ctx, jogo) {
  if (!ctx.sala.escuro) return;
  const alvoRaio = () => {
    let r = (jogo.habilidades.lampiao ? 250 : 95) * (typeof ctx.sala.escuro === "number" ? ctx.sala.escuro : 1);
    const j = ctx.jogador;
    if (j) for (const t of ctx.tochas || []) r = Math.max(r, r + Math.max(0, 1 - Math.hypot(t.x - j.pos.x, t.y - j.pos.y) / 220) * 90); // perto de uma tocha enxerga mais
    return r;
  };
  let raio = alvoRaio();
  add([pos(0, 0), fixed(), z(90), {
    draw() {
      const j = ctx.jogador, cam = ctx.cam;
      if (!j || !cam) return;
      raio += (alvoRaio() - raio) * Math.min(1, dt() * 3);
      const cx = j.pos.x - (cam.x - LARGURA / 2), cy = j.pos.y - (cam.y - ALTURA / 2);
      // a luz é uma imagem de degradê (criada em assets.js) esticada; o resto da tela é preenchido com 4 retângulos escuros
      const S = raio * ESCURO_CAIXA, escuro = 0.94, cor = rgb(0, 0, 8);
      if (!getSprite("escuro-luz")) return;
      drawSprite({ sprite: "escuro-luz", pos: vec2(cx - S, cy - S), width: S * 2, height: S * 2 });
      const x0 = Math.max(0, cx - S + 1), x1 = Math.min(LARGURA, cx + S - 1), y0 = Math.max(0, cy - S + 1), y1 = Math.min(ALTURA, cy + S - 1);   // (1 px de sobra: sem linha na emenda)
      if (y0 > 0) drawRect({ pos: vec2(0, 0), width: LARGURA, height: y0, color: cor, opacity: escuro });
      if (y1 < ALTURA) drawRect({ pos: vec2(0, y1), width: LARGURA, height: ALTURA - y1, color: cor, opacity: escuro });
      if (x0 > 0) drawRect({ pos: vec2(0, y0), width: x0, height: y1 - y0, color: cor, opacity: escuro });
      if (x1 < LARGURA) drawRect({ pos: vec2(x1, y0), width: LARGURA - x1, height: y1 - y0, color: cor, opacity: escuro });
    },
  }]);
}
