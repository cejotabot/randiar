// ALCANCE: simula o cachorro (com a física de verdade do jogo) para ver se dá para chegar em tudo:
// todas as saídas, itens, casinhas e o chefão, na ordem em que os poderes são ganhos.
// Não usa o Kaplay: é uma simulação própria, bem parecida (gravidade, pulo, pulo duplo, dash, escorregada).
// Uso: node testes/alcance.mjs
globalThis.screen = { width: 1920, height: 1080 }; // (config.js olha a tela)
const { T, VEL, FORCA_PULO, DASH_VEL, DASH_DUR, CAIXA_W, CAIXA_H, CAIXA_BAIXO } = await import("../src/config.js");
const { SALAS } = await import("../src/mundo.js");

const G = 1400, DT = 1 / 60, PASSO = 12;
const IDS = Object.keys(SALAS);

function preparar(id, hab) {
  const s = SALAS[id], mapa = s.mapa, H = mapa.length, W = mapa[0].length;
  const solido = (r, c) => r >= 0 && r < H && c >= 0 && c < W && (("=bfi<>m" + (process.env.J_SOLIDO ? "j" : "")).includes(mapa[r][c]) || (mapa[r][c] === "x" && !hab.superMordida)); // ("y" = bloco fraco: a mordida normal quebra, então conta como aberto)
  const perigo = (r, c) => r >= 0 && r < H && c >= 0 && c < W && (mapa[r][c] === "^" || mapa[r][c] === "L");
  // alvos
  const alvos = []; const grupos = {};
  let nItem = 0;
  mapa.forEach((l, r) => [...l].forEach((ch, c) => {
    if (ch >= "1" && ch <= "9") { const g = grupos[ch] || (grupos[ch] = { c0: c, c1: c, r0: r, r1: r }); g.c0 = Math.min(g.c0, c); g.c1 = Math.max(g.c1, c); g.r0 = Math.min(g.r0, r); g.r1 = Math.max(g.r1, r); }
    else if (ch === "I") alvos.push({ tipo: "item", info: (s.itens || [])[nItem++], x0: c * T + T / 2 - 13 - CAIXA_W / 2, x1: c * T + T / 2 + 13 + CAIXA_W / 2, y0: r * T + T / 2 - 13 - CAIXA_H / 2, y1: r * T + T / 2 + 13 + CAIXA_H / 2, nome: `item ${nItem - 1} (${r},${c})` });
    else if (ch === "H" || ch === "V" || ch === "C") alvos.push({ tipo: ch, x0: c * T - 20, x1: c * T + T + 20, y0: r * T - 40, y1: r * T + T + 10, nome: `${ch} (${r},${c})` });
  }));
  for (const d in grupos) { const g = grupos[d]; alvos.push({ tipo: "porta", d, x0: g.c0 * T - CAIXA_W / 2, x1: (g.c1 + 1) * T + CAIXA_W / 2, y0: g.r0 * T - CAIXA_H / 2, y1: (g.r1 + 1) * T + CAIXA_H / 2, nome: `saída ${d}` }); }
  const cabe = (x, y, h) => { // caixa com centro-x x, pés em y (y = base)
    const x0 = x - CAIXA_W / 2 + 0.01, x1 = x + CAIXA_W / 2 - 0.01, y0 = y - h + 0.01, y1 = y - 0.01;
    for (let r = Math.floor(y0 / T); r <= Math.floor(y1 / T); r++) for (let c = Math.floor(x0 / T); c <= Math.floor(x1 / T); c++) if (solido(r, c)) return false;
    return true;
  };
  const mortal = (x, y, h) => {
    const x0 = x - CAIXA_W / 2 + 4, x1 = x + CAIXA_W / 2 - 4, y0 = y - h + 4, y1 = y - 2;
    for (let r = Math.floor(y0 / T); r <= Math.floor(y1 / T); r++) for (let c = Math.floor(x0 / T); c <= Math.floor(x1 / T); c++) if (perigo(r, c)) return true;
    return false;
  };
  const noChao = (x, y) => !cabe(x, y + 1, CAIXA_H);
  return { s, H, W, solido, cabe, mortal, noChao, alvos, grupos, altura: H * T, largura: W * T };
}

