const CACHE_NAME = "peyycash-v2";
const APP_URL = "./Dompetku%20%E2%80%93%20Manajemen%20Keuangan%20Pribadi%20(1).html";
const APP_FILES = [
  APP_URL,
  "./manifest.webmanifest",
  "./peyycash-icon.svg"
];

self.addEventListener("install", function(event){
  event.waitUntil(caches.open(CACHE_NAME).then(function(cache){ return cache.addAll(APP_FILES); }));
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(names.filter(function(name){ return name !== CACHE_NAME; }).map(function(name){ return caches.delete(name); }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(event){
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function(cached){
      if (cached) return cached;
      return fetch(event.request).then(function(response){
        if (response && response.status === 200 && new URL(event.request.url).origin === self.location.origin){
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, copy); });
        }
        return response;
      }).catch(function(){
        if (event.request.mode !== "navigate") throw new Error("Offline resource unavailable");
        return caches.match(APP_URL).then(function(app){
          return app || new Response("PeyyCash belum tersedia offline. Buka aplikasi saat tersambung internet terlebih dahulu.", {
            status:503,
            headers:{"Content-Type":"text/plain; charset=utf-8"}
          });
        });
      });
    })
  );
});
