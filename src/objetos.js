// OBJETOS DA SALA: moedas, corações, itens especiais, casinha e loja.
// Todas as funções recebem `ctx`, o "pacote" da sala atual (veja sala.js).
import { T, PODERES, VIDA_INICIAL, FOME_SUPER, AMULETOS, MAX_AMULETOS, MELHORIAS, FRAGMENTOS_POR_VIDA } from "./config.js";
import { jogo, salvar, usando, tesourosDaRegiao } from "./estado.js";
import { SALAS } from "./mundo.js";
import { tocar } from "./sons.js";
import { aviso, abrirLoja } from "./interface.js";
import { faiscas, efeito } from "./efeitos.js";
import { ARTE } from "./arte.js";

// desenha um desenho novo (de assets/arte) com a largura pedida, com o pé/base em (x, y) do objeto
function desenharArte(nome, x, y, largura, quadro = 0) {
  const a = ARTE[nome];
  drawSprite({ sprite: "arte-" + nome, frame: quadro, pos: vec2(x, y), anchor: "bot", width: largura, height: (largura * a.h) / a.w });
}

// ---------- COISAS QUE CAEM DOS INIMIGOS ----------
// Moedas (e às vezes um coraçãozinho) pulam para fora do inimigo, caem no chão e
// vão sozinhas até o cachorro se ele chegar perto (ímã).
export function soltarMoedas(ctx, x, y, total) {
  const valores = [];
  if (usando("coleira")) total = Math.round(total * 1.5);  // Coleira da Sorte
  let resto = total;
  while (resto >= 5 && valores.length < 8) { valores.push(5); resto -= 5; } // moeda grande vale 5
  while (resto > 0 && valores.length < 14) { valores.push(1); resto--; }
  if (resto > 0) valores[valores.length - 1] += resto; // sobrou? a última moeda vale mais (ninguém perde moeda)
  valores.forEach((v) => criarColetavel(ctx, x, y, "moeda", v));
}
export function soltarCoracao(ctx, x, y) {
  criarColetavel(ctx, x, y, "coracao", 1);
}

function criarColetavel(ctx, x, y, tag, valor) {
  const ehMoeda = tag === "moeda";
  const largura = ehMoeda ? (valor > 1 ? 24 : 16) : 20;          // tamanho na tela (moeda grande vale 5)
  const m = add([
    sprite(ehMoeda ? "ui-moeda_pata" : "ui-coracao_vida"), scale(largura / 96), pos(x, y), anchor("center"), opacity(1),
    area(), z(20), tag,
    { valor, vx: rand(-90, 90), vy: rand(-280, -140), vida: 14, idade: 0 },
  ]);
  m.onUpdate(() => {
    const d = dt();
    m.vida -= d; m.idade += d;
    if (m.vida <= 0) return destroy(m);
    m.opacity = m.vida < 3 && Math.floor(time() * 10) % 2 ? 0.3 : 1; // pisca antes de sumir
    const j = ctx.jogador;
    if (j && m.idade > 0.5) { // ímã: perto do cachorro, o objeto vai até ele
      const dx = j.pos.x - m.pos.x, dy = j.pos.y - m.pos.y, dist = Math.hypot(dx, dy);
      const raio = jogo.buffIma > 0 ? 900 : 70;            // com o item "ímã": as moedas da sala toda vêm
      const vel = jogo.buffIma > 0 ? 420 : 240;
      if (dist < raio && dist > 1 && (jogo.buffIma > 0 ? tag === "moeda" : true)) { m.pos.x += (dx / dist) * vel * d; m.pos.y += (dy / dist) * vel * d; return; }
    }
    m.vy += 900 * d;
    m.pos.x += m.vx * d; m.pos.y += m.vy * d;
    if (m.vy > 0 && ctx.solidoEm(m.pos.x, m.pos.y + 6)) {              // bateu no chão
      m.pos.y = Math.floor((m.pos.y + 6) / T) * T - 6;
      m.vy = -m.vy * 0.35; m.vx *= 0.6;
      if (Math.abs(m.vy) < 40) m.vy = 0;
    }
    if (ctx.solidoEm(m.pos.x + Math.sign(m.vx) * 6, m.pos.y)) m.vx = -m.vx * 0.5; // bateu na parede
    if (m.pos.y > ctx.altura + 100) destroy(m);                                    // caiu num buraco
  });
}

