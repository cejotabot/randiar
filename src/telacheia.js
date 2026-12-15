// TELA CHEIA: botões que colocam o jogo em tela cheia (e deitam o celular, se der).
const raiz = document.documentElement;
const pedirTelaCheia = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
const telaCheiaAtiva = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

export async function entrarTelaCheia(botao) {
  if (telaCheiaAtiva() || !pedirTelaCheia) return;
  try {
    await pedirTelaCheia.call(raiz, { navigationUI: "hide" });
  } catch (erro) {
    // se não deu, mostra o motivo no botão (ajuda a descobrir o problema)
    if (botao) {
      const antes = botao.textContent;
      botao.textContent = "Não deu: " + (erro?.name || erro);
      setTimeout(() => (botao.textContent = antes), 4000);
    }
    return;
  }
  try { await screen.orientation.lock("landscape"); } catch (e) { /* deitado: nem todo aparelho deixa */ }
}
function alternarTelaCheia(botao) {
  if (telaCheiaAtiva()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else entrarTelaCheia(botao);
}
function marcarTelaCheia() {
  document.body.classList.toggle("cheia", telaCheiaAtiva());
}
export function ligarBotoesTelaCheia() {
  // iPhone/iPad no Safari (fora do app instalado): mostra como instalar para ter tela cheia
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && !navigator.standalone) document.body.classList.add("ios-navegador");
  document.addEventListener("fullscreenchange", marcarTelaCheia);
  document.addEventListener("webkitfullscreenchange", marcarTelaCheia);
  for (const botao of document.querySelectorAll(".botaoTelaCheia")) {
    botao.addEventListener("click", () => alternarTelaCheia(botao));
    // iPhone não tem tela cheia no navegador (o jeito é instalar o app), e no app instalado já é tela cheia: some o botão
    const instalado = window.matchMedia?.("(display-mode: fullscreen), (display-mode: standalone)").matches;
    if (!pedirTelaCheia || instalado) botao.style.setProperty("display", "none", "important");
  }
}
