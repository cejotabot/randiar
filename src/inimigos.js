// ROBÔS INIMIGOS: sentinela, soldado, bruto, o chefão e os novos (drone, torreta, rolo, escudo, escavador, sujão).
// Todos andam de um lado pro outro. Quando um sentinela vê o jogador, ele dá o alarme e
// todos os robôs da sala correm atrás do jogador por uns segundos.
// O "corpo" (que bate nas coisas) é separado do "visual" (o desenho, que balança).
import { ROBOS, CHEFES, ESCALA_MUNDO, ELITE, CORACAO_DROP, GOLPES_NOVOS, AVISO_GOLPE_NOVO, PISAO_ESPINHOS, LARGURA, T } from "./config.js";
import { ARTE } from "./arte.js";
import { jogo, sessao, salvar } from "./estado.js";
import { SALAS } from "./mundo.js";
import { faseAtual, completarFase } from "./fases.js";
import { tocar } from "./sons.js";
import { aviso } from "./interface.js";
import { faiscas, animar, efeito, numeroFlutuante } from "./efeitos.js";
import { soltarMoedas, soltarCoracao, criarItem } from "./objetos.js";

export function criarInimigo(ctx, tipo, x, yChao, variante) {
  // chefão: junta o básico (ROBOS.chefe) com o que é só dele (CHEFES)
  let cfg = tipo === "chefe" ? { ...ROBOS.chefe, ...(CHEFES[variante] || CHEFES.bruto) } : ROBOS[tipo];
  if (tipo !== "chefe") { // robôs comuns: mais vida a cada mundo; elite (variante "elite") = dourado, forte e com coroa
    const esc = tipo === "bruto" ? Math.min(ESCALA_MUNDO[ctx.sala.regiao] || 1, 2) : (ESCALA_MUNDO[ctx.sala.regiao] || 1);
    cfg = { ...cfg, vida: Math.max(cfg.vida, Math.round(cfg.vida * esc)) };
    if (variante === "elite") {
      cfg = { ...cfg, elite: true, vida: Math.round(cfg.vida * ELITE.vida), dano: Math.max(cfg.dano, ELITE.dano), vel: cfg.vel * ELITE.vel,
        alt: Math.round(cfg.alt * ELITE.tamanho), caixa: cfg.caixa.map((v) => Math.round(v * ELITE.tamanho)), moedas: cfg.moedas * ELITE.moedas, coracao: Math.max(cfg.coracao, ELITE.coracao), cor: ELITE.cor };
    }
  }
  let AT = (tipo === "chefe" && cfg.ataques) ? { ...cfg.ataques } : {};
  const [cw, ch] = cfg.caixa;
  // Se já existe a folha de animação nova deste robô (assets/arte/<nome>_anim.png), usa ela; senão, o desenho parado de sempre.
  const nomeFolha = cfg.folha || tipo + "_anim";
  const arte = ARTE[nomeFolha];
  const k = arte ? cfg.alt / arte.alt : cfg.alt / 128;
  const e = add([
    pos(x, yChao - ch / 2 - 1), anchor("center"), area({ shape: new Rect(vec2(0, 0), cw, ch) }), body(),
    "inimigo",
    {
      tipo, alturaCaixa: ch, dir: 1, x0: x, vida: cfg.vida, vidaMax: cfg.vida, dano: cfg.dano, alerta: 0,
      tiro: 1.5, pulo: rand(0.5, 2), soco: 0, esperaSoco: 1, punho: null, empurrao: 0, tonto: 0, seguidos: 0, ultimoGolpe: -9,
      golpeT: 0, atqT: 0, blocT: 0,   // tempos só para escolher a animação (levou golpe / está atacando / bloqueou)
      // robôs novos
      y0: 0, olhar: 1, viraT: 0, gosmaT: 2, rolando: 0, preparo: 0, descanso: 0, dirRolo: 1,
      escondido: tipo === "escavador", surgirT: 0,
      // só do chefão
      invul: 0, fase2: false, fase3: false, ativo: false, tiroChefe: 3, salto: 4, noAr: false, noArDesde: 0,
      cargaT: 0, cargaCD: 4, dirCarga: 1, bombaT: 3, invocaT: 5, assinT: 4.5, puxando: 0, mergulho: null, pisoes: 0, ultimoPisao: -9, espinhosT: 0,
      // robôs novos: grilo (pulaFase 0 anda, 1 agacha, 2 no ar, 3 cansado), lançador, bobina, sucateiro
      elite: !!cfg.elite, segundoPulo: false,
      pulaT: rand(1, 2.5), pulaFase: 0, dirSalto: 1, lancaT: rand(1, 2.2), raioT: rand(1.2, 2.4), pneuT: rand(1, 2.4),
      // barrinha de vida (só para quem aguenta mais de 1 golpe e já levou dano)
      draw() {
        if (cfg.elite) { // aura e coroinha dourada: este robô é de elite
          const y = -ch / 2 - 22;
          if (ARTE.fx_aura) drawSprite({ sprite: "arte-fx_aura", pos: vec2(0, ch / 2 - 2), anchor: "bot", width: cw * 1.9, height: ch * 1.15, opacity: 0.35 + 0.15 * Math.sin(time() * 5) });
          if (ARTE.fx_coroa) drawSprite({ sprite: "arte-fx_coroa", pos: vec2(0, y + 4), anchor: "center", width: 24, height: 19 });
          else drawPolygon({ pts: [vec2(-8, y + 8), vec2(-8, y), vec2(-4, y + 4), vec2(0, y - 2), vec2(4, y + 4), vec2(8, y), vec2(8, y + 8)], color: rgb(255, 215, 60) });
        }
        if (this.puxando > 0) for (let i = 0; i < 3; i++) { const r = 150 - ((time() * 150 + i * 50) % 150); drawCircle({ pos: vec2(0, 0), radius: r, fill: false, outline: { width: 3, color: rgb(120, 180, 255) }, opacity: 0.55 * (1 - r / 150) }); } // ímã
        if (this.espinhosT > 0) { // espinhos nas costas (o cachorro pisou demais): pisar agora machuca
          const topo = -ch / 2, pisca = this.espinhosT < 0.8 && Math.floor(time() * 12) % 2;
          for (let i = 0; i < 6; i++) {
            const bx = -cw / 2 + ((i + 0.5) * cw) / 6;
            drawTriangle({ p1: vec2(bx - 7, topo + 2), p2: vec2(bx, topo - 18), p3: vec2(bx + 7, topo + 2), color: pisca ? rgb(255, 255, 255) : rgb(235, 60, 60), outline: { width: 2, color: rgb(70, 10, 10) } });
          }
        }
        if (this.vidaMax > 1 && this.vida < this.vidaMax && tipo !== "chefe") {
          drawRect({ pos: vec2(-20, -ch / 2 - 14), width: 40, height: 4, color: rgb(40, 0, 0) });
          drawRect({ pos: vec2(-20, -ch / 2 - 14), width: (40 * this.vida) / this.vidaMax, height: 4, color: rgb(230, 50, 50) });
        }
      },
    },
  ]);
  let corBase = rgb(...(cfg.elite ? cfg.cor : arte ? [255, 255, 255] : cfg.cor || [255, 255, 255])); // cor normal do desenho (muda quando o chefão fica furioso)
  const visual = e.add([sprite(arte ? "arte-" + nomeFolha : "robo-" + (cfg.imagem || tipo)), scale(k), color(corBase), anchor("bot"), pos(0, ch / 2), rotate(0), opacity(1)]);
  if (arte) visual.play("parado");
  // poses do GOLPE DE ASSINATURA do chefão (4 quadros: prepara, golpe, continua, recupera): trocam o desenho normal durante o golpe
  const nomeGolpe = tipo === "chefe" ? nomeFolha.replace(/^chefe_/, "chefe_golpe_").replace(/_anim$/, "") : null;
  const visualG = nomeGolpe && ARTE[nomeGolpe]
    ? e.add([sprite("arte-" + nomeGolpe), scale(cfg.alt / ARTE[nomeGolpe].alt), color(255, 255, 255), anchor("bot"), pos(0, ch / 2), opacity(0)]) : null;
  let golpeVis = false;
  if (tipo === "drone" || tipo === "peixe") { e.gravityScale = 0; e.y0 = e.pos.y; }   // o drone voa; o peixe-robô nada
  if (tipo === "escavador") visual.opacity = 0;                     // começa enterrado
  if (tipo === "chefe" && cfg.voa) { e.gravityScale = 0; e.pos.y -= cfg.voa; e.y0 = e.pos.y; } // chefão voador

  // levar um golpe do jogador
  // fica tonto (sem andar nem atacar) por alguns segundos — a super mordida faz isso
  e.atordoar = (seg) => {
    if (tipo === "chefe") seg *= 0.4; // o chefão só fica tonto por um instante
    if (e.tonto <= 0 && seg > 0.5) efeito("fx_tonto", e.pos.x, e.pos.y - cfg.alt / 2 - 6, 34, Math.min(seg, 1.2), false, 4); // estrelinhas
    e.tonto = Math.max(e.tonto, seg);
    if (e.punho) { destroy(e.punho); e.punho = null; }
    e.soco = 0;
  };
  // empurroK = força do empurrão (a 3ª mordida e a super mordida empurram mais)
  // ehSuper = foi a super mordida (o escudo não aguenta)
  e.tomarDano = (dano = 1, empurroK = 1, ehSuper = false, pisao = false) => {
    if (e.vida <= 0 || e.invul > 0 || e.escondido) return; // (já morreu: não conta de novo) o chefão tem um respiro entre os golpes; o escavador enterrado não leva golpe
    // robô-escudo: de frente a mordida não pega (ataque por trás, com o dash, ou use a super mordida)
    if (tipo === "escudo" && !ehSuper && Math.sign(ctx.jogador.pos.x - e.pos.x) === e.olhar) {
      tocar("negado");
      faiscas(e.pos.x + e.olhar * 16, e.pos.y, [200, 220, 255], 6);
      numeroFlutuante(e.pos.x, e.pos.y - ch / 2 - 10, "BLOQ", [180, 200, 255]);
      e.empurrao = -e.olhar * 60;
      e.blocT = 0.3;
      return;
    }
    e.golpeT = 0.25;
    // 3 golpes seguidos (em menos de 1,5 s) deixam o robô tonto por um instante
    if (!pisao) e.seguidos = time() - e.ultimoGolpe < 1.5 ? e.seguidos + 1 : 1;
    e.ultimoGolpe = time();
    if (e.seguidos >= 3 && e.vida - dano > 0) { e.seguidos = 0; e.atordoar(1.2); }
    if (tipo === "chefe") e.invul = 0.2;
    // contra-ataque: morder na hora em que o bruto/chefão puxa o braço para socar deixa ele tonto
    if (e.soco > 0 && (tipo === "bruto" || tipo === "chefe")) {
      e.atordoar(2.2);
      numeroFlutuante(e.pos.x, e.pos.y - ch / 2 - 18, "CONTRA!", [120, 255, 160]);
      shake(5);
    }
    e.vida -= dano;
    tocar("acerto");
    visual.color = rgb(255, 90, 90); // pisca em vermelho
    wait(0.12, () => visual.exists() && (visual.color = corBase));
    // empurrãozinho para longe do jogador (o bruto e o chefão quase não saem do lugar)
    const lado = Math.sign(e.pos.x - ctx.jogador.pos.x) || 1;
    e.empurrao = lado * (tipo === "chefe" ? 30 : tipo === "bruto" ? 90 : 200) * empurroK;
    try { // (um erro na fúria não pode deixar o chefão preso sem vida e sem cair)
      if (tipo === "chefe" && !e.fase2 && e.vida > 0 && e.vida <= e.vidaMax / 2) furia();
      else if (tipo === "chefe" && e.fase2 && !e.fase3 && !cfg.mini && e.vida > 0 && e.vida <= e.vidaMax / 3) frenesi();
    } catch (erro) { console.error(erro); }
    if (e.vida <= 0) {
      // chefão: a vitória é guardada ANTES de qualquer efeito, para nada impedir a barreira de abrir
      if (tipo === "chefe" && !jogo.derrotados.includes(ctx.id)) { jogo.derrotados.push(ctx.id); salvar(); }
      try { // (se algum efeito der erro - por exemplo um desenho que ainda não chegou no celular - o chefão cai e a barreira abre do mesmo jeito)
      soltarMoedas(ctx, e.pos.x, e.pos.y, cfg.moedas);
      if (Math.random() < cfg.coracao * CORACAO_DROP) soltarCoracao(ctx, e.pos.x, e.pos.y);
      faiscas(e.pos.x, e.pos.y, [255, 170, 60], 14);
      efeito("explosao_robo", e.pos.x, e.pos.y, tipo === "chefe" ? 160 : tipo === "bruto" ? 90 : 60, 0.45);
      tocar("inimigoMorre");
      if (e.punho) destroy(e.punho);
      if (arte) { // animação de morrer: um "fantasma" do robô toca a animação e some
        const f = add([sprite("arte-" + nomeFolha), scale(vec2(k * (visual.flipX ? -1 : 1), k)), pos(e.pos.x, e.pos.y + ch / 2), anchor("bot"), opacity(1), z(10)]);
        f.play("morrer");
        wait(tipo === "chefe" ? 1.4 : 0.9, () => f.exists() && destroy(f));
      }
      } catch (erro) { console.error(erro); }
      if (e.exists()) destroy(e);
      if (tipo === "chefe") venceu();
    }
  };

  // ---- coisas só do chefão ----
  // metade da vida: fica furioso (mais rápido), chama 2 sentinelas
  function furia() {
    e.fase2 = true;
    corBase = rgb(255, 120, 120);
    visual.color = corBase;
    tocar("chefe");
    const lado = (dx) => clamp(e.pos.x + dx, 64, ctx.largura - 64); // não nasce dentro da parede
    const ajuda = cfg.furiaInvoca || "sentinela", yC = (ctx.H - 1) * T;
    criarInimigo(ctx, ajuda, lado(-120), yC).alerta = 8;
    criarInimigo(ctx, ajuda, lado(120), yC).alerta = 8;
    // golpe novo na fase furiosa (só quem ainda não tinha): carga em quem anda; chuva de bombas em quem voa
    if (!AT.carga && !cfg.voa && !cfg.parar && cfg.vel > 0) { AT.carga = { cada: [99, 5.5], vel: 270, dur: 0.6 }; e.cargaCD = 2; }
    else if (!AT.bombas) { AT.bombas = { chuva: true, qtd: 3, cada: [99, 5], espaco: 70 }; e.bombaT = 2.5; }
    aprender("furia");
    shake(10);
    aviso("O chefão ficou furioso!", "Ele aprendeu um golpe novo!", 2800);
  }
  // 3ª fase (último terço da vida): FRENESI. Mais rápido, golpes mais seguidos, tiros em leque dobrado e uma onda de choque na entrada
  function frenesi() {
    e.fase3 = true;
    corBase = rgb(255, 70, 70);
    visual.color = corBase;
    tocar("chefe"); shake(12);
    e.invul = 0.8;
    aviso("FRENESI!", "Ele está no limite: golpes bem mais rápidos", 2500);
    if (!cfg.voa && e.isGrounded()) { e.jump(420); e.noAr = true; e.noArDesde = time(); }
    aprender("frenesi");
  }
  // golpes novos da tabela GOLPES_NOVOS (config.js): o 1º só vem depois de uns segundos, para dar tempo de ler o aviso
  function aprender(fase) {
    if (cfg.mini) return;
    for (const g of (GOLPES_NOVOS[variante] || {})[fase] || []) {
      if (!AT[g]) AT[g] = { cada: [99, g === "colunas" ? 6 : 5.5] };
      e[g + "T"] = fase === "furia" ? 3 : 2;
    }
  }
  // desenho de efeito pronto (ARTE.fx_<nome>) se já foi entregue; senão a forma simples que vem em `forma`
  // tiro com o desenho novo (assets/novos/cenario/cen_tiro_*.png): o rastro fica atrás; a caixa de acerto é só a cápsula. Sem o desenho, usa a forma antiga.
  function nomeDoTiro(cor) {
    const [r, g, b] = cor;
    if (b > r && b >= g) return "tiro_azul";
    if (g > r && g > b) return "tiro_verde";
    return r > 200 && g > 150 ? "tiro_laranja" : "tiro_chefe";
  }
  function tiroComp(nome, larg, hitW, hitH, dir, forma) {
    const a = ARTE["cen_" + nome];
    if (!a) return forma;
    const alt = (larg * a.h) / a.w;
    return [area({ shape: new Rect(vec2(-hitW / 2, -hitH / 2), hitW, hitH) }), { draw() { drawSprite({ sprite: "arte-cen_" + nome, pos: vec2(-dir * larg * 0.2, 0), anchor: "center", width: larg, height: alt, flipX: dir < 0 }); } }];
  }
  function fxComp(nome, tam, forma) {
    const a = ARTE["fx_" + nome];
    return a ? [sprite("arte-fx_" + nome), scale(tam / Math.max(a.w, a.h)), anchor("center")] : forma;
  }
  // MARCA no chão (usada pelas colunas dos chefões e pelo raio da bobina): enche de vermelho até o quadro exato do golpe.
  // `seguir()` diz onde ela fica; acompanha só a 1ª metade do aviso e trava na 2ª.
  function criarMarca(yC, seg, seguir, alt = 96, cor = [255, 70, 50]) {
    const inicio = time();
    const m = add([pos(seguir(), yC), z(8), {
      inicio,
      draw() {
        const f = Math.min(1, (time() - this.inicio) / seg);
        if (ARTE.fx_marca) drawSprite({ sprite: "arte-fx_marca", pos: vec2(0, -3), anchor: "center", width: 60, height: 30, opacity: 0.45 + 0.5 * f });
        drawRect({ pos: vec2(-18, -alt), width: 36, height: alt, fill: false, outline: { width: 2, color: rgb(...cor) }, opacity: 0.5 });
        drawRect({ pos: vec2(-18, -alt * f), width: 36, height: alt * f, color: rgb(...cor), opacity: 0.25 + 0.35 * f });
      },
    }]);
    m.onUpdate(() => {
      if (!e.exists() || ctx.saindo) return destroy(m);
      if (time() - inicio < seg / 2) m.pos.x = seguir();
    });
    return m;
  }
  // o pilar (ou raio) que sai no lugar da marca: fere por 0,4 s
  function soltarPilar(m, yC, alt = 96, cor = [255, 120, 60], fx = "pilar") {
    const x = m.pos.x; destroy(m);
    const p = add([...fxComp(fx, alt, [rect(36, alt), color(...cor), opacity(0.9)]), pos(x, yC), anchor("bot"), area({ shape: new Rect(vec2(0, -alt / 2), 36, alt) }), z(8), "bala", { dano: 1, doenca: "pane", chance: 0 }]);
    faiscas(x, yC - 8, cor, 6);
    efeito(fx === "raio" ? "fx_choque" : "fx_impacto", x, yC - 14, fx === "raio" ? 64 : 72, 0.35);
    wait(0.4, () => p.exists() && destroy(p));
  }
  // COLUNAS: marcas no chão seguem o cachorro na 1ª metade do aviso, travam na 2ª e viram pilares no quadro exato do golpe
  function colunas() {
    if (e.avisando) return;
    const yC = (ctx.H - 1) * T, seg = AVISO_GOLPE_NOVO;
    const offs = e.fase3 ? [-150, -50, 50, 150] : [-100, 0, 100];
    const marcas = offs.map((off) => criarMarca(yC, seg, () => clamp(ctx.jogador.pos.x + off, 40, ctx.largura - 40)));
    avisar(() => {
      if (ctx.saindo) return;
      tocar("onda"); shake(5);
      for (const m of marcas) soltarPilar(m, yC);
    }, seg);
    e.golpeNovo = "colunas";
  }
  // ---------- ROBÔS NOVOS ----------
  // BOBINA (Cidade): marca o chão onde o cachorro está e, 0,7 s depois, cai um raio ali
  function raioDaBobina() {
    if (e.avisando) return;
    const yC = e.pos.y + ch / 2, seg = 0.7;
    const marcas = (cfg.elite ? [-100, 0, 100] : [0]).map((off) => criarMarca(yC, seg, () => clamp(ctx.jogador.pos.x + off, 40, ctx.largura - 40), 90, [110, 190, 255])); // elite: 3 raios
    avisar(() => { if (ctx.saindo) return marcas.forEach((m) => destroy(m)); tocar("onda"); marcas.forEach((m) => soltarPilar(m, yC, 90, [140, 210, 255], "raio")); }, seg);
  }
  // LANÇADOR (Montanha): pedra em arco que cai onde o cachorro estava quando ela saiu (dá para andar para o lado)
  function jogarPedra() {
    const j = ctx.jogador, d = Math.sign(j.pos.x - e.pos.x) || e.dir, voo = 0.91;
    const vx0 = clamp((j.pos.x - e.pos.x) / voo, -300, 300), nasceu = time();
    for (const mult of cfg.elite ? [0.65, 1, 1.35] : [1]) { // elite: 3 pedras, uma curta, uma certeira, uma longa
    const vx = vx0 * mult;
    const b = add([...fxComp("pedra", 22, [circle(9), color(150, 150, 160), outline(2, rgb(50, 50, 60))]), pos(e.pos.x + d * 14, e.pos.y - ch / 2), anchor("center"), area({ shape: new Rect(vec2(0, 0), 16, 16) }), "bala", { dano: 1, doenca: "pane", chance: 0, vy: -420 }]);
    tocar("tiro");
    b.onUpdate(() => {
      b.vy += 920 * dt(); b.pos.x += vx * dt(); b.pos.y += b.vy * dt();
      if ((b.vy > 0 && ctx.solidoEm(b.pos.x, b.pos.y + 8)) || (time() - nasceu > 0.15 && ctx.solidoEm(b.pos.x, b.pos.y))) { faiscas(b.pos.x, b.pos.y, [190, 190, 200], 6); tocar("acerto"); destroy(b); }
    });
    wait(3, () => b.exists() && destroy(b));
    }
  }
  // SUCATEIRO (Ferro-velho): o pneu rola pelo chão, bate na parede e volta uma vez, e some. Pule por cima!
  function jogarPneus() {
    const d = Math.sign(ctx.jogador.pos.x - e.pos.x) || e.dir;
    jogarPneu(d);
    if (cfg.elite) jogarPneu(-d); // elite: um pneu para cada lado
  }
  function jogarPneu(sentido) {
    let dir = sentido, batidas = 0;
    const p = add([...fxComp("pneu", 30, [circle(13), color(35, 35, 40), outline(3, rgb(130, 95, 60))]), rotate(0), pos(e.pos.x + dir * 24, e.pos.y + ch / 2 - 14), anchor("center"), area({ shape: new Rect(vec2(0, 0), 24, 24) }), "bala", { dano: 1, doenca: "ferrugem", chance: 0.2 }]);
    tocar("tiro");
    p.onUpdate(() => {
      p.move(dir * 170, 0); p.angle += dir * 420 * dt();
      if (ctx.solidoEm(p.pos.x + dir * 15, p.pos.y)) { dir = -dir; if (++batidas > 1) return destroy(p); }
      if (!ctx.solidoEm(p.pos.x, p.pos.y + 18)) destroy(p); // caiu da beirada
    });
    wait(5, () => p.exists() && destroy(p));
  }
  // ANEL: um círculo cresce em volta do chefão e, no quadro exato do golpe, saem tiros para todos os lados
  function anel() {
    if (e.avisando) return;
    const seg = AVISO_GOLPE_NOVO, inicio = time(), n = e.fase3 ? 12 : 8;
    const aro = add([pos(e.pos), z(8), {
      draw() {
        const f = Math.min(1, (time() - inicio) / seg);
        const raio = 20 + 60 * f;
        if (ARTE.fx_aro) drawSprite({ sprite: "arte-fx_aro", pos: vec2(0, 0), anchor: "center", width: raio * 2, height: raio * 2, opacity: 0.4 + 0.55 * f });
        else drawCircle({ radius: raio, fill: false, outline: { width: 2 + 3 * f, color: rgb(255, 90, 60) }, opacity: 0.4 + 0.5 * f });
      },
    }]);
    aro.onUpdate(() => { if (!e.exists() || ctx.saindo) return destroy(aro); aro.pos = vec2(e.pos.x, e.pos.y); });
    avisar(() => {
      destroy(aro);
      if (ctx.saindo) return;
      tocar("tiro"); shake(4);
      const giro = e.fase3 ? Math.PI / n : 0;
      for (let i = 0; i < n; i++) {
        const ang = giro + (i * 2 * Math.PI) / n, vx = Math.cos(ang) * 150, vy = Math.sin(ang) * 150;
        const bala = add([...fxComp("bola", 34, [circle(7), anchor("center"), color(255, 110, 60)]), rotate((ang * 180) / Math.PI), pos(e.pos.x, e.pos.y), area({ shape: new Rect(vec2(0, 0), 14, 14) }), "bala", { dano: 1, doenca: "pane", chance: 0 }]);
        bala.onUpdate(() => bala.move(vx, vy));
        bala.onCollide("chao", () => destroy(bala));
        wait(2.2, () => bala.exists() && destroy(bala));
      }
    }, seg);
    e.golpeNovo = "anel";
  }
  // ------------------------------------------------------------------------------------------------
  // GOLPES DE ASSINATURA: cada chefão tem o seu (em CHEFES: ataques.assin = { nome, cada }). Todos avisam por 0,9 s e saem no quadro exato.
  //   machado (lenhador): serra que vai e volta   desabamento (bruto): pedras do teto, com marcas   mergulho (zepelim): cai em cima de onde você está
  //   teia (aranha): poças que atrasam   laser (cérebro): feixe baixo (pule) e alto (abaixe)   garra (guindaste): ímã que puxa (use o dash)
  //   emboscada (escorpião): some e sai onde você estava   lava (golem): bolas que deixam fogo no chão   artilharia (general): pilares em fileira   combo (rei): sorteia um destes
  const chaoY = () => (ctx.H - 1) * T;
  function assinatura(nome) {
    if (e.avisando || ctx.saindo || !e.exists()) return;
    if (nome === "combo") nome = ["machado", "desabamento", "laser", "artilharia", "teia", "lava"][Math.floor(Math.random() * 6)];
    e.golpeNovo = nome;
    e.golpeVisT = e.golpeVisTotal = nome === "mergulho" ? 2.6 : AVISO_GOLPE_NOVO + 0.7;
    ({ machado, desabamento, mergulhoAviso, teia, laser, garra, emboscada, lava, artilharia }[nome === "mergulho" ? "mergulhoAviso" : nome] || (() => {}))();
  }
  // lança um objeto em arco até (tx, chaoY()) em `voo` segundos; no fim chama `chegou(x)`
  function lobar(forma, tx, voo, chegou) {
    const x0 = e.pos.x, y0 = e.pos.y - ch / 4, yf = chaoY() - 6, g = 900;
    const vy = (yf - y0 - 0.5 * g * voo * voo) / voo, vx = (tx - x0) / voo, t0 = time();
    const b = add([...forma, pos(x0, y0), z(8)]);
    b.onUpdate(() => {
      const t = time() - t0;
      if (ctx.saindo || !e.exists()) return destroy(b);
      b.pos.x = x0 + vx * t; b.pos.y = y0 + vy * t + 0.5 * g * t * t;
      if (t >= voo) { const x = b.pos.x; destroy(b); chegou(x); }
    });
    return b;
  }
  function machado() {
    avisar(() => {
      if (ctx.saindo) return;
      for (let i = 0; i < (e.fase3 ? 2 : 1); i++) wait(i * 0.7, () => e.exists() && !ctx.saindo && lancarMachado(i ? -50 : 0));
    }, AVISO_GOLPE_NOVO);
  }
  function lancarMachado(sobe) {
    const d = Math.sign(ctx.jogador.pos.x - e.pos.x) || e.dir, yA = e.pos.y + ch / 2 - 22 + sobe;
    let volta = false; const t0 = time();
    tocar("tiro");
    const a = add([...(ARTE.cen_serra ? [area({ shape: new Rect(vec2(-14, -14), 28, 28) }), { draw() { drawSprite({ sprite: "arte-cen_serra", anchor: "center", width: 36, height: 36, angle: time() * 700 }); } }]
        : [circle(14), anchor("center"), color(200, 200, 210), area()]), pos(e.pos.x + d * 40, yA), z(8), "bala", { dano: 1, doenca: "pane", chance: 0 }]);
    a.onUpdate(() => {
      const t = time() - t0;
      if (ctx.saindo || !e.exists()) return destroy(a);
      if (!volta) { a.pos.x += d * 270 * dt(); if (t > 0.95 || ctx.solidoEm(a.pos.x + d * 16, a.pos.y)) volta = true; }
      else { const dx = e.pos.x - a.pos.x; a.pos.x += Math.sign(dx) * 310 * dt(); a.pos.y += clamp((e.pos.y - a.pos.y) * 3, -120, 120) * dt(); if (Math.abs(dx) < 30 || t > 3.4) destroy(a); }
    });
  }
  function desabamento() {
    const yC = chaoY(), n = e.fase3 ? 6 : 4, xs = [];
    for (let i = 0; i < n; i++) xs.push(clamp(ctx.jogador.pos.x + (i === 0 ? 0 : rand(-300, 300)), 50, ctx.largura - 50));
    const marcas = xs.map((x) => criarMarca(yC, AVISO_GOLPE_NOVO, () => x, 48, [255, 170, 70]));
    avisar(() => {
      if (ctx.saindo) return marcas.forEach((m) => m.exists() && destroy(m));
      tocar("onda"); shake(6);
      marcas.forEach((m) => { const x = m.pos.x; destroy(m); pedraCaindo(x); });
    }, AVISO_GOLPE_NOVO);
  }
  function pedraCaindo(x) {
    const r = add([...fxComp("pedra", 34, [circle(15), color(150, 150, 160), outline(2, rgb(50, 50, 60))]), pos(x, T * 1.3), rotate(0), area({ shape: new Rect(vec2(0, 0), 24, 24) }), z(8), "bala", { dano: 1, doenca: "pane", chance: 0, vy: 0 }]);
    r.onUpdate(() => {
      r.vy += 1100 * dt(); r.pos.y += r.vy * dt(); r.angle += 240 * dt();
      if (ctx.solidoEm(r.pos.x, r.pos.y + 14)) { faiscas(r.pos.x, r.pos.y, [190, 190, 200], 8); efeito("fx_impacto", r.pos.x, r.pos.y, 48, 0.3); destroy(r); }
    });
    wait(3, () => r.exists() && destroy(r));
  }
  // mergulho: o zepelim se alinha, cai no chão (onda de choque), fica preso um instante (é a hora de morder!) e sobe de volta
  function mergulhoAviso() {
    const m = criarMarca(chaoY(), AVISO_GOLPE_NOVO, () => clamp(ctx.jogador.pos.x, T + cw / 2 + 4, ctx.largura - T - cw / 2 - 4), 70, [255, 90, 60]);
    avisar(() => {
      if (ctx.saindo) return destroy(m);
      const x = m.pos.x; destroy(m);
      e.mergulho = { x, estado: "desce", t: 0 };
    }, AVISO_GOLPE_NOVO);
  }
  function mergulhar() {
    const m = e.mergulho, yAlvo = chaoY() - ch / 2 - 1;
    if (ctx.saindo) { e.mergulho = null; return; }
    if (m.estado === "desce") {
      m.t += dt();
      if (m.t > 2) m.x = e.pos.x; // (não deixa o mergulho travar se algo o impedir de chegar)
      e.pos.x += clamp(m.x - e.pos.x, -420 * dt(), 420 * dt());
      if (Math.abs(m.x - e.pos.x) < 8) e.pos.y += 560 * dt();
      if (e.pos.y >= yAlvo) { e.pos.y = yAlvo; m.estado = "preso"; m.t = 0.9; shake(8); onda(false); }
    } else if (m.estado === "preso") {
      m.t -= dt(); e.atqT = 0.2;
      if (m.t <= 0) m.estado = "sobe";
    } else {
      e.pos.y -= 230 * dt();
      if (e.pos.y <= e.y0) { e.pos.y = e.y0; e.mergulho = null; }
    }
  }
  function teia() {
    avisar(() => {
      if (ctx.saindo) return;
      tocar("tiro");
      const offs = e.fase3 ? [-180, -90, 0, 90, 180] : [-100, 0, 100];
      for (const off of offs) {
        const tx = clamp(ctx.jogador.pos.x + off, 50, ctx.largura - 50);
        lobar(ARTE.fx_bolha ? [sprite("arte-fx_bolha"), scale(26 / Math.max(ARTE.fx_bolha.w, ARTE.fx_bolha.h)), anchor("center")] : [circle(9), anchor("center"), color(235, 235, 245)], tx, 0.8,
          (x) => { criarGosma(x, chaoY(), [235, 235, 245]); faiscas(x, chaoY() - 4, [235, 235, 245], 5); });
      }
    }, AVISO_GOLPE_NOVO);
  }
  function laser() {
    const d = Math.sign(ctx.jogador.pos.x - e.pos.x) || e.dir, yC = chaoY();
    const alto = e.fase3;
    const guia = (yy, hh) => add([pos(0, 0), z(8), { update() { if (!e.exists() || ctx.saindo) destroy(this); }, draw() { const f = Math.floor(time() * 14) % 2; drawRect({ pos: vec2(d > 0 ? e.pos.x : T, yy), width: d > 0 ? ctx.largura - T - e.pos.x : e.pos.x - T, height: hh, color: rgb(255, 60, 60), opacity: f ? 0.22 : 0.1 }); } }]);
    const guias = [guia(yC - 22, 20)]; if (alto) guias.push(guia(yC - 38, 14));
    avisar(() => {
      guias.forEach((g) => g.exists() && destroy(g));
      if (ctx.saindo) return;
      feixe(d, yC - 22, 20, 0.4);
      if (alto) wait(0.65, () => e.exists() && !ctx.saindo && feixe(d, yC - 38, 14, 0.4)); // 2º feixe, mais alto: abaixe
    }, AVISO_GOLPE_NOVO);
  }
  function feixe(d, y, h, dur) {
    const x0 = d > 0 ? e.pos.x : T, larg = d > 0 ? ctx.largura - T - e.pos.x : e.pos.x - T;
    tocar("onda"); shake(3);
    const b = add([pos(x0, y), area({ shape: new Rect(vec2(0, 0), larg, h) }), z(8), "bala", { dano: 1, doenca: "pane", chance: 0,
      draw() { const f = Math.floor(time() * 30) % 2; drawRect({ pos: vec2(0, 0), width: larg, height: h, color: rgb(255, f ? 90 : 160, 70) }); drawRect({ pos: vec2(0, h * 0.3), width: larg, height: h * 0.4, color: rgb(255, 255, 220) }); } }]);
    wait(dur, () => b.exists() && destroy(b));
  }
  function garra() {
    avisar(() => {
      if (ctx.saindo) return;
      ctx.puxa = { x: e.pos.x, t: 1.6, forca: 105 };
      e.puxando = 1.6; tocar("chefe");
      e.esperaSoco = 0.9; // quem é puxado até ele leva o soco
    }, AVISO_GOLPE_NOVO);
  }
  function emboscada() {
    const yC = chaoY(), m = criarMarca(yC, AVISO_GOLPE_NOVO, () => clamp(ctx.jogador.pos.x, T + cw / 2 + 4, ctx.largura - T - cw / 2 - 4), 100, [255, 70, 50]);
    e.escondido = true; visual.opacity = 0.15; faiscas(e.pos.x, e.pos.y + ch / 2 - 6, [200, 160, 100], 10);
    avisar(() => {
      e.escondido = false; visual.opacity = 1;
      if (ctx.saindo) return destroy(m);
      const x = m.pos.x; soltarPilar(m, yC, 110, [200, 120, 255]);
      e.pos.x = x; e.pos.y = yC - ch / 2 - 1; shake(7); onda(false);
    }, AVISO_GOLPE_NOVO);
  }
  function lava() {
    avisar(() => {
      if (ctx.saindo) return;
      tocar("tiro"); shake(4);
      const offs = e.fase3 ? [-200, -100, 0, 100, 200] : [-110, 0, 110];
      for (const off of offs) {
        const tx = clamp(ctx.jogador.pos.x + off, 50, ctx.largura - 50);
        const bola = ARTE.cen_bola_lava ? [area({ shape: new Rect(vec2(-11, -11), 22, 22) }), { draw() { drawSprite({ sprite: "arte-cen_bola_lava", anchor: "center", width: 30, height: 30, angle: time() * 300 }); } }]
          : [circle(11), anchor("center"), color(255, 120, 30), area()];
        lobar([...bola, "bala", { dano: 1, doenca: "pane", chance: 0 }], tx, 0.85, (x) => fogoNoChao(x));
      }
    }, AVISO_GOLPE_NOVO);
  }
  function fogoNoChao(x) {
    const yy = chaoY();
    tocar("acerto"); faiscas(x, yy - 6, [255, 150, 40], 8);
    const f = add([pos(x - 26, yy - 20), area({ shape: new Rect(vec2(4, 8), 44, 12) }), z(7), "espinho", { t: 3.5,
      draw() { const v = this.t < 0.8 && Math.floor(time() * 12) % 2 ? 0.4 : 1; if (ARTE.cen_onda) drawSprite({ sprite: "arte-cen_onda", pos: vec2(0, 20), anchor: "botleft", width: 52, height: 24, opacity: v }); else drawRect({ pos: vec2(0, 8), width: 52, height: 12, color: rgb(255, 130, 30), opacity: v }); } }]);
    f.onUpdate(() => { f.t -= dt(); if (f.t <= 0 || ctx.saindo) destroy(f); });
  }
  function artilharia() {
    const yC = chaoY(), n = e.fase3 ? 7 : 5, marcas = [];
    for (let i = 0; i < n; i++) {
      const x = clamp(ctx.jogador.pos.x + (i - (n - 1) / 2) * 95, 50, ctx.largura - 50), seg = AVISO_GOLPE_NOVO + i * 0.16;
      const m = criarMarca(yC, seg, () => x, 90, [255, 90, 40]);
      marcas.push(m);
      wait(seg, () => { if (!m.exists()) return; if (ctx.saindo) return destroy(m); tocar("onda"); soltarPilar(m, yC, 96, [255, 120, 60]); });
    }
    avisar(() => {}, AVISO_GOLPE_NOVO);
  }
  e.disparar = (nome) => (nome === "colunas" ? colunas() : nome === "anel" ? anel() : assinatura(nome)); // (para os testes)
  // aviso antes de um golpe grande: o chefão fica parado, pisca em branco e aparece um "!" (dá tempo de se preparar)
  function avisar(fn, seg = 0.5) {
    if (e.avisando || !e.exists()) return;
    e.avisando = true; e.atqT = seg;
    visual.color = rgb(255, 255, 140);
    tocar("negado");
    const ex = add([text("!", { size: 46 }), pos(e.pos.x, e.pos.y - ch / 2 - 30), anchor("center"), color(255, 230, 60), outline(3, rgb(120, 20, 10)), z(60)]);
    ex.onUpdate(() => { if (e.exists()) ex.pos = vec2(e.pos.x, e.pos.y - ch / 2 - 30 - Math.sin(time() * 30) * 3); });
    wait(seg, () => {
      destroy(ex);
      if (!e.exists()) return;
      e.avisando = false; visual.color = corBase;
      fn();
    });
  }
  // tiros em leque (o chefão original: 3 balas; os outros mudam em CHEFES)
  function tiros() {
    const t = AT.tiros || {};
    tocar("tiro"); e.atqT = 0.5;
    const base = t.vys || [-45, 0, 45];
    for (const vy of e.fase3 ? [...base, ...base.map((v) => v + 22)] : base) {
      const bala = add([
        ...tiroComp(nomeDoTiro(t.cor || [255, 80, 60]), (t.w || 14) * 3.6, (t.w || 14) * 1.3, Math.max(8, (t.h || 7) * 1.4), e.dir,
          [rect(t.w || 14, t.h || 7), anchor("center"), color(...(t.cor || [255, 80, 60])), area()]),
        pos(e.pos.x + e.dir * 50, e.pos.y - (cfg.voa ? 0 : 10)), "bala", { dano: 1, doenca: "virus", chance: 0.15 },
      ]);
      const dirTiro = e.dir, vx = t.vel || 200;
      bala.onUpdate(() => bala.move(dirTiro * vx, vy));
      bala.onCollide("chao", () => destroy(bala));
      wait(2, () => bala.exists() && destroy(bala));
    }
  }
  // bombas do chefão: caem do próprio chefão (zepelim) ou do teto, em volta do jogador (chuva)
  function chuvaDeBombas(b) {
    const j = ctx.jogador;
    for (let i = 0; i < b.qtd; i++) {
      const off = (i - (b.qtd - 1) / 2) * (b.espaco || 60);
      if (b.chuva) soltarBomba(clamp(j.pos.x + off, 48, ctx.largura - 48), T * 1.4);
      else soltarBomba(e.pos.x + off, e.pos.y + ch / 2 - 10);
    }
    e.atqT = 0.5;
  }
  // pulou e caiu: duas ondas de choque correm pelo chão (pule por cima!)
  function onda(repetir = true) {
    tocar("onda");
    if (repetir && AT.salto && AT.salto.dupla) wait(0.4, () => e.exists() && onda(false)); // golem/rei: segunda onda
    for (const lado of [-1, 1]) {
      const o = add([
        ...(ARTE.cen_onda ? [area({ shape: new Rect(vec2(-13, -9), 26, 18) }), { draw() { drawSprite({ sprite: "arte-cen_onda", anchor: "center", width: 54, height: 24, flipX: lado < 0 }); } }]
          : [rect(26, 18), anchor("center"), color(255, 170, 60), area()]),
        pos(e.pos.x + lado * 50, e.pos.y + ch / 2 - 9), "onda",
      ]);
      o.onUpdate(() => o.move(lado * 170, 0));
      wait(1.8, () => o.exists() && destroy(o));
    }
  }
  // drone: bombinha que cai reto
  function soltarBomba(bx, by) {
    tocar("tiro");
    const b = add([...(ARTE.cen_bomba ? [area({ shape: new Rect(vec2(-6, -6), 12, 12) }), { draw() { drawSprite({ sprite: "arte-cen_bomba", anchor: "center", width: 20, height: 26 }); } }] : [circle(6), anchor("center"), color(40, 40, 50), area()]), pos(bx, by), "bala", { dano: 1, doenca: "pane", chance: 0.1, vy: 0 }]);
    b.onUpdate(() => {
      b.vy += 700 * dt(); b.pos.y += b.vy * dt();
      if (ctx.solidoEm(b.pos.x, b.pos.y + 6)) { faiscas(b.pos.x, b.pos.y, [255, 170, 60], 6); tocar("acerto"); destroy(b); }
    });
    wait(3, () => b.exists() && destroy(b));
  }
  // torreta: 3 tiros em leque
  function tiroEmLeque() {
    tocar("tiro");
    const d = e.dir;
    for (const vy of [-50, 0, 50]) {
      const bala = add([...tiroComp("tiro_laranja", 30, 12, 8, d, [rect(10, 5), anchor("center"), color(255, 120, 60), area()]), pos(e.pos.x + d * 26, e.pos.y - 6), "bala", { dano: 1, doenca: "ferrugem", chance: 0.2 }]);
      bala.onUpdate(() => bala.move(d * 170, vy));
      bala.onCollide("chao", () => destroy(bala));
      wait(2, () => bala.exists() && destroy(bala));
    }
  }
  // sujão: poça de gosma que dá ferrugem a quem pisa (some sozinha)
  function criarGosma(gx, gy, cor = [110, 220, 60]) {
    if (get("gosma").length >= 8) return;
    const g = add([rect(34, 8, { radius: 4 }), pos(gx - 17, gy - 8), color(...cor), opacity(0.85), area(), z(6), "gosma", { t: 9 }]);
    g.onUpdate(() => { g.t -= dt(); g.opacity = Math.min(0.85, g.t / 2); if (g.t <= 0) destroy(g); });
  }
  function venceu() {
    ctx.puxa = null;
    if (!jogo.derrotados.includes(ctx.id)) jogo.derrotados.push(ctx.id);
    const ultimo = !!ctx.sala.final; // só o chefão da torre acaba o jogo
    try { shake(16); tocar("vitoria"); } catch (erro) { console.error(erro); }
    if (cfg.mini) { // guardião (mini-chefe): só moedas e um coração, sem barreira nem osso
      soltarCoracao(ctx, e.pos.x, e.pos.y);
      salvar();
      aviso("Guardião derrotado!", "Pegue o coração e as moedas", 3000);
      return;
    }
    if (sessao.modo === "fases" && faseAtual() && faseAtual().chefe) { // modo Fases: o chefão cair termina a fase (e dá o poder do chefão)
      ctx.saindo = true;
      const r = completarFase();
      aviso("Chefão derrotado!", r && r.primeira && r.fase.premio ? `Poder novo: ${r.fase.premio.nome}!` : "", 3000);
      wait(3.0, () => go("fase_fim", { id: r.fase.id, primeira: r.primeira }));
      return;
    }
    if (ultimo) {
      ctx.saindo = true; // nada mais pode acontecer na sala (portas, dano, queda) até a tela final
      salvar();
      aviso("Chefão derrotado!", "", 2500);
      wait(2.6, () => go("fim"));
      return;
    }
    // chefão do meio do jogo: abre a saída e solta um osso dourado (+1 de vida)
    const barreiras = get("barreira");
    barreiras.forEach((b) => { faiscas(b.pos.x + T / 2, b.pos.y + b.height / 2, [255, 120, 200], 18); destroy(b); });
    if (!jogo.coletados.includes(ctx.id + ":chefe")) criarItem(ctx, { osso: true }, ctx.id + ":chefe", clamp(e.pos.x, 48, ctx.largura - 48), e.pos.y - 24);
    salvar();
    // algumas barreiras ficam em OUTRA sala (ex.: a da Mina Esquecida): avisa onde voltar
    const outra = Object.values(SALAS).find((s) => s.trancas && Object.values(s.trancas).includes(ctx.id));
    aviso("Chefão derrotado!", barreiras.length ? "A barreira se abriu! Pegue o osso dourado" : outra ? `Pegue o osso dourado. A barreira da sala "${outra.nome}" abriu` : "Pegue o osso dourado", 3800);
  }
  if (tipo === "chefe") {
    e.onGround(() => {
      if (e.noAr && time() - e.noArDesde > 0.25) { e.noAr = false; onda(); shake(6); }
    });
    // barra de vida grande no alto da tela
    add([rect(300, 10), pos(LARGURA / 2 - 150, 34), fixed(), color(40, 0, 0), z(100)]);
    const preenchimento = add([rect(300, 10), pos(LARGURA / 2 - 150, 34), fixed(), color(230, 50, 50), z(101)]);
    add([text(String(cfg.nome || "CHEFAO").replace(/[ÃÁÂ]/g, "A").replace(/[ÉÊ]/g, "E").replace(/Ô/g, "O").replace(/Ç/g, "C").replace(/Í/g, "I"), { size: 12 }), pos(LARGURA / 2, 28), anchor("center"), fixed(), color(255, 255, 255), z(102)]);
    e.onUpdate(() => (preenchimento.width = (300 * Math.max(0, e.vida)) / e.vidaMax));
    e.onDestroy(() => (preenchimento.width = 0));
  }

  // soco do bruto: o punho é uma caixa INVISÍVEL na frente dele por um instante (o visual é a faísca)
  const alcanceSoco = tipo === "chefe" ? 70 : 38;
  function socar() {
    tocar("soco");
    efeito("faisca_acerto", e.pos.x + e.dir * alcanceSoco, e.pos.y, tipo === "chefe" ? 110 : 70, 0.25);
    e.punho = add([
      rect(tipo === "chefe" ? 60 : 34, tipo === "chefe" ? 60 : 30), pos(e.pos.add(e.dir * alcanceSoco, 0)), anchor("center"),
      opacity(0), area(), "soco", { dano: 2, doenca: "pane", chance: 0.5 },
    ]);
    e.punho.onUpdate(() => {
      if (!e.exists()) return destroy(e.punho);
      e.punho.pos = e.pos.add(e.dir * alcanceSoco, 0);
    });
  }

  e.onUpdate(() => {
    const j = ctx.jogador;
    e.alerta = Math.max(0, e.alerta - dt());
    e.invul = Math.max(0, e.invul - dt());
    e.golpeT = Math.max(0, e.golpeT - dt());
    e.atqT = Math.max(0, e.atqT - dt());
    e.blocT = Math.max(0, e.blocT - dt());
    const dx = j.pos.x - e.pos.x;
    const dy = Math.abs(j.pos.y - e.pos.y);
    let vel = cfg.vel;

    // escavador: fica enterrado até o cachorro chegar perto, aí sai do chão de surpresa
    if (tipo === "escavador" && e.escondido) {
      if (e.surgirT <= 0 && Math.abs(dx) < 130 && dy < 80) { e.surgirT = 0.5; if (arte) visual.play("surgir"); }
      if (e.surgirT > 0) {
        e.surgirT -= dt();
        visual.opacity = 1;
        visual.pos.y = ch / 2 + (Math.max(0, e.surgirT) / 0.5) * ch; // sobe do chão
        if (Math.floor(time() * 30) % 3 === 0) faiscas(e.pos.x, e.pos.y + ch / 2, [150, 120, 90], 1);
        if (e.surgirT <= 0) { e.escondido = false; visual.pos.y = ch / 2; shake(3); tocar("onda"); e.alerta = 6; }
      }
      return;
    }

    e.tonto = Math.max(0, e.tonto - dt());
    if (e.tonto <= 0 && e.estavaTonto) { visual.color = corBase; visual.angle = 0; } // acordou
    e.estavaTonto = e.tonto > 0;
    // empurrão do golpe: some rápido
    if (Math.abs(e.empurrao) > 5) { e.move(e.empurrao, 0); e.empurrao *= Math.max(0, 1 - dt() * 8); } else e.empurrao = 0;

    if (e.tonto > 0) {
      // tonto: fica parado, balançando e amarelo (dá tempo de morder de novo)
      visual.color = Math.floor(time() * 10) % 2 ? rgb(255, 240, 120) : corBase;
      visual.angle = Math.sin(time() * 14) * 6;
      if (arte && visual.curAnim() !== "dano") visual.play("dano");
      return;
    }
    if (e.alerta > 0) {
      // alarme ligado: corre atrás do jogador (sem se afastar demais do seu cantinho)
      e.dir = Math.sign(dx) || e.dir;
      vel = cfg.vel * 1.8;
      if (Math.abs(e.pos.x - e.x0) > 220 && Math.sign(e.pos.x - e.x0) === e.dir) vel = 0;
    } else if (Math.abs(e.pos.x - e.x0) > 80) {
      e.dir = -Math.sign(e.pos.x - e.x0);
    }

    if (tipo === "sentinela") {
      if (e.alerta <= 0 && Math.abs(dx) < 190 && dy < 70) {
        // viu o jogador: dá o alarme!
        get("inimigo").forEach((o) => (o.alerta = 5));
        tocar("alarme"); e.atqT = 0.5;
        const al = add([text("!", { size: 24 }), pos(e.pos.x, e.pos.y - 26), anchor("center"), color(255, 60, 60), z(50)]);
        wait(0.8, () => destroy(al));
      }
      // o sentinela vive pulando (e pula mais quando está em alerta)
      e.pulo -= dt();
      if (e.pulo <= 0 && e.isGrounded()) {
        e.jump(380);
        e.pulo = e.alerta > 0 ? rand(0.5, 1) : rand(1.2, 2.4);
      }
    }

    if (tipo === "soldado" && Math.abs(dx) < 240 && dy < 70) {
      // vê o jogador: para, olha para ele e atira
      e.dir = Math.sign(dx) || e.dir;
      vel = 0;
      e.tiro -= dt();
      if (e.tiro <= 0) {
        e.tiro = cfg.elite ? 1.2 : 1.8; e.atqT = 0.4;
        tocar("tiro");
        const dirTiro = e.dir;
        const bala = add([
          ...tiroComp("tiro_chefe", 34, 14, 8, dirTiro, [rect(12, 5), anchor("center"), color(255, 80, 60), area()]),
          pos(e.pos.x + dirTiro * 26, e.pos.y - 4), "bala", { dano: e.dano, doenca: "ferrugem", chance: 0.3 },
        ]);
        bala.onUpdate(() => bala.move(dirTiro * 190, 0));
        bala.onCollide("chao", () => destroy(bala));
        wait(1.6, () => bala.exists() && destroy(bala));
      }
    }

    // ---- robôs novos ----
    if (tipo === "drone") {
      e.pos.y = e.y0 + Math.sin(time() * 2 + e.x0) * 14;          // paira no ar
      e.tiro -= dt();
      if (Math.abs(dx) < 230 && e.tiro <= 0) { e.tiro = 2.2; e.atqT = 0.4; soltarBomba(e.pos.x, e.pos.y + 16); }
    }
    if (tipo === "peixe") {
      // peixe-robô: nada só dentro da água; persegue o cachorro que estiver nadando por perto, senão vai e volta
      const naAguaEm = (px, py) => { const cc = Math.floor(px / T), ll = Math.floor(py / T); return ll >= 0 && ll < ctx.H && cc >= 0 && cc < ctx.W && ctx.celulas[ll][cc] === "u"; };
      const jNada = naAguaEm(j.pos.x, j.pos.y);
      const persegue = jNada && Math.abs(dx) < 260 && dy < 130;
      const v = cfg.vel * (persegue ? 1.7 : 1) * (e.tonto > 0 ? 0 : 1);
      let vx = 0, vy = 0;
      if (persegue) { e.dir = Math.sign(dx) || e.dir; vx = Math.abs(dx) > 18 ? e.dir * v : 0; vy = Math.abs(j.pos.y - e.pos.y) > 10 ? Math.sign(j.pos.y - e.pos.y) * v * 0.7 : 0; }
      else { vx = e.dir * v; vy = (e.y0 + Math.sin(time() * 2 + e.x0) * 10 - e.pos.y) * 2; }
      const pr = (f) => naAguaEm(e.pos.x + Math.sign(vx) * (cw / 2 + 4), e.pos.y + f);
      if (vx !== 0 && !pr(0)) { if (persegue) vx = 0; else { e.dir = -e.dir; vx = 0; } }
      if (vy !== 0 && !naAguaEm(e.pos.x, e.pos.y + Math.sign(vy) * (ch / 2 + 4))) vy = 0;
      e.move(vx, vy);
      if (persegue && Math.abs(dx) < 46 && dy < 30 && e.atqT <= 0 && time() - (e.mordeu || -9) > 1.2) { e.mordeu = time(); e.atqT = 0.4; }
      vel = 0.001;                                   // (só para escolher a animação "andar" e não andar em terra)
    }
    if (tipo === "torreta") {
      vel = 0; e.dir = Math.sign(dx) || e.dir;
      e.tiro -= dt();
      if (e.tiro <= 0 && Math.abs(dx) < 340 && dy < 160) { e.tiro = 2.4; e.atqT = 0.45; tiroEmLeque(); }
    }
    if (tipo === "rolo") {
      e.descanso = Math.max(0, e.descanso - dt());
      if (e.rolando > 0) {            // rolando como bola (bate nas paredes e volta)
        e.rolando -= dt();
        vel = 230; e.dir = e.dirRolo;
        if (ctx.solidoEm(e.pos.x + e.dir * (cw / 2 + 4), e.pos.y)) { e.dirRolo = -e.dirRolo; e.dir = e.dirRolo; }
        if (!arte) visual.angle += e.dir * 900 * dt();
        if (e.rolando <= 0) { e.descanso = cfg.elite ? 1.2 : 1.6; visual.angle = 0; }
      } else if (e.preparo > 0) {     // treme antes de rolar (hora de pular!)
        e.preparo -= dt(); vel = 0;
        visual.angle = Math.sin(time() * 60) * 6;
        if (e.preparo <= 0) { e.rolando = cfg.elite ? 2.3 : 1.5; e.dirRolo = Math.sign(dx) || e.dir; visual.angle = 0; }
      } else if (e.descanso <= 0 && Math.abs(dx) < 260 && dy < 60) {
        e.preparo = 0.5; e.atqT = 0.5; e.dir = Math.sign(dx) || e.dir;
      }
    }
    if (tipo === "escudo") {          // vira para o cachorro devagar: dá para passar por trás
      e.viraT -= dt();
      if (e.viraT <= 0) { e.olhar = Math.sign(dx) || e.olhar; e.viraT = 1.3; }
    }
    // ---- robôs novos ----
    if (tipo === "grilo") { // anda, agacha (avisa 0,5 s), salta em arco na direção do cachorro e fica cansado 1,1 s (hora de morder!)
      e.pulaT -= dt();
      if (e.pulaFase === 0) {
        if (e.pulaT <= 0 && e.isGrounded() && Math.abs(dx) < 320 && dy < 140) { e.pulaFase = 1; e.pulaT = 0.5; e.dir = Math.sign(dx) || e.dir; e.atqT = 0.5; }
      } else if (e.pulaFase === 1) {
        vel = 0; visual.color = Math.floor(time() * 16) % 2 ? rgb(255, 255, 140) : corBase;
        if (e.pulaT <= 0) { visual.color = corBase; e.dirSalto = Math.sign(ctx.jogador.pos.x - e.pos.x) || e.dir; if (e.isGrounded()) e.jump(500); e.pulaFase = 2; e.pulaT = 0.25; tocar("pulo"); }
      } else if (e.pulaFase === 2) {
        e.dir = e.dirSalto; vel = 250;
        if (e.pulaT <= 0 && e.isGrounded()) { if (cfg.elite && !e.segundoPulo) { e.segundoPulo = true; e.pulaFase = 1; e.pulaT = 0.3; } else { e.segundoPulo = false; e.pulaFase = 3; e.pulaT = 1.1; } shake(2); faiscas(e.pos.x, e.pos.y + ch / 2, [190, 170, 120], 4); efeito("fx_impacto", e.pos.x, e.pos.y + ch / 2 - 8, 56, 0.3); }
      } else {
        vel = 0; visual.color = Math.floor(time() * 6) % 2 ? rgb(190, 190, 200) : corBase; // cansado
        if (e.pulaT <= 0) { visual.color = corBase; e.pulaFase = 0; e.pulaT = rand(1.6, 2.6); }
      }
    }
    if (tipo === "lancador") {
      e.lancaT -= dt();
      if (e.lancaT <= 0 && !e.avisando && Math.abs(dx) > 90 && Math.abs(dx) < 430 && dy < 220) { e.lancaT = 2.8; e.dir = Math.sign(dx) || e.dir; avisar(jogarPedra, 0.6); }
    }
    if (tipo === "bobina") {
      e.raioT -= dt();
      if (e.raioT <= 0 && !e.avisando && Math.abs(dx) < 380 && dy < 70) { e.raioT = 3.2; e.dir = Math.sign(dx) || e.dir; raioDaBobina(); }
    }
    if (tipo === "sucateiro") {
      e.pneuT -= dt();
      if (e.pneuT <= 0 && !e.avisando && Math.abs(dx) > 100 && Math.abs(dx) < 420 && dy < 70) { e.pneuT = 3.4; e.dir = Math.sign(dx) || e.dir; avisar(jogarPneus, 0.6); }
    }
    if (e.avisando && tipo !== "chefe") vel = 0; // quem está avisando um golpe fica parado
    if (tipo === "sujao") {
      e.gosmaT -= dt();
      if (e.gosmaT <= 0 && e.isGrounded()) { e.gosmaT = 2.8; e.atqT = 0.3; criarGosma(e.pos.x, e.pos.y + ch / 2); }
    }

    if (tipo === "chefe") {
      if (!e.ativo && Math.abs(dx) < 520) { e.ativo = true; tocar("chefe"); aviso(cfg.nome || "CHEFÃO!", cfg.dica || "", 3000); } // acorda quando o jogador chega perto
      if (!e.ativo) vel = 0;
      else {
        const f = e.fase2 ? 1 : 0; // calmo (0) ou furioso (1)
        e.dir = Math.sign(dx) || e.dir;
        vel = cfg.vel * (e.fase3 ? 2.1 : e.fase2 ? 1.7 : 1);
        const cd = (lista) => lista[f] * (e.fase3 ? 0.62 : 1);   // tempo entre golpes (menor no frenesi)
        if (Math.abs(dx) < (cfg.parar ?? 70) || e.avisando) vel = 0;
        if (e.mergulho) { vel = 0; mergulhar(); }
        else if (cfg.voa) e.pos.y = e.y0 + Math.sin(time() * 1.6) * 10;   // paira no ar
        if (e.puxando > 0) e.puxando -= dt();
        if (e.espinhosT > 0) e.espinhosT -= dt();
        if (AT.tiros) {
          e.tiroChefe -= dt();
          if (e.tiroChefe <= 0 && !e.avisando && Math.abs(dx) > (AT.tiros.minDx ?? 150)) { e.tiroChefe = cd(AT.tiros.cada); avisar(tiros, 0.35); }
        }
        if (AT.salto) {
          e.salto -= dt();
          if (e.salto <= 0 && !e.avisando && e.isGrounded() && Math.abs(dx) > 100) {
            e.salto = cd(AT.salto.cada);
            avisar(() => { if (!e.isGrounded()) return; e.jump(520); e.noAr = true; e.noArDesde = time(); }, 0.45);
          }
        }
        if (AT.bombas) {
          e.bombaT -= dt();
          if (e.bombaT <= 0 && !e.avisando) { e.bombaT = cd(AT.bombas.cada); avisar(() => chuvaDeBombas(AT.bombas), 0.4); }
        }
        if (AT.invoca) {
          e.invocaT -= dt();
          if (e.invocaT <= 0) {
            e.invocaT = cd(AT.invoca.cada);
            if (get("inimigo").filter((o) => o.tipo === AT.invoca.tipo).length < AT.invoca.max) {
              const lado = e.pos.x > ctx.largura / 2 ? -1 : 1, yC = (ctx.H - 1) * T;
              const nv = criarInimigo(ctx, AT.invoca.tipo, clamp(e.pos.x + lado * 110, 64, ctx.largura - 64), AT.invoca.tipo === "drone" ? yC - 90 : yC);
              nv.alerta = 8; e.atqT = 0.5; tocar("chefe");
              faiscas(nv.pos.x, nv.pos.y, [255, 200, 90], 8);
            }
          }
        }
        if (AT.assin) { e.assinT -= dt(); if (e.assinT <= 0 && !e.avisando && !e.noAr && !(e.cargaT > 0) && !e.mergulho) { e.assinT = cd(AT.assin.cada); assinatura(AT.assin.nome); } }
        if (AT.colunas) { e.colunasT -= dt(); if (e.colunasT <= 0 && !e.avisando && !e.noAr && !(e.cargaT > 0)) { e.colunasT = cd(AT.colunas.cada); colunas(); } }
        if (AT.anel) { e.anelT -= dt(); if (e.anelT <= 0 && !e.avisando && !e.noAr && !(e.cargaT > 0)) { e.anelT = cd(AT.anel.cada); anel(); } }
        if (AT.carga) {
          e.cargaCD -= dt();
          if (e.cargaT > 0) {
            e.cargaT -= dt(); vel = AT.carga.vel; e.dir = e.dirCarga; e.atqT = 0.2;
            if (ctx.solidoEm(e.pos.x + e.dir * (cw / 2 + 6), e.pos.y)) e.cargaT = 0; // bateu na parede
          } else if (e.cargaCD <= 0 && !e.avisando && e.isGrounded() && Math.abs(dx) > 140) {
            e.cargaCD = cd(AT.carga.cada);
            avisar(() => { e.cargaT = AT.carga.dur; e.dirCarga = Math.sign(ctx.jogador.pos.x - e.pos.x) || e.dir; tocar("onda"); shake(3); }, 0.55);
          }
        }
      }
    }

    let avanco = 0; // quanto o desenho "se joga" para frente no soco
    if (tipo === "bruto" || (tipo === "chefe" && AT.soco)) {
      e.esperaSoco -= dt();
      if (e.soco > 0) {
        // soco em andamento: primeiro puxa o braço (laranja), depois bate
        e.soco -= dt();
        e.atqT = 0.2;
        vel = 0;
        if (e.soco > 0.25) {
          visual.color = rgb(255, 190, 90);
          avanco = -5;
        } else {
          visual.color = corBase;
          avanco = 10;
          if (!e.punho || !e.punho.exists()) socar();
        }
        if (e.soco <= 0) {
          e.esperaSoco = cfg.elite ? 1.1 : 1.8;
          if (e.punho) destroy(e.punho);
          e.punho = null;
        }
      } else if (e.esperaSoco <= 0 && !e.escondido && !e.avisando && Math.abs(dx) < (tipo === "chefe" ? 120 : 80) && dy < (tipo === "chefe" ? 90 : 50)) {
        e.soco = 0.55;
        e.dir = Math.sign(dx) || e.dir;
      }
    }

    if (tipo === "chefe" && e.noAr) vel = Math.max(vel, 90); // no pulo ele se joga para cima do jogador
    // não anda para fora da beirada (plataformas): vira ou, se estiver perseguindo, para
    if (tipo !== "chefe" && !(tipo === "rolo" && e.rolando > 0) && !(tipo === "grilo" && e.pulaFase === 2) && vel > 0 && e.isGrounded() && !ctx.solidoEm(e.pos.x + e.dir * (cw / 2 + 6), e.pos.y + ch / 2 + 6)) {
      if (e.alerta > 0) vel = 0; else e.dir = -e.dir;
    }
    e.move(tipo === "peixe" ? 0 : e.dir * vel, 0);
    visual.flipX = (tipo === "escudo" ? e.olhar : e.dir) < 0; // os desenhos olham para a direita
    if (arte) {
      // folha de animação nova: escolhe a animação pelo que o robô está fazendo
      let a = "parado";
      if (tipo === "chefe" && e.noAr) a = "atacar2";
      else if (e.golpeT > 0) a = "dano";
      else if (tipo === "escudo" && e.blocT > 0) a = "bloqueio";
      else if (e.atqT > 0 || e.soco > 0) a = "atacar";
      else if (vel > 0) a = "andar";
      else if (tipo === "chefe" && e.fase2) a = "furioso";
      if (visual.curAnim() !== a) visual.play(a);
    } else if (!(tipo === "rolo" && (e.rolando > 0 || e.preparo > 0))) {
      animar(visual, k, ch / 2, vel > 0, e.isGrounded()); // desenho parado: balança e amassa por código
    }
    if (visualG) {
      e.golpeVisT = Math.max(0, (e.golpeVisT || 0) - dt());
      const usa = e.golpeVisT > 0 && !e.escondido && e.tonto <= 0 && e.vida > 0;
      if (usa) {
        visualG.opacity = 1; visual.opacity = 0; golpeVis = true;
        visualG.frame = Math.min(3, Math.floor((1 - e.golpeVisT / e.golpeVisTotal) * 4));
        visualG.flipX = e.dir < 0; visualG.color = visual.color; visualG.pos.x = avanco * e.dir;
      } else if (golpeVis) { golpeVis = false; visualG.opacity = 0; if (!e.escondido) visual.opacity = 1; }
    }
    visual.pos.x = avanco * e.dir;
    if (e.pos.y > ctx.altura + 200) destroy(e); // caiu num buraco
  });
  return e;
}
