// Carrega todas as imagens do jogo.
import "./motor.js";
import { PERSONAGENS, ROBOS, ESTILOS, ANIM_CAO, ANIMACOES_CAO, PODERES, animacoesDe } from "./config.js";
import { ARTE } from "./arte.js";

for (const nome of PERSONAGENS) loadSprite(nome + "-anim", `assets/characters/${nome}_anim.png`, { sliceX: ANIM_CAO.quadros, anims: ANIMACOES_CAO });
for (const tipo in ROBOS) if (!ROBOS[tipo].imagem) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);
for (const regiao in ESTILOS) loadSprite(ESTILOS[regiao].fundo, ESTILOS[regiao].arteFundo ? `assets/arte/fundo_${regiao}.jpg` : `assets/fundos/${regiao}.jpg`);

// desenhos novos (gerados por tools/processar_arte.py): folhas de animação e ícones. Nome no jogo: "arte-<arquivo>"
for (const [nome, info] of Object.entries(ARTE)) {
  if (nome.startsWith("fundo_")) continue; // (os fundos entram pelas regiões, acima)
  const caminho = `assets/arte/${nome}.${info.ext || "png"}`;
  if (info.n > 1) loadSprite("arte-" + nome, caminho, { sliceX: info.n, anims: animacoesDe(nome, info.n) });
  else loadSprite("arte-" + nome, caminho);
}

// ícones dos poderes (aparecem no lugar do item e no menu), itens que caem e efeitos
for (const k in PODERES) loadSprite("poder-" + k, `assets/ui/poder_${PODERES[k].icone}.png`);
for (const n of ["moeda_pata", "coracao_vida", "osso_dourado", "carne"]) loadSprite("ui-" + n, `assets/ui/${n}.png`);
for (const n of ["explosao_robo", "faisca_acerto", "brilho_cura"]) loadSprite("fx-" + n, `assets/efeitos/${n}.png`);

