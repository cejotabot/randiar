// ROBÔS INIMIGOS: sentinela, soldado, bruto e o chefão.
// Todos andam de um lado pro outro. Quando um sentinela vê o jogador, ele dá o alarme e
// todos os robôs da sala correm atrás do jogador por uns segundos.
// O "corpo" (que bate nas coisas) é separado do "visual" (o desenho, que balança).
import { ROBOS, LARGURA } from "./config.js";
import { jogo, salvar } from "./estado.js";
import { tocar } from "./sons.js";
import { aviso } from "./interface.js";
import { faiscas, animar, efeito, numeroFlutuante } from "./efeitos.js";
import { soltarMoedas, soltarCoracao } from "./objetos.js";

export function criarInimigo(ctx, tipo, x, yChao) {
  const cfg = ROBOS[tipo];
  const [cw, ch] = cfg.caixa;
  const k = cfg.alt / 128;
  const e = add([
    pos(x, yChao - ch / 2 - 1), anchor("center"), area({ shape: new Rect(vec2(0, 0), cw, ch) }), body(),
    "inimigo",
    {
      tipo, dir: 1, x0: x, vida: cfg.vida, vidaMax: cfg.vida, dano: cfg.dano, alerta: 0,
      tiro: 1.5, pulo: rand(0.5, 2), soco: 0, esperaSoco: 1, punho: null, empurrao: 0, tonto: 0, seguidos: 0, ultimoGolpe: -9,
      // só do chefão
      invul: 0, fase2: false, ativo: false, tiroChefe: 3, salto: 4, noAr: false, noArDesde: 0,
      // barrinha de vida (só para quem aguenta mais de 1 golpe e já levou dano)
      draw() {
        if (this.vidaMax > 1 && this.vida < this.vidaMax && tipo !== "chefe") {
          drawRect({ pos: vec2(-20, -ch / 2 - 14), width: 40, height: 4, color: rgb(40, 0, 0) });
          drawRect({ pos: vec2(-20, -ch / 2 - 14), width: (40 * this.vida) / this.vidaMax, height: 4, color: rgb(230, 50, 50) });
        }
      },
    },
  ]);
  let corBase = rgb(...(cfg.cor || [255, 255, 255])); // cor normal do desenho (muda quando o chefão fica furioso)
  const visual = e.add([sprite("robo-" + (cfg.imagem || tipo)), scale(k), color(corBase), anchor("bot"), pos(0, ch / 2), rotate(0)]);

  // levar um golpe do jogador
  // fica tonto (sem andar nem atacar) por alguns segundos — a super mordida faz isso
  e.atordoar = (seg) => {
    if (tipo === "chefe") seg *= 0.4; // o chefão só fica tonto por um instante
    e.tonto = Math.max(e.tonto, seg);
    if (e.punho) { destroy(e.punho); e.punho = null; }
    e.soco = 0;
  };
  // empurroK = força do empurrão (a 3ª mordida e a super mordida empurram mais)
  e.tomarDano = (dano = 1, empurroK = 1) => {
    if (e.invul > 0) return; // o chefão tem um respiro entre os golpes
    // 3 golpes seguidos (em menos de 1,5 s) deixam o robô tonto por um instante
    e.seguidos = time() - e.ultimoGolpe < 1.5 ? e.seguidos + 1 : 1;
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
    if (tipo === "chefe" && !e.fase2 && e.vida > 0 && e.vida <= e.vidaMax / 2) furia();
    if (e.vida <= 0) {
      soltarMoedas(ctx, e.pos.x, e.pos.y, cfg.moedas);
      if (Math.random() < cfg.coracao) soltarCoracao(ctx, e.pos.x, e.pos.y);
      faiscas(e.pos.x, e.pos.y, [255, 170, 60], 14);
      efeito("explosao_robo", e.pos.x, e.pos.y, tipo === "chefe" ? 160 : tipo === "bruto" ? 90 : 60, 0.45);
      tocar("inimigoMorre");
      if (e.punho) destroy(e.punho);
      destroy(e);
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
    criarInimigo(ctx, "sentinela", lado(-120), e.pos.y + ch / 2).alerta = 8;
    criarInimigo(ctx, "sentinela", lado(120), e.pos.y + ch / 2).alerta = 8;
    shake(10);
    aviso("O chefão ficou furioso!", "", 2500);
  }
  // 3 tiros em leque
  function tiros() {
    tocar("tiro");
    for (const vy of [-45, 0, 45]) {
      const bala = add([
        rect(14, 7), pos(e.pos.x + e.dir * 50, e.pos.y - 10), anchor("center"),
        color(255, 80, 60), area(), "bala", { dano: 1, doenca: "virus", chance: 0.15 },
      ]);
      const dirTiro = e.dir;
      bala.onUpdate(() => bala.move(dirTiro * 200, vy));
      bala.onCollide("chao", () => destroy(bala));
      wait(2, () => bala.exists() && destroy(bala));
    }
  }
  // pulou e caiu: duas ondas de choque correm pelo chão (pule por cima!)
  function onda() {
    tocar("onda");
    for (const lado of [-1, 1]) {
      const o = add([
        rect(26, 18), pos(e.pos.x + lado * 50, e.pos.y + ch / 2 - 9), anchor("center"),
        color(255, 170, 60), area(), "onda",
      ]);
      o.onUpdate(() => o.move(lado * 170, 0));
      wait(1.8, () => o.exists() && destroy(o));
    }
  }
  function venceu() {
    ctx.saindo = true; // nada mais pode acontecer na sala (portas, dano, queda) até a tela final
    shake(16);
    tocar("vitoria");
    if (!jogo.derrotados.includes(ctx.id)) jogo.derrotados.push(ctx.id);
    salvar();
    aviso("Chefão derrotado!", "", 2500);
    wait(2.6, () => go("fim"));
  }
  if (tipo === "chefe") {
    e.onGround(() => {
      if (e.noAr && time() - e.noArDesde > 0.25) { e.noAr = false; onda(); shake(6); }
    });
    // barra de vida grande no alto da tela
    add([rect(300, 10), pos(LARGURA / 2 - 150, 34), fixed(), color(40, 0, 0), z(100)]);
    const preenchimento = add([rect(300, 10), pos(LARGURA / 2 - 150, 34), fixed(), color(230, 50, 50), z(101)]);
    add([text("CHEFAO", { size: 12 }), pos(LARGURA / 2, 28), anchor("center"), fixed(), color(255, 255, 255), z(102)]);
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
    const dx = j.pos.x - e.pos.x;
    const dy = Math.abs(j.pos.y - e.pos.y);
    let vel = cfg.vel;

    e.tonto = Math.max(0, e.tonto - dt());
    if (e.tonto <= 0 && e.estavaTonto) { visual.color = corBase; visual.angle = 0; } // acordou
    e.estavaTonto = e.tonto > 0;
    // empurrão do golpe: some rápido
    if (Math.abs(e.empurrao) > 5) { e.move(e.empurrao, 0); e.empurrao *= Math.max(0, 1 - dt() * 8); } else e.empurrao = 0;

    if (e.tonto > 0) {
      // tonto: fica parado, balançando e amarelo (dá tempo de morder de novo)
      visual.color = Math.floor(time() * 10) % 2 ? rgb(255, 240, 120) : corBase;
      visual.angle = Math.sin(time() * 14) * 6;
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
        tocar("alarme");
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
        e.tiro = 1.8;
        tocar("tiro");
        const dirTiro = e.dir;
        const bala = add([
          rect(12, 5), pos(e.pos.x + dirTiro * 26, e.pos.y - 4), anchor("center"),
          color(255, 80, 60), area(), "bala", { dano: 1, doenca: "ferrugem", chance: 0.3 },
        ]);
        bala.onUpdate(() => bala.move(dirTiro * 190, 0));
        bala.onCollide("chao", () => destroy(bala));
        wait(1.6, () => bala.exists() && destroy(bala));
      }
    }

    if (tipo === "chefe") {
      if (!e.ativo && Math.abs(dx) < 520) { e.ativo = true; tocar("chefe"); aviso("CHEFÃO!", "Pule as ondas de choque e morda com cuidado", 3000); } // acorda quando o jogador chega perto
      if (!e.ativo) vel = 0;
      else {
        e.dir = Math.sign(dx) || e.dir;
        vel = cfg.vel * (e.fase2 ? 1.7 : 1);
        if (Math.abs(dx) < 70) vel = 0;
        e.tiroChefe -= dt();
        if (e.tiroChefe <= 0 && Math.abs(dx) > 150) { tiros(); e.tiroChefe = e.fase2 ? 2 : 3.2; }
        e.salto -= dt();
        if (e.salto <= 0 && e.isGrounded() && Math.abs(dx) > 100) {
          e.jump(520);
          e.noAr = true; e.noArDesde = time();
          e.salto = e.fase2 ? 3.5 : 5.5;
        }
      }
    }

    let avanco = 0; // quanto o desenho "se joga" para frente no soco
    if (tipo === "bruto" || tipo === "chefe") {
      e.esperaSoco -= dt();
      if (e.soco > 0) {
        // soco em andamento: primeiro puxa o braço (laranja), depois bate
        e.soco -= dt();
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
          e.esperaSoco = 1.8;
          if (e.punho) destroy(e.punho);
          e.punho = null;
        }
      } else if (e.esperaSoco <= 0 && Math.abs(dx) < (tipo === "chefe" ? 120 : 80) && dy < (tipo === "chefe" ? 90 : 50)) {
        e.soco = 0.55;
        e.dir = Math.sign(dx) || e.dir;
      }
    }

    if (tipo === "chefe" && e.noAr) vel = Math.max(vel, 90); // no pulo ele se joga para cima do jogador
    // não anda para fora da beirada (plataformas): vira ou, se estiver perseguindo, para
    if (tipo !== "chefe" && vel > 0 && e.isGrounded() && !ctx.solidoEm(e.pos.x + e.dir * (cw / 2 + 6), e.pos.y + ch / 2 + 6)) {
      if (e.alerta > 0) vel = 0; else e.dir = -e.dir;
    }
    e.move(e.dir * vel, 0);
    visual.flipX = e.dir < 0; // os desenhos olham para a direita
    animar(visual, k, ch / 2, vel > 0, e.isGrounded());
    visual.pos.x = avanco * e.dir;
    if (e.pos.y > ctx.altura + 200) destroy(e); // caiu num buraco
  });
  return e;
}
