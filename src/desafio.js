// DESAFIO DAS SALAS SECRETAS: o tesouro só aparece depois de vencer 3 ondas de robôs.
// (Se sair da sala no meio, o desafio recomeça quando voltar. Depois de vencido, nunca mais.)
import { T } from "./config.js";
import { jogo, salvar } from "./estado.js";
import { criarInimigo } from "./inimigos.js";
import { criarItem } from "./objetos.js";
import { aviso } from "./interface.js";
import { tocar } from "./sons.js";
import { faiscas } from "./efeitos.js";

const ONDAS = [["sentinela", "sentinela"], ["soldado", "sentinela", "soldado"], ["bruto", "soldado", "escudo"]];
const ONDAS_SUAVES = [["sentinela", "sentinela"], ["soldado", "sentinela"], ["soldado", "soldado", "sentinela"]];   // mundos do começo (poucos corações)
const COMECO = ["floresta", "montanha", "caverna"];

export function iniciarDesafio(ctx) {
  const { id, celulas, H, W } = ctx;
  if (!ctx.itensOcultos || !ctx.itensOcultos.length) return;
  const chao = [];
  for (let c = 2; c < W - 2; c++) if (celulas[H - 2][c] === " " && "=b".includes(celulas[H - 1][c])) chao.push(c);
  if (chao.length < 6) { liberar(ctx); return; }                       // sala sem espaço: entrega o tesouro direto
  const ONDAS_DA_SALA = COMECO.includes(ctx.sala.regiao) ? ONDAS_SUAVES : ONDAS;
  const d = { onda: 0, vivos: [], espera: 1.5, fim: false };
  ctx.desafio = d;
  wait(2.8, () => aviso("Desafio!", "Vença 3 ondas de robôs para liberar o tesouro", 3500)); // (depois do nome da sala)
  const ctl = add([pos(0, 0)]);
  ctl.onUpdate(() => {
    if (d.fim || ctx.saindo || !ctx.jogador) return;
    d.vivos = d.vivos.filter((e) => e.exists());
    if (d.vivos.length > 0) return;
    d.espera -= dt();
    if (d.espera > 0) return;
    if (d.onda >= ONDAS_DA_SALA.length) { d.fim = true; liberar(ctx); return; }
    const px = ctx.jogador.pos.x;
    const longe = chao.filter((c) => Math.abs(c * T - px) > 160);
    for (const tipo of ONDAS_DA_SALA[d.onda]) {
      const c = (longe.length ? longe : chao)[Math.floor(rand(0, (longe.length ? longe : chao).length))];
      const e = criarInimigo(ctx, tipo, c * T + T / 2, (H - 1) * T);
      e.alerta = 8; d.vivos.push(e);
      faiscas(e.pos.x, e.pos.y - 10, [255, 200, 90], 8);
    }
    tocar("chefe");
    aviso(`Onda ${d.onda + 1} de ${ONDAS_DA_SALA.length}`, "", 1800);
    d.onda++; d.espera = 1.2;
  });
}

function liberar(ctx) {
  jogo.coletados.push("desafio:" + ctx.id);
  for (const o of ctx.itensOcultos) { criarItem(ctx, o.info, o.idItem, o.x, o.y); faiscas(o.x, o.y, [255, 230, 120], 16); }
  ctx.itensOcultos = [];
  tocar("poder");
  aviso("Desafio vencido!", "O tesouro apareceu!", 3500);
  salvar();
}
