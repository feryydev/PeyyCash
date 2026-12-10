const CACHE_NAME = "peyycash-v1";
const APP_FILES = [
  "./",
  "./Dompetku – Manajemen Keuangan Pribadi (1).html",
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
      return cached || fetch(event.request).then(function(response){
        if (response && response.status === 200){
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, copy); });
        }
        return response;
      }).catch(function(){ return caches.match("./"); });
    })
  );
});
