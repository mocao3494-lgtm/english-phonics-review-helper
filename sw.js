const CACHE='phonics-helper-v105';
const APP_SHELL=[
  './',
  './index.html',
  './style.css',
  './upgrade.css',
  './ui-20261115-37.css',
  './manifest.webmanifest',
  './icon.svg',
  './master-plan-20261115-35.js','./next-stage-plan.js',
  './learned-vocabulary.js',
  './mastery-baseline.js',
  './planner.js',
  './storage.js',
  './kids-data.js','./course-ipa.js','./kids-sounds.js','./audio-gb/index.js','./app.js','./library.js','./library.css'
];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('phonics-helper-v')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;
  if(new URL(event.request.url).pathname.includes('/audio-gb/')){
    event.respondWith(caches.open('phonics-audio-gb-1').then(async cache=>{
      const hit=await cache.match(event.request,{ignoreSearch:true});if(hit)return hit;
      const r=await fetch(event.request);
      if(r.ok)await cache.put(event.request,r.clone()).catch(()=>{});
      return r;
    }));return;
  }
  if(new URL(event.request.url).pathname.includes('/lex/')){
    event.respondWith(caches.open('phonics-lex-1').then(async cache=>{
      const hit=await cache.match(event.request);if(hit)return hit;
      const r=await fetch(event.request);
      if(r.ok)await cache.put(event.request,r.clone()).catch(()=>{});
      return r;
    }));return;
  }
  event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy)).catch(()=>{});}return response;}).catch(()=>caches.open(CACHE).then(c=>c.match(event.request,{ignoreSearch:true}))));
});
