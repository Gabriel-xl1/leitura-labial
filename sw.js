// Guarda o jogo no celular para funcionar sem internet.
// Com internet, busca a versão mais nova (espera até 2,5 s); sem internet, usa a cópia guardada.
const PREFIXO = "leitura-labial-";
const CACHE = PREFIXO + "v3";
const ARQUIVOS = [
  "./", "index.html", "manifest.webmanifest", "css/estilo.css",
  "js/app.js", "js/jogo.js", "js/palavras.js", "js/som.js",
  "icons/icone-32.png", "icons/icone-180.png", "icons/icone-192.png", "icons/icone-512.png", "icons/icone-maskable-512.png",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  // Só apaga versões antigas DESTE jogo: outros apps no mesmo endereço têm os próprios caches.
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const daRede = fetch(req).then(resp => {
      if (resp.ok) cache.put(req, resp.clone());
      return resp;
    });
    daRede.catch(() => {});
    try {
      const resp = await Promise.race([daRede, new Promise(ok => setTimeout(ok, 2500, null))]);
      if (resp) return resp;
    } catch { /* sem rede */ }
    return await cache.match(req, { ignoreSearch: true }) ?? daRede;
  })());
});
