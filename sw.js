'use strict';
const root=self.registration.scope;
const prefix='signal-031:'+root+':';
const cacheId=prefix+'0467dde5c661c6f2';
const files=["Needle-Point.wav", "Side-B.wav", "dsp.js", "fonts/BarlowCondensed_700Bold.ttf", "fonts/BebasNeue_400Regular.ttf", "fonts/Caveat_400Regular.ttf", "fonts/DMMono_400Regular.ttf", "fonts/DMSans_400Regular.ttf", "fonts/DMSans_700Bold.ttf", "fonts/barlow-condensed-LICENSE.txt", "fonts/bebas-neue-LICENSE.txt", "fonts/caveat-LICENSE.txt", "fonts/dm-mono-LICENSE.txt", "fonts/dm-sans-LICENSE.txt", "icon-192.png", "icon-512.png", "index.html", "ink.svg", "install.js", "manifest.webmanifest", "maskable-512.png", "needle.png", "part2.html", "harbour.js", "receiver.js", "signal.svg", "style.css", "part3.html", "part4.html", "part5.html", "part6.html", "assets-part6/ending-hallway.webp", "assets-part6/ending-reveal.webp", "assets-part6/bldg-hq.webp", "assets-part6/bldg-extractor.webp", "assets-part6/bldg-power.webp", "assets-part6/bldg-barracks.webp", "assets-part6/bldg-factory.webp", "assets-part6/bldg-turret.webp", "assets-part6/bldg-rocket.webp", "assets-part6/bldg-relay.webp", "assets-part6/bldg-relay-enemy.webp", "assets-part6/bldg-spire.webp", "assets-part6/bldg-hq-enemy.webp", "assets-part6/bldg-extractor-enemy.webp", "assets-part6/bldg-power-enemy.webp", "assets-part6/bldg-barracks-enemy.webp", "assets-part6/bldg-factory-enemy.webp", "assets-part6/bldg-turret-enemy.webp", "assets-part6/bldg-rocket-enemy.webp", "assets-part6/bldg-spire-enemy.webp", "assets-part6/unit-builder.webp", "assets-part6/unit-rifle.webp", "assets-part6/unit-rocket_inf.webp", "assets-part6/unit-heavy_inf.webp", "assets-part6/unit-buggy.webp", "assets-part6/unit-tank.webp", "assets-part6/unit-artillery.webp", "assets-part6/unit-mammoth.webp", "assets-part6/unit-builder-enemy.webp", "assets-part6/unit-rifle-enemy.webp", "assets-part6/unit-rocket_inf-enemy.webp", "assets-part6/unit-heavy_inf-enemy.webp", "assets-part6/unit-buggy-enemy.webp", "assets-part6/unit-tank-enemy.webp", "assets-part6/unit-artillery-enemy.webp", "assets-part6/unit-mammoth-enemy.webp", "refresh.html"].map(f=>new URL(f,root).href);
const list=new Set(files);
const entry=new URL('index.html',root).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheId);
  await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheId)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{
  if(event.data==='signal-cache-version'&&event.ports[0])event.ports[0].postMessage(cacheId.slice(prefix.length));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin)return;
  u.search='';u.hash='';
  const key=u.href===root?entry:u.href;
  if(!list.has(key))return;
  e.respondWith((async()=>{
    const cache=await caches.open(cacheId);
    return (await cache.match(key))||fetch(e.request);
  })());
});
