// ESTADO: tudo que o jogo "lembra" (vida, moedas, poderes...) e o salvar/carregar.
import { PERSONAGENS, VIDA_INICIAL } from "./config.js";
import { SALAS } from "./mundo.js";

export const CHAVE_SAVE = "moleques-save-2";

export function novoJogo(personagem = "rottweiler") {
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
    derrotados: [],         // salas de chefões já vencidos
    casinha: null,          // última casinha onde descansou: { sala }
    doenca: null,           // "ferrugem", "pane" ou "virus"
    doencaT: 0,
    buffCarne: 0,           // segundos de força extra
    facil: false,           // modo fácil: golpes tiram no máximo 1 vida e o cachorro fica invencível por mais tempo
  };
}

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
  try { localStorage.setItem(CHAVE_SAVE, JSON.stringify(jogo)); } catch (e) { /* sem espaço, tudo bem */ }
}
export function apagarSave() {
  try { localStorage.removeItem(CHAVE_SAVE); } catch (e) { /* tudo bem */ }
}
export function carregar() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_SAVE));
    if (!s) return;
    const base = novoJogo();
    Object.assign(jogo, base, s);
    const pegos = poderesPegos(jogo.coletados);
    jogo.habilidades = { ...base.habilidades };
    for (const k in base.habilidades) jogo.habilidades[k] = !!(s.habilidades && s.habilidades[k] && pegos[k]);
    jogo.itens = { ...base.itens, ...s.itens };
    if (!PERSONAGENS.includes(jogo.personagem)) jogo.personagem = "rottweiler";
    if (!SALAS[jogo.sala]) jogo.sala = "vila";
    if (jogo.casinha && !SALAS[jogo.casinha.sala]) jogo.casinha = null;
    jogo.vidaMax = VIDA_INICIAL + jogo.ossos;
    jogo.vida = Math.min(jogo.vida, jogo.vidaMax);
  } catch (e) { /* sem save, tudo bem */ }
}
