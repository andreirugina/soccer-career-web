// Soccer Career — binary asset bridge.
//
// The game's binary assets (PNG textures, animdata.bin) are stored in
// the GitHub repository as base64 TEXT files (<name>.b64), because the
// upload channel used to publish this site only carries UTF-8 text.
// This service worker intercepts requests for the binary files and
// answers them with the decoded bytes of their .b64 siblings, so the
// game loads exactly as if the real binaries had been served.
var BIN_EXT = /\.(png|bin|gif|jpe?g)$/i;

self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

function b64ToBytes(text) {
  var clean = text.replace(/\s+/g, '');
  var bin = '';
  var CHUNK = 32768;
  // atob on the whole string is fine up to tens of MB in modern
  // browsers; decode in slices to build the byte array safely.
  var raw = atob(clean);
  var bytes = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i += CHUNK) {
    var end = Math.min(i + CHUNK, raw.length);
    for (var j = i; j < end; j++) bytes[j] = raw.charCodeAt(j);
  }
  return bytes;
}

function contentType(path) {
  if (/\.png$/i.test(path)) return 'image/png';
  if (/\.gif$/i.test(path)) return 'image/gif';
  if (/\.jpe?g$/i.test(path)) return 'image/jpeg';
  return 'application/octet-stream';
}

// The 15 MB model file (player-*.g3dj) exceeds the upload channel's
// per-request limit, so it is stored in the repo split into .part0..7
// text chunks; this worker reassembles it on request.
var G3DJ_PARTS = 8;

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (/\.g3dj$/i.test(url.pathname)) {
    e.respondWith((async function () {
      var chunks = [];
      for (var i = 0; i < G3DJ_PARTS; i++) {
        var r = await fetch(e.request.url + '.part' + i, { credentials: 'omit' });
        if (!r.ok) return r;
        chunks.push(await r.text());
      }
      return new Response(chunks.join(''), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    })());
    return;
  }
  if (!BIN_EXT.test(url.pathname)) return;
  if (/\.b64$/i.test(url.pathname)) return;
  e.respondWith((async function () {
    var resp = await fetch(e.request.url + '.b64', { credentials: 'omit' });
    if (!resp.ok) return resp;
    var text = await resp.text();
    var bytes = b64ToBytes(text);
    return new Response(bytes, {
      status: 200,
      headers: { 'Content-Type': contentType(url.pathname) }
    });
  })());
});
