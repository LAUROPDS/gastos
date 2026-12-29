/* Guarda a tela do app no celular: abre na hora e sem internet.
   Os gastos não passam por aqui, só os arquivos da tela. */
const CAIXA = 'gastos-tela-1';
const ARQUIVOS = ['./', 'manifest.json', 'icone-192.png', 'icone-512.png', 'icone-apple.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => x.startsWith('gastos-tela-') && x !== CAIXA).map(x => caches.delete(x))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CAIXA).then(async c => {
    const guardado = await c.match(chave);
    const novo = fetch(e.request.mode === 'navigate' ? './' : e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(chave, r.clone()); return r; });
    if (!guardado) return novo;
    e.waitUntil(novo.catch(() => {}));
    return guardado;
  }));
});
