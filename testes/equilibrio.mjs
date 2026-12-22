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

// golpes de assinatura: cada chefão tem o SEU (nenhum repetido), com cadência > 0; o rei sorteia ("combo")
{
  const { CHEFES: CH, DANO_PISAO_CHEFAO, PISAO_ESPINHOS, dpsMordida: dpsM, JEITOS: JE } = await import("../src/config.js");
  const vistos = {};
  for (const [k, c] of Object.entries(CH)) {
    if (k.startsWith("mini_")) continue;
    const a = c.ataques.assin;
    if (!a) { aviso(k, "sem golpe de assinatura"); continue; }
    if (vistos[a.nome]) aviso(k, "repete o golpe de assinatura de", vistos[a.nome]); vistos[a.nome] = k;
    if (!(a.cada[0] >= a.cada[1]) || a.cada[1] < 3) aviso(k, "cadência da assinatura estranha:", a.cada.join("/"));
    // pular em cima (no máx. ~2 pisões por segundo) tem que ser MUITO pior que morder
    const tPisao = c.vida / (2 * DANO_PISAO_CHEFAO), tMordida = c.vida / dpsM(JE.beagle);
    if (tPisao < tMordida * 3) aviso(k, "pular em cima ainda é rápido demais:", tPisao.toFixed(0) + "s contra", tMordida.toFixed(0) + "s mordendo");
  }
  if (Object.keys(vistos).length < 10) aviso("assinaturas diferentes:", Object.keys(vistos).length, "(esperado 10)");
  if (PISAO_ESPINHOS.pisoes > 2) aviso("os espinhos nas costas demoram demais para sair");
}
// ---------- CHEFÕES: a luta não pode acabar antes de o chefão agir ----------
// Conta a luta em segundos de mordida contínua (veja LUTA_CHEFAO em config.js). Luta real = contínuo ÷ UPTIME_LUTA (o cachorro desvia e espera os avisos).
const { CHEFES, JEITOS, UPTIME_LUTA, dpsMordida } = await import("../src/config.js");
const tabela = [];
for (const [k, c] of Object.entries(CHEFES)) {
  if (k.startsWith("mini_")) continue;
  const final = k === "rei";
  const dps = { rott: dpsMordida(JEITOS.rottweiler), beagle: dpsMordida(JEITOS.beagle), pastor: dpsMordida(JEITOS.pastor) };
  const real = (d) => c.vida / d / UPTIME_LUTA;
  const rapido = c.vida / dpsMordida(JEITOS.rottweiler, 1, true);   // pior caso: rottweiler com carne e mordida rápida, sem errar nada
  if (rapido < (final ? 10 : 3.5)) aviso(k, `cai em ${rapido.toFixed(1)} s no pior caso (mínimo ${final ? 10 : 3.5} s)`);
  if (real(dps.rott) < (final ? 45 : 15)) aviso(k, `luta curta demais com o rottweiler: ${real(dps.rott).toFixed(0)} s (mínimo ${final ? 45 : 15} s)`);
  if (real(dps.pastor) > (final ? 110 : 45)) aviso(k, `luta longa demais com o pastor: ${real(dps.pastor).toFixed(0)} s (máximo ${final ? 110 : 45} s)`);
  const cadencias = Object.values(c.ataques || {}).filter((a) => a && a.cada).map((a) => a.cada[0]);
  if (cadencias.length) { // quantas vezes o chefão ataca até cair (rottweiler, o mais rápido)
    const ataques = real(dps.rott) * cadencias.reduce((t, x) => t + 1 / x, 0); // (golpes por segundo de todos os ataques somados)
    if (ataques < (final ? 8 : 3)) aviso(k, `ataca só ${ataques.toFixed(1)} vezes antes de cair (mínimo ${final ? 8 : 3})`);
  }
  tabela.push(`${k} ${c.vida}hp (luta real: rott ${real(dps.rott).toFixed(0)}s / beagle ${real(dps.beagle).toFixed(0)}s / pastor ${real(dps.pastor).toFixed(0)}s)`);
}
// ---------- ROBÔS COMUNS: a vida só sobe de um mundo para o outro; a elite é bem mais forte ----------
const { ESCALA_MUNDO, ELITE } = await import("../src/config.js");
const ORDEM_MUNDOS = ["floresta", "caverna", "montanha", "cidade", "fabrica", "ferrovelho", "deserto", "vulcao", "base", "torre"];
ORDEM_MUNDOS.forEach((m, i) => { if (!(m in ESCALA_MUNDO)) aviso("ESCALA_MUNDO sem", m); else if (i && ESCALA_MUNDO[m] < ESCALA_MUNDO[ORDEM_MUNDOS[i - 1]]) aviso("ESCALA_MUNDO desce em", m); });
if (ELITE.vida < 2 || ELITE.dano < 2) aviso("elite fraca demais (vida x" + ELITE.vida + ", dano " + ELITE.dano + ")");
const { BONUS_DANO_MUNDO, FRAGMENTOS_POR_VIDA, CORACAO_DROP } = await import("../src/config.js");
ORDEM_MUNDOS.forEach((m, i) => { if (i && (BONUS_DANO_MUNDO[m] || 0) < (BONUS_DANO_MUNDO[ORDEM_MUNDOS[i - 1]] || 0)) aviso("BONUS_DANO_MUNDO desce em", m); });
if ((BONUS_DANO_MUNDO.floresta || 0) !== 0) aviso("a Floresta (primeiro mundo) não pode ter dano extra");
if (FRAGMENTOS_POR_VIDA < 4 || CORACAO_DROP > 1) aviso("corações 'de graça' generosos demais");
const { GOLPES_NOVOS, AVISO_GOLPE_NOVO } = await import("../src/config.js");
if (AVISO_GOLPE_NOVO < 0.9) aviso("aviso dos golpes novos dos chefões menor que 0,9 s");
for (const k of Object.keys(CHEFES)) {
  if (k.startsWith("mini_")) continue;
  const g = GOLPES_NOVOS[k];
  if (!g) { aviso(k, "sem golpe novo na tabela GOLPES_NOVOS"); continue; }
  if (!g.furia.length) aviso(k, "não aprende nada na fúria");
  for (const x of [...g.furia, ...g.frenesi]) if (!["colunas", "anel"].includes(x)) aviso(k, "golpe desconhecido:", x);
}
const { ROBOS, animacoesDe, LETRA_ROBO_NOVO } = await import("../src/config.js");
for (const t of Object.keys(ROBOS)) { // todo robô com folha de 16 quadros precisa das animações de robô (senão o Kaplay de verdade quebra ao tocar "parado")
  if (t === "chefe") continue;
  const a = animacoesDe(t + "_anim", 16);
  if (!a.parado || !a.atacar || !a.morrer) aviso(t, "sem animações de robô em animacoesDe (config.js)");
}
for (const t of Object.values(LETRA_ROBO_NOVO)) if (!ROBOS[t]) aviso("LETRA_ROBO_NOVO aponta para robô que não existe:", t);
{ // elites: todo mundo tem pelo menos 1, e nenhum fica na 1ª sala do mundo
  const { LETRA_ELITE } = await import("../src/config.js");
  const pLetras = Object.keys(LETRA_ELITE), cont = {}, primeira = {};
  for (const [id, sl] of Object.entries(SALAS)) {
    if (!sl.secreta && !sl.chefe && !sl.final && id !== "vila") primeira[sl.regiao] ??= id;
    const n = sl.mapa.join("").split("").filter((ch) => pLetras.includes(ch)).length;
    cont[sl.regiao] = (cont[sl.regiao] || 0) + n;
    if (n && primeira[sl.regiao] === id) aviso(id, "tem elite na 1ª sala do mundo");
  }
  for (const m of ORDEM_MUNDOS) if (!cont[m]) aviso(m, "sem nenhum robô de elite");
  console.log("ELITES por mundo:", ORDEM_MUNDOS.map((m) => m + " " + (cont[m] || 0)).join(", "));
}
console.log("CHEFÕES:", tabela.join(" | "));
console.log(ok ? "EQUILÍBRIO: tudo certo" : "EQUILÍBRIO: veja acima");
process.exit(ok ? 0 : 1);
