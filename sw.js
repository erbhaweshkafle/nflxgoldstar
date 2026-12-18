/* Offline support. Bump VERSION every time you deploy changes. */
const VERSION = "goalrush-v3";
const SHELL = [
  "./",
  "index.html",
  "assets/fonts/anton.woff2",
  "assets/fonts/inter-400.woff2",
  "assets/fonts/inter-600.woff2",
  "assets/fonts/inter-800.woff2",
  "assets/icons/back.svg",
  "assets/icons/ball-life.svg",
  "assets/icons/bolt.svg",
  "assets/icons/check.svg",
  "assets/icons/clock.svg",
  "assets/icons/close.svg",
  "assets/icons/copy.svg",
  "assets/icons/crowd.svg",
  "assets/icons/download.svg",
  "assets/icons/eye.svg",
  "assets/icons/facebook.svg",
  "assets/icons/favicon.svg",
  "assets/icons/fire.svg",
  "assets/icons/gift.svg",
  "assets/icons/help.svg",
  "assets/icons/home.svg",
  "assets/icons/icon-192.png",
  "assets/icons/instagram.svg",
  "assets/icons/jersey.svg",
  "assets/icons/link.svg",
  "assets/icons/lock.svg",
  "assets/icons/map-pin.svg",
  "assets/icons/music.svg",
  "assets/icons/pause.svg",
  "assets/icons/play.svg",
  "assets/icons/refresh.svg",
  "assets/icons/settings.svg",
  "assets/icons/share.svg",
  "assets/icons/shoe.svg",
  "assets/icons/sound-off.svg",
  "assets/icons/sound-on.svg",
  "assets/icons/stadium.svg",
  "assets/icons/star.svg",
  "assets/icons/sun.svg",
  "assets/icons/target.svg",
  "assets/icons/ticket.svg",
  "assets/icons/tiktok.svg",
  "assets/icons/trophy.svg",
  "assets/icons/user.svg",
  "assets/icons/viber.svg",
  "assets/icons/vibrate.svg",
  "assets/icons/whatsapp.svg",
  "assets/img/goldstar-shoe.jpg",
  "assets/img/stadium-day.jpg",
  "assets/img/stadium-dusk.jpg",
  "assets/img/stadium-night.jpg",
  "assets/img/stadium-sunset.jpg",
  "assets/logos/biratnagar.png",
  "assets/logos/birgunj-allstars.png",
  "assets/logos/birgunj-united.png",
  "assets/logos/butwal.png",
  "assets/logos/chitwan.png",
  "assets/logos/dhangadhi.png",
  "assets/logos/dharan.png",
  "assets/logos/jhapa.png",
  "assets/logos/karnali.png",
  "assets/logos/kathmandu.png",
  "assets/logos/lalitpur.png",
  "assets/logos/nfl.png",
  "assets/logos/pokhara.png",
  "assets/svg/ball.svg",
  "assets/svg/boot-golden.svg",
  "assets/svg/defender.svg",
  "assets/svg/keeper-dive.svg",
  "assets/svg/keeper.svg",
  "assets/svg/logo-goldstar.svg",
  "assets/svg/shoes/himal.svg",
  "assets/svg/shoes/legend.svg",
  "assets/svg/shoes/nepal.svg",
  "assets/svg/shoes/sky.svg",
  "assets/svg/shoes/street.svg",
  "assets/svg/shoes/thunder.svg",
  "assets/svg/target.svg",
  "assets/svg/title-goal-rush.svg",
  "css/style.css",
  "js/app.js",
  "js/art.js",
  "js/audio.js",
  "js/config.js",
  "js/game.js"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const path = new URL(req.url).pathname;
  // network-first for pages & code (your updates show up), cache-first for art/fonts
  if (req.mode === "navigate" || /\.(js|css|html|webmanifest)$/.test(path)) {
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
  } else {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { const cp = res.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); return res; })));
  }
});
