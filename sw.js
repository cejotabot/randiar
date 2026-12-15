// Service worker: deixa o jogo funcionar sem internet.
// IMPORTANTE: troque o número da versão a cada publicação, senão o celular fica com a versão antiga.
const CACHE = "moleques-v10";
const ARQUIVOS = [
  "./", "index.html", "game.js", "sons.js", "mundo.js", "manifest.json", "lib/kaplay.mjs",
  "assets/icon-192.png", "assets/icon-512.png",
  "assets/characters/rottweiler.png", "assets/characters/beagle.png", "assets/characters/pastor.png",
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
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
