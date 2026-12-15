// INTERFACE (em HTML, por cima do jogo): avisos, menu de pausa (mapa, itens, opções) e loja.
import { jogo, salvar, apagarSave, reiniciarJogo } from "./estado.js";
import { PODERES, PRECOS, DIFICULDADES, ORDEM_DIFICULDADE, ESCUDO_DUR, IMA_DUR } from "./config.js";
import { opcoes, mudarOpcao, textoOpcao } from "./opcoes.js";
import { SALAS } from "./mundo.js";
import { somLigado, tocar } from "./sons.js";
import { $, limparEntrada, soltarTudo, quandoMenu } from "./entrada.js";

// O que a interface precisa saber do jogo
export const ui = {
  emJogo: false,     // true enquanto estamos numa sala (e não na tela inicial ou no fim)
  menuAberto: false,
  lojaAberta: false,
  posMundo: { x: 0, y: 0 }, // onde o cachorro está no mundo (em quadradinhos), para o mapa
};

// ---------- avisos ----------
let temporizadorAviso = null;
export function aviso(titulo, texto = "", ms = 3000) {
  const el = $("aviso");
  el.innerHTML = titulo + (texto ? `<small>${texto}</small>` : "");
  el.style.display = "block";
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => (el.style.display = "none"), ms);
}
let dicaAtual = null;
export function dica(texto) {
  if (texto === dicaAtual) return; // só mexe no HTML quando muda
  dicaAtual = texto;
  const el = $("dica");
  if (!texto) { el.style.display = "none"; return; }
  el.textContent = texto;
  el.style.display = "block";
}
export const vibrar = (ms) => { try { if (opcoes.vibracao) navigator.vibrate?.(ms); } catch (e) { /* nem todo aparelho vibra */ } };

// ---------- pausa ----------
// Congela (ou descongela) tudo que está na cena
export function pausarJogo(pausar) {
  try { get("*").forEach((o) => (o.paused = pausar)); } catch (e) { /* sem cena ainda */ }
  soltarTudo();
  if (!pausar) limparEntrada();
}

export function abrirMenu() {
  if (!ui.emJogo || ui.menuAberto || ui.lojaAberta) return;
  ui.menuAberto = true;
  pausarJogo(true);
  atualizarAbaItens();
  desenharMapa();
  $("btnSom").textContent = "Som: " + (somLigado() ? "ligado" : "desligado");
  textosOpcoes();
  $("menu").classList.add("aberto");
}
export function fecharMenu() {
  if (!ui.menuAberto) return;
  ui.menuAberto = false;
  $("menu").classList.remove("aberto");
  pausarJogo(false);
}
function alternarMenu() {
  try { document.activeElement?.blur?.(); } catch (e) { /* tudo bem */ } // o botão ☰ não "rouba" o teclado
  if (ui.lojaAberta) fecharLoja();
  else if (ui.menuAberto) fecharMenu();
  else abrirMenu();
}

function textosOpcoes() {
  $("btnDificuldade").textContent = "Dificuldade: " + DIFICULDADES[jogo.dificuldade].nome;
  for (const b of document.querySelectorAll("[data-opcao]")) b.textContent = textoOpcao(b.dataset.opcao);
}

// Itens "extras" (usados pelo menu): o que cada um faz
const EXTRAS = [
  { id: "superRacao", emoji: "🍲", nome: "Super ração", desc: "Cura toda a vida.",
    pode: () => jogo.vida < jogo.vidaMax, usar: () => { jogo.vida = jogo.vidaMax; tocar("cura"); } },
  { id: "energia", emoji: "💧", nome: "Água de energia", desc: "Enche a barra de fome (super mordida).",
    pode: () => jogo.fome < 100, usar: () => { jogo.fome = 100; tocar("cura"); } },
  { id: "escudo", emoji: "🛡", nome: "Escudo", desc: `${ESCUDO_DUR} segundos sem levar dano.`,
    pode: () => jogo.buffEscudo <= 0, usar: () => { jogo.buffEscudo = ESCUDO_DUR; tocar("item"); } },
  { id: "ima", emoji: "🧲", nome: "Ímã de moedas", desc: `${IMA_DUR} segundos: as moedas vêm de longe.`,
    pode: () => jogo.buffIma <= 0, usar: () => { jogo.buffIma = IMA_DUR; tocar("item"); } },
];
export { EXTRAS };

