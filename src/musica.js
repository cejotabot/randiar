// ============================================================
// MÚSICA DE FUNDO: uma faixa calma por mundo, bem baixinha, só para dar o clima.
// Faixas de assets/musica/<mundo>.mp3 (músicas livres CC0 do OpenGameArt; créditos em CREDITOS.md).
// Só carrega a faixa do mundo em que o jogador está. Sem arquivo ou sem som: fica em silêncio.
// ============================================================
const VOLUME = 0.16;          // baixinho, para não cobrir os efeitos
const MUNDOS = ["floresta", "montanha", "caverna", "cidade", "fabrica", "ferrovelho", "deserto", "vulcao", "base", "torre", "cripta"];

let audio = null;
let mundo = null;
let ligada = true;             // espelha o botão "Som" do menu (avisado por sons.js)
let liberado = false;         // o navegador só deixa tocar depois de um toque do jogador
let fade = null;

function ajustar(alvo, depois) {
  clearInterval(fade);
  fade = setInterval(() => {
    if (!audio) return clearInterval(fade);
    const v = audio.volume + (alvo > audio.volume ? 0.01 : -0.01);
    audio.volume = Math.min(1, Math.max(0, v));
    if (Math.abs(audio.volume - alvo) < 0.011) { audio.volume = alvo; clearInterval(fade); depois?.(); }
  }, 60);
}

function tocarAgora() {
  if (!audio || !liberado || !ligada || document.hidden) return;
  audio.play().then(() => ajustar(VOLUME)).catch(() => { /* o navegador ainda não deixou: tenta de novo no próximo toque */ });
}

// Chamado a cada sala: só troca a faixa quando o mundo muda.
export function musicaDoMundo(regiao) {
  if (regiao === mundo || !MUNDOS.includes(regiao) || typeof Audio === "undefined") return;   // (nos testes não existe Audio)
  mundo = regiao;
  const velho = audio;
  const novo = new Audio(`assets/musica/${regiao}.mp3`);
  novo.loop = true;
  novo.volume = 0;
  novo.preload = "auto";
  audio = novo;
  if (velho) { velho.pause(); velho.src = ""; }
  tocarAgora();
}

// Chamado no primeiro toque (junto com iniciarSom)
export function liberarMusica() {
  liberado = true;
  if (audio && audio.paused) tocarAgora();
}

// Chamado por sons.js quando o jogador liga/desliga o som no menu
export function musicaLigada(valor) {
  ligada = valor;
  if (!audio) return;
  if (ligada) tocarAgora(); else { audio.pause(); audio.volume = 0; }
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => {
  if (!audio) return;
  if (document.hidden) audio.pause(); else tocarAgora();
});
