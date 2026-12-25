/* offline play: keeps a copy of the game; fresh files are used whenever there is internet */
/* নতুন আপডেট দিলে শুধু নিচের সংখ্যাটা বাড়ান */
const VERSION=9;
const C='game-v'+VERSION,FILES=["./", "audio_eng_blip.wav", "audio_eng_drive.wav", "audio_eng_drive2.wav", "audio_eng_drive3.wav", "audio_eng_idle.wav", "audio_eng_start.wav", "audio_eng_stop.wav", "audio_main.mp3", "board.js", "daf-photo.png", "front.js", "index.html", "manifest.json", "icon.png", "interior-tex.js", "loader.js?v=21", "loading.jpg?v=11", "lobby.jpg?v=5", "main.js", "model_characters.bin", "model_excavator.glb", "model_truck_daf.glb", "multiplayer.js?v=13", "profile.jpg?v=5", "settings.jpg", "social.js?v=11", "style.css", "truck.js"],EXT=["https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/objects/Sky.js", "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap"];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);
 await Promise.all([
  ...FILES.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw new Error(f);await c.put(f,r)}),
  ...EXT.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'})))]);
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('game-')&&k!==C)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||q.headers.has('range')||u.pathname.includes('/socket.io/'))return;
 const own=u.origin===location.origin;if(!own&&!/jsdelivr|fonts\./.test(u.host))return;
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(q,{ignoreSearch:own});if(hit)return hit;
  const r=await fetch(q);if(r.status===200||r.type==='opaque')e.waitUntil(c.put(q,r.clone()));return r})())});
