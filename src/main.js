// COMEÇO DO JOGO: liga tudo, mostra a abertura e a escolha do personagem.
// Mapa dos arquivos (todos em src/):
//   config.js   números e tabelas (poderes, robôs, preços)      estado.js    o que o jogo "lembra" + salvar
//   entrada.js  teclado e toque                                  interface.js avisos, menu, mapa e loja (HTML)
//   cenas.js    a sala e o fim do jogo                          mapa.js      monta a sala a partir das letras
//   jogador.js  o cachorro                                       inimigos.js  os robôs
//   objetos.js  moedas, itens, casinha, loja                     hud.js       vidas, fome, moedas
//   efeitos.js  faíscas e animações                              sons.js      sons feitos por código
//   opcoes.js   tamanho dos botões, canhoto, vibração           mundo.js    as 12 salas desenhadas com letras
import "./motor.js";   // (precisa ser o primeiro: liga o Kaplay)
import { carregarChefe } from "./assets.js";
import "./cenas.js";
import "./mapamundi.js";
import { jogo, salvar, carregar, desligarSave, prepararPreview, iniciarModoFases, sessao } from "./estado.js";
import { SALAS } from "./mundo.js";
import { SALAS_PREVIEW, PRIMEIRA_PREVIEW } from "./preview.js";
import { iniciarSom } from "./sons.js";
import { $ } from "./entrada.js";
import { ligarInterface, abrirMenu, ui } from "./interface.js";
import { ligarBotoesTelaCheia, entrarTelaCheia } from "./telacheia.js";
import { carregarOpcoes } from "./opcoes.js";
import { JEITOS, CHEFES } from "./config.js";
import { ARTE } from "./arte.js";

// ---------- CHEFÕES SOB DEMANDA ----------
// Os desenhos dos chefões são grandes. Em vez de carregar os 10 na partida, cada um chega quando o jogador entra
// no mundo dele (em segundo plano). Se mesmo assim ele chegar na sala do chefão antes, mostra "Carregando" por um instante.
{
  const folhaDoMundo = {};
  let pronto = false;
  const folhaDe = (id) => (SALAS[id]?.chefe && CHEFES[SALAS[id].chefe] ? CHEFES[SALAS[id].chefe].folha : null);
  const irOriginal = globalThis.go;
  if (typeof irOriginal === "function") {
    globalThis.go = function (nome, ...resto) {
      if (nome === "sala" && resto[0] && SALAS[resto[0].id]) {
        const id = resto[0].id;
        if (!pronto) { pronto = true; for (const s of Object.values(SALAS)) if (s.chefe && CHEFES[s.chefe]) folhaDoMundo[s.regiao] = CHEFES[s.chefe].folha; }
        const proximo = folhaDoMundo[SALAS[id].regiao];
        if (proximo) carregarChefe(proximo);                       // adianta o chefão deste mundo
        const espera = folhaDe(id) && carregarChefe(folhaDe(id));
        if (espera) {
          const aviso = document.createElement("div");
          aviso.textContent = "Carregando o chefão...";
          aviso.style.cssText = "position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);z-index:25;padding:12px 22px;border-radius:12px;background:#000c;color:#ffd23c;font:bold 20px sans-serif";
          document.body.appendChild(aviso);
          espera.then(() => { aviso.remove(); irOriginal(nome, ...resto); });
          return;
        }
      }
      return irOriginal(nome, ...resto);
    };
  }
}

// ao sair do jogo (trocar de aba/app): salva e pausa
// para depurar no navegador (F12): window.moleques.jogo, window.moleques.ui
window.moleques = { jogo, ui, SALAS, estado: { jogo, sessao, prepararPreview } };

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  salvar();
  abrirMenu();
});
carregar();
carregarOpcoes();
ligarInterface();
ligarBotoesTelaCheia();

// ---------- ABERTURA (curta: uns 2,5 segundos, ou toque para pular) ----------
let abrindo = true;
function terminarAbertura() {
  if (!abrindo) return;
  abrindo = false;
  const el = $("abertura");
  el.classList.add("sumindo");
  setTimeout(() => el.remove(), 500);
}
$("abertura").addEventListener("pointerdown", () => { iniciarSom(); terminarAbertura(); });
document.addEventListener("keydown", terminarAbertura);
// o relógio da abertura só começa quando o cenário do título já apareceu (em aparelho lento não corta a abertura)
{
  let contando = false;
  const contar = () => { if (contando) return; contando = true; setTimeout(terminarAbertura, 2400); };
  if (typeof Image === "undefined") contar();
  else {
    const fundo = new Image();
    fundo.onload = fundo.onerror = contar;
    fundo.src = "assets/abertura/titulo_fundo.jpg";
  }
  setTimeout(contar, 8000); // (se a imagem demorar demais, não prende o jogador)
}

