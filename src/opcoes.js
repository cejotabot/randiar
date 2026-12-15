// OPÇÕES DO APARELHO: tamanho dos botões, lado dos controles (canhoto), botões transparentes e vibração.
// Ficam guardadas à parte do save do jogo (valem para o aparelho, não para a partida).
const CHAVE = "randiar-opcoes";
export const TAMANHOS = ["p", "m", "g"];
const NOME_TAMANHO = { p: "pequenos", m: "médios", g: "grandes" };

export const opcoes = { tamanho: "m", canhoto: false, claro: false, vibracao: true, numeros: true, clima: true };

export function carregarOpcoes() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE));
    if (s) Object.assign(opcoes, s);
  } catch (e) { /* sem opções salvas, tudo bem */ }
  if (!TAMANHOS.includes(opcoes.tamanho)) opcoes.tamanho = "m";
  aplicarOpcoes();
}
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(opcoes)); } catch (e) { /* tudo bem */ }
}
// liga as classes no <body>; o CSS (index.html) faz o resto
export function aplicarOpcoes() {
  const c = document.body.classList;
  for (const t of TAMANHOS) c.toggle("btn-" + t, opcoes.tamanho === t);
  c.toggle("canhoto", opcoes.canhoto);
  c.toggle("btn-claro", opcoes.claro);
}
export function mudarOpcao(nome) {
  if (nome === "tamanho") opcoes.tamanho = TAMANHOS[(TAMANHOS.indexOf(opcoes.tamanho) + 1) % TAMANHOS.length];
  else opcoes[nome] = !opcoes[nome];
  guardar();
  aplicarOpcoes();
}
// textos dos botões do menu
export function textoOpcao(nome) {
  if (nome === "tamanho") return "Botões: " + NOME_TAMANHO[opcoes.tamanho];
  if (nome === "canhoto") return "Controles: " + (opcoes.canhoto ? "modo canhoto" : "modo destro");
  if (nome === "claro") return "Botões transparentes: " + (opcoes.claro ? "sim" : "não");
  if (nome === "clima") return "Chuva e neblina: " + (opcoes.clima ? "ligadas" : "desligadas");
  if (nome === "numeros") return "Números de dano: " + (opcoes.numeros ? "ligados" : "desligados");
  return "Vibração: " + (opcoes.vibracao ? "ligada" : "desligada");
}