// A sacola das moedas perdidas (modo difícil): pegue de volta no lugar onde desmaiou!
export function criarSacola(ctx, x, y, moedas) {
  const s = add([pos(x, y), anchor("center"), area({ shape: new Rect(vec2(0, 0), 30, 30) }), z(20), "sacola", {
    moedas,
    draw() {
      if (ARTE.sacola_moedas) { desenharArte("sacola_moedas", 0, 14, 30); return; }
      drawCircle({ pos: vec2(0, 4), radius: 12, color: rgb(170, 120, 55), outline: { width: 2, color: rgb(80, 50, 20) } });
      drawRect({ pos: vec2(-6, -12), width: 12, height: 5, color: rgb(200, 60, 50) });
      drawCircle({ pos: vec2(0, 4), radius: 5, color: rgb(255, 215, 80) });
    },
  }]);
  s.onUpdate(() => (s.pos.y = y + Math.sin(time() * 4) * 2));
  return s;
}

// ---------- ITENS ESPECIAIS (poderes, ossos...) ----------
export function criarItem(ctx, info, idItem, x, y) {
  // qual desenho e que tamanho: poderes e ossos têm o deles; amuletos e melhorias (itens especiais dos segredos) também
  let nome = info.poder ? "poder-" + info.poder : info.osso ? "ui-osso_dourado" : info.fragmento ? (ARTE.fragmento_coracao ? "arte-fragmento_coracao" : "ui-coracao_vida") : info.carneRara ? "ui-carne" : "ui-coracao_vida";
  let tam = info.poder ? 30 / 72 : info.fragmento && ARTE.fragmento_coracao ? 28 / ARTE.fragmento_coracao.w : 28 / 96;
  if (info.amuleto && ARTE["amuleto_" + info.amuleto]) { nome = "arte-amuleto_" + info.amuleto; tam = 30 / ARTE["amuleto_" + info.amuleto].w; }
  if (info.melhoria) { nome = "poder-" + (MELHORIAS[info.melhoria].requer || "mordidaAr"); tam = 30 / 72; }
  const it = add([
    sprite(nome), scale(tam), pos(x, y), anchor("center"), area(), z(15), "item", { info, idItem, y0: y },
  ]);
  it.onUpdate(() => (it.pos.y = it.y0 + Math.sin(time() * 3) * 3)); // flutua
}

export function pegarItem(ctx, it) {
  const { info, idItem } = it;
  destroy(it);
  jogo.coletados.push(idItem);
  // pegou o último tesouro do mundo: prêmio (moedas + vida cheia)
  const reg = ctx.sala.regiao, marca = "mundo:" + reg;
  const t = tesourosDaRegiao(reg, SALAS);
  if (t.total > 0 && t.pegos >= t.total && !jogo.coletados.includes(marca)) {
    jogo.coletados.push(marca);
    wait(1.2, () => { jogo.moedas += 100; jogo.vida = jogo.vidaMax; tocar("poder"); aviso("Mundo completo!", "Todos os tesouros! +100 moedas e vida cheia", 5000); });
  }
  if (info.poder) {
    jogo.habilidades[info.poder] = true;
    tocar("poder");
    aviso("Poder novo: " + PODERES[info.poder].nome + "!", PODERES[info.poder].dica, 5000);
    document.body.classList.toggle("tem-dash", jogo.habilidades.dash);
  } else if (info.osso) {
    jogo.ossos++; jogo.vidaMax = VIDA_INICIAL + jogo.ossos; jogo.vida = jogo.vidaMax;
    tocar("item"); aviso("Osso dourado!", "Vida máxima +1");
  } else if (info.amuleto) {
    if (!jogo.amuletos.tem.includes(info.amuleto)) jogo.amuletos.tem.push(info.amuleto);
    if (jogo.amuletos.usa.length < MAX_AMULETOS && !jogo.amuletos.usa.includes(info.amuleto)) jogo.amuletos.usa.push(info.amuleto);
    tocar("poder"); aviso("Amuleto secreto: " + AMULETOS[info.amuleto].nome + "!", AMULETOS[info.amuleto].desc, 5000);
  } else if (info.melhoria) {
    if (!jogo.melhorias.includes(info.melhoria)) jogo.melhorias.push(info.melhoria);
    tocar("poder"); aviso("Melhoria secreta: " + MELHORIAS[info.melhoria].nome + "!", MELHORIAS[info.melhoria].desc, 5000);
  } else if (info.fragmento) {
    jogo.fragmentos++;
    if (jogo.fragmentos >= FRAGMENTOS_POR_VIDA) {
      jogo.fragmentos = 0; jogo.ossos++; jogo.vidaMax = VIDA_INICIAL + jogo.ossos; jogo.vida = jogo.vidaMax;
      tocar("poder"); aviso("Coração completo!", `${FRAGMENTOS_POR_VIDA} fragmentos viraram +1 de vida máxima`);
    } else { tocar("item"); aviso("Fragmento de coração!", `${jogo.fragmentos}/${FRAGMENTOS_POR_VIDA} (com ${FRAGMENTOS_POR_VIDA} você ganha +1 de vida)`); }
  } else if (info.carneRara) {
    jogo.forca++;
    tocar("item"); aviso("Carne rara!", "Sua mordida ficou mais forte para sempre");
  } else if (info.itens) {
    const nomes = { racao: "ração", vacina: "vacina", carne: "carne", superRacao: "super ração", energia: "água de energia", escudo: "escudo", ima: "ímã" };
    for (const k in info.itens) jogo.itens[k] += info.itens[k];
    tocar("item"); aviso("Você achou itens!", Object.entries(info.itens).map(([k, n]) => `${n}x ${nomes[k] || k}`).join(", "));
  }
  faiscas(it.pos.x, it.pos.y, [255, 230, 120], 10);
  salvar();
}

