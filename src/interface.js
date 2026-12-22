// INTERFACE (em HTML, por cima do jogo): avisos, menu de pausa (mapa, itens, opções) e loja.
import { jogo, sessao, salvar, apagarSave, reiniciarJogo } from "./estado.js";
import { faseAtual } from "./fases.js";
import { CHEFES, PODERES, PRECOS, DIFICULDADES, ORDEM_DIFICULDADE, ESCUDO_DUR, IMA_DUR, ARTE_ITEM, AMULETOS, MAX_AMULETOS, MELHORIAS, OSSO_LOJA_PRECO, VIDA_INICIAL, FRAGMENTOS_POR_VIDA } from "./config.js";
import { opcoes, mudarOpcao, textoOpcao } from "./opcoes.js";
import { ARTE } from "./arte.js";
import { SALAS } from "./mundo.js";
import { somLigado, tocar } from "./sons.js";
import { $, limparEntrada, soltarTudo, quandoMenu } from "./entrada.js";

// O que a interface precisa saber do jogo
export const ui = {
  emJogo: false,     // true enquanto estamos numa sala (e não na tela inicial ou no fim)
  ar: -1,            // fôlego na água (0 a 1); -1 = fora da água, não mostra a barra
  menuAberto: false,
  lojaAberta: false,
  pertoCasinha: false, // o cachorro está ao lado de uma casinha (libera o cofre no menu)
  posMundo: { x: 0, y: 0 }, // onde o cachorro está no mundo (em quadradinhos), para o mapa
};

