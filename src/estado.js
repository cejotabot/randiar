// ESTADO: tudo que o jogo "lembra" (vida, moedas, poderes...) e o salvar/carregar.
import { PERSONAGENS, FRAGMENTOS_POR_VIDA, VIDA_INICIAL, VIDAS_FASES, KIT_FASES, DIFICULDADES, AMULETOS, MAX_AMULETOS, MELHORIAS } from "./config.js";
import { SALAS } from "./mundo.js";

// Dois jogos separados: "aventura" (o mundo grande) e "fases" (estilo Mario, com mapa-múndi). Cada um tem o seu save.
const CHAVES = { aventura: "moleques-save-2", fases: "moleques-save-fases" };
export const CHAVE_SAVE = CHAVES.aventura;
// CADERNOS (jogos salvos): 3 espaços, um para cada criança. O 1º é o save que já existia (ninguém perde o que já fez).
export const SLOTS = [CHAVES.aventura, "moleques-save-slot2", "moleques-save-slot3"];
const CHAVE_SLOT = "moleques-slot";
export function slotAtual() {
  try { const n = Number(localStorage.getItem(CHAVE_SLOT)); return Number.isInteger(n) && n >= 0 && n < SLOTS.length ? n : 0; } catch (e) { return 0; }
}
export function usarSlot(n) { try { localStorage.setItem(CHAVE_SLOT, String(n)); } catch (e) { /* tudo bem */ } }
const chaveSave = () => (sessao.modo === "fases" ? CHAVES.fases : SLOTS[slotAtual()]);
const lerSlot = (n) => { try { const s = JSON.parse(localStorage.getItem(SLOTS[n])); return s && typeof s === "object" ? s : null; } catch (e) { return null; } };
// resumo curto de um caderno para mostrar na escolha (null = vazio)
export function resumoSlot(n) {
  const s = lerSlot(n);
  if (!s) return null;
  const chefoes = (Array.isArray(s.derrotados) ? s.derrotados : []).filter((id) => SALAS[id] && SALAS[id].chefe && !SALAS[id].chefe.startsWith("mini_")).length;
  const total = Object.values(SALAS).filter((x) => x.chefe && !x.chefe.startsWith("mini_")).length;
  const sala = SALAS[s.sala] || SALAS.vila;
  return { personagem: PERSONAGENS.includes(s.personagem) ? s.personagem : "rottweiler", vidas: VIDA_INICIAL + (Number.isFinite(s.ossos) ? s.ossos : 0), chefoes, total, lugar: sala ? sala.nome : "", moedas: Number.isFinite(s.moedas) ? s.moedas : 0 };
}
export function apagarSlot(n) { try { localStorage.removeItem(SLOTS[n]); } catch (e) { /* tudo bem */ } }
// CÓDIGO DO JOGO: o save inteiro como um texto, para levar o jogo de um aparelho (ou do Safari para o app instalado) para outro
const PREFIXO_CODIGO = "RANDIAR1:";
export function codigoDoSlot(n) {
  const s = lerSlot(n);
  return s ? PREFIXO_CODIGO + btoa(unescape(encodeURIComponent(JSON.stringify(s)))) : "";
}
export function usarCodigo(texto, n) {
  try {
    const t = String(texto || "").trim().replace(/\s+/g, "");
    if (!t.startsWith(PREFIXO_CODIGO)) return { ok: false, erro: "Esse texto não é um código do Randiar" };
    const s = JSON.parse(decodeURIComponent(escape(atob(t.slice(PREFIXO_CODIGO.length)))));
    if (!s || typeof s !== "object" || !PERSONAGENS.includes(s.personagem) || !Array.isArray(s.coletados)) return { ok: false, erro: "O código está incompleto ou estragado" };
    localStorage.setItem(SLOTS[n], JSON.stringify(s));
    return { ok: true };
  } catch (e) { return { ok: false, erro: "O código está incompleto ou estragado" }; }
}

