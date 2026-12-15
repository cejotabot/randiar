// ============================================================
// JOGO DOS MOLEQUES - metroidvania de cachorros
// Arquivos: game.js (este), mundo.js (as salas), sons.js (os sons)
// ============================================================
import kaplay from "./lib/kaplay.mjs";
import { iniciarSom, somLigado, tocar } from "./sons.js";
import { SALAS } from "./mundo.js";

// ---------- CONFIG ----------
const ALTURA = 360;    // altura da "tela" do jogo
// A largura se adapta ao formato da tela do aparelho, para o jogo ocupar tudo sem faixas pretas.
// Usa o tamanho da TELA (não da janela), assim já fica certo quando entrar em tela cheia.
const formato = Math.max(screen.width, screen.height) / Math.min(screen.width, screen.height);
const LARGURA = Math.round(Math.min(Math.max(ALTURA * formato, 480), 900));
const T = 32;                 // tamanho de cada quadradinho do mapa
const VEL = 160;              // velocidade de andar
const FORCA_PULO = 560;
const DASH_VEL = 520, DASH_DUR = 0.2, DASH_ESPERA = 0.5;
const DESLIZE_VEL = 230, DESLIZE_DUR = 0.45;
const CAIXA_W = 28, CAIXA_H = 36, CAIXA_BAIXO = 20; // corpo do cachorro (em pé e escorregando)
const VIDA_INICIAL = 5;
const PRECOS = { racao: 8, vacina: 12, carne: 15 };

kaplay({
  width: LARGURA,
  height: ALTURA,
  letterbox: true,     // mantém a proporção (faixas pretas só em telas muito diferentes)
  texFilter: "linear", // imagens pintadas ficam suaves (não "pixeladas")
  touchToMouse: false,
  background: [16, 24, 32],
  global: true,
});
setGravity(1400);

// ---------- PERSONAGENS ----------
// Os 3 cachorros que as crianças escolhem na tela inicial. As imagens têm 128 de altura.
const PERSONAGENS = ["rottweiler", "beagle", "pastor"];
for (const nome of PERSONAGENS) loadSprite(nome, `assets/characters/${nome}.png`);
const ALTURA_CAO = 42;           // altura do cachorro dentro do jogo
const ARTE_OLHA_ESQUERDA = false; // os desenhos novos olham para a direita (os antigos, em assets/originais, olham para a esquerda)

// ---------- PODERES ----------
// Cada poder é ganho num lugar do mapa (letra I) e libera caminhos novos.
const PODERES = {
  mordidaAr: { nome: "Mordida no ar", dica: "Morda enquanto pula" },
  puloDuplo: { nome: "Pulo duplo", dica: "Aperte PULA de novo no ar" },
  mordidaCima: { nome: "Mordida para cima", dica: "Segure CIMA e morda" },
  mordidaBaixo: { nome: "Mordida para baixo", dica: "No ar, segure BAIXO e morda: quica nos inimigos e espinhos" },
  dash: { nome: "Dash", dica: "Aperte DASH para dar uma arrancada" },
  escorregada: { nome: "Escorregada", dica: "Segure BAIXO e ande no chão para escorregar por túneis baixos" },
  superMordida: { nome: "Super mordida", dica: "Segure MORDE e solte (gasta fome). Quebra paredes rachadas" },
};

// ---------- ROBÔS INIMIGOS ----------
//  alt = altura do desenho, caixa = [largura, altura] do corpo que bate nas coisas,
//  vel = velocidade, vida = golpes para derrotar, dano = vidas que tira ao encostar,
//  moedas = quantas moedas solta (quanto mais difícil, mais moedas)
const ROBOS = {
  sentinela: { alt: 34, caixa: [38, 24], vel: 70, vida: 1, dano: 1, moedas: 2 },  // rápido, pula, alerta os outros
  soldado: { alt: 44, caixa: [22, 40], vel: 45, vida: 2, dano: 1, moedas: 4 },    // atira de longe
  bruto: { alt: 60, caixa: [46, 56], vel: 25, vida: 5, dano: 1, moedas: 12 },     // lento, resistente, dá soco
  // O chefão usa o desenho do bruto, bem maior e roxo. É só trocar `imagem` quando as crianças desenharem o dele!
  chefe: { alt: 120, caixa: [70, 104], vel: 40, vida: 15, dano: 1, moedas: 60, imagem: "bruto", cor: [200, 140, 255] },
};
for (const tipo in ROBOS) if (!ROBOS[tipo].imagem) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);

// ---------- REGIÕES (cores e fundos) ----------
const ESTILOS = {
  floresta: { fundo: "fundo-floresta", pedra: [96, 84, 58], grama: [96, 170, 60], escuro: 0.15 },
  montanha: { fundo: "fundo-montanha", pedra: [112, 102, 108], grama: [96, 160, 64], escuro: 0.1 },
  caverna: { fundo: "fundo-caverna", pedra: [72, 56, 92], grama: [150, 110, 200], escuro: 0.3 },
};
for (const regiao in ESTILOS) loadSprite(ESTILOS[regiao].fundo, `assets/fundos/${regiao}.jpg`);

// Movimento dos bonecos: como cada um é uma imagem só, a gente balança, amassa e estica o desenho.
//   visual = o desenho, k = tamanho dele, yBase = onde fica o "pé" em relação ao corpo
function animar(visual, k, yBase, andando, noChao) {
  let sx = k, sy = k, pulinho = 0, giro = 0;
  if (!noChao) { sx = k * 0.93; sy = k * 1.07; }                 // no ar: estica
  else if (andando) {                                             // andando: balança e quica
    const s = Math.sin(time() * 18);
    sx = k * (1 + 0.04 * s); sy = k * (1 - 0.05 * s); pulinho = Math.abs(s) * 2.5; giro = s * 3;
  } else sy = k * (1 + 0.02 * Math.sin(time() * 3));              // parado: respira
  visual.scale = vec2(sx, sy);
  visual.pos.y = yBase - pulinho;
  visual.angle = giro;
}

// ---------- ESTADO (o que o jogo "lembra") ----------
function novoJogo(personagem = "rottweiler") {
  return {
    personagem,
    sala: "vila",
    vida: VIDA_INICIAL, vidaMax: VIDA_INICIAL,
    moedas: 0,
    fome: 0,                // enche mordendo inimigos; a super mordida gasta 50
    forca: 1,               // dano da mordida (a carne rara aumenta)
    ossos: 0,               // ossos dourados: cada um dá +1 de vida máxima
    habilidades: { mordidaAr: false, puloDuplo: false, mordidaCima: false, mordidaBaixo: false, dash: false, escorregada: false, superMordida: false },
    itens: { racao: 0, vacina: 0, carne: 0 },
    coletados: [],          // itens únicos já pegos (poderes, ossos...)
    quebradas: [],          // paredes rachadas já quebradas
    visitadas: [],          // salas já visitadas (para o mapa)
    derrotados: [],         // chefões já derrotados
    casinha: null,          // última casinha onde descansou: { sala }
    doenca: null,           // "ferrugem", "pane" ou "virus"
    doencaT: 0,
    buffCarne: 0,           // segundos de força extra
  };
}
let jogo = novoJogo();

// Salvar e carregar no celular (localStorage)
const CHAVE_SAVE = "moleques-save-2";
function salvar() {
  try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(jogo)); } catch (e) { /* sem espaço, tudo bem */ }
}
function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SAVE));
    if (!s) return;
    const base = novoJogo();
    Object.assign(jogo, base, s);
    jogo.habilidades = { ...base.habilidades, ...s.habilidades };
    jogo.itens = { ...base.itens, ...s.itens };
    if (!PERSONAGENS.includes(jogo.personagem)) jogo.personagem = "rottweiler";
    if (jogo.casinha && !SALAS[jogo.casinha.sala]) jogo.casinha = null;
    jogo.vidaMax = VIDA_INICIAL + jogo.ossos;
    jogo.vida = Math.min(jogo.vida, jogo.vidaMax);
  } catch (e) { /* sem save, tudo bem */ }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) salvar(); });

// ---------- AJUDANTES DA TELA (HTML) ----------
const $ = (id) => document.getElementById(id);

let temporizadorAviso = null;
function aviso(titulo, texto = "", ms = 3000) {
  const el = $("aviso");
  el.innerHTML = titulo + (texto ? `<small>${texto}</small>` : "");
  el.style.display = "block";
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => (el.style.display = "none"), ms);
}
const vibrar = (ms) => { try { navigator.vibrate?.(ms); } catch (e) { /* nem todo aparelho vibra */ } };

