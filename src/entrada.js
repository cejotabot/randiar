// ENTRADA: teclado e toque viram os mesmos 8 botões:
//   esq, dir, cima, baixo   (joystick do lado esquerdo)
//   pulo, morder, dash, item, agachar (botões do lado direito, em forma de pata, cada um faz UMA coisa)
// Para cada botão o jogo olha 3 coisas:
//   toque[nome]  = está sendo segurado agora
//   aperto[nome] = acabou de ser apertado (use pegou("nome"): vale uma vez só)
//   solto[nome]  = acabou de ser solto   (use soltou("nome"))
import { iniciarSom } from "./sons.js";

export const $ = (id) => document.getElementById(id);

export const BOTOES = ["esq", "dir", "cima", "baixo", "pulo", "morder", "dash", "item", "agachar"];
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
for (const nome of ["pulo", "morder", "dash", "item", "agachar"]) {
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

// ---------- TOQUE: o joystick (círculo grande com uma bolinha no meio) ----------
// É uma peça só: a bolinha vai para onde o dedo está (presa dentro do círculo).
// A posição da bolinha em relação ao centro decide para onde o cachorro vai (inclusive diagonais).
const dpad = $("dpad");
if (dpad) {
  const ZONA = 0.3; // meio "morto" no centro
  const decidir = (e) => {
    const r = dpad.getBoundingClientRect();
    let dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const tam = Math.hypot(dx, dy);
    if (tam > 1) { dx /= tam; dy /= tam; }            // a bolinha não sai do círculo
    const manche = $("manche");
    if (manche) {                                      // anda até a borda do círculo (menos o raio da bolinha)
      const alcance = r.width / 2 - manche.offsetWidth / 2;
      manche.style.transform = `translate(calc(-50% + ${dx * alcance}px), calc(-50% + ${dy * alcance}px))`;
    }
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
    dpad.classList.remove("ativo");
    for (const n of ["esq", "dir", "cima", "baixo"]) ligar(n, false);
    const manche = $("manche");
    if (manche) manche.style.transform = "translate(-50%, -50%)";   // a bolinha volta para o meio
  };
  dpad.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { dpad.setPointerCapture(e.pointerId); } catch (err) { /* tudo bem */ }
    iniciarSom();
    dedo = e.pointerId;
    dpad.classList.add("ativo");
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
  " ": "pulo", x: "pulo", k: "pulo", v: "agachar", z: "morder", j: "morder", c: "dash", l: "dash", Shift: "dash", e: "item", q: "item",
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
