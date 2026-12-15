// EFEITOS: faíscas, poeira, o balanço dos bonecos e a transição entre salas.
import { LARGURA, ALTURA } from "./config.js";
import { opcoes } from "./opcoes.js";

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
export function efeito(nome, x, y, tamanho = 48, dur = 0.35) {
  const e = add([sprite("fx-" + nome), pos(x, y), anchor("center"), opacity(1), scale(0.3), z(45), { t: dur }]);
  e.onUpdate(() => {
    e.t -= dt();
    const k = 1 - Math.max(0, e.t) / dur;               // 0 -> 1
    e.scale = vec2((tamanho / 128) * (0.4 + 0.8 * k));  // cresce
    e.opacity = 1 - k * k;                              // some
    if (e.t <= 0) destroy(e);
  });
}

// Número de dano que sobe e some (o jogador pode desligar nas opções)
export function numeroFlutuante(x, y, valor, cor = [255, 255, 255]) {
  if (!opcoes.numeros) return;
  const n = add([text(String(Math.round(valor * 10) / 10), { size: 14 }), pos(x, y - 16), anchor("center"), color(...cor), opacity(1), z(60), { t: 0.7 }]);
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
