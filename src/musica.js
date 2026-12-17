// ============================================================
// MÚSICA DE FUNDO: uma faixa calma por mundo, bem baixinha, só para dar o clima.
// Faixas de assets/musica/<mundo>.mp3 (músicas livres CC0 do OpenGameArt; créditos em CREDITOS.md).
// Toca pelo mesmo motor de áudio dos efeitos (WebAudio): funciona no celular sem pedir toque a cada faixa,
// o volume é respeitado e o loop não tem pausa. Só baixa a faixa do mundo atual; sem arquivo: silêncio.
// ============================================================

const VOLUME = 0.16;          // baixinho, para não cobrir os efeitos
const MUNDOS = ["floresta", "montanha", "caverna", "cidade", "fabrica", "ferrovelho", "deserto", "vulcao", "base", "torre", "cripta"];

let ctx = null;               // motor de áudio (vem de sons.js depois do primeiro toque)
let ligada = true;            // espelha o botão "Som" do menu
let mundo = null;             // mundo que deve tocar agora
let atual = null;             // { nome, fonte, ganho } tocando
const buffers = {};           // faixas já decodificadas
const baixando = {};

function carregar(nome) {
  if (buffers[nome]) return Promise.resolve(buffers[nome]);
  if (!baixando[nome]) {
    baixando[nome] = fetch(`assets/musica/${nome}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((d) => new Promise((ok, erro) => ctx.decodeAudioData(d, ok, erro)))
      .then((b) => (buffers[nome] = b))
      .catch(() => { delete baixando[nome]; return null; });
  }
  return baixando[nome];
}

function parar(faixa) {
  if (!faixa) return;
  const t = ctx.currentTime;
  faixa.ganho.gain.cancelScheduledValues(t);
  faixa.ganho.gain.setValueAtTime(faixa.ganho.gain.value, t);
  faixa.ganho.gain.linearRampToValueAtTime(0, t + 1.2);
  try { faixa.fonte.stop(t + 1.3); } catch (e) { /* já parou */ }
}

function tocarMundo(tentativa = 0) {
  if (!ctx || !mundo || (atual && atual.nome === mundo)) return;
  const nome = mundo;
  carregar(nome).then((b) => {
    if (!b && mundo === nome && tentativa < 4) { setTimeout(() => tocarMundo(tentativa + 1), 6000); return; }   // rede ruim: tenta de novo
    if (!b || mundo !== nome || (atual && atual.nome === nome)) return;   // o jogador já foi para outro mundo
    parar(atual);
    const fonte = ctx.createBufferSource();
    fonte.buffer = b;
    fonte.loop = true;
    const ganho = ctx.createGain();
    ganho.gain.setValueAtTime(0, ctx.currentTime);
    ganho.gain.linearRampToValueAtTime(ligada && !escondido ? VOLUME : 0, ctx.currentTime + 1.8);
    fonte.connect(ganho).connect(ctx.destination);
    fonte.start();
    atual = { nome, fonte, ganho };
  });
}

// Chamado a cada sala: só troca a faixa quando o mundo muda.
export function musicaDoMundo(regiao) {
  if (regiao === mundo || !MUNDOS.includes(regiao)) return;
  mundo = regiao;
  tocarMundo();
}

// Chamado por sons.js no primeiro toque, com o motor de áudio
export function liberarMusica(motor) {
  if (motor && !ctx) ctx = motor;
  tocarMundo();
}

// Chamado por sons.js quando o jogador liga/desliga o som no menu
export function musicaLigada(valor) {
  ligada = valor;
  if (!atual || !ctx) return;
  const t = ctx.currentTime;
  atual.ganho.gain.cancelScheduledValues(t);
  atual.ganho.gain.setValueAtTime(atual.ganho.gain.value, t);
  atual.ganho.gain.linearRampToValueAtTime(valor && !escondido ? VOLUME : 0, t + 0.4);
}

// Ao sair do app a música cala (sem mexer no motor de áudio: suspender e retomar o motor deixava o som mudo em alguns celulares)
let escondido = false;
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => {
  escondido = document.hidden;
  if (!atual || !ctx) return;
  const t = ctx.currentTime;
  atual.ganho.gain.cancelScheduledValues(t);
  atual.ganho.gain.setValueAtTime(atual.ganho.gain.value, t);
  atual.ganho.gain.linearRampToValueAtTime(escondido || !ligada ? 0 : VOLUME, t + (escondido ? 0.1 : 0.8));
});
