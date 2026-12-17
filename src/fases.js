// ============================================================
// MODO FASES (estilo Super Mario): mapa-múndi com os 10 mundos; cada mundo tem seu mapinha de fases;
// cada fase tem começo e fim; a última fase de cada mundo é o chefão, que dá um poder novo.
//
// As fases são feitas com as MESMAS salas do modo Aventura (src/mundo.js): cada fase é uma sequência de salas.
//   inicio = onde o cachorro nasce ({ sala, entrada })      fim = a saída que termina a fase ({ sala, porta })
//   chefe: true = a fase termina quando o chefão da sala cai
//   premio = o que ganha na PRIMEIRA vez que termina (poder novo vindo do chefão)
// Para acrescentar um mundo: ponha as fases dele na lista FASES (e confira que ele abre com os poderes que o jogador já tem).
// ============================================================
import { jogo, sessao, salvar } from "./estado.js";
import { VIDAS_FASES } from "./config.js";

export const MUNDOS = [
  { id: "floresta", nome: "Floresta", cor: [79, 143, 58] },
  { id: "caverna", nome: "Caverna", cor: [106, 74, 140] },
  { id: "montanha", nome: "Montanha", cor: [138, 133, 144] },
  { id: "cidade", nome: "Cidade", cor: [138, 138, 150] },
  { id: "fabrica", nome: "Fabrica", cor: [122, 128, 136] },
  { id: "ferrovelho", nome: "Ferro-velho", cor: [138, 122, 80] },
  { id: "deserto", nome: "Deserto", cor: [214, 170, 80] },
  { id: "vulcao", nome: "Vulcao", cor: [210, 80, 40] },
  { id: "base", nome: "Base", cor: [70, 110, 160] },
  { id: "torre", nome: "Torre", cor: [122, 90, 160] },
];

export const FASES = [
  // ---- FLORESTA ----
  { id: "f1-1", mundo: "floresta", nome: "Clareira", salas: ["vila", "floresta_segredo", "trilha"],
    inicio: { sala: "vila", entrada: "@" }, fim: { sala: "trilha", porta: "2" } },
  { id: "f1-2", mundo: "floresta", nome: "Copas das Arvores", salas: ["ruinas", "copas", "ponte"],
    inicio: { sala: "ruinas", entrada: "1" }, fim: { sala: "ponte", porta: "2" } },
  { id: "f1-3", mundo: "floresta", nome: "Poco das Raizes", salas: ["poco"],
    inicio: { sala: "poco", entrada: "3" }, fim: { sala: "poco", porta: "4" } },
  { id: "f1-b", mundo: "floresta", nome: "Bosque do Lenhador", chefe: true, salas: ["bosque"],
    inicio: { sala: "bosque", entrada: "1" }, premio: { poder: "dash", nome: "DASH" } },
];

export const fasesDoMundo = (mundo) => FASES.filter((f) => f.mundo === mundo);
export const faseAtual = () => FASES.find((f) => f.id === sessao.fase) || null;
export const faseFeita = (id) => jogo.fases.concluidas.includes(id);

// o mundo já tem fases feitas? (os outros aparecem como "em breve")
export const mundoTemFases = (mundo) => fasesDoMundo(mundo).length > 0;
// um mundo abre quando o chefão do mundo anterior foi vencido (o primeiro já nasce aberto)
export function mundoLiberado(mundo) {
  const i = MUNDOS.findIndex((m) => m.id === mundo);
  if (i <= 0) return i === 0;
  const chefao = fasesDoMundo(MUNDOS[i - 1].id).find((f) => f.chefe);
  return !!chefao && faseFeita(chefao.id);
}
// uma fase abre quando a anterior do mesmo mundo foi vencida
export function faseLiberada(fase) {
  if (!mundoLiberado(fase.mundo)) return false;
  const lista = fasesDoMundo(fase.mundo), i = lista.indexOf(fase);
  return i <= 0 || faseFeita(lista[i - 1].id);
}
// quantas fases o mundo tem e quantas já foram vencidas
export function progressoMundo(mundo) {
  const lista = fasesDoMundo(mundo);
  return { total: lista.length, feitas: lista.filter((f) => faseFeita(f.id)).length };
}

// Sai do mapa e começa a fase (devolve onde o cachorro nasce)
export function entrarFase(fase) {
  sessao.fase = fase.id;
  jogo.casinha = null;                       // a casinha só vale dentro da fase
  jogo.vida = jogo.vidaMax;
  jogo.doenca = null; jogo.doencaT = 0;
  if (fase.chefe) jogo.derrotados = jogo.derrotados.filter((id) => !fase.salas.includes(id));   // pode lutar de novo com o chefão
  salvar();
  return { id: fase.inicio.sala, entrada: fase.inicio.entrada };
}

// A fase terminou: guarda o progresso e o prêmio (o poder do chefão vale só na primeira vez)
export function completarFase() {
  const fase = faseAtual();
  if (!fase) return null;
  const primeira = !faseFeita(fase.id);
  if (primeira) {
    jogo.fases.concluidas.push(fase.id);
    if (fase.premio && fase.premio.poder) jogo.habilidades[fase.premio.poder] = true;
  }
  jogo.fases.ultima = fase.id;
  jogo.vida = jogo.vidaMax;
  salvar();
  return { fase, primeira };
}

// Perdeu uma vida. Devolve true se acabaram as vidas (aí o jogo volta ao mapa e ganha vidas de novo).
export function perderVida() {
  jogo.fases.vidas -= 1;
  const acabou = jogo.fases.vidas <= 0;
  if (acabou) jogo.fases.vidas = VIDAS_FASES;
  salvar();
  return acabou;
}

// 100 moedas = 1 vida (como no Mario)
export function vidaPorMoedas() {
  const alvo = jogo.fases.proxVida || 100;
  if (jogo.moedas < alvo) return false;
  jogo.fases.proxVida = alvo + 100;
  jogo.fases.vidas += 1;
  return true;
}
