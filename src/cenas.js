// CENAS: a sala (onde se joga) e o fim do jogo.
import { LARGURA, ALTURA, ESTILOS, T } from "./config.js";
import { jogo, salvar, reiniciarJogo, sessao, prepararPreview } from "./estado.js";
import { SALAS } from "./mundo.js";
import { faseAtual } from "./fases.js";
import { musicaDoMundo } from "./musica.js";
import { aviso, dica, ui, pausarJogo } from "./interface.js";
import { limparEntrada } from "./entrada.js";
import { aparecerDevagar, criarClima, criarVento, criarEscuro } from "./efeitos.js";
import { criarMapa } from "./mapa.js";
import { colocarArcos } from "./arcos.js";
import { iniciarDesafio } from "./desafio.js";
import { criarJogador } from "./jogador.js";
import { criarHud } from "./hud.js";
import { pegarItem, criarSacola } from "./objetos.js";
import { SOLIDOS } from "./terreno.js";

// Uma única cena serve para todas as salas. `entrada` diz por onde o cachorro chegou:
//   "@" = início do jogo, "H" = casinha, ou o número de uma saída (1 a 9)
scene("sala", ({ id, entrada }) => {
  const sala = SALAS[id];
  const estilo = ESTILOS[sala.regiao];
  musicaDoMundo(sala.regiao);   // música baixinha do mundo (só troca quando muda de mundo)
  ui.emJogo = true;
  ui.pertoCasinha = false;
  jogo.sala = id;
  if (!jogo.visitadas.includes(id)) jogo.visitadas.push(id);
  salvar();
  limparEntrada();
  dica("");
  document.body.classList.toggle("tem-dash", jogo.habilidades.dash);

  // cópia do mapa que podemos mudar (paredes rachadas somem)
  const celulas = sala.mapa.map((linha) => [...linha]);
  const H = celulas.length, W = celulas[0].length;

  // O "pacote" da sala: tudo que os outros arquivos precisam saber dela.
  const ctx = {
    id, sala, estilo, entrada, celulas, W, H, largura: W * T, altura: H * T,
    grupos: {},   // saídas (1 a 9): retângulo que cada uma ocupa
    marcas: {},   // lugar de "@" e "H"
    jogador: null, saindo: false, vento: sala.vento || null,
    solidoEm: (px, py) => {
      const c = Math.floor(px / T), l = Math.floor(py / T);
      if (l < 0 || l >= H || c < 0 || c >= W) return false;
      return SOLIDOS.includes(celulas[l][c]);
    },
    pegarItem: (it) => pegarItem(ctx, it),
    aoMoverCamera: () => {},
  };

  // --- fundo da região (anda mais devagar que a câmera: efeito de profundidade) ---
  // a imagem de fundo (800x450) é esticada o quanto precisar para cobrir a tela toda
  const zoomFundo = Math.max(LARGURA / 800, ALTURA / 450);
  const LARG_FUNDO = 800 * zoomFundo, ALT_FUNDO = 450 * zoomFundo;
  const fundo = add([sprite(estilo.fundo), scale(zoomFundo), pos(0, -(ALT_FUNDO - ALTURA) / 2), fixed(), z(-10)]);
  add([rect(LARGURA, ALTURA), pos(0, 0), color(0, 0, 0), opacity(estilo.escuro), fixed(), z(-9)]);
  ctx.aoMoverCamera = (cam) => {
    const progX = ctx.largura > LARGURA ? (cam.x - LARGURA / 2) / (ctx.largura - LARGURA) : 0;
    const progY = ctx.altura > ALTURA ? (cam.y - ALTURA / 2) / (ctx.altura - ALTURA) : 0.5;
    fundo.pos.x = -progX * (LARG_FUNDO - LARGURA);
    fundo.pos.y = -progY * (ALT_FUNDO - ALTURA);
  };

  criarMapa(ctx);
  colocarArcos(ctx);
  criarJogador(ctx);
  iniciarDesafio(ctx);
  criarClima(sala.clima);
  criarVento(ctx);
  criarEscuro(ctx, jogo);
  criarHud();
  aparecerDevagar();
  if (jogo.sacola && jogo.sacola.sala === id) criarSacola(ctx, jogo.sacola.x, jogo.sacola.y, jogo.sacola.moedas);
  // ajuda automática: depois de desmaiar 3 vezes na mesma sala, vem um escudo de brinde
  if (sessao.ajuda) {
    sessao.ajuda = false;
    jogo.buffEscudo = 15;
    aviso("Ajudinha!", "Escudo de 15 segundos para tentar de novo", 4000);
  }
  if (ui.menuAberto || ui.lojaAberta) pausarJogo(true); // (menu aberto durante a troca de sala: a sala nova nasce pausada)
  // dicas de quem está começando (só aparecem uma vez)
  const fase = sessao.modo === "fases" ? faseAtual() : null;
  if (fase && id === fase.inicio.sala && entrada === fase.inicio.entrada) {   // (só na chegada à fase, não ao voltar por uma porta)
    aviso(fase.chefe ? "CHEFAO!" : `Fase: ${fase.nome}`, fase.chefe ? "Derrote o chefão para terminar a fase" : "Chegue até a bandeira", 3500);
  } else if (sessao.preview && id === "pv_floresta") aviso("PREVIEW", "10 mundos, 10 chefões. Todos os poderes. Se morrer, volta um instante antes.", 6000);
  else if (id === "vila" && !jogo.coletados.includes("dica:inicio")) {
    jogo.coletados.push("dica:inicio");
    aviso("Bem-vindo!", "Joystick = andar  |  bola grande pula  |  □ morde  |  ○ dash  |  ✕ agacha  |  Perto da casinha ou da loja: joystick para CIMA", 7000);
  } else aviso(sala.nome, "", 2500); // mostra o nome do lugar ao entrar
  // dica de cada terreno novo, uma vez só (depois do nome da sala)
  const letras = sala.mapa.join("");
  const dicas = [
    [!!sala.fuga, "fuga", "Corra!", "A lava vem atrás de você: vá para a saída sem parar"],
    [!!sala.mare, "mare", "Maré de lava!", "Quando a lava sobe, fique nas plataformas altas"],
    [letras.includes("i"), "gelo", "Gelo!", "Escorrega: comece a frear antes da beirada"],
    [/[<>]/.test(letras), "esteira", "Esteira!", "Ela empurra você para o lado da seta"],
    [letras.includes("f"), "queda", "Chão que cai!", "Ele treme e cai: não fique parado. Depois volta"],
    [letras.includes("m"), "mola", "Mola!", "Pise nela para voar bem alto"],
    [letras.includes("a"), "areia", "Areia!", "Você anda e pula mais devagar nela"],
    [letras.includes("v"), "ritmo", "Espinhos com ritmo!", "Ficam vermelhos antes de subir: espere e passe"],
    [!!sala.vento, "vento", "Vento!", "Empurra você no ar. Folhas voando avisam a rajada"],
    [!!sala.escuro, "escuro", "Escuro!", "Procure as tochas. Um lampião ajudaria muito..."],
    [/[wz]/.test(letras), "serra", "Serra em trilho!", "Vai e volta: espere ela passar e corra"],
    [letras.includes("k") && !(sala.trancado !== undefined && jogo.coletados.includes(`${id}:${sala.trancado}`)), "interruptor", "Interruptor!", "Pise no botão vermelho para abrir os portões da sala"],
    [letras.includes("u"), "agua", "Água!", "PULA = braçada para cima. Olhe a barra azul: o fôlego acaba"],
  ];
  const nova = dicas.find(([tem, k]) => tem && !jogo.coletados.includes("dica:" + k));
  if (nova && id !== "vila") wait(2.7, () => { jogo.coletados.push("dica:" + nova[1]); aviso(nova[2], nova[3], 4000); });
});

