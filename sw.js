// Service worker: deixa o jogo funcionar sem internet.
// IMPORTANTE: troque o número da versão a cada publicação, senão o celular fica com a versão antiga.
const CACHE = "moleques-v14";
const ARQUIVOS = [
  "./", "index.html", "src/main.js", "src/motor.js", "src/assets.js", "src/config.js", "src/estado.js", "src/entrada.js", "src/interface.js", "src/telacheia.js",
  "src/efeitos.js", "src/objetos.js", "src/inimigos.js", "src/jogador.js", "src/mapa.js", "src/hud.js", "src/cenas.js", "src/sons.js", "src/mundo.js", "manifest.json", "lib/kaplay.mjs",
  "assets/icon-192.png", "assets/icon-512.png",
  "assets/characters/rottweiler.png", "assets/characters/beagle.png", "assets/characters/pastor.png",
  "assets/characters/rottweiler_anim.png", "assets/characters/beagle_anim.png", "assets/characters/pastor_anim.png",
  "assets/inimigos/sentinela.png", "assets/inimigos/soldado.png", "assets/inimigos/bruto.png",
  "assets/fundos/floresta.jpg", "assets/fundos/montanha.jpg", "assets/fundos/caverna.jpg",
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
