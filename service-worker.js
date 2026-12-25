const CACHE_NAME = "asater-shell-v2";
const CORE_ASSETS = ["./assets/battle/arena-local-generated.webp","./assets/battle/arena-showdown.webp","./assets/battle/characters/foe-life.webp","./assets/battle/characters/foe-night.webp","./assets/battle/characters/foe-star.webp","./assets/battle/characters/foe-time.webp","./assets/battle/characters/foe-void.webp","./assets/battle/characters/hero-blueflame.webp","./assets/battle/characters/hero-illusion.webp","./assets/battle/characters/hero-lightning.webp","./assets/battle/characters/hero-stormbeast.webp","./assets/battle/characters/hero-sun.webp","./assets/battle/classic-sand-arena.webp","./assets/battle/fx/impact-fire.webp","./assets/battle/fx/impact-ice.webp","./assets/battle/fx/impact-lightning.webp","./assets/battle/fx/impact-shadow.webp","./assets/cards/c01.webp","./assets/cards/c02.webp","./assets/cards/c03.webp","./assets/cards/c04.webp","./assets/cards/c05.webp","./assets/cards/c06.webp","./assets/cards/c07.webp","./assets/cards/c08.webp","./assets/cards/c09.webp","./assets/cards/c10.webp","./assets/cards/c11.webp","./assets/cards/c12.webp","./assets/cards/c13.webp","./assets/cards/c14.webp","./assets/cards/c15.webp","./assets/cards/c16.webp","./assets/cards/c17.webp","./assets/cards/c18.webp","./assets/cards/c19.webp","./assets/cards/c20.webp","./assets/cards/c21.webp","./assets/cards/c22.webp","./assets/cards/c23.webp","./assets/cards/c24.webp","./assets/cards/c25.webp","./assets/cards/c26.webp","./assets/cards/c27.webp","./assets/cards/c28.webp","./assets/cards/c29.webp","./assets/cards/c30.webp","./assets/cards/t01.webp","./assets/cards/t02.webp","./assets/cards/t03.webp","./assets/cards/t04.webp","./assets/cards/t05.webp","./assets/cards/t06.webp","./assets/cards/t07.webp","./assets/cards/t08.webp","./assets/cards/t09.webp","./assets/cards/t10.webp","./assets/cards/t11.webp","./assets/cards/t12.webp","./assets/cards/t13.webp","./assets/cards/t14.webp","./assets/cards/t15.webp","./assets/world/arena-duel.webp","./assets/world/arena.webp","./assets/world/fx-finisher.webp","./assets/world/fx-fire.webp","./assets/world/fx-ice.webp","./assets/world/fx-lightning.webp","./assets/world/fx-shadow.webp","./assets/world/home.webp","./assets/world/intro/01-awakening.webp","./assets/world/intro/02-lost-kingdom.webp","./assets/world/intro/03-the-call.webp","./assets/world/intro/04-dragon-awakens.webp","./assets/world/intro/05-the-portal.webp","./assets/world/intro/06-the-legendary-cards.webp","./assets/world/intro/07-war-of-realms.webp","./assets/world/intro/08-ascent.webp","./assets/world/intro/09-final-clash.webp","./assets/world/intro/10-the-throne.webp","./assets/world/menu.webp","./assets/world/opening.webp","./assets/world/realm-01-dawn.webp","./assets/world/realm-02-ember.webp","./assets/world/realm-03-frost.webp","./assets/world/realm-04-verdant.webp","./assets/world/realm-05-storm.webp","./assets/world/realm-06-shadow.webp","./assets/world/realm-07-abyss.webp","./assets/world/realm-08-sands.webp","./assets/world/realm-09-celestial.webp","./assets/world/realm-10-dragon.webp","./assets/world/tower-intro/01-first-sight.webp","./assets/world/tower-intro/02-cloud-sea.webp","./assets/world/tower-intro/03-golden-gates.webp","./assets/world/tower-intro/04-ascending-bridge.webp","./assets/world/tower-intro/05-crystal-spires.webp","./assets/world/tower-intro/06-heavenly-sanctum.webp","./assets/world/tower-intro/07-throne-of-sky.webp","./assets/world/tower-intro/08-tower-awakening.webp","./assets/world/tower.webp"];
const CORE_FILES = [
  "./","./index.html","./realtime.html","./favicon.svg","./app-icon-192.png","./app-icon-512.png","./manifest.webmanifest",
  "./arena-cinematic.css","./arena-faceoff.css","./battle-cinematic.css","./battle-motion.css",
  "./battle-stage.css","./card-art.css","./duel.css","./game-visual.css","./modes.css",
  "./realtime.css","./tower-intro.css","./world-art.css","./battle-audio.js",
  "./battle-cinematic.js","./battle-motion.js","./battle-stage.js","./duel.js",
  "./intro-sequence.js","./modes.js","./realtime.js","./tower-intro.js"
];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll([...CORE_FILES,...CORE_ASSETS])).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("asater-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
async function cachedAssetFirst(request){
 const cached=await caches.match(request,{ignoreSearch:true});if(cached)return cached;
 const response=await fetch(request);
 if(response.ok&&response.type==="basic"){const cache=await caches.open(CACHE_NAME);await cache.put(new URL(request.url).pathname,response.clone());}
 return response;
}
async function networkFirst(request){
 try{const response=await fetch(request);if(response.ok&&response.type==="basic"){const cache=await caches.open(CACHE_NAME);await cache.put(request,response.clone());}return response;}
 catch{return (await caches.match(request,{ignoreSearch:true}))||(await caches.match("./index.html"))||Response.error();}
}
self.addEventListener("fetch",event=>{
 const request=event.request;if(request.method!=="GET")return;
 const url=new URL(request.url);if(url.origin!==self.location.origin)return;
 if(request.mode==="navigate"){event.respondWith(networkFirst(request));return;}
 if(url.pathname.includes("/assets/")){event.respondWith(cachedAssetFirst(request));return;}
 if(/\.(?:css|js|svg|webmanifest)$/.test(url.pathname))event.respondWith(networkFirst(request));
});
