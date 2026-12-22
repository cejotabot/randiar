// O JOGADOR: o cachorro. Anda, pula, morde, usa os poderes e leva dano.
// Cada botão faz UMA coisa:
//   direcional = andar, mirar (cima/baixo) e entrar na casinha/loja (CIMA, perto dela)
//   pulo = pular (e pulo duplo, se tiver o poder)   morder = morder (segure e solte = super mordida)
//   dash = arrancada (só depois de ganhar o poder)   item = usa vacina, ração ou carne
// Poderes que ainda não foram ganhos simplesmente não funcionam.
import {
  T, VEL, FORCA_PULO, COYOTE, BUFFER_PULO, DASH_VEL, DASH_DUR, DASH_ESPERA, DESLIZE_VEL, DESLIZE_DUR,
  CAIXA_W, CAIXA_H, CAIXA_BAIXO, ANIM_CAO, ARTE_OLHA_ESQUERDA, FOME_POR_GOLPE, FOME_SUPER, SUPER_SEGURAR, DOENCA_DURACAO, DOENCAS,
  LARGURA, ALTURA, JEITOS, DIFICULDADES, BONUS_DANO_MUNDO, DANO_PISAO_CHEFAO, PISAO_ESPINHOS,
} from "./config.js";
import { jogo, usando, sessao, salvar, temMelhoria } from "./estado.js";
import { tocar } from "./sons.js";
import { SALAS } from "./mundo.js";
import { faseAtual, completarFase, perderVida } from "./fases.js";
import { aviso, dica, vibrar, ui } from "./interface.js";
import { toque, pegou, soltou } from "./entrada.js";
import { faiscas, poeira, efeito, numeroFlutuante } from "./efeitos.js";
import { ARTE } from "./arte.js";
import { chaoSob, naAreia, naAgua, AR_BASE, AR_FOLEGO, ventoAgora, ESTEIRA_VEL, MOLA_FORCA, GELO_ACEL, GELO_FREIO } from "./terreno.js";