// Ícone de um item: o desenho novo (se já foi entregue) ou o emoji de reserva
function iconeItem(id, emoji, altura = 36) {
  const arte = ARTE_ITEM[id];
  if (arte && ARTE[arte]) return `<img src="assets/arte/${arte}.${ARTE[arte].ext || "png"}" alt="" style="height:${altura}px;width:auto;vertical-align:middle">`;
  return `<span style="font-size:${Math.round(altura * 0.85)}px;width:${altura + 8}px;text-align:center;display:inline-block">${emoji}</span>`;
}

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
  if (window.__encherTestes) window.__encherTestes();
  centrarMapa(false);
  desenharMapa();
  $("btnSom").textContent = "Som: " + (somLigado() ? "ligado" : "desligado");
  textosOpcoes();
  $("pMapa").style.display = sessao.modo === "fases" && faseAtual() ? "block" : "none";   // "Voltar ao mapa": só dentro de uma fase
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
      `<div class="produto">${iconeItem(x.id, x.emoji, 34)}<div style="flex:1"><b>${x.nome} (${jogo.itens[x.id]})</b><span>${x.desc}</span></div>
       <button class="botao" data-usar="${x.id}">Usar</button></div>`).join("")
    : "";
  const cofre = ui.pertoCasinha || jogo.cofre > 0
    ? `<h3 style="margin:10px 0 4px">Cofre da casinha</h3><div class="produto"><span style="font-size:30px">🏦</span><div style="flex:1"><b>Guardado: ${jogo.cofre} moedas</b><span>${ui.pertoCasinha ? "Moedas no cofre não se perdem se você desmaiar." : "Chegue perto de uma casinha para guardar ou retirar."}</span></div>
       ${ui.pertoCasinha ? `<button class="botao" data-cofre="guardar">Guardar tudo</button> <button class="botao cinza" data-cofre="retirar">Retirar</button>` : ""}</div>`
    : "";
  const amuletos = jogo.amuletos.tem.length
    ? `<h3 style="margin:10px 0 4px">Amuletos (${jogo.amuletos.usa.length}/${MAX_AMULETOS} equipados)</h3>` + jogo.amuletos.tem.map((k) => {
      const a = AMULETOS[k], on = jogo.amuletos.usa.includes(k);
      return `<div class="produto">${iconeItem(k, a.emoji, 34)}<div style="flex:1"><b>${a.nome}</b><span>${a.desc}</span></div>
       <button class="botao ${on ? "" : "cinza"}" data-amuleto="${k}">${on ? "Tirar" : "Equipar"}</button></div>`;
    }).join("")
    : "";
  // lista dos chefões: onde estão (o mundo) e se já foram vencidos; a sala exata só aparece depois de visitada
  const NOME_MUNDO = { floresta: "Floresta", caverna: "Caverna", montanha: "Montanha", cidade: "Cidade", fabrica: "Fábrica", ferrovelho: "Ferro-velho", deserto: "Deserto", vulcao: "Vulcão", base: "Base", torre: "Torre", cripta: "Cripta" };
  const salasChefao = Object.keys(SALAS).filter((id) => SALAS[id].chefe && !SALAS[id].chefe.startsWith("mini_"));
  const vencidos = salasChefao.filter((id) => jogo.derrotados.includes(id)).length;
  const chefoes = `<h3 style="margin:10px 0 4px">Chefões (${vencidos}/${salasChefao.length})</h3><div class="grade">` + salasChefao.map((id) => {
    const sala = SALAS[id], cfg = CHEFES[sala.chefe], feito = jogo.derrotados.includes(id), visto = jogo.visitadas.includes(id);
    return `<div>${feito ? "✅" : visto ? "⚔" : "❓"} ${visto || feito ? cfg.nome : "???"}<br><span style="font-size:12px;color:#c8d4e0">${NOME_MUNDO[sala.regiao] || sala.regiao}${feito ? " · vencido" : visto ? ` · ${sala.nome}` : ""}</span></div>`;
  }).join("") + "</div>";
  $("aba-itens").innerHTML =
    `<div class="grade">
      <div>❤ Vida: ${jogo.vida}/${jogo.vidaMax}</div><div>🪙 Moedas: ${jogo.moedas}</div>
      <div>💪 Força: ${jogo.forca}</div><div>🦴 Ossos dourados: ${jogo.ossos}</div>
      <div>🥫 Ração: ${jogo.itens.racao}</div><div>💉 Vacina: ${jogo.itens.vacina}</div>
      <div>🥩 Carne: ${jogo.itens.carne}</div><div>🍖 Fome: ${Math.round(jogo.fome)}%</div>
      <div>💔 Fragmentos: ${jogo.fragmentos}/${FRAGMENTOS_POR_VIDA}</div><div>🗺 Salas vistas: ${jogo.visitadas.length}/${Object.keys(SALAS).length}</div>
    </div>${extras}${chefoes}${cofre}${amuletos}<h3 style="margin:10px 0 4px">Poderes</h3><div class="grade">${poderes}</div>
    <p style="font-size:13px;color:#c8d4e0">Super ração, água, escudo e ímã: use pelos botões "Usar" acima. Botão ITEM (triângulo): usa a vacina se estiver doente, senão a ração (se faltar vida), senão a carne.</p>`;
  for (const b of document.querySelectorAll("[data-cofre]")) {
    b.addEventListener("click", () => {
      if (!ui.pertoCasinha) return;
      if (b.dataset.cofre === "guardar") { jogo.cofre += jogo.moedas; jogo.moedas = 0; }
      else { jogo.moedas += jogo.cofre; jogo.cofre = 0; }
      tocar("moeda"); salvar(); atualizarAbaItens();
    });
  }
  for (const b of document.querySelectorAll("[data-amuleto]")) {
    b.addEventListener("click", () => {
      const k = b.dataset.amuleto, usa = jogo.amuletos.usa;
      if (usa.includes(k)) usa.splice(usa.indexOf(k), 1);
      else if (usa.length < MAX_AMULETOS) usa.push(k);
      else { tocar("negado"); aviso("Só " + MAX_AMULETOS + " amuletos", "Tire um para pôr outro"); return; }
      tocar("clique"); salvar(); atualizarAbaItens();
    });
  }
  for (const b of document.querySelectorAll("[data-usar]")) {
    b.addEventListener("click", () => {
      const x = EXTRAS.find((e) => e.id === b.dataset.usar);
      if (!x || jogo.itens[x.id] <= 0) return;
      if (!x.pode()) { tocar("negado"); return; }
      jogo.itens[x.id]--; x.usar(); salvar(); atualizarAbaItens();
    });
  }
}