// ---------- TELA INICIAL (escolher o personagem) ----------
// A tela é feita em HTML (no index.html). Aqui só ligamos os cliques.
let imagensProntas = false;
let comecarQuandoPronto = null;
onLoad(() => {
  imagensProntas = true;
  if (comecarQuandoPronto) comecarQuandoPronto();
});

// ?preview no endereço: uma sala de cada mundo com o chefão no fim, todos os poderes, nada é salvo,
// e ao morrer volta um instante antes (veja src/preview.js e prepararPreview em estado.js)
const MODO_PREVIEW = location.search.includes("preview");
if (MODO_PREVIEW) Object.assign(SALAS, SALAS_PREVIEW);

function comecar() {
  if (MODO_PREVIEW) {
    prepararPreview();
    go("sala", { id: PRIMEIRA_PREVIEW, entrada: "@" });
    return;
  }
  // para testar tudo rápido: abra o jogo com ?teste no endereço (todos os poderes e moedas)
  if (location.search.includes("teste")) {
    desligarSave(); // (no modo teste nada é salvo)
    for (const k in jogo.habilidades) jogo.habilidades[k] = true;
    jogo.moedas = Math.max(jogo.moedas, 200);
    jogo.itens = { racao: 3, vacina: 2, carne: 2, superRacao: 1, energia: 1, escudo: 1, ima: 1 };
    jogo.fome = 100;
  }
  const alvo = jogo.casinha ? { id: jogo.casinha.sala, entrada: "H" } : { id: "vila", entrada: "@" };
  go("sala", alvo);
}

for (const carta of document.querySelectorAll(".carta")) {
  if (carta.dataset.nome === jogo.personagem) carta.classList.add("ultimo"); // destaca o último escolhido
  if (JEITOS[carta.dataset.nome]) carta.insertAdjacentHTML?.("beforeend", `<small style="font:13px sans-serif;color:#c8d4e0;max-width:150px;text-align:center">${JEITOS[carta.dataset.nome].frase}</small>`);
  carta.addEventListener("click", () => {
    iniciarSom();
    jogo.personagem = carta.dataset.nome;
    salvar();
    // ?auto, ?teste e ?preview vão direto para a Aventura; ?fases vai direto para o modo Fases; senão pergunta
    if (location.search.includes("fases")) return iniciar("fases");
    if (location.search.includes("auto") || location.search.includes("teste") || MODO_PREVIEW) return iniciar("aventura");
    $("modo").classList.add("aberto");
  });
}
function iniciar(modo) {
  $("modo").classList.remove("aberto");
  const personagem = jogo.personagem;
  if (modo === "fases") iniciarModoFases(personagem);
  document.body.classList.add("jogando"); // esconde a escolha e mostra os botões de toque
  entrarTelaCheia(); // (se o aparelho deixar)
  const ir = modo === "fases" ? () => go("mapa", { nivel: "mundo" }) : comecar;
  if (imagensProntas) ir();
  else comecarQuandoPronto = ir;
}
$("modoFases").addEventListener("click", () => { iniciarSom(); iniciar("fases"); });
$("modoAventura").addEventListener("click", () => { iniciarSom(); iniciar("aventura"); });

// para testar sem clicar: ?auto no endereço já começa o jogo (e pula a abertura)
if (location.search.includes("auto")) {
  terminarAbertura();
  document.querySelector(".carta").click();
}

// ---------- PWA: registra o service worker (modo offline) ----------
if ("serviceWorker" in navigator) {
  // Se já tinha uma versão instalada e chegou uma nova, recarrega sozinho para usar a nova.
  const jaTinhaVersao = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!jaTinhaVersao) return;
    salvar();
    // se estiver no meio do jogo, espera abrir o menu/pausa ou sair da sala; recarrega já só se não estiver jogando
    if (!ui.emJogo || ui.menuAberto) location.reload();
    else setTimeout(() => location.reload(), 15000);
  });
  navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {});
}
