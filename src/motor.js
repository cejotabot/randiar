// Liga o Kaplay (o "motor" do jogo). Precisa ser o primeiro arquivo importado pelos outros.
import kaplay from "../lib/kaplay.mjs";
import { LARGURA, ALTURA } from "./config.js";

kaplay({
  width: LARGURA,
  height: ALTURA,
  letterbox: true,     // mantém a proporção (faixas pretas só em telas muito diferentes)
  texFilter: "linear", // imagens pintadas ficam suaves (não "pixeladas")
  touchToMouse: false,
  background: [16, 24, 32],
  global: true,
});
setGravity(1400);
