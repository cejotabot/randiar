// Carrega todas as imagens do jogo.
import "./motor.js";
import { PERSONAGENS, ROBOS, ESTILOS, ANIM_CAO, ANIMACOES_CAO, PODERES, animacoesDe } from "./config.js";
import { ARTE } from "./arte.js";

for (const nome of PERSONAGENS) loadSprite(nome + "-anim", `assets/characters/${nome}_anim.webp`, { sliceX: ANIM_CAO.quadros, anims: ANIMACOES_CAO });
for (const tipo in ROBOS) if (!ROBOS[tipo].imagem) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);
for (const regiao in ESTILOS) loadSprite(ESTILOS[regiao].fundo, ESTILOS[regiao].arteFundo ? `assets/arte/fundo_${regiao}.jpg` : `assets/fundos/${regiao}.jpg`);

// desenhos novos (gerados por tools/processar_arte.py): folhas de animação e ícones. Nome no jogo: "arte-<arquivo>"
for (const [nome, info] of Object.entries(ARTE)) {
  if (nome.startsWith("fundo_")) continue; // (os fundos entram pelas regiões, acima)
  if (nome.startsWith("chefe_")) continue;  // (os chefões pesam muito: só carregam quando perto da luta, veja carregarChefe)
  carregarFolha(nome, info);
}

function carregarFolha(nome, info) {
  const caminho = `assets/arte/${nome}.${info.ext || "png"}`;
  if (info.n > 1) return loadSprite("arte-" + nome, caminho, { sliceX: info.n, anims: animacoesDe(nome, info.n) });
  return loadSprite("arte-" + nome, caminho);
}

// Chefões carregam sob demanda. Devolve null se já está pronto (ou carregando de forma síncrona, como no teste),
// ou uma promessa que termina quando a imagem chegou.
const chefesPedidos = new Map();
export function carregarChefe(folha) {
  const info = ARTE[folha];
  if (!info) return null;
  if (!chefesPedidos.has(folha)) {
    const asset = carregarFolha(folha, info);
    const golpe = "chefe_golpe_" + folha.replace(/^chefe_/, "").replace(/_anim$/, ""); // as 4 poses do golpe de assinatura (vêm junto com o chefão)
    const asset2 = ARTE[golpe] ? carregarFolha(golpe, ARTE[golpe]) : null;
    const todos = [asset, asset2].filter((a) => a && typeof a.then === "function").map((a) => new Promise((ok) => a.then(ok, ok)));
    chefesPedidos.set(folha, todos.length ? Promise.all(todos).then(() => chefesPedidos.set(folha, null)) : null);
  }
  return chefesPedidos.get(folha);
}

// ícones dos poderes (aparecem no lugar do item e no menu), itens que caem e efeitos
for (const k in PODERES) loadSprite("poder-" + k, `assets/ui/poder_${PODERES[k].icone}.png`);
for (const n of ["moeda_pata", "coracao_vida", "osso_dourado", "carne"]) loadSprite("ui-" + n, `assets/ui/${n}.png`);
for (const n of ["explosao_robo", "faisca_acerto", "brilho_cura"]) loadSprite("fx-" + n, `assets/efeitos/${n}.png`);


// Degradê do escuro (cavernas, torre): desenhado uma vez aqui e depois só esticado na tela (bem mais leve que centenas de polígonos por quadro).
// Meio transparente (a luz) -> vai escurecendo até a borda da imagem. Veja criarEscuro em efeitos.js.
export const ESCURO_CAIXA = 1.7;   // a imagem cobre 1,7 x o raio da luz
if (typeof document !== "undefined" && document.createElement) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  const nucleo = 1 / ESCURO_CAIXA;
  gr.addColorStop(0, "rgba(0,0,8,0)");
  gr.addColorStop(nucleo, "rgba(0,0,8,0)");
  for (let i = 1; i <= 8; i++) { const f = i / 8; gr.addColorStop(nucleo + (1 - nucleo) * f, `rgba(0,0,8,${(0.94 * f * f).toFixed(3)})`); }
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  loadSprite("escuro-luz", c.toDataURL());
}
