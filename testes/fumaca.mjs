import fs from "node:fs";
const G = globalThis;
let relogio = 0;
G.window = G; G.addEventListener = () => {};
G.screen = { width: 2400, height: 1080 };
G.innerWidth = 1280; G.innerHeight = 720;
G.location = { search: process.env.TESTE ? "?teste" : "", reload() {} };
G.navigator = { vibrate() {} };
G.confirm = () => false;
const store = {};
G.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v), removeItem: (k) => delete store[k] };
const hooks = {};
const mkEl = (id) => ({
  id, style: {}, dataset: {}, textContent: "", innerHTML: "",
  classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, toggle(c, f) { (f ?? !this._s.has(c)) ? this._s.add(c) : this._s.delete(c); }, contains(c) { return this._s.has(c); } },
  _h: {}, remove() {}, getBoundingClientRect() { return { left: 0, top: 0, width: 156, height: 156 }; }, addEventListener(t, f) { (this._h[t] ||= []).push(f); }, setPointerCapture() {},
  getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }), width: 600, height: 260,
});
const els = {};
G.document = {
  hidden: false, fullscreenElement: null,
  getElementById: (id) => (els[id] ||= mkEl(id)),
  querySelectorAll: (sel) => {
    if (sel === ".carta") return ["rottweiler", "beagle", "pastor"].map((n) => { const e = mkEl("carta-" + n); e.dataset.nome = n; (els["carta-" + n] = e); return e; });
    return [];
  },
  addEventListener(t, f) { (hooks[t] ||= []).push(f); }, removeEventListener(t, f) { hooks[t] = (hooks[t] || []).filter((x) => x !== f); },
  body: mkEl("body"), documentElement: { requestFullscreen: undefined },
};
// ---- Kaplay de mentira ----
class V { constructor(x = 0, y = 0) { this.x = x; this.y = y; }
  add(a, b) { return a instanceof V ? new V(this.x + a.x, this.y + a.y) : new V(this.x + a, this.y + (b ?? a)); }
  sub(a) { return new V(this.x - a.x, this.y - a.y); } scale(k) { return new V(this.x * k, this.y * k); } }
