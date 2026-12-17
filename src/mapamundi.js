// ============================================================
// MAPA-MÚNDI (modo Fases): duas telas na mesma cena
//   nivel "mundo": os 10 mundos num caminho; o cachorro anda de um ao outro e entra no mundo escolhido
//   nivel "fases": o mapinha de UM mundo, com as fases em sequência (a última é o chefão)
// Controles: joystick esquerda/direita escolhe, MORDE ou PULA entra, X (agachar) volta. Ou é só tocar no ponto.
// (Texto dentro do Kaplay sem acentos: a fonte não tem.)
// ============================================================
import { LARGURA, ALTURA, ESTILOS, ANIM_CAO } from "./config.js";
import { jogo, sessao, salvar } from "./estado.js";
import { MUNDOS, FASES, fasesDoMundo, faseFeita, faseLiberada, mundoLiberado, mundoTemFases, progressoMundo, entrarFase } from "./fases.js";
import { pegou, limparEntrada } from "./entrada.js";
import { ui, dica } from "./interface.js";
import { musicaDoMundo } from "./musica.js";
import { tocar } from "./sons.js";

const DOURADO = [255, 210, 60], CINZA = [90, 96, 108];

// ---------- onde ficam os pontos ----------
function nosDosMundos() {
  const mx = Math.max(90, LARGURA * 0.14), passo = (LARGURA - 2 * mx) / 4;
  return MUNDOS.map((m, i) => {
    const linha = i < 5 ? 0 : 1, k = linha === 0 ? i : 9 - i;
    const feito = progressoMundo(m.id).total > 0 && progressoMundo(m.id).feitas === progressoMundo(m.id).total;
    const estado = !mundoLiberado(m.id) ? "trancado" : !mundoTemFases(m.id) ? "breve" : feito ? "feito" : "livre";
    return { id: m.id, nome: m.nome, cor: m.cor, x: mx + k * passo, y: linha === 0 ? 120 : 238, estado, raio: 26 };
  });
}
function nosDasFases(mundo) {
  const lista = fasesDoMundo(mundo), n = lista.length, m = MUNDOS.find((x) => x.id === mundo);
  const mx = Math.max(110, LARGURA * 0.18), passo = n > 1 ? (LARGURA - 2 * mx) / (n - 1) : 0;
  return lista.map((f, i) => {
    const estado = faseFeita(f.id) ? "feito" : faseLiberada(f) ? "livre" : "trancado";
    return { id: f.id, fase: f, nome: f.chefe ? "CHEFAO: " + f.nome : f.nome, numero: f.chefe ? "!" : String(i + 1), cor: m.cor, x: mx + i * passo, y: i % 2 === 0 ? 205 : 150, estado, raio: f.chefe ? 34 : 26 };
  });
}

