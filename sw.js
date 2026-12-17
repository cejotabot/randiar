// Service worker: deixa o jogo funcionar sem internet.
// IMPORTANTE: troque o número da versão a cada publicação, senão o celular fica com a versão antiga.
const CACHE = "moleques-v56";
const ARQUIVOS = [
  "./", "index.html", "src/main.js", "src/motor.js", "src/assets.js", "src/config.js", "src/estado.js", "src/entrada.js", "src/interface.js", "src/telacheia.js", "src/opcoes.js", "src/arte.js",
  "src/efeitos.js", "src/objetos.js", "src/inimigos.js", "src/jogador.js", "src/mapa.js", "src/hud.js", "src/cenas.js", "src/sons.js", "src/mundo.js", "src/terreno.js", "src/preview.js", "manifest.json", "lib/kaplay.mjs",
  "assets/icon-192.png", "assets/icon-512.png",
  "assets/abertura/titulo_fundo.jpg", "assets/abertura/escolha_fundo.jpg", "assets/abertura/retrato_rottweiler.png", "assets/abertura/retrato_beagle.png", "assets/abertura/retrato_pastor.png",
  "assets/apple-touch-icon.png",
  "assets/characters/rottweiler.png", "assets/characters/beagle.png", "assets/characters/pastor.png",
  "assets/characters/rottweiler_anim.png", "assets/characters/beagle_anim.png", "assets/characters/pastor_anim.png",
  "assets/inimigos/sentinela.png", "assets/inimigos/soldado.png", "assets/inimigos/bruto.png",
  "assets/ui/moeda_pata.png", "assets/ui/coracao_vida.png", "assets/ui/osso_dourado.png", "assets/ui/carne.png", "assets/ui/racao_cura.png", "assets/ui/vacina.png",
  "assets/ui/poder_dash.png", "assets/ui/poder_escorregada.png", "assets/ui/poder_mordida_baixo.png", "assets/ui/poder_mordida_cima.png", "assets/ui/poder_mordida_pulando.png", "assets/ui/poder_pulo_duplo.png", "assets/ui/poder_super_mordida.png", "assets/ui/poder_lampiao.png", "assets/ui/poder_garra.png", "assets/ui/poder_folego.png",
  "assets/efeitos/explosao_robo.png", "assets/efeitos/faisca_acerto.png", "assets/efeitos/brilho_cura.png",
  "assets/fundos/floresta.jpg", "assets/fundos/montanha.jpg", "assets/fundos/caverna.jpg",
  // ARTE-INICIO
  "assets/arte/amuleto_bandana.png", "assets/arte/amuleto_botinhas.png", "assets/arte/amuleto_coleira.png", "assets/arte/amuleto_medalha.png", "assets/arte/beagle_anim2.png", "assets/arte/bruto_anim.png", "assets/arte/casinha.png", "assets/arte/casinha_acesa.png", "assets/arte/chefe_aranha_anim.png", "assets/arte/chefe_bruto_anim.png", "assets/arte/chefe_cerebro_anim.png", "assets/arte/chefe_escorpiao_anim.png", "assets/arte/chefe_general_anim.png", "assets/arte/chefe_golem_anim.png", "assets/arte/chefe_guindaste_anim.png", "assets/arte/chefe_lenhador_anim.png", "assets/arte/chefe_rei_anim.png", "assets/arte/chefe_zepelim_anim.png", "assets/arte/drone_anim.png", "assets/arte/escavador_anim.png", "assets/arte/escudo_anim.png", "assets/arte/fragmento_coracao.png", "assets/arte/fundo_base.jpg", "assets/arte/fundo_caverna.jpg", "assets/arte/fundo_ceu.jpg", "assets/arte/fundo_cidade.jpg", "assets/arte/fundo_cripta.jpg", "assets/arte/fundo_deserto.jpg", "assets/arte/fundo_fabrica.jpg", "assets/arte/fundo_ferrovelho.jpg", "assets/arte/fundo_floresta.jpg", "assets/arte/fundo_montanha.jpg", "assets/arte/fundo_torre.jpg", "assets/arte/fundo_vulcao.jpg", "assets/arte/fx_combo.png", "assets/arte/fx_cura.png", "assets/arte/fx_dash.png", "assets/arte/fx_escudo.png", "assets/arte/fx_explosao.png", "assets/arte/fx_faisca_acerto.png", "assets/arte/fx_ima.png", "assets/arte/fx_mordida.png", "assets/arte/fx_nuvem_pulo.png", "assets/arte/fx_poeira.png", "assets/arte/fx_super_mordida.png", "assets/arte/fx_tonto.png", "assets/arte/gato_anim.png", "assets/arte/item_agua_energia.png", "assets/arte/item_escudo.png", "assets/arte/item_ima.png", "assets/arte/item_super_racao.png", "assets/arte/logo_randiar.png", "assets/arte/loja.png", "assets/arte/pastor_anim2.png", "assets/arte/rolo_anim.png", "assets/arte/rottweiler_anim2.png", "assets/arte/sacola_moedas.png", "assets/arte/sentinela_anim.png", "assets/arte/soldado_anim.png", "assets/arte/sujao_anim.png", "assets/arte/torreta_anim.png",
  // ARTE-FIM
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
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
      .then((r) => r || fetch(e.request))
      .catch(() => caches.match("index.html")) // sem internet e fora do cache: mostra o jogo
  );
});