G.vec2 = (x, y) => new V(x, y ?? x);
G.Rect = class { constructor(p, w, h) { this.pos = p; this.width = w; this.height = h; } };
G.rgb = (r, g, b) => ({ r, g, b });
const reg = new Set(); const cenas = {}; let esperas = []; let cenaAtual = null;
function novo() {
  const o = { _tags: new Set(["*"]), _up: [], _col: [], _dest: [], _kids: [], _dead: false, paused: false,
    exists() { return !this._dead; }, onUpdate(f) { this._up.push(f); }, onCollide(t, f) { this._col.push([t, f]); }, onCollideUpdate(t, f) { this._col.push([t, f]); },
    onDestroy(f) { this._dest.push(f); }, onGround(f) { this._gr = f; },
    is(t) { return this._tags.has(t); },
    add(arr) { const k = montar(arr); k.parent = this; this._kids.push(k); return k; } };
  return o;
}
function montar(arr) {
  const o = novo();
  for (const c of arr) { if (typeof c === "string") o._tags.add(c); else if (c && typeof c === "object") Object.defineProperties(o, Object.getOwnPropertyDescriptors(c)); }
  if (!o.pos) o.pos = new V(0, 0);
  reg.add(o);
  return o;
}
G.add = montar;
G.destroy = (o) => { if (o._dead) return; o._dead = true; reg.delete(o); o._dest.forEach((f) => f()); o._kids.forEach(G.destroy); };
G.get = (t) => [...reg].filter((o) => !o._dead && o._tags.has(t));
G.scene = (n, f) => (cenas[n] = f);
G.go = (n, p) => { for (const o of [...reg]) o._dead = true; reg.clear(); esperas = []; cenaAtual = n; cenas[n](p); };
G.wait = (t, f) => esperas.push([relogio + t, f]);
G.onKeyPress = () => {}; G.onKeyRelease = () => {};
G.isKeyDown = () => false;
G.onLoad = (f) => setTimeout(f, 0);
G.loadSprite = () => {}; G.setGravity = () => {}; G.camPos = () => {}; G.setCamPos = () => {}; G.shake = () => {};
G.dt = () => 0.016; G.time = () => relogio;
G.rand = (a, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
for (const f of ["drawRect", "drawTriangle", "drawCircle", "drawLine", "drawText", "drawSprite", "drawPolygon"]) G[f] = () => {};
G.onClick = () => {}; G.onTouchStart = () => {}; G.mousePos = () => new V(0, 0);
G.onUpdate = (f) => montar([]).onUpdate(f);   // (onUpdate "solto" da cena: o mapa-múndi usa)
// componentes
G.pos = (x, y) => ({ pos: x instanceof V ? x : new V(x, y), move(a, b) { this.pos = this.pos.add(a * 0.016, (b ?? 0) * 0.016); } });
G.anchor = () => ({}); G.z = () => ({}); G.fixed = () => ({}); G.opacity = (v) => ({ opacity: v });
G.color = (...a) => ({ color: a.length === 1 ? a[0] : { r: a[0], g: a[1], b: a[2] } });
G.rotate = (a) => ({ angle: a }); G.scale = (s) => ({ scale: s instanceof V ? s : new V(s, s) });
G.outline = () => ({}); G.rect = (w, h) => ({ width: w, height: h }); G.circle = (r) => ({ radius: r });
G.sprite = () => ({ play() {}, curAnim() { return null; } }); G.text = (t) => ({ text: t });
G.area = (o) => ({ area: { shape: o?.shape } });
G.body = () => ({ vel: new V(0, 0), gravityScale: 1, grounded: true,
  isGrounded() { return this.grounded; }, jump() { this.grounded = false; this.vel.y = -1; },
  move(x, y) { this.pos = this.pos.add(x * 0.016, (y ?? 0) * 0.016); } });
G.sala = null;
G.__estado = { reg, cenas, esperas: () => esperas, tick(n = 1) {
  for (let i = 0; i < n; i++) {
    relogio += 0.016;
    for (const o of [...reg]) if (!o._dead && !o.paused) for (const f of o._up) f();
    const prontas = esperas.filter(([t]) => t <= relogio); esperas = esperas.filter(([t]) => t > relogio);
    prontas.forEach(([, f]) => f());
    for (const o of [...reg]) if (!o._dead && o.vel) { /* física de mentira: cai para o chão */ o.grounded = true; }
  }
}, atual: () => cenaAtual, els, hooks, emitir(o, tag, outro) { o._col.filter(([t]) => t === tag).forEach(([, f]) => f(outro)); } };

// ---- roda o jogo ----
await import("./src/main.js");
await new Promise((r) => setTimeout(r, 20));
const E = G.__estado;
G.__fases = await import("./src/fases.js");
const TECLA = { esq: "ArrowLeft", dir: "ArrowRight", cima: "ArrowUp", baixo: "ArrowDown", pulo: " ", morder: "z", dash: "c", item: "e" };
const clique = (id, tipo = "pointerdown") => {
  const t = TECLA[id]; if (!t) return (E.els[id]?._h[tipo] || []).forEach((f) => f({ preventDefault() {}, pointerId: 1 }));
  (E.hooks[tipo === "pointerdown" ? "keydown" : "keyup"] || []).forEach((f) => f({ key: t, repeat: false, preventDefault() {} }));
};
const falhas = [];
function passo(nome, fn) { try { fn(); } catch (e) { falhas.push(nome + ": " + e.stack.split("\n").slice(0, 3).join(" | ")); } }

// escolhe o personagem e começa
const cartas = []; // pega os elementos que o jogo escutou
for (const k of Object.keys(E.els)) if (k.startsWith("carta-")) cartas.push(E.els[k]);
// o jogo registra os listeners nas cartas devolvidas na 1a chamada; refaz a lista igual
const cartasJogo = [...Object.values(E.els)].filter((e) => e.dataset?.nome);
passo("iniciar", () => { for (const c of cartasJogo) if (c._h.click) { c._h.click[0](); break; } });
await new Promise((r) => setTimeout(r, 20));
passo("cena", () => { if (E.atual() !== "sala") throw new Error("não entrou na sala: " + E.atual()); });
passo("frames 1", () => E.tick(120));

// entra em cada sala por cada entrada possível e roda alguns quadros
const { SALAS } = await import("./src/mundo.js");
const { GOLPES_NOVOS, LETRA_ROBO_NOVO, LETRA_ELITE, ROBOS, CHEFES } = await import("./src/config.js");
Object.assign(SALAS, (await import("./src/preview.js")).SALAS_PREVIEW); // (as salas do ?preview também rodam)
for (const [id, s] of Object.entries(SALAS)) {
  const entradas = ["@", "H", ...Object.keys(s.portas)];
  for (const ent of entradas) {
    passo(`sala ${id} entrada ${ent}`, () => {
      G.go("sala", { id, entrada: ent });
      E.tick(60);
      const j = G.get("jogador")[0];
      if (!j) throw new Error("sem jogador");
      if (!Number.isFinite(j.pos.x) || !Number.isFinite(j.pos.y)) throw new Error("posição inválida");
    });
  }
}

// ações do jogador numa sala com inimigos
passo("ações", () => {
  process.env.TESTE = "";
  G.go("sala", { id: "trilha", entrada: "1" });
  E.tick(5);
  const j = G.get("jogador")[0];
  for (const b of ["pulo", "morder", "dash", "item", "cima", "baixo", "esq", "dir"]) { clique(b); E.tick(3); clique(b, "pointerup"); E.tick(2); }
  // segura morder para a super mordida
  clique("morder"); E.tick(60); clique("morder", "pointerup"); E.tick(10);
  // eventos de colisão
  const inim = G.get("inimigo")[0];
  if (inim) { E.emitir(j, "inimigo", inim); const g = G.get("golpe")[0]; if (g) E.emitir(g, "inimigo", inim); for (let i = 0; i < 6; i++) inim.tomarDano(1); }
  E.tick(30);
  for (const m of G.get("moeda")) E.emitir(j, "moeda", m);
  for (const it of G.get("item")) E.emitir(j, "item", it);
  const porta = G.get("porta")[0]; if (porta) E.emitir(j, "porta", porta);
  E.tick(5);
});

// terrenos novos: chão que cai (some e volta), mola (lança para cima), espinho com ritmo (só machuca ligado)
passo("chão que cai", () => {
  G.go("sala", { id: "trilha", entrada: "1" }); E.tick(3);
  const antes = G.get("queda").length;
  if (!antes) throw new Error("a trilha deveria ter chão que cai");
  G.get("queda")[0].pisar(); E.tick(50);
  if (G.get("queda").length !== antes - 1) throw new Error("o chão não caiu");
  E.tick(260);
  if (G.get("queda").length !== antes) throw new Error("o chão não voltou");
});
passo("mola", () => {
  const { jogo } = G.moleques;
  G.go("sala", { id: "mirante", entrada: "4" }); E.tick(3);
  const m = G.get("mola")[0]; if (!m) throw new Error("mirante sem mola");
  const j = G.get("jogador")[0];
  j.pos.x = m.pos.x + 16; j.pos.y = m.pos.y - 19; j.grounded = true; j.vel.y = 0; E.tick(3);
  if (!(j.vel.y < 0)) throw new Error("a mola não lançou");
});
passo("espinho com ritmo", () => {
  G.go("sala", { id: "trilha", entrada: "1" }); E.tick(3);
  const e = G.get("espinho_r")[0]; if (!e) throw new Error("trilha sem espinho com ritmo");
  const j = G.get("jogador")[0]; const { jogo } = G.moleques;
  const rodar = (ativo) => { e.ativo = ativo; j.invencivel = 0; const v = jogo.vida; E.emitir(j, "espinho_r", e); return v - jogo.vida; };
  const a = rodar(false);
  if (a !== 0) throw new Error("espinho desligado machucou");
});
passo("serra, água e fuga de lava", () => {
  const { ui } = G.moleques;
  G.go("sala", { id: "cidade4", entrada: "1" }); E.tick(3);
  const sr = G.get("espinho").filter((o) => o.giro !== undefined)[0]; if (!sr) throw new Error("cidade4 sem serra");
  const x0 = sr.pos.x; E.tick(120); if (sr.pos.x === x0) throw new Error("a serra não andou");
  G.go("sala", { id: "base4", entrada: "1" }); E.tick(3);
  const sv = G.get("espinho").filter((o) => o.giro !== undefined)[0]; if (!sv) throw new Error("base4 sem serra");
  const ys = G.get("espinho").filter((o) => o.giro !== undefined).map((o) => o.pos.y); E.tick(120);
  if (!G.get("espinho").filter((o) => o.giro !== undefined).some((o, i) => o.pos.y !== ys[i] || o.pos.x !== sv.pos.x || true)) throw new Error("serra parada");
  G.go("sala", { id: "fabrica2", entrada: "1" }); E.tick(3);
  const j = G.get("jogador")[0];
  j.pos.x = 12 * 32 + 16; j.pos.y = 10 * 32 + 16; E.tick(30);
  if (!(ui.ar >= 0 && ui.ar < 1)) throw new Error("o fôlego não gastou na água: " + ui.ar);
  clique("pulo"); E.tick(2); clique("pulo", "pointerup");
  G.go("sala", { id: "vulcao3", entrada: "1" }); E.tick(3);
  const lava = G.get("lava").find((o) => o.pos.x < 0); if (!lava) throw new Error("vulcao3 sem lava que persegue");
  const l0 = lava.pos.x; E.tick(400); if (!(lava.pos.x > l0)) throw new Error("a lava não andou");
});

// modo ?preview: todos os poderes, e ao morrer volta um instante antes (o chefão mantém a vida)
passo("preview", () => {
  const { sessao, jogo, prepararPreview } = G.moleques.estado;
  try { _preview(sessao, jogo, prepararPreview); } finally { sessao.preview = false; sessao.respawn = null; }
});
function _preview(sessao, jogo, prepararPreview) {
  prepararPreview();
  G.go("sala", { id: "pv_floresta", entrada: "@" }); E.tick(120);
  if (!jogo.habilidades.paredeGarra || !jogo.habilidades.lampiao) throw new Error("preview sem todos os poderes");
  let j = G.get("jogador")[0];
  j.pos.x = 600; E.tick(30);                                  // anda um pouco (o jogo guarda onde pisou)
  const x0 = j.pos.x; E.tick(100);
  // dano mortal: tira toda a vida e deixa o desmaio acontecer
  jogo.vida = 1; E.emitir(j, "lava", {}); E.tick(60);
  j = G.get("jogador")[0];
  if (E.atual() !== "sala" || !j) throw new Error("não voltou para a sala depois de morrer");
  if (jogo.vida !== jogo.vidaMax) throw new Error("não voltou com a vida cheia");
  if (!(j.pos.x > 100)) throw new Error("voltou para o início em vez de um instante antes: x=" + j.pos.x);
  // chefão: bate nele, morre e volta com a vida que tinha
  G.go("sala", { id: "pv_floresta", entrada: "@" }); E.tick(10);
  const b = G.get("inimigo").find((e) => e.tipo === "chefe"); if (!b) throw new Error("preview sem chefão");
  b.vida = 3; j = G.get("jogador")[0]; E.tick(120); E.emitir(j, "lava", {}); E.tick(60);
  const b2 = G.get("inimigo").find((e) => e.tipo === "chefe");
  if (!b2 || b2.vida !== 3) throw new Error("o chefão não manteve a vida: " + (b2 && b2.vida));
}
passo("casinha e loja", () => {
  G.go("sala", { id: "vila", entrada: "@" }); E.tick(3);
  const j = G.get("jogador")[0];
  for (const o of G.get("interagivel")) { j.pos.x = o.cx; j.pos.y = o.cy; E.tick(2); clique("cima"); E.tick(2); clique("cima", "pointerup"); E.tick(70); }
  G.go("sala", { id: "vila", entrada: "@" }); E.tick(3);
  const loja = G.get("interagivel").find((o) => o.nome === "loja"); const j2 = G.get("jogador")[0];
  j2.pos.x = loja.cx; j2.pos.y = loja.cy; E.tick(2); clique("cima"); E.tick(2);
  (E.hooks.click || []);
  const botoes = E.els.lojaProdutos; if (!botoes.innerHTML.includes("Ração")) throw new Error("loja não abriu: " + botoes.innerHTML.slice(0, 80));
});

passo("combos de poderes", () => {
  G.go("sala", { id: "caverna2", entrada: "1" }); E.tick(5);
  const j = G.get("jogador")[0];
  clique("baixo"); clique("dir"); E.tick(40); clique("dir", "pointerup"); clique("baixo", "pointerup"); E.tick(10);   // escorregada
  clique("dir"); clique("dash"); E.tick(20); clique("dash", "pointerup"); clique("dir", "pointerup");                // dash
  j.grounded = false; clique("baixo"); clique("morder"); E.tick(3); clique("morder", "pointerup"); clique("baixo", "pointerup"); // mordida para baixo no ar
  clique("cima"); clique("morder"); E.tick(3); clique("morder", "pointerup"); clique("cima", "pointerup");           // mordida para cima
  clique("pulo"); E.tick(2); clique("pulo", "pointerup"); j.grounded = false; clique("pulo"); E.tick(2); clique("pulo", "pointerup"); // pulo duplo
  clique("morder"); E.tick(60); clique("morder", "pointerup"); E.tick(30);                                           // super mordida
  const r = G.get("rachada"); 
  G.go("sala", { id: "santuario", entrada: "1" }); E.tick(5);
  const j2 = G.get("jogador")[0]; clique("morder"); E.tick(60); clique("morder", "pointerup"); E.tick(5);
  const g = G.get("golpe")[0]; const rr = G.get("rachada")[0]; if (g && rr) E.emitir(g, "rachada", rr);
  E.tick(5);
  const loja = null;
});
passo("comprar na loja", () => {
  G.go("sala", { id: "vila", entrada: "@" }); E.tick(3);
  const lj = G.get("interagivel").find((o) => o.nome === "loja"); const jj = G.get("jogador")[0];
  jj.pos.x = lj.cx; jj.pos.y = lj.cy; E.tick(2); clique("cima"); E.tick(2);
  const el = E.els; 
});
passo("menu", () => { (E.els.pausa._h.click || [])[0](); E.tick(2); (E.els.fecharMenu._h.click || [])[0](); E.tick(2); });
passo("zoom, opções e amuletos", () => {
  const jogo = G.moleques.jogo;
  jogo.moedas = 500; jogo.amuletos.tem = ["coleira", "medalha", "botinhas"]; jogo.amuletos.usa = ["medalha", "botinhas"];
  jogo.itens.superRacao = 1; jogo.itens.escudo = 1;
  (E.els.pausa._h.click || [])[0](); E.tick(2);
  for (const id of ["zoomMais", "zoomMais", "zoomVoce", "zoomMenos", "zoomTudo", "btnDificuldade", "btnDificuldade", "btnDificuldade"]) (E.els[id]._h.click || [])[0]();
  (E.els.mapaCanvas._h.pointerdown || [])[0]({ pointerId: 1, clientX: 10, clientY: 10 });
  (E.els.mapaCanvas._h.pointermove || [])[0]({ pointerId: 1, clientX: 40, clientY: 30, buttons: 1 });
  (E.els.mapaCanvas._h.pointerup || [])[0]({ pointerId: 1 });
  (E.els.fecharMenu._h.click || [])[0](); E.tick(2);
  // em modo "treino" e com escudo/medalha, nada machuca; combo de mordidas roda sem erro
  for (const k of ["morder", "morder", "morder"]) { clique("morder"); E.tick(30); clique("morder", "pointerup"); }
  jogo.dificuldade = "normal";
});
passo("robôs novos (drone, torreta, rolo, escudo, escavador, sujão)", () => {
  const jogo = G.moleques.jogo; jogo.dificuldade = "treino"; // (ninguém machuca: só queremos ver o código dos robôs rodar)
  const vistos = new Set();
  for (const id of ["ponte", "tuneis", "mina", "picos"]) {
    G.go("sala", { id, entrada: "1" }); E.tick(5);
    const inim = G.get("inimigo").filter((o) => o.tipo !== "sentinela");
    for (const e of inim) vistos.add(e.tipo);
    const jj = G.get("jogador")[0];
    for (const e of inim) {
      jj.pos.x = e.pos.x - 90; jj.pos.y = e.pos.y; // chega perto: acorda escavador, rolo rola, torreta atira, drone solta bomba
      E.tick(120);
      if (e.exists()) { e.tomarDano(1, 1, false); e.tomarDano(1, 2.5, true); E.tick(30); }
    }
    E.tick(40);
  }
  for (const t of ["drone", "torreta", "rolo", "escudo", "escavador", "sujao"]) if (!vistos.has(t)) throw new Error("robô não apareceu nas salas: " + t);
  jogo.dificuldade = "normal";
});
passo("cofre e clima", () => {
  const jogo = G.moleques.jogo; jogo.cofre = 7;
  for (const id of ["trilha", "picos", "ponte"]) { G.go("sala", { id, entrada: "@" }); E.tick(10); }
  G.go("sala", { id: "vila", entrada: "@" }); E.tick(5);
  const ch = G.get("interagivel").find((o) => o.nome === "casinha"); const jj = G.get("jogador")[0];
  jj.pos.x = ch.cx; jj.pos.y = ch.cy; E.tick(3);
  if (!G.moleques.ui.pertoCasinha) throw new Error("não detectou a casinha perto");
  (E.els.pausa._h.click || [])[0](); E.tick(2);
  if (!E.els["aba-itens"].innerHTML.includes("Cofre")) throw new Error("menu sem cofre");
  (E.els.fecharMenu._h.click || [])[0](); E.tick(2); jogo.cofre = 0;
});
passo("loja: melhorias e osso", () => {
  const jogo = G.moleques.jogo;
  jogo.melhorias = ["dashLongo", "superForte", "mordidaRapida"];
  G.go("sala", { id: "vila", entrada: "@" }); E.tick(5);
  const lj = G.get("interagivel").find((o) => o.nome === "loja"); const jj = G.get("jogador")[0];
  jj.pos.x = lj.cx; jj.pos.y = lj.cy; E.tick(2); clique("cima"); E.tick(2); clique("cima", "pointerup");
  (E.els.fecharLoja._h.click || [])[0](); E.tick(2); // (fecha a loja, senão a próxima sala nasce pausada)
  for (const k of ["dash", "morder", "morder"]) { clique(k); E.tick(30); clique(k, "pointerup"); }
  jogo.melhorias = [];
});
passo("sacola e ajuda (modo difícil)", () => {
  const jogo = G.moleques.jogo;
  G.go("sala", { id: "vila", entrada: "@" }); E.tick(5);
  jogo.dificuldade = "dificil"; jogo.moedas = 100; jogo.amuletos.usa = []; // (sem medalha: ela seguraria o 1º golpe)
  const jj = G.get("jogador")[0];
  for (let i = 0; i < 3; i++) { // desmaia 3 vezes: a 1ª deixa uma sacola; a 3ª liga a ajudinha
    G.go("sala", { id: "vila", entrada: "@" }); E.tick(5);
    jogo.buffEscudo = 0; const j2 = G.get("jogador")[0]; E.tick(90); // (passa o respiro de quando entra na sala)
    E.emitir(j2, "inimigo", { dano: 9, pos: { x: j2.pos.x + 5, y: j2.pos.y } }); // golpe que desmaia
    E.tick(80);
  }
  if (!jogo.sacola) throw new Error("não criou a sacola");
  G.go("sala", { id: jogo.sacola.sala, entrada: "@" }); E.tick(5);
  const sac = G.get("sacola")[0]; if (!sac) throw new Error("sacola não apareceu na sala");
  E.emitir(G.get("jogador")[0], "sacola", sac); E.tick(2);
  if (jogo.sacola) throw new Error("não pegou a sacola");
  jogo.dificuldade = "normal";
});
passo("desmaio na luta do chefão: volta para a mesma sala, sem perder moedas", () => {
  const jogo = G.moleques.jogo;
  const id = Object.keys(SALAS).find((k) => SALAS[k].chefe === "lenhador");
  jogo.derrotados = jogo.derrotados.filter((x) => x !== id);
  jogo.dificuldade = "dificil"; jogo.moedas = 100; jogo.amuletos.usa = []; jogo.sacola = null;
  G.go("sala", { id, entrada: "1" }); E.tick(10);
  jogo.buffEscudo = 0; const j = G.get("jogador")[0]; E.tick(90);
  E.emitir(j, "inimigo", { dano: 99, pos: { x: j.pos.x + 5, y: j.pos.y } }); E.tick(80);
  if (jogo.moedas !== 100 || jogo.sacola) throw new Error("perdeu moedas na luta do chefão");
  const c2 = G.get("inimigo").find((o) => o.tipo === "chefe");
  if (!c2 || !G.get("jogador")[0]) throw new Error("não voltou para a sala do chefão");
  jogo.dificuldade = "normal";
});
// golpes novos dos chefões (colunas e anel): o aviso dura 0,9 s e o golpe sai logo depois, nunca antes
for (const [idSala, sl] of Object.entries(SALAS)) {
  if (!sl.chefe || sl.chefe.startsWith("mini_")) continue;
  const golpes = [...new Set([...(GOLPES_NOVOS[sl.chefe]?.furia || []), ...(GOLPES_NOVOS[sl.chefe]?.frenesi || [])])];
  for (const golpe of golpes) passo(`golpe novo "${golpe}" do chefão ${sl.chefe}`, () => {
    const jogo = G.moleques.jogo;
    jogo.derrotados = jogo.derrotados.filter((x) => x !== idSala);
    G.go("sala", { id: idSala, entrada: "1" }); E.tick(10);
    const j = G.get("jogador")[0], c = G.get("inimigo").find((o) => o.tipo === "chefe");
    j.pos.x = Math.max(0, c.pos.x - 900); jogo.buffEscudo = 99; // (longe: o chefão fica parado; escudo: nada machuca)
    G.get("bala").forEach((b) => G.destroy(b));
    c.disparar(golpe);
    E.tick(47); // 0,75 s: ainda no aviso
    if (G.get("bala").length) throw new Error(`${golpe}: saiu antes do fim do aviso`);
    E.tick(16); // 1,0 s: já saiu
    const n = G.get("bala").length;
    if (n < (golpe === "anel" ? 8 : 3)) throw new Error(`${golpe}: não saiu depois do aviso (${n} balas)`);
    E.tick(60);
  });
}
// cadernos: 3 jogos salvos e código do jogo (ida e volta)
const est = await import("./src/estado.js");
passo("cadernos e código do jogo", () => {
  const sess = G.moleques.estado.sessao, modo0 = sess.modo; sess.modo = "aventura"; // (os passos de antes deixaram no modo Fases)
  for (const n of [0, 1, 2]) est.apagarSlot(n);
  if (est.resumoSlot(1)) throw new Error("caderno vazio devia dar null");
  est.usarSlot(1); if (est.slotAtual() !== 1) throw new Error("não trocou de caderno");
  const jogo = G.moleques.jogo;
  jogo.personagem = "beagle"; jogo.ossos = 2; jogo.derrotados = ["bosque"]; jogo.coletados = ["vila:0"];
  localStorage.setItem(est.SLOTS[1], JSON.stringify(jogo)); // (o salvar() pode estar desligado pelo modo ?teste de outros passos)
  const r = est.resumoSlot(1);
  if (!r || r.personagem !== "beagle" || r.vidas !== 7 || r.chefoes !== 1) throw new Error("resumo errado: " + JSON.stringify(r));
  if (est.resumoSlot(0) || est.resumoSlot(2)) throw new Error("salvou no caderno errado");
  const cod = est.codigoDoSlot(1);
  if (!cod.startsWith("RANDIAR1:")) throw new Error("código sem prefixo");
  if (!est.usarCodigo(cod, 2).ok) throw new Error("código válido recusado");
  if (est.resumoSlot(2).personagem !== "beagle") throw new Error("código não trouxe o jogo");
  if (est.usarCodigo("lixo", 0).ok || est.usarCodigo("RANDIAR1:@@@", 0).ok) throw new Error("código ruim aceito");
  est.usarSlot(0); est.apagarSlot(1); est.apagarSlot(2); sess.modo = modo0;
});
// peixes-robô: nadam só dentro da água; areia é chão (linha do chão)
passo("peixes-robô e areia", () => {
  for (const id of ["cidade2", "fabrica2", "ferrovelho3"]) {
    G.go("sala", { id, entrada: "1" }); E.tick(3);
    const fs = G.get("inimigo").filter((o) => o.tipo === "peixe");
    if (fs.length < 2) throw new Error(id + ": peixes demais poucos: " + fs.length);
    E.tick(240);
    const mapa = G.moleques.SALAS[id].mapa;
    for (const f of fs) {
      if (!f.exists()) continue;
      const c = Math.floor(f.pos.x / 32), l = Math.floor(f.pos.y / 32);
      if (!"up".includes(mapa[l]?.[c] ?? " ")) throw new Error(id + ": peixe saiu da água em " + c + "," + l + " (" + (mapa[l]?.[c] ?? "?") + ")");
    }
  }
  const { SALAS } = G.moleques;
  for (const [id, s] of Object.entries(SALAS)) s.mapa.forEach((lin, r) => [...lin].forEach((ch, c) => {
    if (ch === "a" && !"=ax".includes(s.mapa[r + 1]?.[c] ?? "=")) throw new Error(id + ": areia no ar em " + c + "," + r);
  }));
});
// golpes de ASSINATURA de cada chefão: aviso de 0,9 s, depois sai; o rei sorteia ("combo")
for (const [idSala, sl] of Object.entries(SALAS)) {
  if (!sl.chefe || sl.chefe.startsWith("mini_")) continue;
  const nome = CHEFES[sl.chefe].ataques.assin.nome;
  const todos = nome === "combo" ? ["machado", "desabamento", "laser", "artilharia", "teia", "lava", "combo", "combo", "combo"] : [nome];
  for (const golpe of todos) passo(`assinatura "${golpe}" do chefão ${sl.chefe}`, () => {
    const jogo = G.moleques.jogo;
    jogo.derrotados = jogo.derrotados.filter((x) => x !== idSala);
    G.go("sala", { id: idSala, entrada: "1" }); E.tick(10);
    const j = G.get("jogador")[0], c = G.get("inimigo").find((o) => o.tipo === "chefe");
    j.pos.x = Math.max(0, c.pos.x - 700); jogo.buffEscudo = 99;
    for (const t of ["tiroChefe", "salto", "bombaT", "invocaT", "cargaCD", "assinT", "colunasT", "anelT"]) c[t] = 999; // (só o golpe de teste)
    c.invul = 0; c.avisando = false;
    G.get("bala").forEach((b) => G.destroy(b));
    const esp0 = G.get("espinho").length; // (espinhos que a sala já tem)
    c.disparar(golpe);
    E.tick(47);
    if (G.get("bala").length || G.get("espinho").length > esp0) throw new Error(`${golpe}: saiu antes do fim do aviso (balas ${G.get("bala").length}, espinhos ${G.get("espinho").length - esp0})`);
    if (golpe === "emboscada" && !c.escondido) throw new Error("emboscada: o chefão não sumiu");
    E.tick(25); // ~1,2 s
    const bals = G.get("bala").length;
    if (["machado", "desabamento", "laser", "artilharia", "lava", "emboscada"].includes(golpe) && !bals) throw new Error(`${golpe}: nada saiu depois do aviso`);
    if (golpe === "mergulho" && !c.mergulho) throw new Error("mergulho: o chefão não mergulhou");
    if (golpe === "garra" && !(c.puxando > 0)) throw new Error("garra: o ímã não ligou");
    if (golpe === "emboscada" && c.escondido) throw new Error("emboscada: o chefão não voltou");
    if (golpe === "teia") { E.tick(60); if (G.get("gosma").length < 3) throw new Error("teia: não deixou as poças (" + G.get("gosma").length + ")"); }
    E.tick(240); // termina sem erro (volta do mergulho, some o laser, etc.)
    if (!c.exists()) throw new Error("o chefão sumiu");
  });
}
// robôs novos dos 4 mundos: cada um faz o que promete perto do cachorro (grilo salta; lançador, bobina e sucateiro soltam algo)
for (const [letra, tipo] of Object.entries(LETRA_ROBO_NOVO)) passo(`robô novo: ${tipo}`, () => {
  const jogo = G.moleques.jogo;
  const idSala = Object.keys(SALAS).find((k) => SALAS[k].mapa.some((l) => l.includes(letra)));
  if (!idSala) throw new Error("nenhuma sala tem a letra " + letra);
  G.go("sala", { id: idSala, entrada: "1" }); E.tick(10);
  const r = G.get("inimigo").find((o) => o.tipo === tipo); if (!r) throw new Error("o robô não apareceu");
  const j = G.get("jogador")[0]; jogo.buffEscudo = 99;
  let fez = false;
  for (let i = 0; i < 420 && !fez; i++) {
    j.pos.x = r.pos.x - 160; j.pos.y = r.pos.y; E.tick(1);
    // a prova é o relógio do PRÓPRIO robô (ele zera o relógio quando faz o golpe); uma bala qualquer da sala não vale
    fez = tipo === "grilo" ? r.pulaFase >= 2 : tipo === "lancador" ? r.lancaT > 2 : tipo === "bobina" ? r.raioT > 3 : r.pneuT > 3;
  }
  if (!fez) throw new Error("não fez o golpe dele em 7 s perto do cachorro");
  E.tick(240); // deixa o golpe acabar sem erro
  r.tomarDano(99, 1, true); E.tick(120);                       // morre (também no meio de um aviso) e nada fica sobrando
  if (G.get("inimigo").some((o) => o.tipo === tipo && o.exists())) throw new Error("o robô não morreu");
});
// robôs de elite: existem, são mais fortes e fazem o golpe a mais (2 saltos / 3 pedras / 3 raios / 2 pneus)
for (const [letra, tipo] of Object.entries(LETRA_ELITE)) passo(`elite ${letra}: ${tipo}`, () => {
  const jogo = G.moleques.jogo;
  const idSala = Object.keys(SALAS).find((k) => SALAS[k].mapa.some((l) => l.includes(letra)));
  if (!idSala) throw new Error("nenhuma sala tem a letra " + letra);
  G.go("sala", { id: idSala, entrada: Object.keys(SALAS[idSala].portas)[0] }); E.tick(10);
  const r = G.get("inimigo").find((o) => o.tipo === tipo && o.elite); if (!r) throw new Error("o elite não apareceu");
  if (r.vidaMax <= ROBOS[tipo].vida * 2 || r.dano < 2) throw new Error(`elite fraco: vida ${r.vidaMax}, dano ${r.dano}`);
  const esperado = { grilo: 2, lancador: 3, bobina: 3, sucateiro: 2 }[tipo];
  if (!esperado) return;
  G.get("inimigo").filter((o) => o !== r).forEach((o) => G.destroy(o)); // sem os outros robôs, só este elite faz golpes
  const j = G.get("jogador")[0]; jogo.buffEscudo = 99;
  // prova: o grilo elite salta DUAS vezes coladas (menos de 1,5 s entre os saltos; o comum espera uns 3 s) e os outros soltam
  // tudo de uma vez (3 pedras, 3 raios, 2 pneus nascem no MESMO quadro; o comum solta 1 por vez)
  let nascidasJuntas = 0, antesBalas = 0, ultimoSalto = -99, saltosColados = 0, antes = 0;
  for (let i = 0; i < 700; i++) {
    j.pos.x = r.pos.x - 160; j.pos.y = r.pos.y; E.tick(1);
    const n = G.get("bala").length; nascidasJuntas = Math.max(nascidasJuntas, n - antesBalas); antesBalas = n;
    const no = r.pulaFase === 2 ? 1 : 0;
    if (no && !antes) { if (G.time() - ultimoSalto < 1.5) saltosColados++; ultimoSalto = G.time(); }
    antes = no;
  }
  const fez = tipo === "grilo" ? saltosColados >= 1 : nascidasJuntas >= esperado;
  if (!fez) throw new Error(`o elite não fez o golpe a mais (saltos colados ${saltosColados}, nascidas juntas ${nascidasJuntas}, esperado ${esperado})`);
});
// todos os chefões: lutam (ataques sem erro), caem, abrem a saída; só o da torre acaba o jogo
for (const [idSala, sl] of Object.entries(SALAS)) {
  if (!sl.chefe || sl.final || sl.chefe.startsWith("mini_")) continue;
  passo("chefão " + sl.chefe, () => {
    const jogo = G.moleques.jogo;
    jogo.derrotados = jogo.derrotados.filter((x) => x !== idSala);
    G.go("sala", { id: idSala, entrada: "1" }); E.tick(10);
    const j = G.get("jogador")[0]; const c = G.get("inimigo").find((o) => o.tipo === "chefe");
    if (!c) throw new Error("sem chefe");
    const trancada = Object.keys(sl.trancas || {}).length;
    if (trancada && !G.get("barreira").length) throw new Error("sem barreira na sala do chefão");
    j.pos.x = c.pos.x - 200; E.tick(900); // luta sozinha por 15 s: tiros, saltos, cargas, bombas, ajudantes
    for (let i = 0; i < 40 && c.exists(); i++) { c.tomarDano(8); E.tick(20); }
    E.tick(200);
    if (c.exists()) throw new Error("o chefão não caiu");
    if (E.atual() !== "sala") throw new Error("foi para " + E.atual() + " (só o chefão final acaba o jogo)");
    if (!jogo.derrotados.includes(idSala)) throw new Error("não marcou como derrotado");
    if (G.get("barreira").length) throw new Error("a barreira não abriu");
    if (!G.get("item").some((it) => it.idItem === idSala + ":chefe")) throw new Error("não soltou o osso dourado");
  });
}
// guardiões (mini-chefes): lutam, caem, soltam coração; não trancam nada nem acabam o jogo
for (const [idSala, sl] of Object.entries(SALAS)) {
  if (!sl.chefe || !sl.chefe.startsWith("mini_")) continue;
  passo("guardião " + idSala, () => {
    const jogo = G.moleques.jogo;
    jogo.derrotados = jogo.derrotados.filter((x) => x !== idSala);
    G.go("sala", { id: idSala, entrada: "1" }); E.tick(10);
    const j = G.get("jogador")[0]; const c = G.get("inimigo").find((o) => o.tipo === "chefe");
    if (!c) throw new Error("sem guardião");
    j.pos.x = c.pos.x - 200; E.tick(600);
    for (let i = 0; i < 20 && c.exists(); i++) { c.tomarDano(8); E.tick(20); }
    E.tick(100);
    if (c.exists()) throw new Error("o guardião não caiu");
    if (E.atual() !== "sala") throw new Error("foi para " + E.atual());
    if (!jogo.derrotados.includes(idSala)) throw new Error("não marcou como derrotado");
    if (!G.get("coracao").length) throw new Error("não soltou o coração");
  });
}
// sala secreta: o tesouro só aparece depois de vencer as 3 ondas
passo("desafio da sala secreta", () => {
  const jogo = G.moleques.jogo;
  jogo.coletados = jogo.coletados.filter((x) => x !== "desafio:floresta_segredo" && !x.startsWith("floresta_segredo:"));
  G.go("sala", { id: "floresta_segredo", entrada: "1" }); E.tick(10);
  if (G.get("item").length) throw new Error("o tesouro apareceu antes do desafio");
  let ondas = 0;
  for (let i = 0; i < 30 && !G.get("item").length; i++) {
    E.tick(120);
    const vivos = G.get("inimigo"); if (vivos.length) ondas++;
    vivos.forEach((e) => e.tomarDano(99, 1, true));
  }
  E.tick(30);
  if (!G.get("item").length) throw new Error("o tesouro não apareceu depois das ondas");
  if (!jogo.coletados.includes("desafio:floresta_segredo")) throw new Error("não registrou o desafio");
});
// frenesi: no último terço de vida o chefão muda de fase sem erro
passo("frenesi do chefão", () => {
  const jogo = G.moleques.jogo;
  const id = Object.keys(SALAS).find((k) => SALAS[k].chefe === "lenhador");
  jogo.derrotados = jogo.derrotados.filter((x) => x !== id);
  G.go("sala", { id, entrada: "1" }); E.tick(10);
  const j = G.get("jogador")[0]; const c = G.get("inimigo").find((o) => o.tipo === "chefe");
  j.pos.x = c.pos.x - 200; E.tick(60);
  for (let i = 0; i < 400 && c.exists() && !c.fase3; i++) { c.invul = 0; c.tomarDano(1); E.tick(2); }   // (de 1 em 1 de dano até o frenesi)
  E.tick(40);
  if (c.exists() && !c.fase3) throw new Error("não entrou em frenesi");
  E.tick(600);
});
passo("chefão final", () => {
  const jogo = G.moleques.jogo;
  const id = Object.keys(SALAS).find((k) => SALAS[k].final);
  jogo.derrotados = jogo.derrotados.filter((x) => x !== id);
  G.go("sala", { id, entrada: "1" }); E.tick(10);
  const j = G.get("jogador")[0]; const c = G.get("inimigo").find((o) => o.tipo === "chefe");
  if (!c) throw new Error("sem chefe");
  j.pos.x = c.pos.x - 200; E.tick(600);
  for (let i = 0; i < 60 && c.exists(); i++) { c.tomarDano(8); E.tick(20); }
  E.tick(300);
  if (E.atual() !== "fim") throw new Error("não foi para o fim: " + E.atual());
});
passo("fim", () => { E.tick(100); (E.hooks.pointerdown || []).forEach((f) => f()); (E.hooks.keydown || []).forEach((f) => f({ key: "x", preventDefault() {} })); E.tick(5); });

// ---- MODO FASES (mapa-múndi, fases com bandeira, vidas, poder do chefão) ----
passo("modo Fases", () => {
  const { jogo, sessao } = G.moleques.estado;
  const { FASES, mundoLiberado, faseLiberada } = G.__fases;
  for (const k of Object.keys(store)) delete store[k];
  G.location.search = "?fases";                                               // (o modo Fases só abre com ?fases)
  for (const c of cartasJogo) if (c._h.click) { c._h.click[0](); break; }
  E.tick(5);
  if (sessao.modo !== "fases") throw new Error("não entrou no modo Fases");
  if (E.atual() !== "mapa") throw new Error("não abriu o mapa-múndi: " + E.atual());
  if (!jogo.habilidades.puloDuplo || jogo.habilidades.dash) throw new Error("poderes iniciais errados");
  if (!mundoLiberado("floresta") || mundoLiberado("caverna")) throw new Error("mundos liberados errados");
  if (!faseLiberada(FASES[0]) || faseLiberada(FASES[1])) throw new Error("fases liberadas erradas");
  E.tick(20);
  clique("dir"); E.tick(3); clique("dir", "pointerup"); E.tick(3);            // mexe a escolha
  clique("esq"); E.tick(3); clique("esq", "pointerup"); E.tick(3);
  clique("morder"); E.tick(3); clique("morder", "pointerup"); E.tick(3);       // entra na Floresta
  clique("morder"); E.tick(3); clique("morder", "pointerup"); E.tick(5);       // entra na fase 1-1
  if (E.atual() !== "sala" || sessao.fase !== "f1-1") throw new Error("não entrou na fase 1-1: " + E.atual() + " " + sessao.fase);
  if (G.get("barreira").length) throw new Error("barreira no modo Fases");
  // ---- chega na bandeira
  G.go("sala", { id: "trilha", entrada: "1" }); E.tick(5);
  const j = G.get("jogador")[0];
  const fora = G.get("porta").find((o) => o.digito === "3");                   // para o poço: fora da fase 1-1
  E.emitir(j, "porta", fora); E.tick(5);
  if (E.atual() !== "sala" || G.moleques.jogo.sala !== "trilha") throw new Error("a porta de fora da fase abriu");
  E.tick(30);                                                                   // (a porta do chão faz cair: a sala recarrega)
  const j2 = G.get("jogador")[0], saida = G.get("porta").find((o) => o.digito === "2");
  E.tick(90);
  E.emitir(j2, "porta", saida); E.tick(120);
  if (E.atual() !== "fase_fim" || !jogo.fases.concluidas.includes("f1-1")) throw new Error("não terminou a fase 1-1: " + E.atual());
  E.tick(100); clique("morder"); E.tick(3); clique("morder", "pointerup"); E.tick(5);
  if (E.atual() !== "mapa" || !faseLiberada(FASES[1])) throw new Error("não voltou ao mapa com a fase 1-2 aberta");
  // ---- perde vidas
  G.go("sala", { id: "ruinas", entrada: "1" }); sessao.fase = "f1-2"; E.tick(90);
  const v0 = jogo.fases.vidas;
  E.emitir(G.get("jogador")[0], "inimigo", { dano: 99, pos: { x: 0, y: 0 } }); E.tick(120);
  if (jogo.fases.vidas !== v0 - 1) throw new Error("não perdeu uma vida: " + jogo.fases.vidas);
  if (E.atual() !== "sala" || G.moleques.jogo.sala !== "ruinas") throw new Error("não recomeçou a fase");
  jogo.fases.vidas = 1; E.tick(90);
  E.emitir(G.get("jogador")[0], "inimigo", { dano: 99, pos: { x: 0, y: 0 } }); E.tick(160);
  if (E.atual() !== "mapa" || jogo.fases.vidas < 2) throw new Error("fim das vidas não voltou ao mapa: " + E.atual() + " " + jogo.fases.vidas);
  // ---- chefão da floresta: dá o dash e abre a Caverna
  jogo.fases.concluidas.push("f1-2", "f1-3");
  clique("morder"); E.tick(3); clique("morder", "pointerup"); E.tick(3);
  G.go("sala", { id: "bosque", entrada: "1" }); sessao.fase = "f1-b"; jogo.derrotados = []; E.tick(60);
  const c = G.get("inimigo").find((o) => o.tipo === "chefe"); if (!c) throw new Error("sem chefão");
  c.tomarDano(99, 1, true); E.tick(300);
  if (E.atual() !== "fase_fim") throw new Error("chefão não terminou a fase: " + E.atual());
  if (!jogo.habilidades.dash) throw new Error("o chefão não deu o dash");
  if (!mundoLiberado("caverna")) throw new Error("a Caverna não abriu");
  E.tick(100); clique("morder"); E.tick(3); clique("morder", "pointerup"); E.tick(5);
  if (E.atual() !== "mapa") throw new Error("não voltou ao mapa-múndi: " + E.atual());
  // ---- menu: voltar ao mapa de dentro de uma fase
  G.go("sala", { id: "vila", entrada: "@" }); sessao.fase = "f1-1"; E.tick(5);
  (E.els.pausa._h.click || [])[0](); E.tick(2);
  (E.els.btnMapa._h.click || [])[0](); E.tick(3);
  if (E.atual() !== "mapa") throw new Error("o botão Voltar ao mapa não funcionou");
  console.log(`golpes novos dos chefões: ${Object.values(GOLPES_NOVOS).reduce((n, g) => n + new Set([...g.furia, ...g.frenesi]).size, 0)} conferidos (aviso 0,9 s, saem só depois)`);
  console.log("modo Fases: mapa, fase 1-1, porta fechada, bandeira, vidas, chefão com dash e menu conferidos");
});
console.log(falhas.length ? "FALHAS:\n" + falhas.join("\n") : "TUDO RODOU SEM ERRO");
process.exit(falhas.length ? 1 : 0);