scene("mapa", ({ nivel = "mundo", mundo = "floresta", sel } = {}) => {
  ui.emJogo = false;
  sessao.fase = null;
  limparEntrada();
  dica("");
  const nos = nivel === "mundo" ? nosDosMundos() : nosDasFases(mundo);
  let i = sel !== undefined ? Math.max(0, Math.min(nos.length - 1, sel)) : Math.max(0, nos.findIndex((n) => n.estado === "livre"));
  if (sel === undefined && nivel === "mundo" && jogo.fases.ultima) { // volta em cima do mundo onde jogou por último
    const f = FASES.find((x) => x.id === jogo.fases.ultima);
    const k = f ? nos.findIndex((n) => n.id === f.mundo) : -1;
    if (k >= 0 && nos.findIndex((n) => n.estado === "livre") < 0) i = k;
  }
  const mundoNo = (n) => (nivel === "mundo" ? n.id : mundo);
  const dog = { x: nos[i].x, y: nos[i].y, t: 0 };
  let sacudir = 0, ultimoToque = time();   // (começa 'tocado agora': o toque que abriu esta tela não vale de novo)

  musicaDoMundo(mundoNo(nos[i]));
  const aviso = (txt) => { sacudir = 0.4; tocar("negado"); info.texto = txt; info.t = 2.2; };
  const info = { texto: "", t: 0 };

  function descricao(n) {
    if (nivel === "mundo") {
      const p = progressoMundo(n.id);
      if (n.estado === "trancado") return `${n.nome}: vença o chefao do mundo anterior`;
      if (n.estado === "breve") return `${n.nome}: em breve!`;
      return `${n.nome}: ${p.feitas}/${p.total} fases` + (n.estado === "feito" ? "  (completo!)" : "");
    }
    if (n.estado === "trancado") return `${n.nome}: termine a fase anterior`;
    const premio = n.fase.premio && !faseFeita(n.fase.id) ? `   Premio: poder ${n.fase.premio.nome}` : "";
    return `${n.numero === "!" ? "" : "Fase " + n.numero + ": "}${n.nome}${n.estado === "feito" ? "  (feita)" : ""}${premio}`;
  }

  function mudou() {
    tocar("clique");
    if (nivel === "mundo") musicaDoMundo(nos[i].id);
  }
  function entrar() {
    const n = nos[i];
    if (nivel === "mundo") {
      if (n.estado === "livre" || n.estado === "feito") { tocar("porta"); go("mapa", { nivel: "fases", mundo: n.id }); }
      else aviso(descricao(n));
    } else if (n.estado === "trancado") aviso(descricao(n));
    else { tocar("porta"); go("sala", entrarFase(n.fase)); }
  }
  function voltar() {
    if (nivel !== "fases") return;
    tocar("clique");
    go("mapa", { nivel: "mundo", sel: MUNDOS.findIndex((m) => m.id === mundo) });
  }
  function tocou(p) {
    if (time() - ultimoToque < 0.35) return;   // (o celular manda toque e clique juntos)
    ultimoToque = time();
    if (nivel === "fases" && p.x < 110 && p.y < 44) return voltar();
    const k = nos.findIndex((n) => Math.hypot(n.x - p.x, n.y - p.y) < n_toque(n));
    if (k < 0) return;
    if (k === i) entrar(); else { i = k; mudou(); }
  }
  const n_toque = (n) => n.raio + 12;
  onClick(() => tocou(mousePos()));
  onTouchStart((p) => tocou(p));
  onKeyPress("enter", entrar);

  // o cachorrinho
  const cao = add([sprite(jogo.personagem + "-anim"), scale(ANIM_CAO.escala * 0.8), anchor("bot"), pos(dog.x, dog.y - 8), z(20)]);

  add([z(1), {
    draw() {
      const sel = nos[i], estilo = ESTILOS[mundoNo(sel)];
      // fundo do mundo escolhido (escurecido)
      if (estilo) {
        const zoom = Math.max(LARGURA / 800, ALTURA / 450);
        drawSprite({ sprite: estilo.fundo, pos: vec2(0, -(450 * zoom - ALTURA) / 2), scale: vec2(zoom), opacity: 1 });
      }
      drawRect({ pos: vec2(0, 0), width: LARGURA, height: ALTURA, color: rgb(0, 0, 0), opacity: 0.55 });
      // caminho
      for (let k = 0; k < nos.length - 1; k++) {
        const a = nos[k], b = nos[k + 1], aberto = a.estado === "feito";
        drawLine({ p1: vec2(a.x, a.y), p2: vec2(b.x, b.y), width: 10, color: rgb(40, 32, 24), opacity: 0.9 });
        drawLine({ p1: vec2(a.x, a.y), p2: vec2(b.x, b.y), width: 4, color: aberto ? rgb(...DOURADO) : rgb(120, 110, 96), opacity: 0.95 });
      }
      // pontos
      nos.forEach((n, k) => {
        const trancado = n.estado === "trancado" || n.estado === "breve";
        const cor = n.estado === "feito" ? DOURADO : trancado ? CINZA : n.cor;
        const pulsa = k === i ? 4 + 3 * Math.sin(time() * 6) : 0;
        if (k === i) drawCircle({ pos: vec2(n.x, n.y), radius: n.raio + 7 + pulsa, color: rgb(255, 255, 255), opacity: 0.35 });
        drawCircle({ pos: vec2(n.x, n.y), radius: n.raio + 3, color: rgb(20, 20, 24) });
        drawCircle({ pos: vec2(n.x, n.y), radius: n.raio, color: rgb(...cor) });
        const marca = n.estado === "feito" ? "*" : trancado ? "?" : (nivel === "mundo" ? String(progressoMundo(n.id).feitas) : n.numero);
        drawText({ text: marca, size: n.raio * 1.1, pos: vec2(n.x, n.y), anchor: "center", color: rgb(255, 255, 255) });
        drawText({ text: n.nome, size: 12, pos: vec2(n.x, n.y + n.raio + 12), anchor: "center", color: rgb(255, 255, 255) });
      });
      // título e vidas
      drawText({ text: nivel === "mundo" ? "MAPA DO MUNDO" : (MUNDOS.find((m) => m.id === mundo).nome).toUpperCase(), size: 22, pos: vec2(LARGURA / 2, 24), anchor: "center", color: rgb(255, 235, 150) });
      drawText({ text: `Vidas: ${jogo.fases.vidas}   Moedas: ${jogo.moedas}`, size: 14, pos: vec2(LARGURA - 14, 54), anchor: "topright", color: rgb(255, 230, 120) });
      if (nivel === "fases") drawText({ text: "< Voltar", size: 14, pos: vec2(14, 14), color: rgb(255, 255, 255) });
      // faixa de baixo: o que é o ponto escolhido
      drawRect({ pos: vec2(0, ALTURA - 52), width: LARGURA, height: 52, color: rgb(0, 0, 0), opacity: 0.6 });
      drawText({ text: info.t > 0 ? info.texto : descricao(sel), size: 15, pos: vec2(LARGURA / 2, ALTURA - 34), anchor: "center", color: info.t > 0 ? rgb(255, 150, 120) : rgb(255, 255, 255) });
      drawText({ text: "Joystick escolhe  |  MORDE entra" + (nivel === "fases" ? "  |  X volta" : "") + "  |  ou toque no ponto", size: 11, pos: vec2(LARGURA / 2, ALTURA - 14), anchor: "center", color: rgb(200, 210, 225) });
    },
  }]);

  onUpdate(() => {
    const d = dt();
    if (pegou("dir")) { if (i < nos.length - 1) { i++; mudou(); } }
    if (pegou("esq")) { if (i > 0) { i--; mudou(); } }
    if (pegou("morder") || pegou("pulo")) entrar();
    if (pegou("agachar")) voltar();
    limparEntrada();
    info.t -= d;
    dog.x += (nos[i].x - dog.x) * Math.min(1, d * 8);
    dog.y += (nos[i].y - dog.y) * Math.min(1, d * 8);
    sacudir = Math.max(0, sacudir - d);
    cao.pos = vec2(dog.x + (sacudir > 0 ? Math.sin(time() * 60) * 3 : 0), dog.y - nos[i].raio - 2 - Math.abs(Math.sin(time() * 4)) * 4);
  });
});

