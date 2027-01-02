// Deixa o app funcionar sem internet. Ao publicar qualquer mudança, aumente VERSAO aqui e em js/conteudo.js.
const VERSAO = 'treinos-3';
const ARQUIVOS = [
  './', 'index.html', 'manifest.webmanifest', 'css/estilo.css',
  'js/app.js', 'js/conteudo.js', 'js/cronometro.js', 'js/dados.js', 'js/grafico.js', 'js/icones.js', 'js/regras.js', 'js/telas.js', 'js/videos.js',
  'fonts/nunito.woff2', 'fonts/quicksand.woff2',
  'icons/icone.svg', 'icons/icone-180.png', 'icons/icone-192.png', 'icons/icone-512.png', 'icons/icone-mascara-512.png',
];

self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('treinos-') && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return;
  ev.respondWith(caches.match(ev.request, { ignoreSearch: true, cacheName: VERSAO }).then((r) => r ?? fetch(ev.request)));
});