// Aba "Itens": poderes e números
function atualizarAbaItens() {
  const poderes = Object.entries(PODERES).map(([k, p]) =>
    `<div class="${jogo.habilidades[k] ? "" : "off"}"><img class="icone" src="assets/ui/poder_${p.icone}.png" alt=""><b>${jogo.habilidades[k] ? "✔" : "🔒"} ${p.nome}</b><br><small>${jogo.habilidades[k] ? p.dica : "???"}</small></div>`).join("");
  const extras = EXTRAS.some((x) => jogo.itens[x.id] > 0)
    ? `<h3 style="margin:10px 0 4px">Usar agora</h3>` + EXTRAS.filter((x) => jogo.itens[x.id] > 0).map((x) =>
      `<div class="produto"><span style="font-size:30px">${x.emoji}</span><div style="flex:1"><b>${x.nome} (${jogo.itens[x.id]})</b><span>${x.desc}</span></div>
       <button class="botao" data-usar="${x.id}">Usar</button></div>`).join("")
    : "";
  $("aba-itens").innerHTML =
    `<div class="grade">
      <div>❤ Vida: ${jogo.vida}/${jogo.vidaMax}</div><div>🪙 Moedas: ${jogo.moedas}</div>
      <div>💪 Força: ${jogo.forca}</div><div>🦴 Ossos dourados: ${jogo.ossos}</div>
      <div>🥫 Ração: ${jogo.itens.racao}</div><div>💉 Vacina: ${jogo.itens.vacina}</div>
      <div>🥩 Carne: ${jogo.itens.carne}</div><div>🍖 Fome: ${Math.round(jogo.fome)}%</div>
      <div>🗺 Salas vistas: ${jogo.visitadas.length}/${Object.keys(SALAS).length}</div>
    </div>${extras}<h3 style="margin:10px 0 4px">Poderes</h3><div class="grade">${poderes}</div>
    <p style="font-size:13px;color:#c8d4e0">Super ração, água, escudo e ímã: use pelos botões "Usar" acima. Botão ITEM (triângulo): usa a vacina se estiver doente, senão a ração (se faltar vida), senão a carne.</p>`;
  for (const b of document.querySelectorAll("[data-usar]")) {
    b.addEventListener("click", () => {
      const x = EXTRAS.find((e) => e.id === b.dataset.usar);
      if (!x || jogo.itens[x.id] <= 0) return;
      if (!x.pode()) { tocar("negado"); return; }
      jogo.itens[x.id]--; x.usar(); salvar(); atualizarAbaItens();
    });
  }
}

// Aba "Mapa": desenha as salas já visitadas
const CORES_REGIAO = { floresta: "#4f8f3a", montanha: "#8a8590", caverna: "#6a4a8c" };
function desenharMapa() {
  const cv = $("mapaCanvas"), g = cv.getContext("2d");
  g.clearRect(0, 0, cv.width, cv.height);
  const vistas = Object.keys(SALAS).filter((id) => jogo.visitadas.includes(id));
  if (!vistas.length) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const id of vistas) {
    const s = SALAS[id], w = s.mapa[0].length, h = s.mapa.length;
    x0 = Math.min(x0, s.origem[0]); y0 = Math.min(y0, s.origem[1]);
    x1 = Math.max(x1, s.origem[0] + w); y1 = Math.max(y1, s.origem[1] + h);
  }
  const esc = Math.min(10, (cv.width - 20) / (x1 - x0), (cv.height - 20) / (y1 - y0));
  const ox = (cv.width - (x1 - x0) * esc) / 2 - x0 * esc, oy = (cv.height - (y1 - y0) * esc) / 2 - y0 * esc;
  for (const id of vistas) {
    const s = SALAS[id], w = s.mapa[0].length, h = s.mapa.length;
    const rx = ox + s.origem[0] * esc, ry = oy + s.origem[1] * esc;
    g.fillStyle = "#1c2a36"; g.fillRect(rx, ry, w * esc, h * esc);
    g.fillStyle = CORES_REGIAO[s.regiao] || "#777";
    s.mapa.forEach((linha, l) => [...linha].forEach((ch, c) => {
      if (ch === "=" || ch === "b" || ch === "x") g.fillRect(rx + c * esc, ry + l * esc, esc + 0.5, esc + 0.5);
    }));
    s.mapa.forEach((linha, l) => [...linha].forEach((ch, c) => {
      const marca = { H: "#ffd23c", V: "#40d0ff", C: "#ff4040" }[ch];
      if (marca && !(ch === "C" && jogo.derrotados.includes(id))) {
        g.fillStyle = marca; g.fillRect(rx + c * esc - esc / 2, ry + l * esc - esc / 2, esc * 2, esc * 2);
      }
    }));
    g.strokeStyle = id === jogo.sala ? "#ffffff" : "#000000"; g.lineWidth = id === jogo.sala ? 2 : 1;
    g.strokeRect(rx, ry, w * esc, h * esc);
  }
  // você está aqui
  g.fillStyle = "#ff5050"; g.beginPath();
  g.arc(ox + ui.posMundo.x * esc, oy + ui.posMundo.y * esc, Math.max(3, esc * 0.9), 0, 7); g.fill();
  g.font = "12px sans-serif";
  g.fillStyle = "#ffd23c"; g.fillText("■ casinha", 8, 14); g.fillStyle = "#40d0ff"; g.fillText("■ loja", 78, 14);
  g.fillStyle = "#ff4040"; g.fillText("■ chefão", 128, 14); g.fillStyle = "#ff5050"; g.fillText("● você", 196, 14);
}