// ---------- FASE COMPLETA ----------
scene("fase_fim", ({ id, primeira }) => {
  ui.emJogo = false;
  sessao.fase = null;
  limparEntrada();
  dica("");
  tocar("vitoria");
  const f = FASES.find((x) => x.id === id);
  const lista = fasesDoMundo(f.mundo), k = lista.indexOf(f);
  const mundoNovo = f.chefe && primeira ? MUNDOS[MUNDOS.findIndex((m) => m.id === f.mundo) + 1] : null;
  const estilo = ESTILOS[f.mundo];
  const linhas = [
    f.chefe ? "CHEFAO DERROTADO!" : "FASE COMPLETA!",
    f.nome,
    `Moedas: ${jogo.moedas}     Vidas: ${jogo.fases.vidas}`,
  ];
  if (primeira && f.premio && f.premio.poder) linhas.push(`PODER NOVO: ${f.premio.nome}!`);
  if (mundoNovo) linhas.push(`Novo mundo no mapa: ${mundoNovo.nome}`);
  let pronto = false;
  wait(1.2, () => { pronto = true; });
  add([z(1), {
    draw() {
      if (estilo) { const zoom = Math.max(LARGURA / 800, ALTURA / 450); drawSprite({ sprite: estilo.fundo, pos: vec2(0, -(450 * zoom - ALTURA) / 2), scale: vec2(zoom) }); }
      drawRect({ pos: vec2(0, 0), width: LARGURA, height: ALTURA, color: rgb(0, 0, 0), opacity: 0.6 });
      linhas.forEach((t, n) => drawText({ text: t, size: n === 0 ? 34 : n === 1 ? 20 : 16, pos: vec2(LARGURA / 2, 70 + n * 46 + (n > 1 ? 8 : 0)), anchor: "center",
        color: n === 0 ? rgb(...DOURADO) : t.startsWith("PODER") ? rgb(120, 255, 160) : rgb(255, 255, 255) }));
      if (pronto) drawText({ text: "Toque para continuar", size: 16, pos: vec2(LARGURA / 2, ALTURA - 40), anchor: "center", color: rgb(220, 220, 220), opacity: 0.6 + 0.4 * Math.sin(time() * 5) });
    },
  }]);
  let saiu = false;
  function seguir() {
    if (!pronto || saiu) return;   // (pronto só depois de 1,2 s: ignora o toque que terminou a fase)
    saiu = true;
    if (f.chefe) go("mapa", { nivel: "mundo", sel: Math.max(0, MUNDOS.findIndex((m) => m.id === f.mundo) + (mundoNovo ? 1 : 0)) });
    else go("mapa", { nivel: "fases", mundo: f.mundo, sel: Math.min(lista.length - 1, k + 1) });
  }
  onClick(seguir);
  onTouchStart(seguir);
  onKeyPress("enter", seguir);
  onUpdate(() => { if (pegou("morder") || pegou("pulo")) seguir(); limparEntrada(); });
});