export function novoJogo(personagem = "rottweiler") {
  return {
    personagem,
    sala: "vila",
    vida: VIDA_INICIAL, vidaMax: VIDA_INICIAL,
    moedas: 0,
    fome: 0,                // enche mordendo inimigos; a super mordida gasta 50
    forca: 1,               // dano da mordida (a carne rara aumenta)
    ossos: 0,               // ossos dourados: cada um dá +1 de vida máxima
    habilidades: { mordidaAr: false, puloDuplo: false, mordidaCima: false, mordidaBaixo: false, dash: false, escorregada: false, superMordida: false, lampiao: false, paredeGarra: false, folego: false },
    itens: { racao: 0, vacina: 0, carne: 0, superRacao: 0, energia: 0, escudo: 0, ima: 0 },
    coletados: [],          // itens únicos já pegos (poderes, ossos...)
    quebradas: [],          // paredes rachadas já quebradas
    visitadas: [],          // salas já visitadas (para o mapa)
    derrotados: [],         // salas de chefões já vencidos
    casinha: null,          // última casinha onde descansou: { sala }
    doenca: null,           // "ferrugem", "pane" ou "virus"
    doencaT: 0,
    buffCarne: 0,           // segundos de força extra
    buffEscudo: 0,          // segundos de escudo (sem dano)
    buffIma: 0,             // segundos de ímã de moedas
    melhorias: [],          // melhorias de poder compradas na loja (veja MELHORIAS em config.js)
    fragmentos: 0,          // fragmentos de coração achados (a cada FRAGMENTOS_POR_VIDA viram +1 de vida máxima)
    cofre: 0,               // moedas guardadas no cofre da casinha (não se perdem ao desmaiar)
    sacola: null,           // moedas perdidas ao desmaiar no modo difícil: { sala, x, y, moedas }
    amuletos: { tem: [], usa: [] },   // amuletos comprados e os equipados (máximo MAX_AMULETOS)
    fases: { vidas: VIDAS_FASES, concluidas: [], kit: false, ultima: null, proxVida: 100 },   // só do modo Fases
    dificuldade: "normal",  // "facil", "normal", "dificil" ou "treino" (veja DIFICULDADES em config.js)
  };
}

// coisas só desta sessão (não vão para o save)
export const sessao = { mortes: {}, ajuda: false, preview: false, respawn: null, modo: "aventura", fase: null };   // modo: "aventura" ou "fases"; fase: id da fase em andamento // preview = modo ?preview (veja src/preview.js)

// a melhoria foi comprada?
export const temMelhoria = (id) => jogo.melhorias.includes(id);

// o amuleto está equipado?
export const usando = (id) => jogo.amuletos.usa.includes(id);

// O objeto `jogo` é único: quem importa sempre vê os mesmos dados.
export const jogo = novoJogo();

// Zera tudo e começa de novo (mantendo o personagem)
export function reiniciarJogo(personagem = jogo.personagem) {
  Object.assign(jogo, novoJogo(personagem));
}

// No modo ?teste (todos os poderes de graça) o jogo NÃO salva, para não "sujar" o jogo de verdade.
let semSalvar = false;
export function desligarSave() { semSalvar = true; }

// Um poder só vale se o cachorro realmente pegou o item dele no mundo.
// (protege contra saves antigos ou do modo ?teste que vieram com poderes de graça)
function poderesPegos(coletados) {
  const pegos = {};
  for (const [idSala, sala] of Object.entries(SALAS)) {
    (sala.itens || []).forEach((it, n) => { if (it.poder && coletados.includes(`${idSala}:${n}`)) pegos[it.poder] = true; });
  }
  return pegos;
}

