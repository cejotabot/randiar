// Carrega todas as imagens do jogo.
import "./motor.js";
import { PERSONAGENS, ROBOS, ESTILOS } from "./config.js";

for (const nome of PERSONAGENS) loadSprite(nome, `assets/characters/${nome}.png`);
for (const tipo in ROBOS) if (!ROBOS[tipo].imagem) loadSprite("robo-" + tipo, `assets/inimigos/${tipo}.png`);
for (const regiao in ESTILOS) loadSprite(ESTILOS[regiao].fundo, `assets/fundos/${regiao}.jpg`);
