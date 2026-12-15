// Carrega todas as imagens do jogo.
import "./motor.js";
import { PERSONAGENS, ROBOS, ESTILOS, ANIM_CAO, ANIMACOES_CAO, PODERES } from "./config.js";

for (const nome of PERSONAGENS) loadSprite(nome + "-anim", `assets/characters/${nome}_anim.png`, { sliceX: ANIM_CAO.quadros, anims: ANIMACOES_CAO });
for (const tipo in ROBOS) if (!ROBOS[tipo].imagem) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);
for (const regiao in ESTILOS) loadSprite(ESTILOS[regiao].fundo, `assets/fundos/${regiao}.jpg`);

// ícones dos poderes (aparecem no lugar do item e no menu), itens que caem e efeitos
for (const k in PODERES) loadSprite("poder-" + k, `assets/ui/poder_${PODERES[k].icone}.png`);
for (const n of ["moeda_pata", "coracao_vida", "osso_dourado", "carne"]) loadSprite("ui-" + n, `assets/ui/${n}.png`);
for (const n of ["explosao_robo", "faisca_acerto", "brilho_cura"]) loadSprite("fx-" + n, `assets/efeitos/${n}.png`);