// ---------- CASINHA E LOJA ----------
// Objetos "interagíveis": o cachorro chega perto, aperta CIMA e acontece a ação.
export function criarCasinha(ctx, x, yBase) {
  add([
    pos(x - 6, yBase), z(5), "interagivel",
    {
      nome: "casinha", cx: x + T / 2, cy: yBase - 20, dica: "CIMA: descansar",
      acao: () => descansar(ctx),
      draw() {
        const acesa = jogo.casinha && jogo.casinha.sala === ctx.id;
        if (ARTE.casinha) { desenharArte(acesa && ARTE.casinha_acesa ? "casinha_acesa" : "casinha", 22, 0, 54); return; }
        drawRect({ pos: vec2(2, -28), width: 40, height: 28, color: rgb(150, 100, 55), outline: { width: 2, color: rgb(70, 40, 20) } });
        drawTriangle({ p1: vec2(-2, -28), p2: vec2(22, -46), p3: vec2(46, -28), color: rgb(180, 60, 50) });
        drawRect({ pos: vec2(14, -18), width: 16, height: 18, color: rgb(40, 25, 20) });
        drawCircle({ pos: vec2(38, -36), radius: 4, color: acesa ? rgb(255, 230, 100) : rgb(120, 120, 120) });
      },
    },
  ]);
}

export function criarLoja(ctx, x, yBase) {
  add([
    pos(x - 12, yBase), z(5), "interagivel",
    {
      nome: "loja", cx: x + T / 2, cy: yBase - 20, dica: "CIMA: abrir a loja",
      acao: () => abrirLoja(),
      draw() {
        if (ARTE.loja) {
          if (ARTE.gato_anim) desenharArte("gato_anim", 28, -8, 40, Math.floor(time() * 2) % 2); // o gato atrás do balcão (parado, piscando)
          desenharArte("loja", 28, 0, 76);
          return;
        }
        drawRect({ pos: vec2(0, -22), width: 56, height: 22, color: rgb(130, 85, 45), outline: { width: 2, color: rgb(70, 40, 20) } });
        for (let i = 0; i < 4; i++) drawRect({ pos: vec2(-4 + i * 16, -56), width: 16, height: 12, color: i % 2 ? rgb(240, 240, 240) : rgb(210, 60, 60) });
        drawRect({ pos: vec2(-2, -44), width: 3, height: 22, color: rgb(90, 60, 30) });
        drawRect({ pos: vec2(55, -44), width: 3, height: 22, color: rgb(90, 60, 30) });
        // o gato mercador
        drawRect({ pos: vec2(20, -36), width: 16, height: 14, color: rgb(230, 150, 60) });
        drawCircle({ pos: vec2(28, -40), radius: 9, color: rgb(240, 160, 70) });
        drawTriangle({ p1: vec2(20, -44), p2: vec2(21, -56), p3: vec2(27, -47), color: rgb(240, 160, 70) });
        drawTriangle({ p1: vec2(36, -44), p2: vec2(35, -56), p3: vec2(29, -47), color: rgb(240, 160, 70) });
        drawCircle({ pos: vec2(25, -41), radius: 1.6, color: rgb(20, 20, 20) });
        drawCircle({ pos: vec2(31, -41), radius: 1.6, color: rgb(20, 20, 20) });
      },
    },
  ]);
}

function descansar(ctx) {
  if (ctx.saindo) return;      // já está descansando
  ctx.saindo = true;
  jogo.vida = jogo.vidaMax;
  jogo.fome = Math.max(jogo.fome, FOME_SUPER);
  jogo.doenca = null; jogo.doencaT = 0;
  jogo.casinha = { sala: ctx.id };
  salvar();
  tocar("descansar");
  aviso("Descansou!", "Vida cheia. Os robôs voltaram...");
  wait(0.8, () => go("sala", { id: ctx.id, entrada: "H" }));
}
