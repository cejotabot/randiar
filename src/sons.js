// ============================================================
// SONS DO JOGO
// Todos os sons são criados por código (WebAudio): não tem arquivo para baixar,
// funciona offline e é leve. Para trocar por sons de verdade depois, é só
// mexer na função `tocar` e usar `play("arquivo")` do Kaplay.
// ============================================================

let ctx = null;      // o "motor" de áudio do navegador
let ligado = true;   // som ligado ou desligado (menu de pausa)

// Precisa ser chamado depois de um toque do jogador (o navegador só deixa tocar som assim)
export function iniciarSom() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export function somLigado(valor) {
  if (valor !== undefined) ligado = valor;
  return ligado;
}

// Um "bipe": começa numa frequência e desliza até outra
//   freq = tom inicial, fim = tom final, dur = duração em segundos
//   tipo = "square" (videogame antigo), "triangle" (suave), "sawtooth" (áspero), "sine" (puro)
function tom({ freq = 440, fim = freq, dur = 0.1, tipo = "square", vol = 0.12, atraso = 0 }) {
  const t0 = ctx.currentTime + atraso;
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(fim, 1), t0 + dur);
  ganho.gain.setValueAtTime(vol, t0);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(ganho).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Chiado (para explosões, mordidas e vento)
function chiado({ dur = 0.15, vol = 0.12, freq = 1500, atraso = 0 }) {
  const t0 = ctx.currentTime + atraso;
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) dados[i] = Math.random() * 2 - 1;
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  const filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(freq, t0);
  filtro.frequency.exponentialRampToValueAtTime(100, t0 + dur);
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(vol, t0);
  ganho.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  fonte.connect(filtro).connect(ganho).connect(ctx.destination);
  fonte.start(t0);
}

// ---------- A LISTA DE SONS ----------
const SONS = {
  pulo: () => tom({ freq: 280, fim: 560, dur: 0.13 }),
  puloDuplo: () => tom({ freq: 420, fim: 900, dur: 0.14 }),
  mordida: () => { chiado({ dur: 0.1, vol: 0.1, freq: 4000 }); tom({ freq: 220, fim: 110, dur: 0.1, tipo: "sawtooth", vol: 0.08 }); },
  superMordida: () => {
    chiado({ dur: 0.3, vol: 0.18, freq: 5000 });
    tom({ freq: 120, fim: 700, dur: 0.3, tipo: "sawtooth", vol: 0.14 });
    tom({ freq: 90, fim: 40, dur: 0.4, tipo: "square", vol: 0.12, atraso: 0.05 });
  },
  acerto: () => { tom({ freq: 200, fim: 70, dur: 0.12, tipo: "square", vol: 0.14 }); chiado({ dur: 0.08, vol: 0.1 }); },
  bloqueado: () => tom({ freq: 900, fim: 700, dur: 0.07, tipo: "triangle", vol: 0.14 }),
  moeda: (g = 0) => { const k = Math.pow(2, g / 12 * 2); tom({ freq: 988 * k, dur: 0.07, vol: 0.09 }); tom({ freq: 1319 * k, dur: 0.14, vol: 0.09, atraso: 0.07 }); },
  dano: () => { tom({ freq: 330, fim: 70, dur: 0.3, tipo: "sawtooth", vol: 0.16 }); chiado({ dur: 0.15, vol: 0.1 }); },
  inimigoMorre: () => { chiado({ dur: 0.3, vol: 0.18, freq: 3000 }); tom({ freq: 300, fim: 50, dur: 0.3, tipo: "square", vol: 0.1 }); },
  item: () => [523, 659, 784, 1046].forEach((f, i) => tom({ freq: f, dur: 0.14, vol: 0.1, atraso: i * 0.09 })),
  poder: () => [392, 523, 659, 784, 1046, 1319].forEach((f, i) => tom({ freq: f, dur: 0.2, tipo: "triangle", vol: 0.13, atraso: i * 0.1 })),
  dash: () => { chiado({ dur: 0.18, vol: 0.12, freq: 6000 }); tom({ freq: 200, fim: 500, dur: 0.15, tipo: "triangle", vol: 0.08 }); },
  deslizar: () => chiado({ dur: 0.3, vol: 0.08, freq: 2500 }),
  tiro: () => tom({ freq: 700, fim: 200, dur: 0.12, vol: 0.08 }),
  soco: () => { tom({ freq: 90, fim: 40, dur: 0.25, tipo: "sawtooth", vol: 0.2 }); chiado({ dur: 0.15, vol: 0.15, freq: 900 }); },
  onda: () => tom({ freq: 70, fim: 35, dur: 0.4, tipo: "sawtooth", vol: 0.2 }),
  alarme: () => { tom({ freq: 900, dur: 0.1, vol: 0.1 }); tom({ freq: 700, dur: 0.1, vol: 0.1, atraso: 0.1 }); tom({ freq: 900, dur: 0.1, vol: 0.1, atraso: 0.2 }); },
  cura: () => [440, 554, 659, 880].forEach((f, i) => tom({ freq: f, dur: 0.15, tipo: "sine", vol: 0.12, atraso: i * 0.07 })),
  descansar: () => [330, 392, 494, 659, 784].forEach((f, i) => tom({ freq: f, dur: 0.3, tipo: "sine", vol: 0.1, atraso: i * 0.12 })),
  comprar: () => { tom({ freq: 1200, dur: 0.06, vol: 0.09 }); tom({ freq: 1600, dur: 0.06, vol: 0.09, atraso: 0.06 }); tom({ freq: 2000, dur: 0.12, vol: 0.09, atraso: 0.12 }); },
  negado: () => tom({ freq: 160, fim: 120, dur: 0.15, tipo: "square", vol: 0.1 }),
  clique: () => tom({ freq: 700, dur: 0.04, vol: 0.07 }),
  chefe: () => { tom({ freq: 80, fim: 40, dur: 0.6, tipo: "sawtooth", vol: 0.2 }); chiado({ dur: 0.5, vol: 0.12, freq: 800 }); },
  vitoria: () => [523, 659, 784, 1046, 784, 1046, 1319].forEach((f, i) => tom({ freq: f, dur: 0.2, tipo: "triangle", vol: 0.13, atraso: i * 0.13 })),
  porta: () => tom({ freq: 300, fim: 200, dur: 0.1, tipo: "triangle", vol: 0.06 }),
};

export function tocar(nome, grau = 0) {
  if (!ligado || !ctx) return;
  try { SONS[nome]?.(grau); } catch (e) { /* som nunca pode quebrar o jogo */ }
}