// ---------- ENTRADA (teclado + toque juntos) ----------
// Os botões de toque ficam no index.html. Cada botão tem 3 informações:
//   toque[nome]  = está sendo segurado agora
//   aperto[nome] = acabou de ser apertado (vale uma vez só)
//   solto[nome]  = acabou de ser solto
const BOTOES = ["esq", "dir", "cima", "baixo", "pulo", "morder", "dash", "item", "agir"];
const toque = {}, aperto = {}, solto = {};
for (const nome of BOTOES) {
  toque[nome] = false; aperto[nome] = false; solto[nome] = false;
  const el = $(nome);
  if (!el) continue;
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* sem captura, tudo bem */ }
    iniciarSom();
    toque[nome] = true; aperto[nome] = true;
    el.classList.add("ativo");
  });
  const desliga = (e) => {
    e.preventDefault();
    if (toque[nome]) solto[nome] = true;
    toque[nome] = false;
    el.classList.remove("ativo");
  };
  el.addEventListener("pointerup", desliga);
  el.addEventListener("pointercancel", desliga);
  el.addEventListener("lostpointercapture", desliga);
}
function limparEntrada() {
  for (const nome of BOTOES) { aperto[nome] = false; solto[nome] = false; }
}
// pega o "apertou agora" e já apaga (para valer só uma vez)
function pegou(nome) { const v = aperto[nome]; aperto[nome] = false; return v; }
function soltou(nome) { const v = solto[nome]; solto[nome] = false; return v; }

// Sem menu de "segurar"
document.addEventListener("contextmenu", (e) => e.preventDefault());

// ---------- TELA CHEIA ----------
const raiz = document.documentElement;
const pedirTelaCheia = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
const telaCheiaAtiva = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