// Aba "Mapa": desenha as salas já visitadas.
// Dá para dar zoom (botões + e −, roda do mouse ou pinça com 2 dedos) e arrastar o mapa com o dedo.
const CORES_REGIAO = { floresta: "#4f8f3a", montanha: "#8a8590", caverna: "#6a4a8c", cidade: "#8a8a96", fabrica: "#7a8088", ferrovelho: "#8a7a50", torre: "#7a5aa0", ceu: "#9ab0d8", deserto: "#b8884a", vulcao: "#a84a2a", base: "#5a6e8a", cripta: "#7a4a9a" };
const mz = { zoom: 1, cx: 0, cy: 0 };          // zoom e o ponto do mundo (em quadradinhos) no centro do mapa
const ZOOM_MAX = 6;
function limitesVistas() {
  const vistas = Object.keys(SALAS).filter((id) => jogo.visitadas.includes(id));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const id of vistas) {
    const s = SALAS[id], w = s.mapa[0].length, h = s.mapa.length;
    x0 = Math.min(x0, s.origem[0]); y0 = Math.min(y0, s.origem[1]);
    x1 = Math.max(x1, s.origem[0] + w); y1 = Math.max(y1, s.origem[1] + h);
  }
  return { vistas, x0, y0, x1, y1 };
}
function escalaBase(cv, b) { return Math.min(10, (cv.width - 20) / (b.x1 - b.x0), (cv.height - 20) / (b.y1 - b.y0)); }
// volta o mapa para "tudo na tela" (zoom 1) ou centraliza em você
function centrarMapa(emVoce) {
  const b = limitesVistas();
  if (emVoce) { mz.cx = ui.posMundo.x; mz.cy = ui.posMundo.y; }
  else { mz.zoom = 1; mz.cx = (b.x0 + b.x1) / 2; mz.cy = (b.y0 + b.y1) / 2; }
}
function mudarZoom(fator) {
  mz.zoom = Math.max(1, Math.min(ZOOM_MAX, mz.zoom * fator));
  desenharMapa();
}
function desenharMapa() {
  const cv = $("mapaCanvas"), g = cv.getContext("2d");
  g.clearRect(0, 0, cv.width, cv.height);
  const b = limitesVistas();
  const { vistas } = b;
  if (!vistas.length) return;
  const esc = escalaBase(cv, b) * mz.zoom;
  const ox = cv.width / 2 - mz.cx * esc, oy = cv.height / 2 - mz.cy * esc;
  g.font = Math.max(9, Math.min(13, esc * 0.9)) + "px sans-serif";
  for (const id of vistas) {
    const s = SALAS[id], w = s.mapa[0].length, h = s.mapa.length;
    const rx = ox + s.origem[0] * esc, ry = oy + s.origem[1] * esc;
    if (rx > cv.width || ry > cv.height || rx + w * esc < 0 || ry + h * esc < 0) continue; // fora da vista
    g.fillStyle = "#1c2a36"; g.fillRect(rx, ry, w * esc, h * esc);
    g.fillStyle = CORES_REGIAO[s.regiao] || "#777";
    s.mapa.forEach((linha, l) => [...linha].forEach((ch, c) => {
      if ("=bxyfi<>m".includes(ch)) g.fillRect(rx + c * esc, ry + l * esc, esc + 0.5, esc + 0.5);
    }));
    s.mapa.forEach((linha, l) => [...linha].forEach((ch, c) => {
      const marca = { H: "#ffd23c", V: "#40d0ff", C: "#ff4040" }[ch];
      if (marca && !(ch === "C" && jogo.derrotados.includes(id))) {
        g.fillStyle = marca; g.fillRect(rx + c * esc - esc / 2, ry + l * esc - esc / 2, esc * 2, esc * 2);
      }
    }));
    g.strokeStyle = id === jogo.sala ? "#ffffff" : "#000000"; g.lineWidth = id === jogo.sala ? 2 : 1;
    g.strokeRect(rx, ry, w * esc, h * esc);
    if (mz.zoom >= 2) { g.fillStyle = "#ffffff"; g.fillText(s.nome, rx + 4, ry + 14); } // com zoom, mostra o nome da sala
  }
  // você está aqui
  g.fillStyle = "#ff5050"; g.beginPath();
  g.arc(ox + ui.posMundo.x * esc, oy + ui.posMundo.y * esc, Math.max(3, Math.min(8, esc * 0.9)), 0, 7); g.fill();
  g.font = "12px sans-serif";
  g.fillStyle = "#ffd23c"; g.fillText("■ casinha", 8, 14); g.fillStyle = "#40d0ff"; g.fillText("■ loja", 78, 14);
  g.fillStyle = "#ff4040"; g.fillText("■ chefão", 128, 14); g.fillStyle = "#ff5050"; g.fillText("● você", 196, 14);
  g.fillStyle = "#c8d4e0"; g.fillText(`zoom ${mz.zoom.toFixed(1)}x`, cv.width - 60, 14);
}
// arrastar, pinça e roda do mouse no mapa
function ligarZoomDoMapa() {
  const cv = $("mapaCanvas");
  const dedos = new Map();       // ponteiros apertados: id -> {x, y}
  let distAntes = 0;
  const ponto = (e) => ({ x: e.clientX, y: e.clientY });
  const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cv.addEventListener("pointerdown", (e) => {
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* tudo bem */ }
    dedos.set(e.pointerId, ponto(e));
    if (dedos.size === 2) distAntes = distancia();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!dedos.has(e.pointerId)) return;
    const antes = dedos.get(e.pointerId);
    dedos.set(e.pointerId, ponto(e));
    if (dedos.size === 2) { // pinça: aproxima ou afasta os dedos
      const d = distancia();
      if (distAntes > 0 && d > 0) mudarZoom(d / distAntes);
      distAntes = d;
    } else {                // um dedo: arrasta
      const b = limitesVistas();
      const k = cv.width / (cv.getBoundingClientRect().width || cv.width); // pixels da tela -> pixels do desenho
      const esc = escalaBase(cv, b) * mz.zoom;
      mz.cx -= ((e.clientX - antes.x) * k) / esc;
      mz.cy -= ((e.clientY - antes.y) * k) / esc;
      desenharMapa();
    }
  });
  const soltar = (e) => { dedos.delete(e.pointerId); distAntes = 0; };
  cv.addEventListener("pointerup", soltar);
  cv.addEventListener("pointercancel", soltar);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); mudarZoom(e.deltaY < 0 ? 1.25 : 0.8); }, { passive: false });
  $("zoomMais").addEventListener("click", () => { mudarZoom(1.5); tocar("clique"); });
  $("zoomMenos").addEventListener("click", () => { mudarZoom(1 / 1.5); tocar("clique"); });
  $("zoomVoce").addEventListener("click", () => { if (mz.zoom < 2) mz.zoom = 2.5; centrarMapa(true); desenharMapa(); tocar("clique"); });
  $("zoomTudo").addEventListener("click", () => { centrarMapa(false); desenharMapa(); tocar("clique"); });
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
  const amuletosLoja = Object.entries(AMULETOS).map(([k, a]) => {
    const tem = jogo.amuletos.tem.includes(k);
    return `<div class="produto">${iconeItem(k, a.emoji, 40)}<div style="flex:1"><b>${a.nome}</b><span>${a.desc}</span></div>
     ${tem ? `<button class="botao cinza" disabled>Já tem</button>` : `<button class="botao" data-amuleto-comprar="${k}">🪙 ${a.preco}</button>`}</div>`;
  }).join("");
  const venda = (id) => Math.floor(PRECOS[id] / 2);
  const vendas = [...PRODUTOS.map((p) => ({ id: p.id, nome: p.nome })), ...[]].filter((p) => jogo.itens[p.id] > 0).map((p) =>
    `<div class="produto"><div style="flex:1"><b>${p.nome}</b><span>Você tem: ${jogo.itens[p.id]}</span></div><button class="botao cinza" data-vender="${p.id}">Vender 🪙 ${venda(p.id)}</button></div>`).join("");
  const osso = jogo.coletados.includes("loja:osso");
  const ossoLoja = `<div class="produto"><img class="icone grande" src="assets/ui/osso_dourado.png" alt=""><div style="flex:1"><b>Osso dourado</b><span>+1 de vida máxima (só 1 vez).</span></div>
     ${osso ? `<button class="botao cinza" disabled>Já tem</button>` : `<button class="botao" data-osso-comprar="1">🪙 ${OSSO_LOJA_PRECO}</button>`}</div>`;
  const melhoriasLoja = Object.entries(MELHORIAS).filter(([, m]) => !m.requer || jogo.habilidades[m.requer]).map(([k, m]) =>
    `<div class="produto"><span style="font-size:36px;width:44px;text-align:center">${m.emoji}</span><div style="flex:1"><b>${m.nome}</b><span>${m.desc}</span></div>
     ${jogo.melhorias.includes(k) ? `<button class="botao cinza" disabled>Já tem</button>` : `<button class="botao" data-melhoria-comprar="${k}">🪙 ${m.preco}</button>`}</div>`).join("");
  $("lojaProdutos").innerHTML = PRODUTOS.map((p) =>
    `<div class="produto">${p.img ? `<img class="icone grande" src="assets/ui/${p.img}.png" alt="">` : `${iconeItem(p.id, p.emoji, 40)}`}<div style="flex:1"><b>${p.nome}</b><span>${p.desc} Você tem: ${jogo.itens[p.id]}</span></div>
     <button class="botao" data-comprar="${p.id}">🪙 ${PRECOS[p.id]}</button></div>`).join("")
    + (vendas ? `<h3 style="margin:12px 0 2px">Vender (metade do preço)</h3>` + vendas : "")
    + `<h3 style="margin:12px 0 2px">Melhorias</h3>` + ossoLoja + melhoriasLoja
    + `<h3 style="margin:12px 0 2px">Amuletos (equipe no menu)</h3>` + amuletosLoja;
  for (const b of document.querySelectorAll("[data-vender]")) {
    b.addEventListener("click", () => {
      const id = b.dataset.vender;
      if (!(jogo.itens[id] > 0)) return;
      jogo.itens[id]--; jogo.moedas += venda(id);
      tocar("moeda"); salvar(); desenharLoja();
    });
  }
  for (const b of document.querySelectorAll("[data-osso-comprar]")) {
    b.addEventListener("click", () => {
      if (jogo.coletados.includes("loja:osso")) return;
      if (jogo.moedas < OSSO_LOJA_PRECO) { tocar("negado"); return; }
      jogo.moedas -= OSSO_LOJA_PRECO;
      jogo.coletados.push("loja:osso");
      jogo.ossos++; jogo.vidaMax = VIDA_INICIAL + jogo.ossos; jogo.vida = jogo.vidaMax;
      tocar("comprar"); salvar(); desenharLoja();
    });
  }
  for (const b of document.querySelectorAll("[data-melhoria-comprar]")) {
    b.addEventListener("click", () => {
      const k = b.dataset.melhoriaComprar, m = MELHORIAS[k];
      if (jogo.melhorias.includes(k)) return;
      if (jogo.moedas < m.preco) { tocar("negado"); return; }
      jogo.moedas -= m.preco;
      jogo.melhorias.push(k);
      tocar("comprar"); salvar(); desenharLoja();
    });
  }
  for (const b of document.querySelectorAll("[data-amuleto-comprar]")) {
    b.addEventListener("click", () => {
      const k = b.dataset.amuletoComprar, a = AMULETOS[k];
      if (jogo.amuletos.tem.includes(k)) return;
      if (jogo.moedas < a.preco) { tocar("negado"); return; }
      jogo.moedas -= a.preco;
      jogo.amuletos.tem.push(k);
      if (jogo.amuletos.usa.length < MAX_AMULETOS) jogo.amuletos.usa.push(k); // já equipa se tiver lugar
      tocar("comprar"); salvar(); desenharLoja();
    });
  }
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
  ligarZoomDoMapa();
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
  $("btnMapa").addEventListener("click", () => {   // modo Fases: desiste da fase e volta ao mapa (sem perder vida)
    const f = faseAtual();
    if (!f) return;
    fecharMenu();
    sessao.fase = null;
    salvar();
    go("mapa", { nivel: "fases", mundo: f.mundo });
  });
  // SALA DE TESTES: abre o modo ?preview (sem dano, sem salvar, todos os poderes); lá dentro o botão vira "Sair" e aparece o painel de teletransporte
  const EM_TESTES = location.search.includes("preview");
  if (EM_TESTES) {
    $("btnTestes").textContent = "↩ Sair da Sala de Testes";
    $("painelTestes").style.display = "";
    window.__encherTestes = () => {
    if ($("testesSala").options.length) return;
    const nomes = Object.entries(SALAS).sort((a, b) => (a[0].startsWith("pv_") ? 0 : 1) - (b[0].startsWith("pv_") ? 0 : 1));
    $("testesSala").innerHTML = nomes.map(([id, s]) => `<option value="${id}">${s.nome}${s.chefe ? " 👑" : ""}</option>`).join("");
    };
    $("testesIr").addEventListener("click", () => {
      const id = $("testesSala").value, s = SALAS[id];
      if (!s) return;
      fecharMenu();
      go("sala", { id, entrada: s.mapa.some((l) => l.includes("@")) ? "@" : "1" });
    });
  }
  $("btnTestes").addEventListener("click", () => {
    if (!EM_TESTES) salvar();
    location.href = location.pathname + (EM_TESTES ? "" : "?preview");
  });
  $("btnSalvar").addEventListener("click", () => { salvar(); tocar("moeda"); aviso("Jogo salvo!", "Você pode continuar daqui depois", 2200); });
  $("btnTrocar").addEventListener("click", () => { salvar(); location.reload(); });   // (volta à escolha dos jogos; o jogo atual já ficou salvo)
  $("btnReiniciar").addEventListener("click", () => {
    if (confirm("Recomeçar do zero? Você perde tudo que conseguiu.")) {
      reiniciarJogo();   // (antes de apagar: o salvamento automático ao recarregar não pode trazer o save velho de volta)
      apagarSave();
      location.reload();
    }
  });
}
