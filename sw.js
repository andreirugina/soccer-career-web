// Soccer Career — retired service worker (self-unregistering stub).
//
// Builds 1–2 of the web port bridged the game's base64-encoded
// assets through a service worker. The worker proved unreliable on
// real devices, so the bridge moved into index.html itself and no
// worker is registered anymore. This stub exists only so browsers
// that still hold the OLD worker pick up a "new version" of sw.js,
// activate it, and unregister — after which nothing is left
// intercepting this site's traffic. It deliberately has NO fetch
// handler and caches nothing.
self.addEventListener('install', function (e) {
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      await self.registration.unregister();
    } catch (err) {}
    // Reload controlled pages so they immediately run the new
    // in-page loader instead of the retired worker's page.
    try {
      var clients = await self.clients.matchAll({ type: 'window' });
      for (var i = 0; i < clients.length; i++) {
        try { await clients[i].navigate(clients[i].url); } catch (err) {}
      }
    } catch (err) {}
  })());
});
