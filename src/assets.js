// Carrega todas as imagens do jogo.
import "./motor.js";
import { PERSONAGENS, ROBOS, ESTILOS, ANIM_CAO, ANIMACOES_CAO } from "./config.js";

for (const nome of PERSONAGENS) loadSprite(nome + "-anim", `assets/characters/${nome}_anim.png`, { sliceX: ANIM_CAO.quadros, anims: ANIMACOES_CAO });
for (const tipo in ROBOS) if (!ROBOS[tipo].imagem) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);
for (const regiao in ESTILOS) loadSprite(ESTILOS[regiao].fundo, `assets/fundos/${regiao}.jpg`);
