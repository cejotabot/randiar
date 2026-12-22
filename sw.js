// Service worker: deixa o jogo funcionar sem internet.
// IMPORTANTE: troque o número da versão a cada publicação, senão o celular fica com a versão antiga.
const CACHE = "moleques-v134";
const ARQUIVOS = [
  "./", "index.html", "src/main.js", "src/motor.js", "src/assets.js", "src/config.js", "src/estado.js", "src/entrada.js", "src/interface.js", "src/telacheia.js", "src/cadernos.js", "src/opcoes.js", "src/arte.js",
  "src/efeitos.js", "src/objetos.js", "src/inimigos.js", "src/jogador.js", "src/mapa.js", "src/hud.js", "src/cenas.js", "src/sons.js", "src/musica.js", "src/fases.js", "src/mapamundi.js", "src/mundo.js", "src/terreno.js", "src/arcos.js", "src/desafio.js", "src/preview.js", "manifest.json", "lib/kaplay.mjs",
  "assets/sons/acerto.mp3", "assets/sons/bloqueado.mp3", "assets/sons/chefe.mp3", "assets/sons/clique.mp3", "assets/sons/comprar.mp3", "assets/sons/cura.mp3", "assets/sons/dano.mp3", "assets/sons/deslizar.mp3", "assets/sons/inimigoMorre.mp3", "assets/sons/item.mp3", "assets/sons/moeda.mp3", "assets/sons/mordida.mp3", "assets/sons/negado.mp3", "assets/sons/onda.mp3", "assets/sons/poder.mp3", "assets/sons/porta.mp3", "assets/sons/soco.mp3", "assets/sons/superMordida.mp3", "assets/sons/tiro.mp3",
  "assets/icon-192.png", "assets/icon-512.png",
  "assets/abertura/titulo_fundo.jpg", "assets/abertura/escolha_fundo.jpg", "assets/abertura/retrato_rottweiler.png", "assets/abertura/retrato_beagle.png", "assets/abertura/retrato_pastor.png",
  "assets/apple-touch-icon.png",
  "assets/characters/rottweiler.png", "assets/characters/beagle.png", "assets/characters/pastor.png",
  "assets/characters/rottweiler_anim.webp", "assets/characters/beagle_anim.webp", "assets/characters/pastor_anim.webp",
  "assets/inimigos/sentinela.png", "assets/inimigos/soldado.png", "assets/inimigos/bruto.png",
  "assets/ui/moeda_pata.png", "assets/ui/coracao_vida.png", "assets/ui/osso_dourado.png", "assets/ui/carne.png", "assets/ui/racao_cura.png", "assets/ui/vacina.png",
  "assets/ui/poder_dash.png", "assets/ui/poder_escorregada.png", "assets/ui/poder_mordida_baixo.png", "assets/ui/poder_mordida_cima.png", "assets/ui/poder_mordida_pulando.png", "assets/ui/poder_pulo_duplo.png", "assets/ui/poder_super_mordida.png", "assets/ui/poder_lampiao.png", "assets/ui/poder_garra.png", "assets/ui/poder_folego.png",
  "assets/efeitos/explosao_robo.png", "assets/efeitos/faisca_acerto.png", "assets/efeitos/brilho_cura.png",
  "assets/fundos/floresta.jpg", "assets/fundos/montanha.jpg", "assets/fundos/caverna.jpg",
  // ARTE-INICIO
  "assets/arte/amuleto_bandana.webp", "assets/arte/amuleto_botinhas.webp", "assets/arte/amuleto_coleira.webp", "assets/arte/amuleto_medalha.webp", "assets/arte/beagle_anim2.webp", "assets/arte/bobina_anim.webp", "assets/arte/bruto_anim.webp", "assets/arte/casinha.webp", "assets/arte/casinha_acesa.webp", "assets/arte/cen_bola_lava.webp", "assets/arte/cen_bomba.webp", "assets/arte/cen_cai.webp", "assets/arte/cen_espinho.webp", "assets/arte/cen_espinho_r.webp", "assets/arte/cen_esteira.webp", "assets/arte/cen_fraca.webp", "assets/arte/cen_gelo.webp", "assets/arte/cen_grama.webp", "assets/arte/cen_interruptor.webp", "assets/arte/cen_moeda.webp", "assets/arte/cen_mola.webp", "assets/arte/cen_onda.webp", "assets/arte/cen_passagem.webp", "assets/arte/cen_pedra.webp", "assets/arte/cen_porta.webp", "assets/arte/cen_portao.webp", "assets/arte/cen_rachada.webp", "assets/arte/cen_serra.webp", "assets/arte/cen_tiro_azul.webp", "assets/arte/cen_tiro_chefe.webp", "assets/arte/cen_tiro_laranja.webp", "assets/arte/cen_tiro_verde.webp", "assets/arte/cen_tocha.webp", "assets/arte/chefe_aranha_anim.webp", "assets/arte/chefe_bruto_anim.webp", "assets/arte/chefe_cerebro_anim.webp", "assets/arte/chefe_escorpiao_anim.webp", "assets/arte/chefe_general_anim.webp", "assets/arte/chefe_golem_anim.webp", "assets/arte/chefe_golpe_aranha.webp", "assets/arte/chefe_golpe_bruto.webp", "assets/arte/chefe_golpe_cerebro.webp", "assets/arte/chefe_golpe_escorpiao.webp", "assets/arte/chefe_golpe_general.webp", "assets/arte/chefe_golpe_golem.webp", "assets/arte/chefe_golpe_guindaste.webp", "assets/arte/chefe_golpe_lenhador.webp", "assets/arte/chefe_golpe_rei.webp", "assets/arte/chefe_golpe_zepelim.webp", "assets/arte/chefe_guindaste_anim.webp", "assets/arte/chefe_lenhador_anim.webp", "assets/arte/chefe_rei_anim.webp", "assets/arte/chefe_zepelim_anim.webp", "assets/arte/drone_anim.webp", "assets/arte/escavador_anim.webp", "assets/arte/escudo_anim.webp", "assets/arte/fragmento_coracao.webp", "assets/arte/fundo_base.jpg", "assets/arte/fundo_caverna.jpg", "assets/arte/fundo_ceu.jpg", "assets/arte/fundo_cidade.jpg", "assets/arte/fundo_cripta.jpg", "assets/arte/fundo_deserto.jpg", "assets/arte/fundo_fabrica.jpg", "assets/arte/fundo_ferrovelho.jpg", "assets/arte/fundo_floresta.jpg", "assets/arte/fundo_montanha.jpg", "assets/arte/fundo_torre.jpg", "assets/arte/fundo_vulcao.jpg", "assets/arte/fx_aro.webp", "assets/arte/fx_aura.webp", "assets/arte/fx_bola.webp", "assets/arte/fx_bolha.webp", "assets/arte/fx_choque.webp", "assets/arte/fx_combo.webp", "assets/arte/fx_coroa.webp", "assets/arte/fx_cura.webp", "assets/arte/fx_dash.webp", "assets/arte/fx_escudo.webp", "assets/arte/fx_explosao.webp", "assets/arte/fx_faisca_acerto.webp", "assets/arte/fx_ima.webp", "assets/arte/fx_impacto.webp", "assets/arte/fx_marca.webp", "assets/arte/fx_mordida.webp", "assets/arte/fx_nuvem_pulo.webp", "assets/arte/fx_pedra.webp", "assets/arte/fx_pilar.webp", "assets/arte/fx_pneu.webp", "assets/arte/fx_poeira.webp", "assets/arte/fx_raio.webp", "assets/arte/fx_super_mordida.webp", "assets/arte/fx_tonto.webp", "assets/arte/gato_anim.webp", "assets/arte/grilo_anim.webp", "assets/arte/item_agua_energia.webp", "assets/arte/item_escudo.webp", "assets/arte/item_ima.webp", "assets/arte/item_super_racao.webp", "assets/arte/lancador_anim.webp", "assets/arte/logo_randiar.webp", "assets/arte/loja.webp", "assets/arte/pastor_anim2.webp", "assets/arte/peixe_anim.webp", "assets/arte/rolo_anim.webp", "assets/arte/rottweiler_anim2.webp", "assets/arte/sacola_moedas.webp", "assets/arte/sentinela_anim.webp", "assets/arte/soldado_anim.webp", "assets/arte/sucateiro_anim.webp", "assets/arte/sujao_anim.webp", "assets/arte/torreta_anim.webp",
  // ARTE-FIM
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  // apaga caches de versões antigas
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// Primeiro olha no cache, se não tiver busca na rede
self.addEventListener("fetch", (e) => {
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true })
      .then((r) => r || fetch(e.request).then((resp) => {
        // músicas de fundo (grandes): não vão no cache inicial, ficam guardadas na primeira vez que tocam
        if (resp.ok && e.request.url.includes("/assets/musica/")) { const copia = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
        return resp;
      }))
      .catch(() => caches.match("index.html")) // sem internet e fora do cache: mostra o jogo
  );
});