// Simula um "plano" de botões a partir de um estado. Devolve { pouso, tocou } (pouso = null se morreu/saiu).
function simular(R, x, y, vy, pulos, plano, hab) {
  const tocou = new Set();
  const marcar = (x, y) => {
    for (const a of R.alvos) if (x >= a.x0 && x <= a.x1 && y - CAIXA_H <= a.y1 && y >= a.y0) tocou.add(a);
  };
  let t = 0, dashT = 0, dashUsado = false, dashDir = 1, jaPulou2 = false, dashFeito = false, naTerra = false;
  let dirAtual = plano.d1;
  for (let i = 0; i < 160; i++) {
    t = i * DT;
    if (plano.tc != null && t >= plano.tc) dirAtual = plano.d2;
    if (!jaPulou2 && plano.t2 != null && t >= plano.t2 && hab.puloDuplo && pulos < 2) { vy = -FORCA_PULO; pulos = 2; jaPulou2 = true; }
    if (!dashFeito && plano.td != null && t >= plano.td && hab.dash) { dashT = DASH_DUR; dashFeito = true; dashDir = dirAtual || plano.face; }
    let vx = dirAtual * VEL;
    if (dashT > 0) { vx = dashDir * DASH_VEL; vy = 0; dashT -= DT; }
    else vy += G * DT;
    // x
    const nx = x + vx * DT;
    if (R.cabe(nx, y, CAIXA_H)) x = nx;
    // y
    const ny = y + vy * DT;
    if (R.cabe(x, ny, CAIXA_H)) { y = ny; naTerra = false; }
    else if (vy > 0) { // pousou: acha o ponto onde encosta no chão
      let lo = y, hi = ny;
      for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (R.cabe(x, m, CAIXA_H)) lo = m; else hi = m; }
      y = lo; naTerra = true; vy = 0;
    }
    else vy = 0;
    marcar(x, y);
    if (R.mortal(x, y, CAIXA_H)) return { pouso: null, tocou };
    if (y - CAIXA_H > R.altura + 60) return { pouso: null, tocou, caiu: true };
    if (x < -40 || x > R.largura + 40) return { pouso: null, tocou };
    if (naTerra && dashT <= 0) {
      // pousou: só vale se tem chão de verdade
      if (R.noChao(x, y)) return { pouso: { x, y }, tocou };
    }
  }
  return { pouso: null, tocou };
}

function planos(hab) {
  const lista = [];
  const dirs = [-1, 0, 1];
  const t2s = hab.puloDuplo ? [null, 0.1, 0.3, 0.5, 0.7] : [null];
  const tds = hab.dash ? [null, 0, 0.25, 0.5] : [null];
  for (const d1 of dirs) {
    const horarios = [[null, d1]];
    for (const tc of [0.25, 0.5]) for (const d2 of dirs) if (d2 !== d1) horarios.push([tc, d2]);
    for (const [tc, d2] of horarios) for (const t2 of t2s) for (const td of tds) lista.push({ d1, tc, d2, t2, td, face: d1 || 1 });
  }
  return lista;
}

// Explora uma sala a partir de uma entrada. Devolve os alvos tocados.
const cacheExpl = new Map();
function explorar(id, entrada, hab) {
  const ck = `${id}:${entrada}:${hab.puloDuplo}${hab.dash}${hab.escorregada}${hab.superMordida}`;
  if (cacheExpl.has(ck)) return cacheExpl.get(ck);
  const res = explorarDeVerdade(id, entrada, hab);
  cacheExpl.set(ck, res);
  return res;
}
function explorarDeVerdade(id, entrada, hab) {
  const R = preparar(id, hab);
  const tocados = new Set();
  const visitados = new Set();
  const fila = [];
  const chave = (x, y) => `${Math.round(x / PASSO)},${Math.round(y)}`;
  const ps = planos(hab);
  const semPulo = ps.filter((p) => p.t2 == null || true);
  function colocar(x, y) {
    const k = chave(x, y);
    if (visitados.has(k)) return;
    visitados.add(k); fila.push({ x, y });
  }
  // ponto de partida
  const g = R.grupos[entrada];
  let ini;
  if (entrada === "@") {
    let p; R.s.mapa.forEach((l, r) => { const c = l.indexOf("@"); if (c >= 0) p = { x: c * T + T / 2, y: (r + 1) * T - 1 }; });
    ini = { x: p.x, y: p.y, vy: 0 };
  } else if (g.r0 === 0) ini = { x: ((g.c0 + g.c1 + 1) / 2) * T, y: (g.r1 + 1) * T + 24 + CAIXA_H / 2, vy: 0 };
  else if (g.r1 === R.H - 1) { // veio por baixo: nasce em pé ao lado do buraco (como no jogo)
    const chao = (c) => R.solido(g.r0, c) && !R.solido(g.r0 - 1, c);
    if (chao(g.c0 - 1)) ini = { x: g.c0 * T - 18, y: g.r0 * T - 1, vy: 0 };
    else if (chao(g.c1 + 1)) ini = { x: (g.c1 + 1) * T + 18, y: g.r0 * T - 1, vy: 0 };
    else ini = { x: ((g.c0 + g.c1 + 1) / 2) * T, y: g.r0 * T - 24 + CAIXA_H / 2, vy: -600 };
  }
  else if (g.c0 === 0) ini = { x: (g.c1 + 1) * T + 20, y: (g.r1 + 1) * T - 1, vy: 0 };
  else ini = { x: g.c0 * T - 20, y: (g.r1 + 1) * T - 1, vy: 0 };
  const r0 = simular(R, ini.x, ini.y, ini.vy, 0, { d1: 0, tc: null, d2: 0, t2: null, td: null, face: 1 }, hab);
  r0.tocou.forEach((a) => tocados.add(a));
  if (entrada === "@") colocar(ini.x, ini.y); // começa em pé
  else if (r0.pouso) colocar(r0.pouso.x, r0.pouso.y);
  // se a entrada tem outros planos de queda (ex.: cair e pular junto) tenta alguns
  if (!r0.pouso && entrada !== "@") for (const p of ps) { const r = simular(R, ini.x, ini.y, ini.vy, 0, p, hab); r.tocou.forEach((a) => tocados.add(a)); if (r.pouso) colocar(r.pouso.x, r.pouso.y); }
  while (fila.length) {
    const { x, y } = fila.pop();
    for (const a of R.alvos) if (x >= a.x0 && x <= a.x1 && y - CAIXA_H <= a.y1 && y >= a.y0) tocados.add(a);
    // andar
    for (const d of [-1, 1]) {
      const nx = x + d * PASSO;
      if (R.cabe(nx, y, CAIXA_H) && R.noChao(nx, y)) colocar(nx, y);
      else if (hab.escorregada && R.cabe(nx, y, CAIXA_BAIXO) && R.noChao(nx, y)) { // túnel baixo: escorrega até sair
        let cx = nx;
        for (let k = 0; k < 80; k++) {
          for (const a of R.alvos) if (cx >= a.x0 && cx <= a.x1 && y - CAIXA_H <= a.y1 && y >= a.y0) tocados.add(a);
          if (R.cabe(cx, y, CAIXA_H) && R.noChao(cx, y)) { colocar(cx, y); }
          const px = cx + d * PASSO;
          if (!(R.cabe(px, y, CAIXA_BAIXO) && R.noChao(px, y))) break;
          cx = px;
        }
      }
    }
    // pular / cair (planos completos). `jump` = pulo normal; sem pulo = só cair da beirada
    const beirada = !R.noChao(x - PASSO, y) || !R.noChao(x + PASSO, y) || !R.cabe(x - PASSO, y, CAIXA_H) || !R.cabe(x + PASSO, y, CAIXA_H);
    const sobMola = R.s.mapa[Math.floor((y + 4) / T)] && R.s.mapa[Math.floor((y + 4) / T)][Math.floor(x / T)] === "m";
    for (const p of ps) {
      const r = simular(R, x, y, -FORCA_PULO * (sobMola ? 1.5 : 1), 1, p, hab);
      r.tocou.forEach((a) => tocados.add(a));
      if (r.pouso) colocar(r.pouso.x, r.pouso.y);
    }
    if (beirada) for (const p of ps) {
      if (p.d1 === 0 && p.tc == null) continue;
      const r = simular(R, x + (p.d1 || 0) * 4, y, 0, 1, p, hab);
      r.tocou.forEach((a) => tocados.add(a));
      if (r.pouso) colocar(r.pouso.x, r.pouso.y);
    }
  }
  return tocados;
}

