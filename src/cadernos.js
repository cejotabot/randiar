// CADERNOS: 3 jogos salvos (um para cada criança) e o CÓDIGO DO JOGO (levar o jogo para outro aparelho ou do Safari para o app instalado).
import { jogo, salvar, reiniciarJogo, carregar, slotAtual, usarSlot, resumoSlot, apagarSlot, codigoDoSlot, usarCodigo, SLOTS } from "./estado.js";
import { $ } from "./entrada.js";

const NOMES = { rottweiler: "Rottweiler", beagle: "Beagle", pastor: "Pastor" };
const ICONES = { rottweiler: "assets/abertura/retrato_rottweiler.png", beagle: "assets/abertura/retrato_beagle.png", pastor: "assets/abertura/retrato_pastor.png" };

function cartao(n) {
  const r = resumoSlot(n), ativo = n === slotAtual();
  if (!r) return `<div class="caderno vazio${ativo ? " ultimo" : ""}" data-slot="${n}"><b>Jogo ${n + 1}</b><span>Vazio<br>toque para começar</span></div>`;
  return `<div class="caderno${ativo ? " ultimo" : ""}" data-slot="${n}"><img src="${ICONES[r.personagem]}" alt=""><b>Jogo ${n + 1} · ${NOMES[r.personagem]}</b>`
    + `<span>❤ ${r.vidas} · chefões ${r.chefoes}/${r.total}<br>${r.lugar}</span><button class="apagar" data-apagar="${n}" aria-label="Apagar o jogo ${n + 1}">✕</button></div>`;
}

export function ligarCadernos({ aoContinuar, aoNovo }) {
  const lista = $("cadernos");
  const desenhar = () => { lista.innerHTML = [0, 1, 2].map(cartao).join(""); };
  const mostrarCartas = (sim) => {
    $("cadernos").style.display = sim ? "none" : "";
    $("cartas").style.display = sim ? "" : "none";
    $("btnCodigo").style.display = sim ? "none" : "";
    $("voltarCadernos").style.display = sim ? "" : "none";
    $("tituloEscolha").textContent = sim ? "Escolha seu personagem" : "Escolha seu jogo";
  };
  desenhar(); mostrarCartas(false);
  lista.addEventListener("click", (ev) => {
    const alvo = ev.target && ev.target.closest ? ev.target : null;
    if (!alvo) return;
    const ap = alvo.closest("[data-apagar]");
    if (ap) {
      const n = Number(ap.dataset.apagar);
      if (confirm(`Apagar o Jogo ${n + 1}? Não dá para desfazer.`)) { apagarSlot(n); if (n === slotAtual()) reiniciarJogo(); desenhar(); }
      return;
    }
    const c = alvo.closest("[data-slot]");
    if (!c) return;
    const n = Number(c.dataset.slot);
    usarSlot(n); reiniciarJogo(); carregar();
    if (resumoSlot(n)) aoContinuar(); else { desenhar(); mostrarCartas(true); aoNovo && aoNovo(n); }
  });
  $("voltarCadernos").addEventListener("click", () => { desenhar(); mostrarCartas(false); });

  // ---- código do jogo ----
  const msg = (t, ruim) => { $("codigoMsg").textContent = t; $("codigoMsg").style.color = ruim ? "#ff9a8a" : "#9be59b"; };
  const preencherSlots = () => {
    $("codigoSlot").innerHTML = [0, 1, 2].map((n) => { const r = resumoSlot(n); return `<option value="${n}">Jogo ${n + 1}${r ? " · " + NOMES[r.personagem] : " (vazio)"}</option>`; }).join("");
    $("codigoSlot").value = String(slotAtual());
  };
  const abrir = () => { if (document.body.classList.contains("jogando")) salvar(); preencherSlots(); $("codigoTexto").value = ""; msg(""); $("codigo").classList.add("aberto"); };
  $("btnCodigo").addEventListener("click", abrir);
  if ($("btnCodigoJogo")) $("btnCodigoJogo").addEventListener("click", abrir);
  $("codigoFechar").addEventListener("click", () => { $("codigo").classList.remove("aberto"); desenhar(); });
  $("codigoMostrar").addEventListener("click", () => {
    const n = Number($("codigoSlot").value), cod = codigoDoSlot(n);
    $("codigoTexto").value = cod;
    msg(cod ? "Copie o texto e guarde (por exemplo, mande para você mesmo numa mensagem)." : "Esse jogo está vazio.", !cod);
  });
  $("codigoCopiar").addEventListener("click", async () => {
    const t = $("codigoTexto").value;
    if (!t) return msg("Toque em “Mostrar código” antes.", true);
    try { await navigator.clipboard.writeText(t); msg("Código copiado!"); }
    catch (e) { try { $("codigoTexto").select(); document.execCommand("copy"); msg("Código copiado!"); } catch (e2) { msg("Segure o dedo no texto para copiar.", true); } }
  });
  $("codigoUsar").addEventListener("click", () => {
    const n = Number($("codigoSlot").value);
    if (resumoSlot(n) && !confirm(`O Jogo ${n + 1} já tem um jogo salvo. Trocar pelo do código?`)) return;
    const r = usarCodigo($("codigoTexto").value, n);
    if (!r.ok) return msg(r.erro, true);
    msg(`Pronto! O Jogo ${n + 1} agora é esse.${document.body.classList.contains("jogando") ? " Escolha “Trocar de jogo” para abrir." : ""}`);
    preencherSlots(); $("codigoSlot").value = String(n); desenhar();
  });
}