// ---------- FIM DO JOGO ----------
scene("fim", () => {
  ui.emJogo = false;
  dica("");
  add([text("Parabens!", { size: 40 }), pos(LARGURA / 2, 110), anchor("center"), color(255, 220, 60)]);
  add([text(`Voce derrotou o chefao!\nMoedas: ${jogo.moedas}`, { size: 20, align: "center" }), pos(LARGURA / 2, 190), anchor("center")]);
  add([text("Toque para jogar de novo", { size: 16 }), pos(LARGURA / 2, 290), anchor("center"), color(180, 180, 180)]);
  const recomecar = (e) => {
    if (e && e.repeat) return; // tecla segurada não conta
    if (e && e.target && e.target.closest && e.target.closest("#menu, #loja, .topo")) return; // botões de menu não reiniciam
    document.removeEventListener("pointerdown", recomecar); // (para um toque depois não reiniciar o jogo de novo)
    document.removeEventListener("keydown", recomecar);
    reiniciarJogo();
    salvar();
    if (sessao.preview) { prepararPreview(); jogo.derrotados = []; go("sala", { id: "pv_floresta", entrada: "@" }); return; }
    go("sala", { id: "vila", entrada: "@" });
  };
  // espera um pouquinho para um toque sem querer não pular o fim
  wait(1, () => {
    document.addEventListener("pointerdown", recomecar);
    document.addEventListener("keydown", recomecar);
  });
});