// ---- progressão do jogo inteiro ----
const hab = { puloDuplo: false, dash: false, escorregada: false, superMordida: false };
const poderesGanhos = [];
let entradas = new Set(["vila:@"]);
const tocadosPorSala = {}; // id -> Set de nomes
let mudou = true, rodada = 0;
const feito = {}; // entrada -> poderes que o cachorro tinha quando ela foi explorada (só explora de novo se ganhou poder novo)
while (mudou && rodada < 300) {
  mudou = false; rodada++;
  for (const e of [...entradas]) {
    const [id, ent] = e.split(":");
    const assinatura = JSON.stringify(hab);
    if (feito[e] === assinatura) continue;
    feito[e] = assinatura;
    const t0 = Date.now(); const toc = explorar(id, ent, hab); if (process.env.VERBOSO) console.log(rodada, id, ent, Date.now() - t0, 'ms');
    tocadosPorSala[id] ||= new Set();
    for (const a of toc) {
      tocadosPorSala[id].add(a.nome);
      if (a.tipo === "porta") {
        const dest = SALAS[id].portas[a.d];
        const k = `${dest.para}:${dest.entrada}`;
        if (!entradas.has(k)) { entradas.add(k); mudou = true; }
      } else if (a.tipo === "item" && a.info && a.info.poder) {
        const p = a.info.poder;
        if (p === process.env.SEM) continue;
        if (p in hab && !hab[p]) { hab[p] = true; poderesGanhos.push(`${p} (em ${id})`); mudou = true; }
        else if (!(p in hab) && !poderesGanhos.some((x) => x.startsWith(p))) poderesGanhos.push(`${p} (em ${id})`);
      }
    }
  }
}

let ok = true;
for (const id of IDS) {
  const R = preparar(id, { superMordida: true });
  const faltam = R.alvos.filter((a) => !(tocadosPorSala[id] || new Set()).has(a.nome)).map((a) => a.nome);
  if (!tocadosPorSala[id]) { console.log(`[${id}] sala nunca alcançada`); ok = false; continue; }
  if (faltam.length) { ok = false; console.log(`[${id}] NÃO alcança: ${faltam.join(", ")}`); }
}
console.log("poderes na ordem:", poderesGanhos.join(" -> "));
console.log(ok ? "ALCANCE: tudo alcançável" : "ALCANCE: veja acima (a simulação é uma boa aproximação, não é perfeita)");
process.exit(ok ? 0 : 1);
