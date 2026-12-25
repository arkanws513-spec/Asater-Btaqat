const CACHE_NAME = "asater-shell-v1";
const CORE_FILES = [
  "./","./index.html","./realtime.html","./favicon.svg","./manifest.webmanifest",
  "./arena-cinematic.css","./arena-faceoff.css","./battle-cinematic.css","./battle-motion.css",
  "./battle-stage.css","./card-art.css","./duel.css","./game-visual.css","./modes.css",
  "./realtime.css","./tower-intro.css","./world-art.css","./battle-audio.js",
  "./battle-cinematic.js","./battle-motion.js","./battle-stage.js","./duel.js",
  "./intro-sequence.js","./modes.js","./realtime.js","./tower-intro.js"
];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE_FILES)).then(()=>self.skipWaiting())));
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
