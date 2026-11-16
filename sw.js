/* Offline-first game. Precache all resources displayed during play, not the editable source sheets. */
const CACHE='cafe-bara-sprites-v3';
const asset=(dir,names)=>names.map(name=>'./assets/'+dir+'/'+name+'.webp');
const ASSETS=[
 './','./index.html','./style.css','./game.js','./manifest.webmanifest',
 './assets/ui/cover.webp','./assets/sprites/bara_atlas.webp','./assets/sprites/guests_atlas.webp','./assets/ui/chalkboard.webp','./assets/ui/icon-192.png','./assets/ui/icon-512.png',
 ...asset('ui',['upgrade_machine','upgrade_cozy','upgrade_marketing','upgrade_counter','menu_mission','menu_diary','menu_finance','menu_story']),
 ...asset('backgrounds',['cafe_morning','cafe_evening','cafe_rain','cafe_night']),
 // Gameplay actors now use the two transparent WebP atlases above.

 ...asset('products',['americano','latte','honey','matcha','mocha','strawberry','iced','croissant','cake','cookie','sandwich','waffle']),
 ...asset('ingredients',['bean','water','milk','foam','honey','matcha','cocoa','berry','ice','dough','butter','oven']),
 ...asset('gallery',Array.from({length:12},(_,i)=>'original_'+String(i).padStart(2,'0'))),
 ...asset('gallery',Array.from({length:12},(_,i)=>'studio_'+String(i).padStart(2,'0')))
];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cafe-bara')||k.startsWith('bara-little-cafe-')).filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(event.request,copy)));}return response;})));});