export function criarJogador(ctx) {
  const { id, sala, entrada, grupos, marcas, W, H, largura, altura } = ctx;
  const nasc = acharEntrada();
  const jeito = JEITOS[jogo.personagem] || JEITOS.rottweiler; // o "jeito" de cada cachorro (veja config.js)

  const jogador = add([
    pos(nasc.x, nasc.y), anchor("center"), area({ shape: new Rect(vec2(0, 0), CAIXA_W, CAIXA_H) }), body(), z(12),
    "jogador", { dir: nasc.dir, pulos: 0 },
  ]);
  ctx.jogador = jogador;
  // O "corpo" (caixa que bate no chão) é separado do "visual" (o desenho, que balança ao andar).
  // A caixa é menor que o desenho: o rabo e as orelhas não contam.
  const kCao = ANIM_CAO.escala;
  const visualCao = jogador.add([
    sprite(jogo.personagem + "-anim"), scale(kCao), color(255, 255, 255), anchor("bot"), pos(0, CAIXA_H / 2), opacity(1), rotate(0),
  ]);
  // Folha 2 do cachorro (dash, escorregada, super mordida, comemorar...): só existe depois que o desenho chega (tools/processar_arte.py)
  const arte2 = ARTE[jogo.personagem + "_anim2"];
  const visualCao2 = arte2
    ? jogador.add([sprite("arte-" + jogo.personagem + "_anim2"), scale(ANIM_CAO.escala * 123 / arte2.alt), color(255, 255, 255), anchor("bot"), pos(0, CAIXA_H / 2), opacity(0), rotate(0)])
    : null;
  if (nasc.impulso) jogador.jump(nasc.impulso);

  // estado dos movimentos
  const p = {
    dashT: 0, dashEspera: 0, dashLivre: true,
    deslizaT: 0, agachado: false,
    pisaoEspera: 0, caindoT: 0, mordidaEspera: 0, mordidaT: 0, animMordidaT: 0, danoT: 0, segurando: 0,
    atordoado: 0, tempoPane: 3,
    coyote: 0, bufferPulo: 0, subindo: false, tempoNoAr: 0,
    empurrao: 0, invencivel: 0, caindo: false,
    combo: 0, comboT: 0, dashV: 0, ultimoChao: null, hist: [], histT: 0, gx: 0, ar: jogo.habilidades.folego ? AR_FOLEGO : AR_BASE, arDano: 0, agua: false, gelo: false, areia: false, molaT: 0,
    superT: 0, mordV: 0, mordVT: 0, festaT: 0, duploT: 0, desmaiado: false, // (só para escolher a animação da folha 2)   // combo de mordidas; direção vertical do dash no ar (-1 cima, 1 baixo)
  };
  ctx.saindo = ctx.saindo || false;
  p.invencivel = 1.2; // ao entrar na sala: um respiro (ninguém nasce já levando soco)

  // Descobre onde ele nasce: perto de "@", da casinha, ou da saída por onde chegou.
  function acharEntrada() {
    const meio = (g) => ((g.c0 + g.c1 + 1) / 2) * T;
    if (entrada === "@" && marcas["@"]) {
      return { x: marcas["@"].c * T + T / 2, y: (marcas["@"].l + 1) * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };
    }
    if (entrada === "R" && sessao.respawn && sessao.respawn.id === id) { // (preview) volta onde estava um instante antes de morrer
      return { x: sessao.respawn.x, y: sessao.respawn.y, dir: sessao.respawn.dir, impulso: 0 };
    }
    if (entrada === "H" && marcas.H) {
      return { x: marcas.H.c * T + T / 2 + 8, y: (marcas.H.l + 1) * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };
    }
    const g = grupos[entrada];
    if (g) {
      if (g.l0 === 0) return { x: meio(g), y: (g.l1 + 1) * T + 24, dir: 1, impulso: 0 };                          // veio por cima: cai
      if (g.l1 === H - 1) {                                                                                       // veio por baixo: nasce em pé ao lado do buraco
        const chao = (c) => ctx.solidoEm(c * T + T / 2, g.l0 * T + T / 2) && !ctx.solidoEm(c * T + T / 2, g.l0 * T - T / 2);
        if (chao(g.c0 - 1)) return { x: g.c0 * T - 18, y: g.l0 * T - CAIXA_H / 2 - 1, dir: -1, impulso: 0 };
        if (chao(g.c1 + 1)) return { x: (g.c1 + 1) * T + 18, y: g.l0 * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };
        return { x: meio(g), y: g.l0 * T - 24, dir: 1, impulso: 600 };                                            // sem chão ao lado: sobe pulando
      }
      if (g.c0 === 0) return { x: (g.c1 + 1) * T + 20, y: (g.l1 + 1) * T - CAIXA_H / 2 - 1, dir: 1, impulso: 0 };     // veio pela esquerda
      if (g.c1 === W - 1) return { x: g.c0 * T - 20, y: (g.l1 + 1) * T - CAIXA_H / 2 - 1, dir: -1, impulso: 0 };      // veio pela direita
    }
    return { x: T * 2, y: (H - 2) * T, dir: 1, impulso: 0 }; // não achou: perto do começo
  }

  const puloK = () => jeito.puloK * (usando("botinhas") ? 1.06 : 1) * (p.areia ? 0.8 : 1);
  let medalhaGasta = false; // Medalha Valente: a 1ª pancada de cada sala não machuca
  function hitbox(alt) {
    jogador.area.shape = new Rect(vec2(0, (CAIXA_H - alt) / 2), CAIXA_W, alt);
  }
  // tem espaço em cima para levantar?
  function tetoLivre() {
    const topo = jogador.pos.y - CAIXA_H / 2 + 2;
    return ![-12, 0, 12].some((dx) => ctx.solidoEm(jogador.pos.x + dx, topo));
  }

  jogador.onGround(() => {
    jogador.pulos = 0; p.dashLivre = true; p.subindo = false;
    if (p.tempoNoAr > 0.25) poeira(jogador.pos.x, jogador.pos.y + CAIXA_H / 2, 5); // pousou de longe
    if (p.tempoNoAr > 0.25) efeito("fx_poeira", jogador.pos.x, jogador.pos.y + CAIXA_H / 2 - 8, 64, 0.4);
    p.tempoNoAr = 0;
  });

  // 1 = parede à direita, -1 = à esquerda, 0 = nenhuma (para o pulo da parede)
  function paredeAoLado() {
    for (const lado of [1, -1]) {
      const x = jogador.pos.x + lado * (CAIXA_W / 2 + 4);
      if ([-12, 0, 12].some((dy) => ctx.solidoEm(x, jogador.pos.y + dy))) return lado;
    }
    return 0;
  }

  // ---------- PULAR ----------
  // devolve true se pulou
  function pular() {
    if (p.agachado && !tetoLivre()) return false;
    if (p.dashT > 0) return false; // durante o dash o pulo fica guardado (buffer)
    if (p.agua) { jogador.vel.y = -250; p.subindo = false; jogador.pulos = 1; tocar("pulo"); return true; } // braçada: dá para nadar para cima sempre
    if (jogador.isGrounded() || p.coyote > 0) {
      jogador.jump(FORCA_PULO * puloK());
      jogador.pulos = 1; p.coyote = 0; p.subindo = true;
      tocar("pulo");
      return true;
    }
    const lado = jogo.habilidades.paredeGarra ? paredeAoLado() : 0;
    if (lado) { // pulo da parede: pula para longe dela
      jogador.jump(FORCA_PULO * puloK());
      jogador.pulos = 1; p.subindo = true; p.empurrao = -lado * 340; jogador.dir = -lado;
      tocar("pulo");
      poeira(jogador.pos.x + lado * 10, jogador.pos.y, 5);
      return true;
    }
    if (jogo.habilidades.puloDuplo && jogador.pulos < 2) {
      jogador.jump(FORCA_PULO * puloK());
      jogador.pulos = 2; p.subindo = true;
      tocar("puloDuplo"); p.duploT = 0.3;
      faiscas(jogador.pos.x, jogador.pos.y + 14, [220, 240, 255], 5);
      poeira(jogador.pos.x, jogador.pos.y + CAIXA_H / 2, 8); // nuvenzinha sob as patas
      efeito("fx_nuvem_pulo", jogador.pos.x, jogador.pos.y + CAIXA_H / 2 - 4, 46, 0.4);
      return true;
    }
    return false;
  }

  // ---------- A MORDIDA ----------
  const danoMordida = () => jogo.forca + jeito.dano + (jogo.buffCarne > 0 ? 1 : 0);

  // Pausinha no impacto: o jogo "segura" por um instante quando a mordida acerta (sensação de força).
  let pausando = false;
  function pausinha(ms) {
    if (pausando || ui.menuAberto || ui.lojaAberta) return;
    pausando = true;
    get("*").forEach((o) => (o.paused = true));
    setTimeout(() => {
      pausando = false;
      if (ui.menuAberto || ui.lojaAberta) return; // o menu abriu no meio: ele cuida de descongelar
      try { get("*").forEach((o) => (o.paused = false)); } catch (e) { /* a sala já mudou */ }
    }, ms);
  }

  // dirV: -1 = para cima, 1 = para baixo, 0 = para frente
  function criarMordida(dirV, dano, w, h, alcance, ehSuper, ehCombo = false) {
    const offset = () => (dirV === -1 ? vec2(0, -alcance) : dirV === 1 ? vec2(0, alcance) : vec2(jogador.dir * alcance, 2));
    const g = add([
      pos(jogador.pos.add(offset())), anchor("center"), area({ shape: new Rect(vec2(0, 0), w, h) }), z(30), "golpe",
      {
        t: ehSuper ? 0.22 : 0.13,
      },
    ]);
    g.onUpdate(() => {
      g.pos = jogador.pos.add(offset());
      g.t -= dt();
      if (g.t <= 0) destroy(g);
    });
    const acertados = new Set(); // cada robô leva no máximo 1 dano por golpe
    g.onCollide("inimigo", (e) => {
      if (acertados.has(e) || e.escondido) return;
      acertados.add(e);
      numeroFlutuante(e.pos.x, e.pos.y - 20, dano, ehSuper ? [255, 230, 100] : ehCombo ? [255, 150, 90] : [255, 255, 255]);
      e.tomarDano(dano, ehSuper || ehCombo ? 2.5 : 1, ehSuper);
      if (ehSuper && e.exists() && e.atordoar) e.atordoar(2); // a super mordida deixa o robô tonto: dá tempo de morder mais
      jogo.fome = Math.min(100, jogo.fome + FOME_POR_GOLPE * jeito.fomeK);
      faiscas(e.pos.x, e.pos.y, [255, 255, 255], 5);
      efeito("faisca_acerto", e.pos.x, e.pos.y, ehSuper ? 70 : ehCombo ? 56 : 40, 0.2);
      if (ehCombo && !ehSuper) efeito("fx_combo", e.pos.x, e.pos.y, 80, 0.3);
      shake(ehSuper ? 5 : ehCombo ? 4 : 2);
      pausinha(ehSuper ? 90 : ehCombo ? 70 : 40);
      if (dirV === 1) quicar();   // mordida para baixo: quica no inimigo
    });
    g.onCollide("espinho", () => { if (dirV === 1) quicar(); });
    if (ehSuper) g.onCollide("rachada", (r) => quebrarParede(r));
    else g.onCollide("fraca", (r) => quebrarParede(r)); // bloco fraco: qualquer mordida quebra
  }
  // quicar depois de uma mordida para baixo
  function quicar() {
    jogador.jump(430);
    jogador.pulos = 1; p.subindo = false;
    p.dashLivre = true;
  }
  function quebrarParede(r) {
    if (!r.exists()) return;
    ctx.celulas[r.lin][r.col] = " ";
    jogo.quebradas.push(r.chave);
    faiscas(r.pos.x + T / 2, r.pos.y + T / 2, [180, 160, 140], 10);
    tocar("acerto");
    shake(5);
    destroy(r);
  }

  function morder() {
    if (p.mordidaEspera > 0 || p.atordoado > 0 || p.agachado || p.dashT > 0) return;
    const noAr = !jogador.isGrounded();
    let dirV = 0;
    if (toque.cima) { if (jogo.habilidades.mordidaCima) dirV = -1; }
    else if ((toque.baixo || toque.agachar) && noAr) { if (jogo.habilidades.mordidaBaixo) dirV = 1; }
    if (noAr && dirV === 0 && !jogo.habilidades.mordidaAr) return; // sem o poder, não morde no ar
    // combo: 3 mordidas seguidas; a 3ª é mais forte e empurra o robô longe
    p.combo = p.comboT > 0 ? p.combo + 1 : 1;
    const ehCombo = p.combo >= 3;
    ui.combo = p.combo;            // (o HUD mostra "COMBO x2", "COMBO x3")
    if (ehCombo) p.combo = 0;
    p.comboT = 0.7;
    p.mordidaEspera = 0.28 * jeito.espera * (temMelhoria("mordidaRapida") ? 0.85 : 1);
    p.mordidaT = 0.15; p.animMordidaT = 0.22;
    visualCao.play("mordida");
    if (!noAr && dirV === 0) p.empurrao = jogador.dir * 110; // um pulinho para frente na mordida
    tocar("mordida");
    const mais = ehCombo ? 1 : 0; // 3ª mordida: +1 de dano
    const al = jeito.alcance;
    if (ehCombo) { tocar("acerto"); p.empurrao = jogador.dir * 160; }
    if (dirV !== 0) { p.mordV = dirV; p.mordVT = 0.25; }
    efeito("fx_mordida", jogador.pos.x + jogador.dir * 32 * al, jogador.pos.y + dirV * 24, 38 * al, 0.16, jogador.dir < 0);
    if (dirV === 0) criarMordida(0, danoMordida() + mais, 40 * al, 30, 30 * al, false, ehCombo);
    else criarMordida(dirV, danoMordida() + mais, 30, 40 * al, 30 * al, false, ehCombo);
  }
  function superMordida() {
    jogo.fome -= FOME_SUPER;
    p.mordidaEspera = 0.5;
    p.mordidaT = 0.25; p.animMordidaT = 0.3; p.superT = 0.3;
    visualCao.play("mordida");
    tocar("superMordida");
    efeito("faisca_acerto", jogador.pos.x + jogador.dir * 50, jogador.pos.y, 90, 0.25);
    efeito("fx_super_mordida", jogador.pos.x + jogador.dir * 56, jogador.pos.y, 110, 0.35, jogador.dir < 0);
    shake(4);
    criarMordida(0, danoMordida() * (temMelhoria("superForte") ? 4 : 3), 90, 60, 54, true);
  }

  // ---------- DOENÇAS E ITENS ----------
  function adoecer(tipo) {
    if (jogo.doenca || jogo.dificuldade === "treino" || jogo.buffEscudo > 0) return;
    jogo.doenca = tipo; jogo.doencaT = DOENCA_DURACAO;
    aviso("Você ficou doente!", DOENCAS[tipo] + ". Use uma vacina (ITEM) ou descanse na casinha.", 4000);
  }
  function usarItem() {
    if (jogo.doenca && jogo.itens.vacina > 0) {
      jogo.itens.vacina--; jogo.doenca = null; jogo.doencaT = 0;
      tocar("cura"); aviso("Curado!"); return;
    }
    if (jogo.vida < jogo.vidaMax && jogo.itens.racao > 0) {
      jogo.itens.racao--; jogo.vida = Math.min(jogo.vidaMax, jogo.vida + 2);
      tocar("cura"); efeito("brilho_cura", jogador.pos.x, jogador.pos.y - 10, 56, 0.6); aviso("Ração!", "+2 de vida"); return;
    }
    if (jogo.itens.carne > 0 && jogo.buffCarne <= 0) {
      jogo.itens.carne--; jogo.buffCarne = 60;
      tocar("cura"); aviso("Carne!", "Mordida mais forte por 1 minuto"); return;
    }
    tocar("negado");
  }

  // ---------- DANO E MORTE ----------
  const bonusDano = () => BONUS_DANO_MUNDO[ctx.sala.regiao] || 0; // robôs batem mais forte nos mundos do fim
  // deX = de que lado veio o golpe (o cachorro é empurrado para o lado contrário)
  function machucar(dano = 1, deX = jogador.pos.x) {
    if (p.invencivel > 0 || p.dashT > 0 || ctx.saindo || jogo.buffEscudo > 0) return false;
    const dif = DIFICULDADES[jogo.dificuldade] || DIFICULDADES.normal;
    if (dif.danoMax <= 0) return false; // modo treino: ninguém machuca
    if (sessao.preview) return false;   // Sala de Testes: ninguém machuca
    if (usando("medalha") && !medalhaGasta) {
      medalhaGasta = true; p.invencivel = 1;
      tocar("negado"); faiscas(jogador.pos.x, jogador.pos.y, [255, 220, 90], 8); aviso("Medalha Valente!", "Essa pancada não doeu");
      return false;
    }
    dano = Math.min(dano + dif.danoExtra, dif.danoMax);
    p.invencivel = dif.invencivel;
    p.danoT = 0.3;
    jogo.vida -= dano;
    flashVermelho();
    tocar("dano");
    vibrar(80);
    shake(3);
    jogador.jump(250); p.subindo = false;
    p.empurrao = (Math.sign(jogador.pos.x - deX) || -jogador.dir) * 230;
    p.mordidaEspera = Math.max(p.mordidaEspera, 0.15);
    if (jogo.vida <= 0) desmaiar();
    return true;
  }
  // a tela fica vermelha por um instante
  function flashVermelho() {
    const f = add([rect(LARGURA, ALTURA), pos(0, 0), color(255, 0, 0), opacity(0.35), fixed(), z(150)]);
    f.onUpdate(() => { f.opacity -= dt() * 1.5; if (f.opacity <= 0) destroy(f); });
  }
  // (preview) em vez de morrer, volta para onde estava uns 1,5 s antes, com a vida cheia (o chefão mantém a vida dele)
  function reviverPreview() {
    if (ctx.saindo) return;
    ctx.saindo = true;
    const agora = time();
    const antigos = p.hist.filter((h) => agora - h.t >= 1.5);
    const ponto = antigos.length ? antigos[antigos.length - 1] : p.hist[0] || { x: jogador.pos.x, y: jogador.pos.y, dir: jogador.dir };
    const chefe = get("inimigo").find((e) => e.tipo === "chefe");
    sessao.respawn = { id, x: ponto.x, y: ponto.y, dir: ponto.dir, bossVida: chefe ? chefe.vida : 0 };
    jogo.vida = jogo.vidaMax; jogo.doenca = null; jogo.doencaT = 0;
    tocar("dano");
    aviso("Ops!", "Voltando um instante antes", 1200);
    wait(0.6, () => go("sala", { id, entrada: "R" }));
  }
  // zerou a vida: volta para a última casinha (ou o começo) com a vida cheia
  function desmaiar() {
    if (sessao.preview) return reviverPreview();
    if (ctx.saindo) return;
    ctx.saindo = true;
    jogo.vida = jogo.vidaMax;
    jogo.doenca = null; jogo.doencaT = 0;
    p.desmaiado = true;
    if (sessao.modo === "fases" && faseAtual()) return desmaiarNaFase();
    // 3 desmaios na mesma sala: o jogo dá uma ajudinha (escudo) na volta
    sessao.mortes[id] = (sessao.mortes[id] || 0) + 1;
    if (sessao.mortes[id] >= 3) { sessao.mortes[id] = 0; sessao.ajuda = true; }
    // sala de chefão ainda não vencido: a luta agora é longa, então volta para a porta da própria sala (sem perder moedas nem refazer o caminho)
    const luta = ctx.sala.chefe && !jogo.derrotados.includes(id);
    // modo normal: perde 1/4 das moedas; difícil: metade. Elas ficam numa sacola onde caiu (volte lá para pegar de volta)
    const parte = jogo.dificuldade === "dificil" ? 2 : jogo.dificuldade === "normal" ? 4 : 0;
    if (parte && jogo.moedas > 3 && !luta) {
      const perdeu = Math.floor(jogo.moedas / parte);
      const lugar = p.ultimoChao || { x: jogador.pos.x, y: jogador.pos.y };
      jogo.moedas -= perdeu;
      jogo.sacola = { sala: id, x: lugar.x, y: lugar.y + 4, moedas: perdeu };
    }
    salvar();
    const alvo = luta ? { id, entrada } : jogo.casinha ? { id: jogo.casinha.sala, entrada: "H" } : { id: "vila", entrada: "@" };
    aviso("Você desmaiou...", luta ? "Tente de novo o chefão!" : "Voltando para a casinha");
    wait(0.9, () => go("sala", alvo));
  }
  // modo Fases: perde 1 VIDA e recomeça a fase (da casinha, se descansou numa da fase). Acabaram as vidas: volta ao mapa.
  function desmaiarNaFase() {
    const f = faseAtual();
    tocar("dano");
    const acabou = perderVida();
    if (acabou) {
      aviso("Acabaram as vidas!", "Você volta ao mapa com 5 vidas novas", 2800);
      wait(1.6, () => { sessao.fase = null; go("mapa", { nivel: "fases", mundo: f.mundo }); });
      return;
    }
    aviso("Você desmaiou...", `Vidas: ${jogo.fases.vidas}`, 1800);
    const alvo = jogo.casinha && f.salas.includes(jogo.casinha.sala) ? { id: jogo.casinha.sala, entrada: "H" } : { id: f.inicio.sala, entrada: f.inicio.entrada };
    wait(1.0, () => go("sala", alvo));
  }
  // caiu num buraco ou na lava: perde 1 de vida e volta para a entrada da sala
  function cair() {
    if (p.caindo || ctx.saindo) return;
    if (sessao.preview) return reviverPreview();
    p.caindo = true;
    const dif = DIFICULDADES[jogo.dificuldade] || DIFICULDADES.normal;
    if (dif.danoMax > 0 && jogo.buffEscudo <= 0) jogo.vida -= 1; // treino e escudo protegem da queda também
    jogo.doenca = null; jogo.doencaT = 0; // (cair não pode virar ciclo de doença + lava)
    tocar("dano");
    vibrar(80);
    if (jogo.vida <= 0) { p.caindo = false; desmaiar(); return; }
    ctx.saindo = true;
    go("sala", { id, entrada });
  }

  // ---------- A CADA QUADRO ----------
  let perto = null;               // casinha ou loja ao alcance
  const cam = { x: 0, y: 0, frente: 0, foco: jogador.pos.y - 20 };
  const alvoY = () => (altura <= ALTURA ? altura - ALTURA / 2 : clamp(jogador.pos.y - 20, ALTURA / 2, altura - ALTURA / 2));
  const alvoX = () => clamp(jogador.pos.x + cam.frente, LARGURA / 2, Math.max(largura - LARGURA / 2, LARGURA / 2));
  cam.x = alvoX(); cam.y = alvoY();

  jogador.onUpdate(() => {
    const d = dt();

    // tempos correndo
    p.invencivel = Math.max(0, p.invencivel - d);
    p.dashEspera = Math.max(0, p.dashEspera - d);
    p.mordidaEspera = Math.max(0, p.mordidaEspera - d);
    p.pisaoEspera = Math.max(0, p.pisaoEspera - d);
    p.caindoT = jogador.vel.y > 90 ? 0.12 : Math.max(0, p.caindoT - d);   // estava caindo (o pisão confere isto, pois a colisão já freou o cachorro)
    p.mordidaT = Math.max(0, p.mordidaT - d);
    p.animMordidaT = Math.max(0, p.animMordidaT - d);
    p.danoT = Math.max(0, p.danoT - d);
    p.superT = Math.max(0, p.superT - d); p.mordVT = Math.max(0, p.mordVT - d);
    p.festaT = Math.max(0, p.festaT - d); p.duploT = Math.max(0, p.duploT - d);
    p.atordoado = Math.max(0, p.atordoado - d);
    p.bufferPulo = Math.max(0, p.bufferPulo - d);
    p.comboT = Math.max(0, p.comboT - d);
    ui.comboT = p.comboT;
    if (p.comboT <= 0) ui.combo = 0;
    if (jogo.buffCarne > 0) jogo.buffCarne = Math.max(0, jogo.buffCarne - d);
    if (jogo.buffEscudo > 0) {
      jogo.buffEscudo = Math.max(0, jogo.buffEscudo - d);
      p.bolhaT = (p.bolhaT || 0) - d;
      if (p.bolhaT <= 0) { p.bolhaT = 0.45; efeito("fx_escudo", jogador.pos.x, jogador.pos.y, 80, 0.5); } // bolha azul pulsando
    }
    if (jogo.buffIma > 0) {
      jogo.buffIma = Math.max(0, jogo.buffIma - d);
      p.imaT = (p.imaT || 0) - d;
      if (p.imaT <= 0) { p.imaT = 0.7; efeito("fx_ima", jogador.pos.x, jogador.pos.y - 6, 96, 0.6); } // ondas do ímã
    }
    if (jogo.doenca) {
      jogo.doencaT -= d;
      if (jogo.doencaT <= 0) { jogo.doenca = null; aviso("A doença passou."); }
      else if (jogo.doenca === "pane") {
        p.tempoPane -= d;
        if (p.tempoPane <= 0) { p.tempoPane = rand(2.5, 4); p.atordoado = 0.3; }
      }
    }

    const noChao = jogador.isGrounded();
    if (noChao) {
      p.dashLivre = true; p.coyote = COYOTE; p.tempoNoAr = 0;
      if (ctx.solidoEm(jogador.pos.x, jogador.pos.y + CAIXA_H / 2 + 4)) p.ultimoChao = { x: jogador.pos.x, y: jogador.pos.y }; // onde pisou por último (a sacola cai aí)
    }
    else {
      p.coyote = Math.max(0, p.coyote - d);
      p.tempoNoAr += d;
      // caiu da beirada sem pular: conta como se já tivesse usado o primeiro pulo
      if (jogador.pulos === 0 && p.coyote <= 0) jogador.pulos = 1;
    }

    // (preview) guarda onde o cachorro esteve pisando firme, para voltar um instante antes de morrer
    if (sessao.preview && noChao && !ctx.saindo) {
      p.histT -= d;
      if (p.histT <= 0) {
        p.histT = 0.25;
        p.hist.push({ x: jogador.pos.x, y: jogador.pos.y - 2, dir: jogador.dir, t: time() });
        while (p.hist.length && time() - p.hist[0].t > 6) p.hist.shift();
      }
    }

    // --- terreno sob os pés: gelo, esteira, mola, chão que cai, areia ---
    const sob = noChao ? chaoSob(ctx, jogador) : null;
    p.areia = naAreia(ctx, jogador);
    p.molaT = Math.max(0, p.molaT - d);
    if (sob && sob.ch === "f") { const q = ctx.quedas[`${sob.l},${sob.c}`]; if (q) q.pisar(); }
    if (sob && sob.ch === "m" && p.molaT <= 0 && p.dashT <= 0) {
      p.molaT = 0.35; jogador.jump(FORCA_PULO * MOLA_FORCA); jogador.pulos = 1; p.subindo = false; p.coyote = 0;
      const m = ctx.molas && ctx.molas[`${sob.l},${sob.c}`]; if (m) m.sobe = 1;
      tocar("puloDuplo"); efeito("fx_nuvem_pulo", jogador.pos.x, jogador.pos.y + CAIXA_H / 2 - 4, 46, 0.4);
    }
    if (noChao) p.gelo = !!(sob && sob.ch === "i");
    if (p.areia && jogador.vel.y > 70) jogador.vel.y = 70; // afunda devagar
    // água: flutua devagar, nada com PULA e gasta o fôlego (o poder Fôlego dura mais)
    p.agua = naAgua(ctx, jogador);
    const arMax = jogo.habilidades.folego ? AR_FOLEGO : AR_BASE;
    if (p.agua) {
      if (jogador.vel.y > 80) jogador.vel.y = 80;
      if (ctx.sala.corrente && p.dashT <= 0) jogador.move(ctx.sala.corrente, 0); // correnteza: empurra para um lado (valor negativo = esquerda)
      p.ar -= d;
      if (p.ar <= 0) { p.arDano -= d; if (p.arDano <= 0) { p.arDano = 1.2; machucar(1, jogador.pos.x); aviso("Sem ar!", "Saia da água para respirar", 1200); } }
    } else { p.ar = Math.min(arMax, p.ar + d * 8); p.arDano = 0; }
    ui.ar = p.agua || p.ar < arMax ? Math.max(0, p.ar) / arMax : -1; // -1 = não mostra a barra

    // --- o que o jogador quer fazer ---
    let esq = toque.esq, dir = toque.dir;
    if (jogo.doenca === "virus") [esq, dir] = [dir, esq]; // comandos invertidos
    let mov = (dir ? 1 : 0) - (esq ? 1 : 0);
    if (p.atordoado > 0) mov = 0;
    const fator = (jogo.doenca === "ferrugem" ? 0.6 : 1) * (p.areia ? 0.55 : 1) * (p.agua ? 0.7 : 1);
    const querBaixo = toque.baixo || toque.agachar;

    const apertouPulo = pegou("pulo");
    const soltouPulo = soltou("pulo");
    const apertouDash = pegou("dash");
    const apertouMorder = pegou("morder");
    const soltouMorder = soltou("morder");
    const apertouItem = pegou("item");
    const apertouCima = pegou("cima");

    // --- dash: arrancada rápida (invencível enquanto dura). Só depois de ganhar o poder ---
    if (apertouDash && jogo.habilidades.dash && p.dashEspera <= 0 && p.dashLivre && !p.agachado && p.atordoado <= 0) {
      p.dashT = DASH_DUR * (temMelhoria("dashLongo") ? 1.35 : 1); p.dashEspera = DASH_ESPERA;
      efeito("fx_dash", jogador.pos.x - jogador.dir * 26, jogador.pos.y, 64, 0.3, jogador.dir < 0);
      if (!noChao) p.dashLivre = false;
      if (mov !== 0) jogador.dir = mov;
      // no ar dá para fazer o dash para cima, para baixo ou na diagonal (segure CIMA/BAIXO)
      p.dashV = noChao ? 0 : toque.cima ? -1 : (toque.baixo || toque.agachar) ? 1 : 0;
      jogador.gravityScale = 0;
      p.empurrao = 0;
      tocar("dash");
    }
    if (p.dashT > 0) {
      p.dashT -= d;
      jogador.vel.y = 0;
      if (p.dashV !== 0) {
        const so = mov === 0 && !toque.esq && !toque.dir; // só vertical
        const k = so ? 1 : 0.707;                         // diagonal: mesma velocidade total
        jogador.move(so ? 0 : jogador.dir * DASH_VEL * k, p.dashV * DASH_VEL * k);
      } else jogador.move(jogador.dir * DASH_VEL, 0);
      if (p.dashT <= 0) jogador.gravityScale = 1;
      if (Math.floor(time() * 40) % 2 === 0) faiscas(jogador.pos.x - jogador.dir * 10, jogador.pos.y, [150, 200, 255], 1);
    } else if (jogador.gravityScale !== 1) {
      jogador.gravityScale = 1;
    }

    // --- escorregada: abaixa e desliza (passa por túneis de 1 quadradinho). Só com o poder ---
    if (!p.agachado && jogo.habilidades.escorregada && noChao && querBaixo && mov !== 0 && p.dashT <= 0 && p.atordoado <= 0) {
      p.agachado = true; p.deslizaT = DESLIZE_DUR;
      jogador.dir = mov;
      hitbox(CAIXA_BAIXO);
      tocar("deslizar");
      poeira(jogador.pos.x, jogador.pos.y + CAIXA_BAIXO / 2, 4);
      efeito("fx_poeira", jogador.pos.x - jogador.dir * 18, jogador.pos.y + CAIXA_BAIXO / 2 - 8, 56, 0.4);
    }
    if (p.agachado) {
      p.deslizaT -= d;
      if (p.deslizaT > 0) jogador.move(jogador.dir * DESLIZE_VEL, 0);
      else if (!tetoLivre()) { if (mov) jogador.dir = mov; jogador.move(jogador.dir * 110, 0); } // no túnel dá para voltar    // ainda no túnel: continua andando abaixado
      else if (!querBaixo || !noChao) { p.agachado = false; hitbox(CAIXA_H); }
      else jogador.move(mov * 90, 0);
    } else if (p.dashT <= 0) {
      const alvoV = mov * VEL * jeito.velK * (usando("bandana") ? 1.08 : 1) * fator;
      if (p.gelo) { // gelo: acelera e freia devagar (escorrega)
        const a = (mov !== 0 ? GELO_ACEL : GELO_FREIO) * d;
        p.gx += clamp(alvoV - p.gx, -a, a);
        jogador.move(p.gx, 0);
      } else { p.gx = alvoV; jogador.move(alvoV, 0); }
    }
    if (p.dashT > 0 || p.agachado) p.gx = 0;
    if (sob && (sob.ch === ">" || sob.ch === "<") && p.dashT <= 0) jogador.move((sob.ch === ">" ? 1 : -1) * ESTEIRA_VEL, 0); // esteira empurra
    // ímã do Garra-Guindaste: puxa o cachorro para o chefão (o dash escapa)
    if (ctx.puxa && ctx.puxa.t > 0) {
      ctx.puxa.t -= d;
      if (p.dashT <= 0) jogador.move((Math.abs(ctx.puxa.x - jogador.pos.x) < 8 ? 0 : Math.sign(ctx.puxa.x - jogador.pos.x)) * ctx.puxa.forca * (noChao ? 0.9 : 0.7), 0);
    }
    // vento: empurra mais no ar do que no chão
    if (ctx.vento) {
      const alto = !ctx.vento.altoAte || jogador.pos.y < ctx.vento.altoAte * T; // (altoAte: o vento só sopra nas linhas de cima da sala)
      const v = alto ? ventoAgora(ctx.vento, time()) : { f: 0, aviso: 0 };
      ctx.ventoAtual = v;
      if (v.f && p.dashT <= 0) jogador.move(v.f * (noChao ? 0.3 : 1), 0);
    }
    if (mov !== 0 && !p.agachado && p.dashT <= 0) jogador.dir = mov;

    // escorrega devagar na parede (Garras de parede: segure o direcional para a parede)
    if (jogo.habilidades.paredeGarra && !noChao && jogador.vel.y > 70 && mov !== 0 && mov === paredeAoLado() && p.dashT <= 0) jogador.vel.y = 70;

    // planar (Beagle): segurando PULA no ar, cai bem devagar
    if (jeito.planar && !noChao && toque.pulo && jogador.vel.y > 90 && p.dashT <= 0 && !p.agachado) jogador.vel.y = 90;

    // empurrão (do golpe que levou ou do pulinho da mordida): some rápido
    if (Math.abs(p.empurrao) > 8 && p.dashT <= 0) {
      jogador.move(p.empurrao, 0);
      p.empurrao *= Math.max(0, 1 - d * 9);
    } else p.empurrao = 0;

    // --- pular (o pulo apertado um pouquinho antes de pousar fica "guardado") ---
    if (apertouPulo && p.atordoado <= 0) p.bufferPulo = BUFFER_PULO;
    if (p.bufferPulo > 0 && p.atordoado <= 0) {
      if (p.agachado && tetoLivre()) { p.agachado = false; hitbox(CAIXA_H); }
      if (pular()) p.bufferPulo = 0;
    }
    // soltou o botão no meio do pulo: pula mais baixo
    if (soltouPulo && p.subindo && jogador.vel.y < -150) { jogador.vel.y *= 0.45; p.subindo = false; }
    if (jogador.vel.y >= 0) p.subindo = false;

    // --- morder (segurar e soltar = super mordida) ---
    if (apertouMorder && p.atordoado <= 0) { morder(); p.segurando = 0.001; }
    if (p.segurando > 0) {
      if (!toque.morder && !soltouMorder) p.segurando = 0; // pausou/perdeu o foco segurando
      if (toque.morder) p.segurando += d;
      if (soltouMorder) {
        if (p.segurando >= SUPER_SEGURAR * jeito.superK && jogo.habilidades.superMordida && jogo.fome >= FOME_SUPER && !p.agachado && p.mordidaEspera <= 0.3) superMordida();
        p.segurando = 0;
      }
    }

    // --- itens e interações ---
    if (apertouItem) usarItem();
    perto = null;
    for (const o of get("interagivel")) {
      if (Math.abs(o.cx - jogador.pos.x) < 46 && Math.abs(o.cy - jogador.pos.y) < 50) { perto = o; break; }
    }
    dica(perto ? perto.dica : "");
    ui.pertoCasinha = !!(perto && perto.nome === "casinha");
    if (apertouCima && perto && !ctx.saindo) perto.acao();

    // --- o desenho do cachorro ---
    visualCao.flipX = ARTE_OLHA_ESQUERDA ? jogador.dir > 0 : jogador.dir < 0;
    // escolhe a animação (os quadros vêm das folhas em assets/characters)
    let anim = "parado";
    if (p.danoT > 0) anim = "dano";
    else if (p.animMordidaT > 0) anim = "mordida";
    else if (p.agachado) anim = "agachar";
    else if (p.dashT > 0 || !noChao) anim = jogador.vel.y < 0 || p.dashT > 0 ? "pulo" : "queda";
    else if (mov !== 0) anim = "andar";
    if (visualCao.curAnim() !== anim) visualCao.play(anim);
    visualCao.pos.y = CAIXA_H / 2;
    // dash estica o desenho, escorregada achata
    visualCao.scale = vec2(kCao * (p.dashT > 0 ? 1.25 : 1), kCao * (p.agachado ? 0.85 : 1));
    visualCao.pos.x = p.mordidaT > 0 ? jogador.dir * 4 : 0; // se joga um pouco na mordida
    // cor: doente, forte (carne) ou carregando a super mordida
    let tinta = [255, 255, 255];
    if (jogo.doenca === "ferrugem") tinta = [210, 150, 100];
    else if (jogo.doenca === "pane") tinta = Math.floor(time() * 8) % 2 ? [255, 255, 120] : [255, 255, 255];
    else if (jogo.doenca === "virus") tinta = [140, 230, 140];
    else if (p.segurando > SUPER_SEGURAR * jeito.superK && jogo.habilidades.superMordida && jogo.fome >= FOME_SUPER) tinta = Math.floor(time() * 12) % 2 ? [255, 230, 100] : [255, 255, 255];
    else if (jogo.buffEscudo > 0) tinta = Math.floor(time() * 10) % 2 ? [150, 200, 255] : [255, 255, 255];
    else if (jogo.buffCarne > 0) tinta = [255, 200, 200];
    visualCao.color = rgb(...tinta);
    const piscando = p.invencivel > 0 && Math.floor(time() * 20) % 2;
    // folha 2: se o momento pede uma animação dela, mostra ela no lugar da folha normal
    let anim2 = null;
    if (visualCao2) {
      if (p.desmaiado) anim2 = "desmaiado";
      else if (p.superT > 0) anim2 = "super";
      else if (p.mordVT > 0) anim2 = p.mordV < 0 ? "cima" : "baixo";
      else if (p.dashT > 0) anim2 = "dash";
      else if (p.agachado) anim2 = "escorregada";
      else if (p.segurando > SUPER_SEGURAR * jeito.superK * 0.5 && jogo.habilidades.superMordida && jogo.fome >= FOME_SUPER) anim2 = "carregando";
      else if (p.duploT > 0) anim2 = "puloDuplo";
      else if (p.festaT > 0 && noChao && mov === 0) anim2 = "comemorar";
      if (anim2 && visualCao2.curAnim() !== anim2) visualCao2.play(anim2);
      visualCao2.flipX = visualCao.flipX;
      visualCao2.color = visualCao.color;
      visualCao2.opacity = anim2 ? (piscando ? 0.3 : 1) : 0;
    }
    visualCao.opacity = anim2 ? 0 : piscando ? 0.3 : 1; // pisca quando levou dano

    // --- câmera segue o jogador (olhando um pouco para frente), sem sair da sala ---
    cam.frente += ((p.agachado ? 0 : jogador.dir * 50) - cam.frente) * Math.min(1, d * 3);
    cam.x += (alvoX() - cam.x) * Math.min(1, d * 8);
    if (altura > ALTURA) { // só salas altas mexem a câmera na vertical (nas baixas ela fica parada)
      // pulinhos não mexem a câmera: ela só acompanha quando o cachorro pousa ou sai da "zona morta"
      const y = jogador.pos.y - 20;
      if (noChao) cam.foco = y;
      else if (y < cam.foco - 70) cam.foco = y + 70;
      else if (y > cam.foco + 70) cam.foco = y - 70;
      const caindoRapido = jogador.vel.y > 250;
      const alvo = clamp(cam.foco, ALTURA / 2, altura - ALTURA / 2);
      cam.y += (alvo - cam.y) * Math.min(1, d * (caindoRapido ? 12 : 6));
      cam.y = clamp(cam.y, jogador.pos.y - 130, jogador.pos.y + 130); // nunca perde o cachorro de vista
      cam.y = clamp(cam.y, ALTURA / 2, altura - ALTURA / 2);
    } else cam.y = alvoY();
    setCamPos(Math.round(cam.x), Math.round(cam.y));
    ctx.cam = cam;
    ctx.aoMoverCamera(cam);

    // onde estou no mundo (para o mapa)
    ui.posMundo = { x: sala.origem[0] + jogador.pos.x / T, y: sala.origem[1] + jogador.pos.y / T };

    // caiu da sala
    if (jogador.pos.y > altura + 120) cair();
  });

  // ---------- EVENTOS ----------
  jogador.onCollide("porta", (porta) => {
    if (ctx.saindo) return;
    if (sessao.modo === "fases") { // modo Fases: a saída da fase termina a fase; portas para fora da fase ficam fechadas
      const f = faseAtual();
      if (f && !f.chefe && f.fim.sala === id && f.fim.porta === porta.digito) {
        ctx.saindo = true;
        tocar("vitoria");
        const r = completarFase();
        aviso("Fase completa!", f.nome, 1800);
        wait(1.2, () => go("fase_fim", { id: f.id, primeira: r.primeira }));
        return;
      }
      if (f && !f.salas.includes(porta.destino.para)) {
        if (porta.pos.y >= (ctx.H - 1) * T) { cair(); return; }   // buraco-porta no chão (ex.: Trilha): é só um buraco, cair custa 1 coração
        if (time() - (p.portaFechadaT || -9) > 3) { p.portaFechadaT = time(); tocar("negado"); aviso("Por aqui não", f.chefe ? "Derrote o chefão para terminar a fase" : "Siga em frente até a bandeira", 2200); }
        return;
      }
    }
    ctx.saindo = true;
    tocar("porta");
    go("sala", { id: porta.destino.para, entrada: porta.destino.entrada });
  });
  // barreira rosa: diz qual chefão precisa cair para ela abrir (só o chefão da sala indicada vale, guardiões não)
  const NOME_MUNDO = { floresta: "Floresta", caverna: "Caverna", montanha: "Montanha", cidade: "Cidade", fabrica: "Fábrica", ferrovelho: "Ferro-velho", deserto: "Deserto", vulcao: "Vulcão", base: "Base", torre: "Torre", cripta: "Cripta" };
  let avisoBarreira = 0;
  jogador.onCollide("barreira", (b) => {
    if (time() - avisoBarreira < 3) return;
    avisoBarreira = time();
    tocar("negado");
    const alvo = ctx.sala.trancas && Object.values(ctx.sala.trancas).find((id) => !jogo.derrotados.includes(id));
    const sala = alvo && SALAS[alvo];
    aviso("Barreira fechada", sala ? `Vença o chefão: ${sala.nome} (${NOME_MUNDO[sala.regiao] || sala.regiao})${sala.dica ? ". " + sala.dica : ""}` : "Vença o chefão deste mundo para abrir", 3500);
  });
  jogador.onCollide("interruptor", (sw) => {
    if (sw.ligado) return;
    sw.ligado = true;
    tocar("poder"); shake(4);
    for (const g of ctx.portoes || []) { if (!g.exists()) continue; ctx.celulas[g.lin][g.col] = " "; faiscas(g.pos.x + T / 2, g.pos.y + T / 2, [190, 200, 220], 8); destroy(g); }
    aviso("Clique!", "Algo se abriu nesta sala", 2500);
  });
  // moedas em arco (guia dos pulos): vale 1; pegar todas dá um bônus e elas não voltam mais
  jogador.onCollide("moedafixa", (m) => {
    if (m.pega) return; m.pega = true;
    jogo.moedas += 1; jogo.coletados.push(`arcos:${id}:${m.idx}`);
    p.moedaSeq = time() - (p.moedaUlt || -9) < 0.7 ? Math.min(7, (p.moedaSeq || 0) + 1) : 0; p.moedaUlt = time();
    tocar("moeda", p.moedaSeq);
    faiscas(m.pos.x, m.pos.y, [255, 230, 90], 4);
    destroy(m);
    const a = ctx.arcos;
    if (a && ++a.pegos >= a.total) {
      jogo.coletados.push("arcos:" + id); jogo.moedas += 5;
      tocar("poder"); aviso("Arco perfeito!", "+5 moedas", 2500);
    }
  });
  jogador.onCollide("item", (it) => { p.festaT = 1.2; ctx.pegarItem(it); }); // pegou item: comemora
  jogador.onCollide("sacola", (s) => {
    jogo.moedas += s.moedas; jogo.sacola = null; destroy(s);
    tocar("moeda"); aviso("Moedas de volta!", "+" + s.moedas);
  });
  jogador.onCollide("moeda", (m) => {
    jogo.moedas += m.valor;
    // várias moedas seguidas: o som vai ficando mais agudo (até 8 degraus), como no Mario
    p.moedaSeq = time() - (p.moedaUlt || -9) < 0.7 ? Math.min(7, (p.moedaSeq || 0) + 1) : 0; p.moedaUlt = time();
    tocar("moeda", p.moedaSeq);
    destroy(m);
  });
  jogador.onCollide("coracao", (c) => {
    destroy(c);
    if (jogo.vida < jogo.vidaMax) { jogo.vida++; tocar("cura"); efeito("brilho_cura", jogador.pos.x, jogador.pos.y - 10, 48, 0.5); }
    else tocar("moeda");
  });
  // (onCollideUpdate: se continuar encostado quando a invencibilidade acabar, leva dano de novo)
  // pular em cima do robô (caindo, com os pés acima do meio dele): ele leva 1 de dano e o cachorro quica, como no Mario
  jogador.onCollideUpdate("inimigo", (e) => {
    if (e.escondido) return;
    const pes = jogador.pos.y + CAIXA_H / 2, topo = e.pos.y - (e.alturaCaixa || 40) / 2;
    if (p.caindoT > 0 && pes < topo + 18 && e.tipo !== "espinho" && !e.semPisao && p.pisaoEspera <= 0) {
      p.pisaoEspera = 0.15;
      if (e.tipo === "chefe") { // chefão: pisar bate pouco, e pisar demais faz ele levantar espinhos nas costas (aí pisar machuca)
        if (e.espinhosT > 0) { // espinhos! o cachorro quica machucado
          jogador.jump(420); jogador.pulos = 1; p.subindo = false;
          machucar(1, e.pos.x);
          numeroFlutuante(e.pos.x, topo - 10, "ESPINHOS!", [255, 90, 90]);
          return;
        }
        e.pisoes = time() - e.ultimoPisao < PISAO_ESPINHOS.janela ? e.pisoes + 1 : 1; e.ultimoPisao = time();
        if (e.pisoes >= PISAO_ESPINHOS.pisoes) { e.espinhosT = PISAO_ESPINHOS.duracao; e.pisoes = 0; tocar("negado"); aviso("Espinhos nas costas!", "Morda em vez de pular em cima", 1800); }
        p.invencivel = Math.max(p.invencivel, 0.3);
        e.tomarDano(DANO_PISAO_CHEFAO, 1.5, false, true);
        jogador.jump(400); jogador.pulos = 1; p.subindo = false; p.dashLivre = true;
        pausinha(40); shake(2);
        if (e.exists()) numeroFlutuante(e.pos.x, topo - 10, "PISÃO!", [255, 230, 120]);
        return;
      }
      p.invencivel = Math.max(p.invencivel, 0.3);
      e.tomarDano(1, 1.5);
      jogador.jump(400); jogador.pulos = 1; p.subindo = false; p.dashLivre = true;
      pausinha(40); shake(2);
      faiscas(e.pos.x, topo, [255, 255, 255], 6);
      if (e.exists()) numeroFlutuante(e.pos.x, topo - 10, "PISÃO!", [255, 230, 120]);
      return;
    }
    machucar(e.dano + (e.elite ? 0 : bonusDano()), e.pos.x); // (elite já bate com 2: não soma o bônus do mundo, senão seriam 3 corações)
  });
  jogador.onCollide("gosma", () => adoecer("ferrugem")); // poça de gosma do robô sujão
  jogador.onCollideUpdate("espinho", () => machucar(1, jogador.pos.x - jogador.dir));
  jogador.onCollideUpdate("espinho_r", (e) => { if (e.ativo) machucar(1, jogador.pos.x - jogador.dir); }); // espinho com ritmo: só machuca ligado
  jogador.onCollide("bala", (b) => { destroy(b); if (machucar(b.dano + bonusDano(), b.pos.x) && Math.random() < b.chance) adoecer(b.doenca); });
  jogador.onCollide("soco", (s) => { if (machucar(s.dano + bonusDano(), s.pos.x) && Math.random() < s.chance) adoecer(s.doenca); });
  jogador.onCollide("onda", (o) => { destroy(o); machucar(1 + bonusDano(), o.pos.x); });
  jogador.onCollide("lava", () => cair());

  return jogador;
}
