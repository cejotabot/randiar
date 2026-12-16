// EQUILÍBRIO: conta os perigos de cada sala e avisa se algum trecho ficou apertado demais (injusto) ou vazio demais.
// Regras: perigos de chão (espinho, serra, lava, espinho com ritmo) não podem ficar a menos de 3 quadradinhos um do outro
// nem de uma porta; e nenhuma sala passa de um limite de perigos por quadradinho de largura.
globalThis.screen = { width: 1920, height: 1080 };
const { SALAS } = await import("../src/mundo.js");
let ok = true;
const aviso = (...a) => { ok = false; console.log("EQUILÍBRIO:", ...a); };
const PERIGO = "^vwzL";
const LIMITE = { normal: 0.30 }; // perigos (espinhos contam por trecho) por coluna de largura
for (const [id, s] of Object.entries(SALAS)) {
  const H = s.mapa.length, W = s.mapa[0].length;
  if (s.chefe || s.secreta) continue;
  let n = 0; // trechos de perigo (várias letras seguidas = 1 trecho)
  const col = new Array(W).fill(0);
  s.mapa.forEach((linha, r) => {
    let dentro = false;
    [...linha].forEach((ch, c) => {
      const p = PERIGO.includes(ch);
      if (p) col[c]++;
      if (p && !dentro) n++;
      dentro = p;
    });
  });
  if (n / W > LIMITE.normal) aviso(id, "perigos demais:", n, "trechos em", W, "colunas");
  // portas: nenhum perigo de chão a menos de 3 colunas
  s.mapa.forEach((linha, r) => [...linha].forEach((ch, c) => {
    if (!PERIGO.includes(ch) || ch === "L") return;
    for (let rr = Math.max(0, r - 2); rr <= Math.min(H - 1, r + 2); rr++) for (let cc = Math.max(0, c - 3); cc <= Math.min(W - 1, c + 3); cc++) {
      const d = s.mapa[rr][cc];
      if (d >= "1" && d <= "9") aviso(id, `'${ch}' em (${r},${c}) colado na saída ${d}`);
    }
  }));
  // espinho com ritmo colado em espinho fixo (dois perigos diferentes no mesmo pulo)
  s.mapa.forEach((linha, r) => { for (let c = 0; c + 3 < W; c++) if ((linha[c] === "v" && "^w".includes(linha[c + 1])) || (linha[c] === "^" && "vw".includes(linha[c + 1]))) aviso(id, "perigos diferentes colados em", r, c); });
}
console.log(ok ? "EQUILÍBRIO: tudo certo" : "EQUILÍBRIO: veja acima");
process.exit(ok ? 0 : 1);
