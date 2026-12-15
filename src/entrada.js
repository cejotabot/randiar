// ENTRADA: teclado e toque viram os mesmos 8 botões:
//   esq, dir, cima, baixo   (direcional, em cruz, no lado esquerdo)
//   pulo, morder, dash, item (4 botões do lado direito, cada um faz UMA coisa)
// Para cada botão o jogo olha 3 coisas:
//   toque[nome]  = está sendo segurado agora
//   aperto[nome] = acabou de ser apertado (use pegou("nome"): vale uma vez só)
//   solto[nome]  = acabou de ser solto   (use soltou("nome"))
import { iniciarSom } from "./sons.js";

export const $ = (id) => document.getElementById(id);

export const BOTOES = ["esq", "dir", "cima", "baixo", "pulo", "morder", "dash", "item"];
export const toque = {}, aperto = {}, solto = {};
for (const nome of BOTOES) { toque[nome] = false; aperto[nome] = false; solto[nome] = false; }

// liga ou desliga um botão (e anota o "acabou de apertar/soltar")
export function ligar(nome, ligado) {
  if (ligado === toque[nome]) return;
  toque[nome] = ligado;
  if (ligado) aperto[nome] = true; else solto[nome] = true;
  const el = $(nome);
  if (el) el.classList.toggle("ativo", ligado);
}
export function limparEntrada() {
  for (const nome of BOTOES) { aperto[nome] = false; solto[nome] = false; }
}
export function soltarTudo() {
  for (const nome of BOTOES) ligar(nome, false);
  limparEntrada();
}
// pega o "apertou agora" e já apaga (para valer só uma vez)
export function pegou(nome) { const v = aperto[nome]; aperto[nome] = false; return v; }
export function soltou(nome) { const v = solto[nome]; solto[nome] = false; return v; }

// ---------- TOQUE: os 4 botões do lado direito ----------
for (const nome of ["pulo", "morder", "dash", "item"]) {
  const el = $(nome);
  if (!el) continue;
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* sem captura, tudo bem */ }
    iniciarSom();
    ligar(nome, true);
  });
  const desliga = (e) => { e.preventDefault(); ligar(nome, false); };
  el.addEventListener("pointerup", desliga);
  el.addEventListener("pointercancel", desliga);
  el.addEventListener("lostpointercapture", desliga);
}

// ---------- TOQUE: o direcional em cruz ----------
// É uma peça só: o dedo pode deslizar de um lado para o outro sem soltar.
// A posição do dedo em relação ao centro decide para onde vai (inclusive diagonais).
const dpad = $("dpad");
if (dpad) {
  const ZONA = 0.3; // meio "morto" no centro
  const decidir = (e) => {
    const r = dpad.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    ligar("esq", dx < -ZONA);
    ligar("dir", dx > ZONA);
    // cima/baixo pedem o dedo mais longe do centro (evita escorregar/entrar na casinha sem querer ao andar)
    const maisVertical = Math.abs(dy) > Math.abs(dx) * 0.7;
    ligar("cima", dy < -0.45 && maisVertical);
    ligar("baixo", dy > 0.45 && maisVertical);
  };
  let dedo = null; // o dedo que está no direcional (outros dedos, como o do pulo, não o soltam)
  const parar = (e) => {
    e.preventDefault();
    if (dedo !== null && e.pointerId !== undefined && e.pointerId !== dedo) return;
    dedo = null;
    for (const n of ["esq", "dir", "cima", "baixo"]) ligar(n, false);
  };
  dpad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { dpad.setPointerCapture(e.pointerId); } catch (err) { /* tudo bem */ }
    iniciarSom();
    dedo = e.pointerId;
    decidir(e);
  });
  dpad.addEventListener("pointermove", (e) => { if (e.pointerId === dedo && (e.buttons || e.pointerType === "touch")) decidir(e); });
  dpad.addEventListener("pointerup", parar);
  dpad.addEventListener("pointercancel", parar);
  dpad.addEventListener("lostpointercapture", parar);
}

// ---------- TECLADO (para testar no computador) ----------
const TECLAS = {
  ArrowLeft: "esq", a: "esq", ArrowRight: "dir", d: "dir", ArrowUp: "cima", w: "cima", ArrowDown: "baixo", s: "baixo",
  " ": "pulo", x: "pulo", k: "pulo", z: "morder", j: "morder", c: "dash", l: "dash", Shift: "dash", e: "item", q: "item",
};
let aoApertarMenu = () => {};
export function quandoMenu(fn) { aoApertarMenu = fn; }

document.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  iniciarSom();
  const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (tecla === "m" || tecla === "p" || tecla === "Escape") { aoApertarMenu(); return; }
  const nome = TECLAS[tecla];
  if (!nome) return;
  if (document.activeElement?.tagName === "BUTTON") return; // deixa o teclado funcionar nos botões do menu
  e.preventDefault();
  ligar(nome, true);
});
document.addEventListener("keyup", (e) => {
  const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  const nome = TECLAS[tecla];
  if (nome) ligar(nome, false);
});
// se a janela perder o foco, solta tudo (senão o cachorro fica andando sozinho)
window.addEventListener("blur", soltarTudo);

// Sem menu de "segurar"
document.addEventListener("contextmenu", (e) => e.preventDefault());
