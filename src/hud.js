// HUD: vidas, barra de fome, moedas, itens e doença. Fica parado na tela.
import { jogo, sessao, salvar, tesourosDaRegiao } from "./estado.js";
import { vidaPorMoedas } from "./fases.js";
import { aviso } from "./interface.js";
import { SALAS } from "./mundo.js";
import { FOME_SUPER } from "./config.js";
import { ui } from "./interface.js";

export function criarHud() {
  const PIPS = 12; // máximo de vidas que cabem (só aparecem `vidaMax`)
  const pips = [];
  for (let i = 0; i < PIPS; i++) {
    pips.push(add([rect(14, 14, { radius: 4 }), pos(12 + i * 17, 10), color(220, 50, 60), opacity(1), fixed(), z(100)]));
  }
  add([rect(100, 6), pos(12, 30), color(40, 30, 10), fixed(), z(100)]);
  const barraFome = add([rect(100, 6), pos(12, 30), color(255, 190, 60), fixed(), z(101)]);
  add([rect(2, 10), pos(12 + FOME_SUPER, 28), color(255, 255, 255), fixed(), z(102)]); // marca da super mordida (super mordida)
  const barraAr = add([rect(100, 6), pos(12, 112), color(80, 190, 255), fixed(), z(101)]);
  const fundoAr = add([rect(100, 6), pos(12, 112), color(10, 30, 60), fixed(), z(100)]);
  const textoMoedas = add([text("", { size: 14 }), pos(12, 42), fixed(), color(255, 220, 90), z(100)]);
  const textoItens = add([text("", { size: 12 }), pos(12, 60), fixed(), color(230, 230, 230), z(100)]);
  const textoCombo = add([text("", { size: 18 }), pos(12, 94), fixed(), color(255, 170, 70), z(100)]);
  const textoStatus = add([text("", { size: 12 }), pos(12, 76), fixed(), color(255, 150, 80), z(100)]);
  pips[0].onUpdate(() => {
    pips.forEach((pp, i) => {
      pp.opacity = i < jogo.vidaMax ? 1 : 0;
      pp.color = i < jogo.vida ? rgb(225, 55, 65) : rgb(70, 30, 35);
    });
    barraFome.width = jogo.fome;
    const ar = ui.ar === undefined ? -1 : ui.ar;
    barraAr.opacity = fundoAr.opacity = ar >= 0 ? 1 : 0; barraAr.width = Math.max(0.01, ar * 100);
    if (ui.tesN !== jogo.coletados.length || ui.tesSala !== jogo.sala) {          // recalcula só quando algo mudou
      ui.tesN = jogo.coletados.length; ui.tesSala = jogo.sala;
      const reg = SALAS[jogo.sala]?.regiao;
      ui.tesouros = reg ? tesourosDaRegiao(reg, SALAS) : { total: 0, pegos: 0 };
    }
    const tes = ui.tesouros && ui.tesouros.total > 0 && sessao.modo !== "fases" ? `   Tesouros: ${ui.tesouros.pegos}/${ui.tesouros.total}` : "";
    if (sessao.modo === "fases") {   // modo Fases: mostra as VIDAS e 100 moedas dão 1 vida
      if (vidaPorMoedas()) { aviso("Vida extra!", "100 moedas = 1 vida", 2200); salvar(); }
      textoMoedas.text = `Vidas: ${jogo.fases.vidas}   Moedas: ${jogo.moedas}`;
    } else textoMoedas.text = `Moedas: ${jogo.moedas}${tes}`;
    const it = jogo.itens;
    const extras = [["Super", it.superRacao], ["Agua", it.energia], ["Escudo", it.escudo], ["Ima", it.ima]].filter(([, n]) => n > 0);
    textoItens.text = `Racao ${it.racao}  Vacina ${it.vacina}  Carne ${it.carne}` + extras.map(([nome, n]) => `  ${nome} ${n}`).join("");
    const status = [];
    if (jogo.doenca) status.push({ ferrugem: "FERRUGEM", pane: "PANE", virus: "VIRUS" }[jogo.doenca]);
    if (jogo.buffCarne > 0) status.push(`FORTE ${Math.ceil(jogo.buffCarne)}s`);
    if (jogo.buffEscudo > 0) status.push(`ESCUDO ${Math.ceil(jogo.buffEscudo)}s`);
    if (jogo.buffIma > 0) status.push(`IMA ${Math.ceil(jogo.buffIma)}s`);
    if (jogo.dificuldade === "treino") status.push("TREINO");
    textoStatus.text = status.join("  ");
    textoCombo.text = ui.combo >= 2 && ui.comboT > 0 ? `COMBO x${ui.combo}` : "";
  });
}