export function salvar() {
  if (semSalvar) return;
  try { localStorage.setItem(chaveSave(), JSON.stringify(jogo)); } catch (e) { /* sem espaço, tudo bem */ }
}
export function apagarSave() {
  try { localStorage.removeItem(chaveSave()); } catch (e) { /* tudo bem */ }
}
export function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(chaveSave()));
    if (!s) return;
    const base = novoJogo();
    Object.assign(jogo, base, s);
    const pegos = poderesPegos(jogo.coletados);
    jogo.habilidades = { ...base.habilidades };
    // (modo Fases: os poderes vêm dos chefões, não de itens pegos pelo mapa)
    for (const k in base.habilidades) jogo.habilidades[k] = !!(s.habilidades && s.habilidades[k] && (sessao.modo === "fases" || pegos[k]));
    const fs = s.fases || {};
    jogo.fases = { ...base.fases, ...fs, concluidas: Array.isArray(fs.concluidas) ? fs.concluidas : [] };
    if (!Number.isFinite(jogo.fases.vidas) || jogo.fases.vidas < 1) jogo.fases.vidas = VIDAS_FASES;
    jogo.itens = { ...base.itens, ...s.itens };
    if (s.facil && !s.dificuldade) jogo.dificuldade = "facil";   // saves antigos tinham só "modo fácil"
    if (!DIFICULDADES[jogo.dificuldade]) jogo.dificuldade = "normal";
    jogo.buffEscudo = 0; jogo.buffIma = 0;
    if (!Number.isFinite(jogo.cofre) || jogo.cofre < 0) jogo.cofre = 0;
    if (!Number.isFinite(jogo.fragmentos) || jogo.fragmentos < 0 || jogo.fragmentos >= FRAGMENTOS_POR_VIDA) jogo.fragmentos = 0;
    jogo.melhorias = (Array.isArray(s.melhorias) ? s.melhorias : []).filter((k) => MELHORIAS[k]);
    const sc = s.sacola;
    if (!(sc && SALAS[sc.sala] && Number.isFinite(sc.x) && Number.isFinite(sc.y) && sc.moedas > 0)) jogo.sacola = null;
    const am = s.amuletos || {};
    const tem = (Array.isArray(am.tem) ? am.tem : []).filter((k) => AMULETOS[k]);
    jogo.amuletos = { tem, usa: (Array.isArray(am.usa) ? am.usa : []).filter((k) => tem.includes(k)).slice(0, MAX_AMULETOS) };
    if (!PERSONAGENS.includes(jogo.personagem)) jogo.personagem = "rottweiler";
    if (!SALAS[jogo.sala]) jogo.sala = "vila";
    if (jogo.casinha && !SALAS[jogo.casinha.sala]) jogo.casinha = null;
    for (const k of ["coletados", "quebradas", "visitadas", "derrotados"]) if (!Array.isArray(jogo[k])) jogo[k] = [];
    if (!Number.isFinite(jogo.ossos)) jogo.ossos = 0;
    if (!Number.isFinite(jogo.moedas)) jogo.moedas = 0;
    jogo.vidaMax = VIDA_INICIAL + jogo.ossos;
    if (!Number.isFinite(jogo.vida) || jogo.vida < 1) jogo.vida = jogo.vidaMax;
    jogo.vida = Math.min(jogo.vida, jogo.vidaMax);
  } catch (e) { /* sem save, tudo bem */ }
}

// Começa (ou continua) o modo Fases com o cachorro escolhido
export function iniciarModoFases(personagem) {
  sessao.modo = "fases"; sessao.fase = null;
  reiniciarJogo(personagem);
  carregar();
  jogo.personagem = personagem;
  if (!jogo.fases.kit) { jogo.fases.kit = true; for (const k of KIT_FASES) jogo.habilidades[k] = true; }
  jogo.casinha = null;
  salvar();
}

// MODO PREVIEW (?preview no endereço): todos os poderes, nada é salvo, e ao morrer volta um instante antes (veja jogador.js)
export function prepararPreview() {
  desligarSave();
  sessao.preview = true; sessao.respawn = null;
  for (const k in jogo.habilidades) jogo.habilidades[k] = true;
  jogo.moedas = Math.max(jogo.moedas, 200);
  jogo.itens = { racao: 5, vacina: 3, carne: 3, superRacao: 2, energia: 2, escudo: 2, ima: 1 };
  jogo.fome = 100; jogo.casinha = null; jogo.sacola = null;
}

// ---------- TESOUROS DO MUNDO ----------
// Tesouro = item especial escondido nas salas (fragmento de coração, osso, poder, amuleto, melhoria, carne rara).
// Os itens de consumo (ração, vacina...) não contam. Devolve quantos já foram pegos e quantos existem na região.
const ehTesouro = (i) => i && (i.fragmento || i.osso || i.poder || i.amuleto || i.melhoria || i.carneRara);
const cacheTesouros = {};
export function tesourosDaRegiao(regiao, salas) {
  const c = cacheTesouros[regiao] || (cacheTesouros[regiao] = { n: -1, ids: [] });
  if (c.n !== Object.keys(salas).length) {
    c.n = Object.keys(salas).length; c.ids = [];
    for (const [id, sala] of Object.entries(salas)) if (sala.regiao === regiao) (sala.itens || []).forEach((it, k) => { if (ehTesouro(it)) c.ids.push(`${id}:${k}`); });
  }
  return { total: c.ids.length, pegos: c.ids.filter((x) => jogo.coletados.includes(x)).length };
}
