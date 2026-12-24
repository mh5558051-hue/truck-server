/* offline play: keeps a copy of the game; fresh files are used whenever there is internet */
const C='game-v1',FILES=["./", "audio_eng_blip.wav", "audio_eng_drive.wav", "audio_eng_drive2.wav", "audio_eng_drive3.wav", "audio_eng_idle.wav", "audio_eng_start.wav", "audio_eng_stop.wav", "audio_main.mp3", "board.js", "daf-photo.png", "front.js", "index.html", "interior-tex.js", "loader.js?v=21", "loading.jpg?v=11", "lobby.jpg?v=5", "main.js", "model_characters.bin", "model_excavator.glb", "model_truck_daf.glb", "multiplayer.js?v=13", "profile.jpg?v=5", "settings.jpg", "social.js?v=11", "style.css", "truck.js"],EXT=["https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js", "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/objects/Sky.js", "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all([
 ...FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>r.ok&&c.put(f,r)).catch(()=>{})),
 ...EXT.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{}))])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||q.headers.has('range')||u.pathname.includes('/socket.io/'))return;
 if(u.origin!==location.origin&&!/jsdelivr|fonts\.g/.test(u.host))return;
 e.respondWith(fetch(q).then(r=>{if(r.status===200||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,k)))}return r})
  .catch(async()=>await caches.match(q)||await caches.match(q,{ignoreSearch:true})||Response.error()))});