async function entrarTelaCheia(botao) {
  if (telaCheiaAtiva() || !pedirTelaCheia) return;
  try {
    await pedirTelaCheia.call(raiz, { navigationUI: "hide" });
  } catch (erro) {
    // se não deu, mostra o motivo no botão (ajuda a descobrir o problema)
    if (botao) {
      const antes = botao.textContent;
      botao.textContent = "Nao deu: " + (erro?.name || erro);
      setTimeout(() => (botao.textContent = antes), 4000);
    }
    return;
  }
  try { await screen.orientation.lock("landscape"); } catch (e) { /* deitado: nem todo aparelho deixa */ }
}
function alternarTelaCheia(botao) {
  if (telaCheiaAtiva()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else entrarTelaCheia(botao);
}
function marcarTelaCheia() {
  document.body.classList.toggle("cheia", telaCheiaAtiva());
}
document.addEventListener("fullscreenchange", marcarTelaCheia);
document.addEventListener("webkitfullscreenchange", marcarTelaCheia);
for (const botao of document.querySelectorAll(".botaoTelaCheia")) {
  botao.addEventListener("click", () => alternarTelaCheia(botao));
  // iPhone não tem tela cheia no navegador: o jeito é instalar o app
  if (!pedirTelaCheia) botao.textContent = "Para tela cheia: instale o app (menu do navegador)";
}

// ---------- PAUSA, MENU (mapa, itens, opções) E LOJA ----------
let emJogo = false;        // true enquanto estamos numa sala (e não na tela inicial ou no fim)
let menuAberto = false;
let lojaAberta = false;
let posMundo = { x: 0, y: 0 }; // onde o cachorro está no mundo (em quadradinhos), para o mapa

// Congela (ou descongela) tudo que está na cena
function pausarJogo(pausar) {
  try { get("*").forEach((o) => (o.paused = pausar)); } catch (e) { /* sem cena ainda */ }
  if (!pausar) limparEntrada();
}

function abrirMenu() {
  if (!emJogo || menuAberto || lojaAberta) return;
  menuAberto = true;
  pausarJogo(true);
  atualizarAbaItens();
  desenharMapa();
  $("btnSom").textContent = "Som: " + (somLigado() ? "ligado" : "desligado");
  $("menu").classList.add("aberto");
}
function fecharMenu() {
  if (!menuAberto) return;
  menuAberto = false;
  $("menu").classList.remove("aberto");
  pausarJogo(false);
}
$("pausa").addEventListener("click", () => (menuAberto ? fecharMenu() : abrirMenu()));
$("fecharMenu").addEventListener("click", fecharMenu);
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
$("btnReiniciar").addEventListener("click", () => {
  if (confirm("Recomeçar do zero? Você perde tudo que conseguiu.")) {
    try { localStorage.removeItem(CHAVE_SAVE); } catch (e) { /* tudo bem */ }
    location.reload();
  }
});

// Aba "Itens": poderes e números
function atualizarAbaItens() {
  const poderes = Object.entries(PODERES).map(([k, p]) =>
    `<div class="${jogo.habilidades[k] ? "" : "off"}"><b>${jogo.habilidades[k] ? "✔" : "🔒"} ${p.nome}</b><br><small>${jogo.habilidades[k] ? p.dica : "???"}</small></div>`).join("");
  $("aba-itens").innerHTML =
    `<div class="grade">
      <div>❤ Vida: ${jogo.vida}/${jogo.vidaMax}</div><div>🪙 Moedas: ${jogo.moedas}</div>
      <div>💪 Força: ${jogo.forca}</div><div>🦴 Ossos dourados: ${jogo.ossos}</div>
      <div>🥫 Ração: ${jogo.itens.racao}</div><div>💉 Vacina: ${jogo.itens.vacina}</div>
      <div>🥩 Carne: ${jogo.itens.carne}</div><div>🍖 Fome: ${Math.round(jogo.fome)}%</div>
    </div><h3 style="margin:10px 0 4px">Poderes</h3><div class="grade">${poderes}</div>
    <p style="font-size:13px;color:#c8d4e0">Botão ITEM: usa a vacina se estiver doente, senão a ração (se faltar vida), senão a carne.</p>`;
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
  g.arc(ox + posMundo.x * esc, oy + posMundo.y * esc, Math.max(3, esc * 0.9), 0, 7); g.fill();
  g.fillStyle = "#ffd23c"; g.font = "12px sans-serif";
  g.fillText("■ casinha   ", 8, 14); g.fillStyle = "#40d0ff"; g.fillText("■ loja   ", 78, 14);
  g.fillStyle = "#ff4040"; g.fillText("■ chefão   ", 130, 14); g.fillStyle = "#ff5050"; g.fillText("● você", 200, 14);
}

// Loja
function abrirLoja() {
  if (!emJogo || menuAberto || lojaAberta) return;
  lojaAberta = true;
  pausarJogo(true);
  desenharLoja();
  $("loja").classList.add("aberto");
  tocar("clique");
}
function fecharLoja() {
  if (!lojaAberta) return;
  lojaAberta = false;
  $("loja").classList.remove("aberto");
  pausarJogo(false);
}
$("fecharLoja").addEventListener("click", fecharLoja);
const PRODUTOS = [
  { id: "racao", nome: "🥫 Ração de cura", desc: "Devolve 2 vidas." },
  { id: "vacina", nome: "💉 Vacina", desc: "Cura doenças causadas por robôs." },
  { id: "carne", nome: "🥩 Carne", desc: "Mordida mais forte por 1 minuto." },
];
function desenharLoja() {
  $("lojaMoedas").innerHTML = `<p>🪙 Suas moedas: <b>${jogo.moedas}</b></p>`;
  $("lojaProdutos").innerHTML = PRODUTOS.map((p) =>
    `<div class="produto"><div><b>${p.nome}</b><span>${p.desc} Você tem: ${jogo.itens[p.id]}</span></div>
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

// ---------- A SALA ----------
// Uma única cena serve para todas as salas. `entrada` diz por onde o cachorro chegou:
//   "@" = início do jogo, "H" = casinha, ou o número de uma saída (1 a 9)
scene("sala", ({ id, entrada }) => {
  const sala = SALAS[id];
  const estilo = ESTILOS[sala.regiao];
  emJogo = true;
  jogo.sala = id;
  if (!jogo.visitadas.includes(id)) jogo.visitadas.push(id);
  salvar();
  limparEntrada();
  document.body.classList.toggle("tem-dash", jogo.habilidades.dash);
  document.body.classList.remove("perto");

  // cópia do mapa que podemos mudar (paredes rachadas somem)
  const celulas = sala.mapa.map((linha) => [...linha]);
  const H = celulas.length, W = celulas[0].length;
  const largura = W * T, altura = H * T;
  const SOLIDOS = "=bx";
  const solidoEm = (px, py) => {
    const c = Math.floor(px / T), l = Math.floor(py / T);
    if (l < 0 || l >= H || c < 0 || c >= W) return false;
    return SOLIDOS.includes(celulas[l][c]);
  };

  let invencivel = 0;        // tempo sem poder levar dano (depois de levar um golpe)
  let jogador = null;        // criado mais abaixo (os robôs só usam depois)

  // --- fundo da região (mexe devagarzinho com a câmera) ---
  // a imagem de fundo (800x450) é esticada o quanto precisar para cobrir a tela toda
  const zoomFundo = Math.max(LARGURA / 800, ALTURA / 450);
  const LARG_FUNDO = 800 * zoomFundo, ALT_FUNDO = 450 * zoomFundo;
  const fundo = add([sprite(estilo.fundo), scale(zoomFundo), pos(0, -(ALT_FUNDO - ALTURA) / 2), fixed(), z(-10)]);
  add([rect(LARGURA, ALTURA), pos(0, 0), color(0, 0, 0), opacity(estilo.escuro), fixed(), z(-9)]);

  // ---------- EFEITOS ----------
  function faiscas(x, y, cor = [255, 255, 255], n = 6) {
    for (let i = 0; i < n; i++) {
      const f = add([rect(4, 4), pos(x, y), anchor("center"), color(...cor), opacity(1), z(40),
        { vx: rand(-140, 140), vy: rand(-220, -20), t: 0.35 }]);
      f.onUpdate(() => {
        const d = dt();
        f.t -= d;
        f.pos.x += f.vx * d; f.pos.y += f.vy * d; f.vy += 600 * d;
        f.opacity = Math.max(0, f.t / 0.35);
        if (f.t <= 0) destroy(f);
      });
    }
  }

  // ---------- MOEDAS (só caem dos inimigos) ----------
  function soltarMoedas(x, y, total) {
    const valores = [];
    let resto = total;
    while (resto >= 5 && valores.length < 8) { valores.push(5); resto -= 5; } // moeda grande vale 5
    while (resto > 0 && valores.length < 14) { valores.push(1); resto--; }
    valores.forEach((v) => criarMoeda(x, y, v));
  }
  function criarMoeda(x, y, valor) {
    const m = add([
      circle(valor > 1 ? 8 : 5), pos(x, y), anchor("center"), color(255, valor > 1 ? 190 : 215, 40), opacity(1),
      outline(2, rgb(170, 110, 0)), area(), z(20), "moeda",
      { valor, vx: rand(-90, 90), vy: rand(-280, -140), vida: 14, idade: 0 },
    ]);
    m.onUpdate(() => {
      const d = dt();
      m.vida -= d; m.idade += d;
      if (m.vida <= 0) return destroy(m);
      m.opacity = m.vida < 3 && Math.floor(time() * 10) % 2 ? 0.3 : 1; // pisca antes de sumir
      // ímã: perto do cachorro, a moeda vai até ele
      if (jogador && m.idade > 0.5) {
        const dx = jogador.pos.x - m.pos.x, dy = jogador.pos.y - m.pos.y, dist = Math.hypot(dx, dy);
        if (dist < 70 && dist > 1) { m.pos.x += (dx / dist) * 240 * d; m.pos.y += (dy / dist) * 240 * d; return; }
      }
      m.vy += 900 * d;
      m.pos.x += m.vx * d; m.pos.y += m.vy * d;
      if (m.vy > 0 && solidoEm(m.pos.x, m.pos.y + 6)) {              // bateu no chão
        m.pos.y = Math.floor((m.pos.y + 6) / T) * T - 6;
        m.vy = -m.vy * 0.35; m.vx *= 0.6;
        if (Math.abs(m.vy) < 40) m.vy = 0;
      }
      if (solidoEm(m.pos.x + Math.sign(m.vx) * 6, m.pos.y)) m.vx = -m.vx * 0.5; // bateu na parede
    });
  }

  // ---------- MONTAR O MAPA ----------
  const grupos = {};   // saídas (1 a 9): retângulo que cada uma ocupa
  const marcas = {};   // lugar de "@" e "H"
  let numItem = 0;     // qual item da lista `itens` da sala é o próximo "I"

  for (let l = 0; l < H; l++) {
    let c = 0;
    while (c < W) {
      const ch = celulas[l][c];
      if (ch === "=") {
        // junta as pedras vizinhas da mesma linha em um bloco só (deixa o jogo mais leve)
        let c2 = c;
        while (c2 + 1 < W && celulas[l][c2 + 1] === "=") c2++;
        criarPedras(l, c, c2);
        c = c2 + 1;
      } else {
        criarCelula(ch, l, c);
        c++;
      }
    }
  }

  function criarPedras(l, c0, c1) {
    const n = c1 - c0 + 1;
    const [pr, pg, pb] = estilo.pedra;
    const grama = [];
    for (let i = 0; i < n; i++) grama.push(l > 0 && !SOLIDOS.includes(celulas[l - 1][c0 + i]));
    add([
      pos(c0 * T, l * T), area({ shape: new Rect(vec2(0, 0), n * T, T) }), body({ isStatic: true }), "chao",
      {
        draw() {
          for (let i = 0; i < n; i++) {
            const v = (c0 + i + l) % 2 ? 8 : 0; // xadrez bem suave
            drawRect({ pos: vec2(i * T, 0), width: T, height: T, color: rgb(pr - v, pg - v, pb - v) });
            if (grama[i]) drawRect({ pos: vec2(i * T, 0), width: T, height: 7, color: rgb(...estilo.grama) });
          }
        },
      },
    ]);
  }

  function criarCelula(ch, l, c) {
    const x = c * T, y = l * T;
    const chave = `${id}:${c}:${l}`;
    if (ch === "x") {
      if (jogo.quebradas.includes(chave)) { celulas[l][c] = " "; return; }
      add([
        pos(x, y), area({ shape: new Rect(vec2(0, 0), T, T) }), body({ isStatic: true }), "chao", "rachada", { chave, l, c },
        {
          draw() {
            drawRect({ pos: vec2(0, 0), width: T, height: T, color: rgb(120, 105, 95) });
            drawLine({ p1: vec2(6, 0), p2: vec2(14, 14), width: 2, color: rgb(40, 30, 30) });
            drawLine({ p1: vec2(14, 14), p2: vec2(8, 26), width: 2, color: rgb(40, 30, 30) });
            drawLine({ p1: vec2(14, 14), p2: vec2(26, 20), width: 2, color: rgb(40, 30, 30) });
          },
        },
      ]);
    } else if (ch === "b") {
      add([rect(T, 14), pos(x, y), color(130, 85, 45), outline(2, rgb(70, 40, 20)), area(), body({ isStatic: true }), "chao"]);
    } else if (ch === "^") {
      // dois espinhos por quadradinho
      add([pos(x, y), area({ shape: new Rect(vec2(4, 14), 24, 18) }), "espinho", {
        draw() {
          for (let i = 0; i < 2; i++) {
            drawTriangle({ p1: vec2(i * 16, T), p2: vec2(i * 16 + 8, 12), p3: vec2(i * 16 + 16, T), color: rgb(205, 210, 220) });
          }
        },
      }]);
    } else if (ch === "L") {
      add([rect(T, T - 6), pos(x, y + 6), color(255, 110, 20), area(), "lava"]);
    } else if (ch === "E" || ch === "S" || ch === "B") {
      criarInimigo({ E: "soldado", S: "sentinela", B: "bruto" }[ch], x + T / 2, y + T);
    } else if (ch === "C") {
      if (!jogo.derrotados.includes(id)) criarInimigo("chefe", x + T / 2, y + T);
    } else if (ch === "I") {
      const info = (sala.itens || [])[numItem];
      const idItem = `${id}:${numItem}`;
      numItem++;
      if (info && !jogo.coletados.includes(idItem)) criarItem(info, idItem, x + T / 2, y + T / 2);
    } else if (ch === "H") {
      marcas.H = { c, l };
      criarCasinha(x, y + T);
    } else if (ch === "V") {
      criarLoja(x, y + T);
    } else if (ch === "@") {
      marcas["@"] = { c, l };
    } else if (ch >= "1" && ch <= "9") {
      const g = grupos[ch] || (grupos[ch] = { c0: c, c1: c, l0: l, l1: l });
      g.c0 = Math.min(g.c0, c); g.c1 = Math.max(g.c1, c); g.l0 = Math.min(g.l0, l); g.l1 = Math.max(g.l1, l);
    }
  }

  // saídas: cada grupo de números vira um retângulo que leva para outra sala
  for (const ch in grupos) {
    const g = grupos[ch], destino = sala.portas[ch];
    if (!destino) continue;
    add([
      pos(g.c0 * T, g.l0 * T), area({ shape: new Rect(vec2(0, 0), (g.c1 - g.c0 + 1) * T, (g.l1 - g.l0 + 1) * T) }),
      "porta", { destino },
    ]);
  }

  // ---------- ITENS ESPECIAIS (poderes, ossos...) ----------
  function criarItem(info, idItem, x, y) {
    const it = add([
      rect(18, 18), pos(x, y), anchor("center"), rotate(45), area({ shape: new Rect(vec2(0, 0), 26, 26) }),
      color(...(info.poder ? [255, 220, 60] : info.osso ? [255, 245, 200] : info.carneRara ? [220, 70, 70] : [120, 220, 255])),
      outline(2, rgb(255, 255, 255)), z(15), "item", { info, idItem, y0: y },
    ]);
    it.onUpdate(() => (it.pos.y = it.y0 + Math.sin(time() * 3) * 3)); // flutua
  }
  function pegarItem(it) {
    const { info, idItem } = it;
    destroy(it);
    jogo.coletados.push(idItem);
    if (info.poder) {
      jogo.habilidades[info.poder] = true;
      tocar("poder");
      aviso("Poder novo: " + PODERES[info.poder].nome + "!", PODERES[info.poder].dica, 5000);
      document.body.classList.toggle("tem-dash", jogo.habilidades.dash);
    } else if (info.osso) {
      jogo.ossos++; jogo.vidaMax = VIDA_INICIAL + jogo.ossos; jogo.vida = jogo.vidaMax;
      tocar("item"); aviso("Osso dourado!", "Vida máxima +1");
    } else if (info.carneRara) {
      jogo.forca++;
      tocar("item"); aviso("Carne rara!", "Sua mordida ficou mais forte para sempre");
    } else if (info.itens) {
      for (const k in info.itens) jogo.itens[k] += info.itens[k];
      tocar("item"); aviso("Você achou itens!", Object.entries(info.itens).map(([k, n]) => `${n}x ${k}`).join(", "));
    }
    faiscas(it.pos.x, it.pos.y, [255, 230, 120], 10);
    salvar();
  }

  // ---------- CASINHA E LOJA ----------
  function criarCasinha(x, yBase) {
    const casa = add([
      pos(x - 6, yBase), z(5), "interagivel",
      {
        nome: "casinha", cx: x + T / 2, cy: yBase - 20,
        acao: () => descansar(),
        draw() {
          drawRect({ pos: vec2(2, -28), width: 40, height: 28, color: rgb(150, 100, 55), outline: { width: 2, color: rgb(70, 40, 20) } });
          drawTriangle({ p1: vec2(-2, -28), p2: vec2(22, -46), p3: vec2(46, -28), color: rgb(180, 60, 50) });
          drawRect({ pos: vec2(14, -18), width: 16, height: 18, color: rgb(40, 25, 20) });
          const acesa = jogo.casinha && jogo.casinha.sala === id;
          drawCircle({ pos: vec2(38, -36), radius: 4, color: acesa ? rgb(255, 230, 100) : rgb(120, 120, 120) });
        },
      },
    ]);
    return casa;
  }
  function criarLoja(x, yBase) {
    add([
      pos(x - 12, yBase), z(5), "interagivel",
      {
        nome: "loja", cx: x + T / 2, cy: yBase - 20,
        acao: () => abrirLoja(),
        draw() {
          drawRect({ pos: vec2(0, -22), width: 56, height: 22, color: rgb(130, 85, 45), outline: { width: 2, color: rgb(70, 40, 20) } });
          for (let i = 0; i < 4; i++) drawRect({ pos: vec2(-4 + i * 16, -56), width: 16, height: 12, color: i % 2 ? rgb(240, 240, 240) : rgb(210, 60, 60) });
          drawRect({ pos: vec2(-2, -44), width: 3, height: 22, color: rgb(90, 60, 30) });
          drawRect({ pos: vec2(55, -44), width: 3, height: 22, color: rgb(90, 60, 30) });
          // o gato mercador
          drawRect({ pos: vec2(20, -36), width: 16, height: 14, color: rgb(230, 150, 60) });
          drawCircle({ pos: vec2(28, -40), radius: 9, color: rgb(240, 160, 70) });
          drawTriangle({ p1: vec2(20, -44), p2: vec2(21, -56), p3: vec2(27, -47), color: rgb(240, 160, 70) });
          drawTriangle({ p1: vec2(36, -44), p2: vec2(35, -56), p3: vec2(29, -47), color: rgb(240, 160, 70) });
          drawCircle({ pos: vec2(25, -41), radius: 1.6, color: rgb(20, 20, 20) });
          drawCircle({ pos: vec2(31, -41), radius: 1.6, color: rgb(20, 20, 20) });
        },
      },
    ]);
  }
  function descansar() {
    jogo.vida = jogo.vidaMax;
    jogo.doenca = null; jogo.doencaT = 0;
    jogo.casinha = { sala: id };
    salvar();
    tocar("descansar");
    aviso("Descansou!", "Vida cheia. Os robôs voltaram...");
    wait(0.8, () => go("sala", { id, entrada: "H" }));
  }

  // ---------- ROBÔS INIMIGOS ----------
  // Todos andam de um lado pro outro. Quando um sentinela vê o jogador, ele dá o alarme e
  // todos os robôs da sala correm atrás do jogador por uns segundos.
  // O "corpo" (que bate nas coisas) é separado do "visual" (o desenho, que balança).
  function criarInimigo(tipo, x, yChao) {
    const cfg = ROBOS[tipo];
    const [cw, ch] = cfg.caixa;
    const k = cfg.alt / 128;
    const e = add([
      pos(x, yChao - ch / 2 - 1), anchor("center"), area({ shape: new Rect(vec2(0, 0), cw, ch) }), body(),
      "inimigo",
      {
        tipo, dir: 1, x0: x, vida: cfg.vida, vidaMax: cfg.vida, dano: cfg.dano, alerta: 0,
        tiro: 1.5, pulo: rand(0.5, 2), soco: 0, esperaSoco: 1, punho: null,
        // só do chefão
        invul: 0, fase2: false, ativo: false, tiroChefe: 3, salto: 4, noAr: false, noArDesde: 0,
        // barrinha de vida (só para quem aguenta mais de 1 golpe e já levou dano)
        draw() {
          if (this.vidaMax > 1 && this.vida < this.vidaMax && tipo !== "chefe") {
            drawRect({ pos: vec2(-20, -ch / 2 - 14), width: 40, height: 4, color: rgb(40, 0, 0) });
            drawRect({ pos: vec2(-20, -ch / 2 - 14), width: (40 * this.vida) / this.vidaMax, height: 4, color: rgb(230, 50, 50) });
          }
        },
      },
    ]);
    let corBase = rgb(...(cfg.cor || [255, 255, 255])); // cor normal do desenho (muda quando o chefão fica furioso)
    const visual = e.add([sprite("robo-" + (cfg.imagem || tipo)), scale(k), color(corBase), anchor("bot"), pos(0, ch / 2), rotate(0)]);

    // levar um golpe do jogador
    e.tomarDano = (dano = 1) => {
      if (e.invul > 0) return; // o chefão tem um respiro entre os golpes
      if (tipo === "chefe") e.invul = 0.2;
      e.vida -= dano;
      tocar("acerto");
      visual.color = rgb(255, 90, 90); // pisca em vermelho
      wait(0.12, () => visual.exists() && (visual.color = corBase));
      if (tipo !== "chefe") e.pos.x += jogador.dir * (tipo === "bruto" ? 4 : 14); // empurrãozinho
      if (tipo === "chefe" && !e.fase2 && e.vida <= e.vidaMax / 2) furia();
      if (e.vida <= 0) {
        soltarMoedas(e.pos.x, e.pos.y, cfg.moedas);
        faiscas(e.pos.x, e.pos.y, [255, 170, 60], 14);
        tocar("inimigoMorre");
        destroy(e);
        if (tipo === "chefe") venceu();
      }
    };

    // ---- coisas só do chefão ----
    // metade da vida: fica furioso (mais rápido), chama 2 sentinelas
    function furia() {
      e.fase2 = true;
      corBase = rgb(255, 120, 120);
      visual.color = corBase;
      tocar("chefe");
      criarInimigo("sentinela", e.pos.x - 120, e.pos.y + ch / 2).alerta = 8;
      criarInimigo("sentinela", e.pos.x + 120, e.pos.y + ch / 2).alerta = 8;
      shake(10);
      aviso("O chefão ficou furioso!", "", 2500);
    }
    // 3 tiros em leque
    function tiros() {
      tocar("tiro");
      for (const vy of [-45, 0, 45]) {
        const bala = add([
          rect(14, 7), pos(e.pos.x + e.dir * 50, e.pos.y - 10), anchor("center"),
          color(255, 80, 60), area(), "bala", { dano: 1, doenca: "virus", chance: 0.25 },
        ]);
        const dirTiro = e.dir;
        bala.onUpdate(() => bala.move(dirTiro * 200, vy));
        bala.onCollide("chao", () => destroy(bala));
        wait(2, () => bala.exists() && destroy(bala));
      }
    }
    // pulou e caiu: duas ondas de choque correm pelo chão (pule por cima!)
    function onda() {
      tocar("onda");
      for (const lado of [-1, 1]) {
        const o = add([
          rect(26, 18), pos(e.pos.x + lado * 50, e.pos.y + ch / 2 - 9), anchor("center"),
          color(255, 170, 60), area(), "onda",
        ]);
        o.onUpdate(() => o.move(lado * 170, 0));
        wait(1.8, () => o.exists() && destroy(o));
      }
    }
    function venceu() {
      shake(16);
      tocar("vitoria");
      if (!jogo.derrotados.includes(id)) jogo.derrotados.push(id);
      salvar();
      aviso("Chefão derrotado!", "", 2500);
      wait(2.6, () => go("fim"));
    }
    if (tipo === "chefe") {
      e.onGround(() => {
        if (e.noAr && time() - e.noArDesde > 0.25) { e.noAr = false; onda(); shake(6); }
      });
      // barra de vida grande no alto da tela
      add([rect(300, 10), pos(LARGURA / 2 - 150, 34), fixed(), color(40, 0, 0), z(100)]);
      const preenchimento = add([rect(300, 10), pos(LARGURA / 2 - 150, 34), fixed(), color(230, 50, 50), z(101)]);
      add([text("CHEFAO", { size: 12 }), pos(LARGURA / 2, 28), anchor("center"), fixed(), color(255, 255, 255), z(102)]);
      e.onUpdate(() => (preenchimento.width = (300 * Math.max(0, e.vida)) / e.vidaMax));
      e.onDestroy(() => (preenchimento.width = 0));
    }

    // soco do bruto: o punho é uma caixa na frente dele por um instante
    const alcanceSoco = tipo === "chefe" ? 70 : 38;
    function socar() {
      tocar("soco");
      e.punho = add([
        rect(tipo === "chefe" ? 60 : 34, tipo === "chefe" ? 60 : 30), pos(e.pos.add(e.dir * alcanceSoco, 0)), anchor("center"),
        color(255, 140, 40), opacity(0.6), area(), "soco", { dano: 2, doenca: "pane", chance: 0.5 },
      ]);
      e.punho.onUpdate(() => {
        if (!e.exists()) return destroy(e.punho);
        e.punho.pos = e.pos.add(e.dir * alcanceSoco, 0);
      });
    }

    e.onUpdate(() => {
      e.alerta = Math.max(0, e.alerta - dt());
      const dx = jogador.pos.x - e.pos.x;
      const dy = Math.abs(jogador.pos.y - e.pos.y);
      let vel = cfg.vel;

      if (e.alerta > 0) {
        // alarme ligado: corre atrás do jogador (sem se afastar demais do seu cantinho)
        e.dir = Math.sign(dx) || e.dir;
        vel = cfg.vel * 1.8;
        if (Math.abs(e.pos.x - e.x0) > 220 && Math.sign(e.pos.x - e.x0) === e.dir) vel = 0;
      } else if (Math.abs(e.pos.x - e.x0) > 80) {
        e.dir = -Math.sign(e.pos.x - e.x0);
      }

      if (tipo === "sentinela") {
        if (e.alerta <= 0 && Math.abs(dx) < 190 && dy < 70) {
          // viu o jogador: dá o alarme!
          get("inimigo").forEach((o) => (o.alerta = 5));
          tocar("alarme");
          const al = add([text("!", { size: 24 }), pos(e.pos.x, e.pos.y - 26), anchor("center"), color(255, 60, 60), z(50)]);
          wait(0.8, () => destroy(al));
        }
        // o sentinela vive pulando (e pula mais quando está em alerta)
        e.pulo -= dt();
        if (e.pulo <= 0 && e.isGrounded()) {
          e.jump(380);
          e.pulo = e.alerta > 0 ? rand(0.5, 1) : rand(1.2, 2.4);
        }
      }

      if (tipo === "soldado" && Math.abs(dx) < 240 && dy < 70) {
        // vê o jogador: para, olha para ele e atira
        e.dir = Math.sign(dx) || e.dir;
        vel = 0;
        e.tiro -= dt();
        if (e.tiro <= 0) {
          e.tiro = 1.8;
          tocar("tiro");
          const dirTiro = e.dir;
          const bala = add([
            rect(12, 5), pos(e.pos.x + dirTiro * 26, e.pos.y - 4), anchor("center"),
            color(255, 80, 60), area(), "bala", { dano: 1, doenca: "ferrugem", chance: 0.3 },
          ]);
          bala.onUpdate(() => bala.move(dirTiro * 190, 0));
          bala.onCollide("chao", () => destroy(bala));
          wait(1.6, () => bala.exists() && destroy(bala));
        }
      }

      if (tipo === "chefe") {
        e.invul = Math.max(0, e.invul - dt());
        if (!e.ativo && Math.abs(dx) < 520) { e.ativo = true; tocar("chefe"); } // acorda quando o jogador chega perto
        if (!e.ativo) vel = 0;
        else {
          e.dir = Math.sign(dx) || e.dir;
          vel = cfg.vel * (e.fase2 ? 1.7 : 1);
          if (Math.abs(dx) < 70) vel = 0;
          e.tiroChefe -= dt();
          if (e.tiroChefe <= 0 && Math.abs(dx) > 150) { tiros(); e.tiroChefe = e.fase2 ? 2 : 3.2; }
          e.salto -= dt();
          if (e.salto <= 0 && e.isGrounded() && Math.abs(dx) > 100) {
            e.jump(520);
            e.noAr = true; e.noArDesde = time();
            e.salto = e.fase2 ? 3.5 : 5.5;
          }
        }
      }

      let avanco = 0; // quanto o desenho "se joga" para frente no soco
      if (tipo === "bruto" || tipo === "chefe") {
        e.esperaSoco -= dt();
        if (e.soco > 0) {
          // soco em andamento: primeiro puxa o braço (laranja), depois bate
          e.soco -= dt();
          vel = 0;
          if (e.soco > 0.25) {
            visual.color = rgb(255, 190, 90);
            avanco = -5;
          } else {
            visual.color = corBase;
            avanco = 10;
            if (!e.punho || !e.punho.exists()) socar();
          }
          if (e.soco <= 0) {
            e.esperaSoco = 1.8;
            if (e.punho) destroy(e.punho);
            e.punho = null;
          }
        } else if (e.esperaSoco <= 0 && Math.abs(dx) < (tipo === "chefe" ? 120 : 80) && dy < (tipo === "chefe" ? 90 : 50)) {
          e.soco = 0.55;
          e.dir = Math.sign(dx) || e.dir;
        }
      }

      if (tipo === "chefe" && e.noAr) vel = Math.max(vel, 90); // no pulo ele se joga para cima do jogador
      e.move(e.dir * vel, 0);
      visual.flipX = e.dir < 0; // os desenhos olham para a direita
      animar(visual, k, ch / 2, vel > 0, e.isGrounded());
      visual.pos.x = avanco * e.dir;
      if (e.pos.y > altura + 200) destroy(e); // caiu num buraco
    });
    return e;
  }

  // ---------- O JOGADOR (o cachorro) ----------
  // Descobre onde ele nasce: perto de "@", da casinha, ou da saída por onde chegou.
  function acharEntrada() {
    const meio = (g) => ((g.c0 + g.c1 + 1) / 2) * T;
    if (entrada === "@" && marcas["@"]) {
      return { x: marcas["@"].c * T + T / 2, y: (marcas["@"].l + 1) * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };
    }
    if (entrada === "H" && marcas.H) {
      return { x: marcas.H.c * T + T / 2 + 8, y: (marcas.H.l + 1) * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };
    }
    const g = grupos[entrada];
    if (g) {
      if (g.l0 === 0) return { x: meio(g), y: (g.l1 + 1) * T + 24, dir: 1, impulso: 0 };                       // veio por cima: cai
      if (g.l1 === H - 1) return { x: meio(g), y: g.l0 * T - 24, dir: 1, impulso: 600 };                      // veio por baixo: sobe pulando
      if (g.c0 === 0) return { x: (g.c1 + 1) * T + 20, y: (g.l1 + 1) * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };   // veio pela esquerda
      if (g.c1 === W - 1) return { x: g.c0 * T - 20, y: (g.l1 + 1) * T - CAIXA_H / 2 - 1, dir: -1, impulso: 0 };    // veio pela direita
    }
    return { x: T * 2, y: (H - 2) * T, dir: 1, impulso: 0 }; // não achou: perto do começo
  }
  const nasc = acharEntrada();

  jogador = add([
    pos(nasc.x, nasc.y), anchor("center"), area({ shape: new Rect(vec2(0, 0), CAIXA_W, CAIXA_H) }), body(),
    "jogador", { dir: nasc.dir, pulos: 0 },
  ]);
  // O "corpo" (caixa que bate no chão) é separado do "visual" (o desenho, que balança ao andar).
  // A caixa é menor que o desenho: a faca e o rabo não contam.
  const kCao = ALTURA_CAO / 128;
  const visualCao = jogador.add([
    sprite(jogo.personagem), scale(kCao), color(255, 255, 255), anchor("bot"), pos(0, CAIXA_H / 2), opacity(1), rotate(0),
  ]);
  if (nasc.impulso) jogador.jump(nasc.impulso);

  // estado dos movimentos
  const p = {
    dashT: 0, dashEspera: 0, dashLivre: true,
    deslizaT: 0, agachado: false,
    mordidaEspera: 0, mordidaT: 0, segurando: 0,
    atordoado: 0, tempoPane: 3, saindo: false, caindo: false,
  };

  function hitbox(altura) {
    jogador.area.shape = new Rect(vec2(0, (CAIXA_H - altura) / 2), CAIXA_W, altura);
  }
  // tem espaço em cima para levantar?
  function tetoLivre() {
    const topo = jogador.pos.y - CAIXA_H / 2 + 2;
    return ![-12, 0, 12].some((dx) => solidoEm(jogador.pos.x + dx, topo));
  }

  jogador.onGround(() => { jogador.pulos = 0; p.dashLivre = true; });

  function pular() {
    if (p.agachado && !tetoLivre()) return;
    if (jogador.isGrounded()) {
      jogador.jump(FORCA_PULO);
      jogador.pulos = 1;
      tocar("pulo");
    } else if (jogo.habilidades.puloDuplo && jogador.pulos < 2) {
      jogador.jump(FORCA_PULO);
      jogador.pulos = 2;
      tocar("puloDuplo");
      faiscas(jogador.pos.x, jogador.pos.y + 14, [220, 240, 255], 5);
    }
  }

  // ---------- A MORDIDA ----------
  const danoMordida = () => jogo.forca + (jogo.buffCarne > 0 ? 1 : 0);

  // dirV: -1 = para cima, 1 = para baixo, 0 = para frente
  function criarMordida(dirV, dano, w, h, alcance, ehSuper) {
    const offset = () => (dirV === -1 ? vec2(0, -alcance) : dirV === 1 ? vec2(0, alcance) : vec2(jogador.dir * alcance, 2));
    const g = add([
      pos(jogador.pos.add(offset())), anchor("center"), area({ shape: new Rect(vec2(0, 0), w, h) }), z(30), "golpe",
      {
        t: ehSuper ? 0.22 : 0.13,
        draw() {
          const cor = ehSuper ? rgb(255, 220, 80) : rgb(255, 255, 255);
          drawRect({ pos: vec2(-w / 2, -h / 2), width: w, height: h, color: cor, opacity: 0.35 });
          // dentes (triângulos) em duas fileiras
          const n = Math.max(2, Math.floor((dirV === 0 ? w : h) / 12));
          for (let i = 0; i < n; i++) {
            if (dirV === 0) {
              const x = -w / 2 + (i + 0.5) * (w / n);
              drawTriangle({ p1: vec2(x - 4, -h / 2), p2: vec2(x + 4, -h / 2), p3: vec2(x, -h / 2 + 8), color: cor });
              drawTriangle({ p1: vec2(x - 4, h / 2), p2: vec2(x + 4, h / 2), p3: vec2(x, h / 2 - 8), color: cor });
            } else {
              const y = -h / 2 + (i + 0.5) * (h / n);
              drawTriangle({ p1: vec2(-w / 2, y - 4), p2: vec2(-w / 2, y + 4), p3: vec2(-w / 2 + 8, y), color: cor });
              drawTriangle({ p1: vec2(w / 2, y - 4), p2: vec2(w / 2, y + 4), p3: vec2(w / 2 - 8, y), color: cor });
            }
          }
        },
      },
    ]);
    g.onUpdate(() => {
      g.pos = jogador.pos.add(offset());
      g.t -= dt();
      if (g.t <= 0) destroy(g);
    });
    const acertados = new Set(); // cada robô leva no máximo 1 dano por golpe
    g.onCollide("inimigo", (e) => {
      if (acertados.has(e)) return;
      acertados.add(e);
      e.tomarDano(dano);
      jogo.fome = Math.min(100, jogo.fome + 20);
      faiscas(e.pos.x, e.pos.y, [255, 255, 255], 5);
      if (dirV === 1) quicar();   // mordida para baixo: quica no inimigo
    });
    g.onCollide("espinho", () => { if (dirV === 1) quicar(); });
    if (ehSuper) g.onCollide("rachada", (r) => quebrarParede(r));
  }
  // quicar depois de uma mordida para baixo
  function quicar() {
    jogador.jump(430);
    jogador.pulos = 1;
    p.dashLivre = true;
  }
  function quebrarParede(r) {
    if (!r.exists()) return;
    celulas[r.l][r.c] = " ";
    jogo.quebradas.push(r.chave);
    faiscas(r.pos.x + T / 2, r.pos.y + T / 2, [180, 160, 140], 10);
    tocar("acerto");
    shake(5);
    destroy(r);
  }

  function morder() {
    if (p.mordidaEspera > 0 || p.atordoado > 0 || p.agachado || p.dashT > 0) return;
    const noAr = !jogador.isGrounded();
    let dirV = 0;
    if (toque.cima || isKeyDown("up")) { if (jogo.habilidades.mordidaCima) dirV = -1; }
    else if ((toque.baixo || isKeyDown("down") || isKeyDown("s")) && noAr) { if (jogo.habilidades.mordidaBaixo) dirV = 1; }
    if (noAr && dirV === 0 && !jogo.habilidades.mordidaAr) return; // sem o poder, não morde no ar
    p.mordidaEspera = 0.28;
    p.mordidaT = 0.15;
    tocar("mordida");
    if (dirV === 0) criarMordida(0, danoMordida(), 40, 30, 30, false);
    else criarMordida(dirV, danoMordida(), 30, 40, 30, false);
  }
  function superMordida() {
    jogo.fome -= 50;
    p.mordidaEspera = 0.5;
    p.mordidaT = 0.25;
    tocar("superMordida");
    shake(4);
    criarMordida(0, danoMordida() * 3, 90, 60, 54, true);
  }

  // ---------- DOENÇAS E ITENS ----------
  function adoecer(tipo) {
    if (jogo.doenca) return;
    jogo.doenca = tipo; jogo.doencaT = 40;
    const nomes = { ferrugem: "Ferrugem: você anda devagar", pane: "Pane elétrica: você trava de vez em quando", virus: "Vírus: os comandos de lado ficam invertidos" };
    aviso("Você ficou doente!", nomes[tipo] + ". Use uma vacina (ITEM) ou descanse na casinha.", 4000);
  }
  function usarItem() {
    if (jogo.doenca && jogo.itens.vacina > 0) {
      jogo.itens.vacina--; jogo.doenca = null; jogo.doencaT = 0;
      tocar("cura"); aviso("Curado!"); return;
    }
    if (jogo.vida < jogo.vidaMax && jogo.itens.racao > 0) {
      jogo.itens.racao--; jogo.vida = Math.min(jogo.vidaMax, jogo.vida + 2);
      tocar("cura"); aviso("Ração!", "+2 de vida"); return;
    }
    if (jogo.itens.carne > 0 && jogo.buffCarne <= 0) {
      jogo.itens.carne--; jogo.buffCarne = 60;
      tocar("cura"); aviso("Carne!", "Mordida mais forte por 1 minuto"); return;
    }
    tocar("negado");
  }

  // ---------- DANO E MORTE ----------
  function machucar(dano = 1) {
    if (invencivel > 0 || p.dashT > 0 || p.saindo) return false;
    invencivel = 1;
    jogo.vida -= dano;
    tocar("dano");
    vibrar(80);
    shake(3);
    jogador.jump(250);
    if (jogo.vida <= 0) desmaiar();
    return true;
  }
  // zerou a vida: volta para a última casinha (ou o começo) com a vida cheia
  function desmaiar() {
    if (p.saindo) return;
    p.saindo = true;
    jogo.vida = jogo.vidaMax;
    jogo.doenca = null; jogo.doencaT = 0;
    const alvo = jogo.casinha ? { id: jogo.casinha.sala, entrada: "H" } : { id: "vila", entrada: "@" };
    aviso("Você desmaiou...", "Voltando para a casinha");
    wait(0.9, () => go("sala", alvo));
  }
  // caiu num buraco ou na lava: perde 1 de vida e volta para a entrada da sala
  function cair() {
    if (p.caindo || p.saindo) return;
    p.caindo = true;
    jogo.vida -= 1;
    tocar("dano");
    vibrar(80);
    if (jogo.vida <= 0) { p.caindo = false; desmaiar(); return; }
    go("sala", { id, entrada });
  }

  // ---------- TECLADO (para testar no computador) ----------
  // Tudo vira "apertou" nos mesmos botões do toque.
  onKeyPress(["space", "k", "w"], () => (aperto.pulo = true));
  onKeyPress(["z", "x", "j"], () => { aperto.morder = true; });
  onKeyRelease(["z", "x", "j"], () => { solto.morder = true; });
  onKeyPress(["l", "c", "shift"], () => (aperto.dash = true));
  onKeyPress(["e", "q"], () => (aperto.item = true));
  onKeyPress(["f", "enter"], () => (aperto.agir = true));
  onKeyPress(["m", "p", "escape"], () => (menuAberto ? fecharMenu() : abrirMenu()));

  // ---------- A CADA QUADRO ----------
  let perto = null;               // casinha ou loja ao alcance
  let cam = { x: 0, y: 0 };
  const cameraAlvoY = () => (altura <= ALTURA ? altura - ALTURA / 2 : clamp(jogador.pos.y - 20, ALTURA / 2, altura - ALTURA / 2));
  const cameraAlvoX = () => clamp(jogador.pos.x, LARGURA / 2, Math.max(largura - LARGURA / 2, LARGURA / 2));
  cam.x = cameraAlvoX(); cam.y = cameraAlvoY();

  jogador.onUpdate(() => {
    const d = dt();

    // tempos correndo
    invencivel = Math.max(0, invencivel - d);
    p.dashEspera = Math.max(0, p.dashEspera - d);
    p.mordidaEspera = Math.max(0, p.mordidaEspera - d);
    p.mordidaT = Math.max(0, p.mordidaT - d);
    p.atordoado = Math.max(0, p.atordoado - d);
    if (jogo.buffCarne > 0) jogo.buffCarne = Math.max(0, jogo.buffCarne - d);
    if (jogo.doenca) {
      jogo.doencaT -= d;
      if (jogo.doencaT <= 0) { jogo.doenca = null; aviso("A doença passou."); }
      if (jogo.doenca === "pane") {
        p.tempoPane -= d;
        if (p.tempoPane <= 0) { p.tempoPane = rand(2.5, 4); p.atordoado = 0.5; }
      }
    }

    const noChao = jogador.isGrounded();
    if (noChao) p.dashLivre = true;

    // --- o que o jogador quer fazer ---
    let esq = toque.esq || isKeyDown("left") || isKeyDown("a");
    let dir = toque.dir || isKeyDown("right") || isKeyDown("d");
    if (jogo.doenca === "virus") [esq, dir] = [dir, esq]; // comandos invertidos
    const querBaixo = toque.baixo || isKeyDown("down") || isKeyDown("s");
    let mov = (dir ? 1 : 0) - (esq ? 1 : 0);
    if (p.atordoado > 0) mov = 0;
    const fator = jogo.doenca === "ferrugem" ? 0.6 : 1;

    const apertouPulo = pegou("pulo");
    const apertouDash = pegou("dash");
    const apertouMorder = pegou("morder");
    const soltouMorder = soltou("morder");
    const apertouItem = pegou("item");
    const apertouAgir = pegou("agir");

    // --- dash: arrancada rápida (invencível enquanto dura) ---
    if (apertouDash && jogo.habilidades.dash && p.dashEspera <= 0 && p.dashLivre && !p.agachado && p.atordoado <= 0) {
      p.dashT = DASH_DUR; p.dashEspera = DASH_ESPERA;
      if (!noChao) p.dashLivre = false;
      if (mov !== 0) jogador.dir = mov;
      jogador.gravityScale = 0;
      tocar("dash");
    }
    if (p.dashT > 0) {
      p.dashT -= d;
      jogador.vel.y = 0;
      jogador.move(jogador.dir * DASH_VEL, 0);
      if (p.dashT <= 0) { jogador.gravityScale = 1; }
      if (Math.floor(time() * 40) % 2 === 0) faiscas(jogador.pos.x - jogador.dir * 10, jogador.pos.y, [150, 200, 255], 1);
    } else if (jogador.gravityScale !== 1) {
      jogador.gravityScale = 1;
    }

    // --- escorregada: abaixa e desliza (passa por túneis de 1 quadradinho) ---
    if (!p.agachado && jogo.habilidades.escorregada && noChao && querBaixo && mov !== 0 && p.dashT <= 0 && p.atordoado <= 0) {
      p.agachado = true; p.deslizaT = DESLIZE_DUR;
      jogador.dir = mov;
      hitbox(CAIXA_BAIXO);
      tocar("deslizar");
    }
    if (p.agachado) {
      p.deslizaT -= d;
      if (p.deslizaT > 0) jogador.move(jogador.dir * DESLIZE_VEL, 0);
      else if (!tetoLivre()) jogador.move(jogador.dir * 110, 0);    // ainda no túnel: continua andando abaixado
      else if (!querBaixo || !noChao) { p.agachado = false; hitbox(CAIXA_H); }
      else jogador.move(mov * 90, 0);
    } else if (p.dashT <= 0) {
      jogador.move(mov * VEL * fator, 0);
    }
    if (mov !== 0 && !p.agachado && p.dashT <= 0) jogador.dir = mov;

    // --- pular ---
    if (apertouPulo && p.atordoado <= 0) {
      if (p.agachado && tetoLivre()) { p.agachado = false; hitbox(CAIXA_H); }
      pular();
    }

    // --- morder (segurar e soltar = super mordida) ---
    if (apertouMorder && p.atordoado <= 0) { morder(); p.segurando = 0.001; }
    if (p.segurando > 0) {
      if (toque.morder || isKeyDown("z") || isKeyDown("x") || isKeyDown("j")) p.segurando += d;
      if (soltouMorder) {
        if (p.segurando >= 0.7 && jogo.habilidades.superMordida && jogo.fome >= 50 && !p.agachado) superMordida();
        p.segurando = 0;
      }
    }

    // --- itens e interações ---
    if (apertouItem) usarItem();
    perto = null;
    for (const o of get("interagivel")) {
      if (Math.abs(o.cx - jogador.pos.x) < 46 && Math.abs(o.cy - jogador.pos.y) < 50) { perto = o; break; }
    }
    document.body.classList.toggle("perto", !!perto);
    if (apertouAgir && perto) perto.acao();

    // --- o desenho do cachorro ---
    if (ARTE_OLHA_ESQUERDA) visualCao.flipX = jogador.dir > 0;
    else visualCao.flipX = jogador.dir < 0;
    if (p.agachado) {
      visualCao.scale = vec2(kCao * 1.15, kCao * 0.55); visualCao.pos.y = CAIXA_H / 2; visualCao.angle = 0;
    } else if (p.dashT > 0) {
      visualCao.scale = vec2(kCao * 1.35, kCao * 0.8); visualCao.pos.y = CAIXA_H / 2; visualCao.angle = 0;
    } else {
      animar(visualCao, kCao, CAIXA_H / 2, mov !== 0, noChao);
    }
    visualCao.pos.x = p.mordidaT > 0 ? jogador.dir * 5 : 0; // se joga um pouco na mordida
    // cor: doente, forte (carne) ou carregando a super mordida
    let tinta = [255, 255, 255];
    if (jogo.doenca === "ferrugem") tinta = [210, 150, 100];
    else if (jogo.doenca === "pane") tinta = Math.floor(time() * 8) % 2 ? [255, 255, 120] : [255, 255, 255];
    else if (jogo.doenca === "virus") tinta = [140, 230, 140];
    else if (p.segurando > 0.7 && jogo.habilidades.superMordida && jogo.fome >= 50) tinta = Math.floor(time() * 12) % 2 ? [255, 230, 100] : [255, 255, 255];
    else if (jogo.buffCarne > 0) tinta = [255, 200, 200];
    visualCao.color = rgb(...tinta);
    visualCao.opacity = invencivel > 0 && Math.floor(time() * 20) % 2 ? 0.3 : 1; // pisca quando levou dano

    // --- câmera segue o jogador, sem sair da sala ---
    cam.x = cameraAlvoX();
    cam.y += (cameraAlvoY() - cam.y) * Math.min(1, d * 6);
    typeof setCamPos === "function" ? setCamPos(cam.x, cam.y) : camPos(cam.x, cam.y);

    // o fundo anda mais devagar que a câmera (efeito de profundidade)
    const progX = largura > LARGURA ? (cam.x - LARGURA / 2) / (largura - LARGURA) : 0;
    const progY = altura > ALTURA ? (cam.y - ALTURA / 2) / (altura - ALTURA) : 0.5;
    fundo.pos.x = -progX * (LARG_FUNDO - LARGURA);
    fundo.pos.y = -progY * (ALT_FUNDO - ALTURA);

    // onde estou no mundo (para o mapa)
    posMundo = { x: sala.origem[0] + jogador.pos.x / T, y: sala.origem[1] + jogador.pos.y / T };

    // caiu da sala
    if (jogador.pos.y > altura + 120) cair();
  });

  // ---------- EVENTOS ----------
  jogador.onCollide("porta", (porta) => {
    if (p.saindo) return;
    p.saindo = true;
    tocar("porta");
    go("sala", { id: porta.destino.para, entrada: porta.destino.entrada });
  });
  jogador.onCollide("item", pegarItem);
  jogador.onCollide("moeda", (m) => {
    jogo.moedas += m.valor;
    tocar("moeda");
    destroy(m);
  });
  jogador.onCollide("inimigo", (e) => machucar(e.dano));
  jogador.onCollide("espinho", () => machucar(1));
  jogador.onCollide("bala", (b) => { destroy(b); if (machucar(b.dano) && Math.random() < b.chance) adoecer(b.doenca); });
  jogador.onCollide("soco", (s) => { if (machucar(s.dano) && Math.random() < s.chance) adoecer(s.doenca); });
  jogador.onCollide("onda", (o) => { destroy(o); machucar(1); });
  jogador.onCollide("lava", () => cair());

  // ---------- INTERFACE (fica parada na tela) ----------
  const PIPS = 12;
  const pips = [];
  for (let i = 0; i < PIPS; i++) {
    pips.push(add([rect(14, 14, { radius: 4 }), pos(12 + i * 17, 10), color(220, 50, 60), opacity(1), fixed(), z(100)]));
  }
  add([rect(100, 6), pos(12, 30), color(40, 30, 10), fixed(), z(100)]);
  const barraFome = add([rect(100, 6), pos(12, 30), color(255, 190, 60), fixed(), z(101)]);
  add([rect(2, 10), pos(12 + 50, 28), color(255, 255, 255), fixed(), z(102)]); // marca dos 50% (super mordida)
  const textoMoedas = add([text("", { size: 14 }), pos(12, 42), fixed(), color(255, 220, 90), z(100)]);
  const textoItens = add([text("", { size: 12 }), pos(12, 60), fixed(), color(230, 230, 230), z(100)]);
  const textoStatus = add([text("", { size: 12 }), pos(12, 76), fixed(), color(255, 150, 80), z(100)]);
  pips[0].onUpdate(() => {
    pips.forEach((pp, i) => {
      pp.opacity = i < jogo.vidaMax ? 1 : 0;
      pp.color = i < jogo.vida ? rgb(225, 55, 65) : rgb(70, 30, 35);
    });
    barraFome.width = jogo.fome;
    textoMoedas.text = `Moedas: ${jogo.moedas}`;
    textoItens.text = `Racao ${jogo.itens.racao}  Vacina ${jogo.itens.vacina}  Carne ${jogo.itens.carne}`;
    const status = [];
    if (jogo.doenca) status.push({ ferrugem: "FERRUGEM", pane: "PANE", virus: "VIRUS" }[jogo.doenca]);
    if (jogo.buffCarne > 0) status.push(`FORTE ${Math.ceil(jogo.buffCarne)}s`);
    textoStatus.text = status.join("  ");
  });

  aviso(sala.nome, "", 2500); // mostra o nome do lugar ao entrar
});

// ---------- FIM DO JOGO ----------
scene("fim", () => {
  emJogo = false;
  add([text("Parabens!", { size: 40 }), pos(LARGURA / 2, 110), anchor("center"), color(255, 220, 60)]);
  add([text(`Voce derrotou o chefao!\nMoedas: ${jogo.moedas}`, { size: 20, align: "center" }), pos(LARGURA / 2, 190), anchor("center")]);
  add([text("Toque para jogar de novo", { size: 16 }), pos(LARGURA / 2, 290), anchor("center"), color(180, 180, 180)]);
  const recomecar = () => {
    document.removeEventListener("pointerdown", recomecar); // (para um toque depois não reiniciar o jogo de novo)
    jogo = novoJogo(jogo.personagem);
    salvar();
    go("sala", { id: "vila", entrada: "@" });
  };
  // espera um pouquinho para um toque sem querer não pular o fim
  wait(1, () => {
    onKeyPress("space", recomecar);
    document.addEventListener("pointerdown", recomecar);
  });
});

// ---------- COMEÇAR ----------
carregar();

// ---------- TELA INICIAL (escolher o personagem) ----------
// A tela é feita em HTML (no index.html). Aqui só ligamos os cliques.
let imagensProntas = false;
let comecarQuandoPronto = null;
onLoad(() => {
  imagensProntas = true;
  if (comecarQuandoPronto) comecarQuandoPronto();
});

function comecar() {
  // para testar tudo rápido: abra o jogo com ?teste no endereço (todos os poderes e moedas)
  if (location.search.includes("teste")) {
    for (const k in jogo.habilidades) jogo.habilidades[k] = true;
    jogo.moedas = Math.max(jogo.moedas, 200);
    jogo.itens = { racao: 3, vacina: 2, carne: 2 };
    jogo.fome = 100;
  }
  const alvo = jogo.casinha ? { id: jogo.casinha.sala, entrada: "H" } : { id: "vila", entrada: "@" };
  go("sala", alvo);
}

for (const carta of document.querySelectorAll(".carta")) {
  if (carta.dataset.nome === jogo.personagem) carta.classList.add("ultimo"); // destaca o último escolhido
  carta.addEventListener("click", () => {
    iniciarSom();
    jogo.personagem = carta.dataset.nome;
    salvar();
    document.body.classList.add("jogando"); // esconde a escolha e mostra os botões de toque
    entrarTelaCheia(); // (se o aparelho deixar)
    if (imagensProntas) comecar();
    else comecarQuandoPronto = comecar;
  });
}

// ---------- PWA: registra o service worker (modo offline) ----------
if ("serviceWorker" in navigator) {
  // Se já tinha uma versão instalada e chegou uma nova, recarrega sozinho para usar a nova.
  const jaTinhaVersao = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (jaTinhaVersao) location.reload();
  });
  navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {});
}
