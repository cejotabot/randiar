// Confere o mapa do mundo (src/mundo.js): saídas que combinam, itens contados, bichos em cima do chão.
// Uso: node testes/validar_mundo.mjs
import { SALAS } from "../src/mundo.js";
import { SALAS_PREVIEW } from "../src/preview.js";
Object.assign(SALAS, SALAS_PREVIEW); // (as salas do ?preview passam pelas mesmas regras)

let ok = true;
const erro = (...a) => { ok = false; console.log("ERRO:", ...a); };

function grupo(mapa, ch) {
  const cel = [];
  mapa.forEach((l, r) => [...l].forEach((x, c) => { if (x === ch) cel.push([r, c]); }));
  if (!cel.length) return null;
  const rs = cel.map((x) => x[0]), cs = cel.map((x) => x[1]);
  return { r0: Math.min(...rs), r1: Math.max(...rs), c0: Math.min(...cs), c1: Math.max(...cs), n: cel.length };
}

for (const [id, s] of Object.entries(SALAS)) {
  const W = s.mapa[0].length, H = s.mapa.length;
  s.mapa.forEach((l, i) => { if (l.length !== W) erro(id, "linha", i, "com largura diferente"); });
  const solido = (r, c) => r >= 0 && r < H && c >= 0 && c < W && "=bxyfi<>mja".includes(s.mapa[r][c]);

  // chefões e saídas trancadas
  if (s.chefe && !s.mapa.join("").includes("C")) erro(id, "tem chefe mas não tem C no mapa");
  if (s.mapa.join("").includes("C") && !s.chefe) erro(id, "tem C no mapa mas falta `chefe`");
  for (const [d, ate] of Object.entries(s.trancas || {})) {
    if (!SALAS[ate] || !SALAS[ate].chefe) erro(id, "tranca", d, "espera o chefão de", ate, "que não existe");
    if (!s.portas[d]) erro(id, "tranca em porta que não existe:", d);
  }
  if (!s.final && s.chefe && !s.chefe.startsWith("mini_") && s.portas["2"] && !(s.trancas && s.trancas["2"] === id)) erro(id, "chefão sem a saída trancada");

  // saídas
  const digitos = new Set([...s.mapa.join("")].filter((x) => x >= "1" && x <= "9"));
  for (const d of digitos) if (!s.portas[d]) erro(id, "saída", d, "sem destino em portas");
  for (const [d, dest] of Object.entries(s.portas)) {
    if (!digitos.has(d)) erro(id, "portas tem", d, "mas o mapa não");
    const o = SALAS[dest.para];
    if (!o) { erro(id, "destino não existe:", dest.para); continue; }
    const volta = o.portas[dest.entrada];
    if (!volta || volta.para !== id || volta.entrada !== d) erro(id, d, "->", dest.para, dest.entrada, "não volta direito");
    const g = grupo(s.mapa, d), h = grupo(o.mapa, dest.entrada);
    if (!g || !h) { erro(id, d, "grupo faltando"); continue; }
    if (g.n !== (g.r1 - g.r0 + 1) * (g.c1 - g.c0 + 1)) erro(id, d, "saída não é um retângulo");
    // alinhamento no mapa do mundo (salas secretas ficam numa faixa só delas: sem alinhamento)
    if (s.secreta || o.secreta) continue;
    const oW = o.mapa[0].length, oH = o.mapa.length;
    if (g.c0 === 0 && g.c1 === 0) { // esquerda
      if (s.origem[0] !== o.origem[0] + oW || s.origem[1] + g.r0 !== o.origem[1] + h.r0) erro(id, d, "saída da esquerda desalinhada com", dest.para);
    } else if (g.c0 === W - 1) { // direita
      if (s.origem[0] + W !== o.origem[0] || s.origem[1] + g.r0 !== o.origem[1] + h.r0) erro(id, d, "saída da direita desalinhada com", dest.para);
    } else if (g.r0 === 0) { // cima
      if (s.origem[1] !== o.origem[1] + oH || s.origem[0] + g.c0 !== o.origem[0] + h.c0) erro(id, d, "saída de cima desalinhada com", dest.para);
    } else if (g.r1 === H - 1) { // baixo
      if (s.origem[1] + H !== o.origem[1] || s.origem[0] + g.c0 !== o.origem[0] + h.c0) erro(id, d, "saída de baixo desalinhada com", dest.para);
    } else erro(id, d, "saída não está na borda");
  }

  // itens
  const nI = [...s.mapa.join("")].filter((x) => x === "I").length;
  if (nI !== (s.itens || []).length) erro(id, "marcas I =", nI, "mas itens =", (s.itens || []).length);

  // quem precisa de chão embaixo
  s.mapa.forEach((l, r) => [...l].forEach((x, c) => {
    if ("ESBCIHV@TRPGUQNJMWXFAOZKYvo".includes(x) && !solido(r + 1, c) && !("up".includes(s.mapa[r + 1]?.[c]) && solido(r + 2, c))) erro(id, `'${x}' sem chão embaixo em linha ${r}, coluna ${c}`);
  }));
}

// terreno de cada mundo + arena de chefão limpa + vento só no alto
const conta = (reg, ch) => Object.entries(SALAS).filter(([i, x]) => x.regiao === reg && !i.startsWith("pv_")).map((e) => e[1]).reduce((n, x) => n + x.mapa.join("").split(ch).length - 1, 0);
if (conta("vulcao", "L") < 50) erro("vulcão com pouca lava:", conta("vulcao", "L"));
if (conta("deserto", "a") < 60) erro("deserto com pouca areia:", conta("deserto", "a"));
if (conta("montanha", "i") < 100) erro("montanha com pouco gelo:", conta("montanha", "i"));
if (conta("torre", "i") > 0) erro("só a Montanha tem gelo; a Torre ainda tem", conta("torre", "i"));
for (const [id, s] of Object.entries(SALAS)) {
  if (s.vento && !s.vento.altoAte && !id.startsWith("pv_")) erro(id, "vento sem altoAte (deve soprar só nas linhas de cima)");
  if (s.chefe && !id.startsWith("pv_")) s.mapa.forEach((l, r) => [...l].forEach((x, c) => {
    if (r > 0 && r < s.mapa.length - 1 && c > 0 && c < l.length - 1 && "=bfi<>m".includes(x)) erro(id, "sala de chefão com andaime em", r, c);
  }));
}

// todas as salas se alcançam
const visto = new Set(["vila", "pv_floresta"]), fila = ["vila", "pv_floresta"];
while (fila.length) for (const d of Object.values(SALAS[fila.pop()].portas)) if (!visto.has(d.para)) { visto.add(d.para); fila.push(d.para); }
for (const id of Object.keys(SALAS)) if (!visto.has(id)) erro("sala isolada:", id);

console.log(ok ? `salas: ${Object.keys(SALAS).length} -> TUDO CERTO` : "TEM ERROS (veja acima)");
process.exit(ok ? 0 : 1);
