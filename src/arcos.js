// MOEDAS EM ARCO: como no Mario, as moedas desenham o caminho do pulo.
// Põe um arco de moedas sobre cada buraco do chão e uma fileira em cima de plataformas soltas.
// Cada moeda pega fica registrada e não volta. Pegou todas: bônus de +5.
import { T } from "./config.js";
import { jogo } from "./estado.js";
import { SOLIDOS } from "./terreno.js";

const MAX_MOEDAS = 16;

export function colocarArcos(ctx) {
  const { sala, id, celulas, H, W } = ctx;
  if (sala.chefe || sala.final || jogo.coletados.includes("arcos:" + id)) return;
  const solido = (l, c) => l >= 0 && l < H && c >= 0 && c < W && SOLIDOS.includes(celulas[l][c]);
  const vazio = (l, c) => l >= 0 && l < H && c >= 0 && c < W && celulas[l][c] === " ";
  const pontos = [];

  // 1) buracos no chão (até 7 quadradinhos de largura): arco por cima
  const chao = H - 1;
  for (let c = 1; c < W - 1; c++) {
    if (solido(chao, c) || !solido(chao, c - 1)) continue;
    let c1 = c; while (c1 < W && !solido(chao, c1)) c1++;
    if (c1 >= W) break;
    const largura = c1 - c;
    if (largura >= 2 && largura <= 7 && vazio(chao - 1, c - 1) && vazio(chao - 1, c1)) {
      const n = largura + 2;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        pontos.push({ x: (c - 1 + t * (largura + 2)) * T, y: chao * T - 26 - Math.sin(t * Math.PI) * 74 });
      }
    }
    c = c1;
  }

  // 2) plataformas soltas (3 ou mais quadradinhos, com ar livre em cima): fileira de 3 moedas
  let plataformas = 0;
  for (let l = 3; l < H - 3 && plataformas < 3; l++) {
    for (let c = 1; c < W - 3 && plataformas < 3; c++) {
      if (!solido(l, c) || solido(l, c - 1)) continue;
      let c1 = c; while (solido(l, c1)) c1++;
      const larg = c1 - c;
      let livre = larg >= 3;
      for (let k = c; k < c1 && livre; k++) if (!vazio(l - 1, k) || !vazio(l - 2, k)) livre = false;
      if (livre && celulas[l][c] !== "=" && celulas[l][c] !== "b") livre = false;
      if (livre) {
        const meio = (c + c1) / 2;
        for (let i = -1; i <= 1; i++) pontos.push({ x: (meio + i * 0.9) * T, y: l * T - 20 });
        plataformas++;
      }
      c = c1;
    }
  }

  const lista = pontos.filter((q) => { const l = Math.floor(q.y / T), c = Math.floor(q.x / T); return !solido(l, c) && !(l >= 0 && l < H && c >= 0 && c < W && "^wzv".includes(celulas[l][c])); }).slice(0, MAX_MOEDAS);
  if (lista.length < 3) return;
  // cada moeda pega fica registrada (não dá para ganhar moedas de novo saindo e voltando)
  const pegas = lista.map((_, i) => jogo.coletados.includes(`arcos:${id}:${i}`));
  ctx.arcos = { total: lista.length, pegos: pegas.filter(Boolean).length };
  for (const [i, q] of lista.entries()) {
    if (pegas[i]) continue;
    const m = add([sprite("ui-moeda_pata"), scale(18 / 96), pos(q.x, q.y), anchor("center"), area(), z(19), "moedafixa", { y0: q.y, fase: q.x * 0.05, idx: i }]);
    m.onUpdate(() => { m.pos.y = m.y0 + Math.sin(time() * 4 + m.fase) * 2.5; });
  }
}
