// TERRENOS ESPECIAIS: gelo, esteira, mola, chão que cai, areia, espinho com ritmo e vento.
// Letras do mapa: i gelo | > < esteira | m mola | f chão que cai | a areia | v espinho com ritmo | o tocha
import { T, CAIXA_H } from "./config.js";

export const AR_BASE = 7, AR_FOLEGO = 20; // segundos de fôlego (com o poder Fôlego dura mais)
export const SOLIDOS = "=bxyfi<>mja"; // tudo que o cachorro pisa (pedra, ponte, rachadas, chão que cai, gelo, esteira, mola, portão, areia)
export const ESTEIRA_VEL = 70;
export const MOLA_FORCA = 1.5;       // quantas vezes o pulo normal
export const GELO_ACEL = 420, GELO_FREIO = 150;

// letra do chão sob os pés do cachorro (vazio se está no ar)
export function chaoSob(ctx, jogador) {
  const y = Math.floor((jogador.pos.y + CAIXA_H / 2 + 4) / T);
  for (const dx of [-8, 8]) {
    const c = Math.floor((jogador.pos.x + dx) / T);
    if (y < 0 || y >= ctx.H || c < 0 || c >= ctx.W) continue;
    const ch = ctx.celulas[y][c];
    if ("i<>mf".includes(ch)) return { ch, l: y, c };
  }
  return null;
}

// o cachorro está pisando na areia? (a areia é chão: fica na mesma linha do chão, não por cima dele)
export function naAreia(ctx, jogador) {
  const l = Math.floor((jogador.pos.y + CAIXA_H / 2 + 4) / T);
  if (l < 0 || l >= ctx.H) return false;
  for (const dx of [-8, 8]) {
    const c = Math.floor((jogador.pos.x + dx) / T);
    if (c >= 0 && c < ctx.W && ctx.celulas[l][c] === "a") return true;
  }
  return false;
}

// força do vento agora (pixels por segundo; negativo = para a esquerda). `v` vem de `vento` da sala:
//   { forca, ciclo } sopra em rajadas a cada `ciclo` segundos | { forca, constante: true } sopra sempre | alterna: true troca de lado
export function ventoAgora(v, t) {
  if (!v) return { f: 0, aviso: 0 };
  const dir = v.dir || 1;
  if (v.constante) return { f: v.forca * dir, aviso: 0 };
  const ciclo = v.ciclo || 6, n = Math.floor(t / ciclo), ph = (t % ciclo) / ciclo;
  const lado = v.alterna && n % 2 ? -dir : dir;
  if (ph < 0.45) return { f: 0, aviso: 0 };
  if (ph < 0.6) return { f: 0, aviso: lado };   // avisa: folhas começam a voar antes da rajada
  const fade = Math.min(1, (ph - 0.6) / 0.08);
  return { f: v.forca * lado * fade, aviso: lado };
}

// espinho com ritmo: ligado/desligado (par e ímpar alternam). Devolve { ativo, aviso }
export function ritmoEspinho(t, c) {
  const P = 2.6, x = (t + (c % 2) * P / 2) % P;
  return { ativo: x < 1.3, aviso: x > P - 0.4 };
}

// o cachorro está dentro da água? (letra u; precisa estar com o corpo no meio dela)
export function naAgua(ctx, jogador) {
  const l = Math.floor(jogador.pos.y / T), c = Math.floor(jogador.pos.x / T);
  return l >= 0 && l < ctx.H && c >= 0 && c < ctx.W && ctx.celulas[l][c] === "u";
}
