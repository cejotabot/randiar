// Testes das regras de terreno (sem Kaplay): vento em rajadas, ritmo do espinho, chão sob os pés.
globalThis.screen = { width: 1920, height: 1080 };
const { ventoAgora, ritmoEspinho, chaoSob, naAreia, naAgua, SOLIDOS } = await import("../src/terreno.js");
const { T, CAIXA_H } = await import("../src/config.js");
let ok = true;
const igual = (nome, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { ok = false; console.log("ERRO:", nome, JSON.stringify(a), "!=", JSON.stringify(b)); } };

// vento
igual("sem vento", ventoAgora(null, 3), { f: 0, aviso: 0 });
igual("constante", ventoAgora({ forca: 90, constante: true, dir: -1 }, 1), { f: -90, aviso: 0 });
igual("calmaria no começo do ciclo", ventoAgora({ forca: 80, ciclo: 10 }, 1).f, 0);
const aviso = ventoAgora({ forca: 80, ciclo: 10 }, 5.2);
igual("aviso antes da rajada", [aviso.f, aviso.aviso], [0, 1]);
igual("rajada forte", ventoAgora({ forca: 80, ciclo: 10 }, 9).f, 80);
igual("alterna de lado no ciclo seguinte", ventoAgora({ forca: 80, ciclo: 10, alterna: true }, 19).f, -80);

// espinho com ritmo: metade do tempo ligado, par e ímpar alternam
let ligados = 0;
for (let i = 0; i < 260; i++) if (ritmoEspinho(i / 100, 0).ativo) ligados++;
if (ligados < 120 || ligados > 140) { ok = false; console.log("ERRO: espinho ligado em", ligados, "de 260"); }
igual("par e ímpar alternam", [ritmoEspinho(0.1, 0).ativo, ritmoEspinho(0.1, 1).ativo], [true, false]);
let aviso2 = false; for (let i = 0; i < 260; i++) { const r = ritmoEspinho(i / 100, 0); if (r.aviso && r.ativo) ok = false; if (r.aviso) aviso2 = true; }
igual("avisa antes de ligar (e só desligado)", aviso2, true);

// chão sob os pés
const celulas = [[..."     "], [..."     "], [..."=i><f"]];
const ctx = { H: 3, W: 5, celulas };
const jog = (c) => ({ pos: { x: c * T + T / 2, y: 2 * T - CAIXA_H / 2 - 1 } });
igual("pedra não conta", chaoSob(ctx, jog(0)), null);
igual("gelo", chaoSob(ctx, jog(1)).ch, "i");
igual("esteira direita", chaoSob(ctx, jog(2)).ch, ">");
igual("esteira esquerda", chaoSob(ctx, jog(3)).ch, "<");
igual("chão que cai", chaoSob(ctx, jog(4)).ch, "f");
igual("sólidos", [..."=bxyfi<>ma"].every((c) => SOLIDOS.includes(c)) && !SOLIDOS.includes("v") && !SOLIDOS.includes("u"), true);
const c2 = { H: 3, W: 3, celulas: [[..."   "], [..."   "], [..."=a="]] }; // (areia no chão, não por cima dele)
igual("areia", naAreia(c2, { pos: { x: 1.5 * T, y: 2 * T - CAIXA_H / 2 } }), true);
igual("areia no ar não vale", naAreia(c2, { pos: { x: 1.5 * T, y: 0.5 * T } }), false);
igual("fora da areia", naAreia(c2, { pos: { x: 0.5 * T, y: 2 * T - CAIXA_H / 2 } }), false);
const c3 = { H: 3, W: 3, celulas: [[..."   "], [..."uuu"], [..."==="]] };
igual("água", naAgua(c3, { pos: { x: 1.5 * T, y: 1.5 * T } }), true);
igual("fora da água", naAgua(c3, { pos: { x: 1.5 * T, y: 0.5 * T } }), false);
igual("água não é sólida", SOLIDOS.includes("u") || SOLIDOS.includes("w"), false);
console.log(ok ? "TERRENO: tudo certo" : "TERRENO: com erros");
process.exit(ok ? 0 : 1);