// ---------- loja ----------
export function abrirLoja() {
  if (!ui.emJogo || ui.menuAberto || ui.lojaAberta) return;
  ui.lojaAberta = true;
  pausarJogo(true);
  desenharLoja();
  $("loja").classList.add("aberto");
  tocar("clique");
}
export function fecharLoja() {
  if (!ui.lojaAberta) return;
  ui.lojaAberta = false;
  $("loja").classList.remove("aberto");
  pausarJogo(false);
}
const PRODUTOS = [
  // img = desenho em assets/ui; emoji = enquanto não tem desenho

  { id: "racao", img: "racao_cura", nome: "Ração de cura", desc: "Devolve 2 vidas." },
  { id: "vacina", img: "vacina", nome: "Vacina", desc: "Cura doenças causadas por robôs." },
  { id: "carne", img: "carne", nome: "Carne", desc: "Mordida mais forte por 1 minuto." },
  { id: "superRacao", emoji: "🍲", nome: "Super ração", desc: "Cura toda a vida (use no menu)." },
  { id: "energia", emoji: "💧", nome: "Água de energia", desc: "Enche a barra de fome (use no menu)." },
  { id: "escudo", emoji: "🛡", nome: "Escudo", desc: `${ESCUDO_DUR} segundos sem levar dano (use no menu).` },
  { id: "ima", emoji: "🧲", nome: "Ímã de moedas", desc: `${IMA_DUR} segundos puxando moedas de longe (use no menu).` },
];
function desenharLoja() {
  $("lojaMoedas").innerHTML = `<p>🪙 Suas moedas: <b>${jogo.moedas}</b></p>`;
  $("lojaProdutos").innerHTML = PRODUTOS.map((p) =>
    `<div class="produto">${p.img ? `<img class="icone grande" src="assets/ui/${p.img}.png" alt="">` : `<span style="font-size:36px;width:44px;text-align:center">${p.emoji}</span>`}<div style="flex:1"><b>${p.nome}</b><span>${p.desc} Você tem: ${jogo.itens[p.id]}</span></div>
     <button class="botao" data-comprar="${p.id}">🪙 ${PRECOS[p.id]}</button></div>`).join("");
  for (const b of document.querySelectorAll("[data-comprar]")) {
    b.addEventListener("click", () => {
      const id = b.dataset.comprar;
      if (jogo.moedas < PRECOS[id]) { tocar("negado"); return; }
      jogo.moedas -= PRECOS[id];
      jogo.itens[id]++;
      tocar("comprar");
      salvar();
      desenharLoja();
    });
  }
}

// ---------- liga os botões do HTML ----------
export function ligarInterface() {
  $("pausa").addEventListener("click", alternarMenu);
  $("fecharMenu").addEventListener("click", fecharMenu);
  $("fecharLoja").addEventListener("click", fecharLoja);
  quandoMenu(alternarMenu);
  for (const b of document.querySelectorAll("[data-aba]")) {
    b.addEventListener("click", () => {
      for (const o of document.querySelectorAll("[data-aba]")) o.classList.toggle("sel", o === b);
      for (const a of document.querySelectorAll(".aba")) a.classList.toggle("sel", a.id === "aba-" + b.dataset.aba);
      if (b.dataset.aba === "mapa") desenharMapa();
      tocar("clique");
    });
  }
  $("btnSom").addEventListener("click", () => {
    somLigado(!somLigado());
    $("btnSom").textContent = "Som: " + (somLigado() ? "ligado" : "desligado");
    tocar("clique");
  });
  $("btnDificuldade").addEventListener("click", () => {
    jogo.dificuldade = ORDEM_DIFICULDADE[(ORDEM_DIFICULDADE.indexOf(jogo.dificuldade) + 1) % ORDEM_DIFICULDADE.length];
    textosOpcoes();
    tocar("clique");
    salvar();
  });
  for (const b of document.querySelectorAll("[data-opcao]")) {
    b.addEventListener("click", () => { mudarOpcao(b.dataset.opcao); textosOpcoes(); tocar("clique"); });
  }
  $("btnReiniciar").addEventListener("click", () => {
    if (confirm("Recomeçar do zero? Você perde tudo que conseguiu.")) {
      reiniciarJogo();   // (antes de apagar: o salvamento automático ao recarregar não pode trazer o save velho de volta)
      apagarSave();
      location.reload();
    }
  });
}
