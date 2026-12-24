if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(console.error);navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}
/* শব্দ পাহারা: মেনুতে ফিরলে সব ইঞ্জিন ও শব্দ বন্ধ */
(()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const all=[];let timer;
window.nzQuiet=false;
window.AudioContext=window.webkitAudioContext=class extends AC{constructor(...a){super(...a);all.push(this)}resume(){return window.nzQuiet?Promise.resolve():super.resume()}};
window.nzHush=()=>{try{window.TKUI&&TKUI.quiet&&TKUI.quiet()}catch(e){console.error(e)}
 try{engine=false;drawScr()}catch(e){}try{horn(0)}catch(e){}
 clearTimeout(timer);timer=setTimeout(()=>{window.nzQuiet=true;all.forEach(c=>c.state==='running'&&c.suspend())},400)};
window.nzWake=()=>{clearTimeout(timer);window.nzQuiet=false;all.forEach(c=>c.state==='suspended'&&c.resume())};
})();
(async()=>{
const A={"sfx": "audio_main.mp3", "glb": "model_excavator.glb", "chr": "model_characters.bin"},S={"eng_start": "audio_eng_start.wav", "eng_idle": "audio_eng_idle.wav", "eng_stop": "audio_eng_stop.wav", "eng_drive": "audio_eng_drive.wav", "eng_drive2": "audio_eng_drive2.wav", "eng_drive3": "audio_eng_drive3.wav", "eng_blip": "audio_eng_blip.wav"};
const lt=document.getElementById('lt');let done=0;const total=Object.keys(A).length+Object.keys(S).length+1;
const b64=async f=>{const r=await fetch(f);if(!r.ok)throw new Error(f);const bl=await r.blob();
 const u=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(bl)});
 done++;if(lt)lt.textContent=Math.round(done/total*100)+'%';return u.slice(u.indexOf(',')+1)};
try{
 const D={};window.__TKSFX=D;
 await Promise.all([
  ...Object.entries(A).map(async([id,f])=>{document.getElementById(id).textContent=await b64(f)}),
  ...Object.entries(S).map(async([k,f])=>{D[k]=await b64(f)}),
  b64('model_truck_daf.glb').then(v=>window.__DAF=v)]);
 const cover=document.body.appendChild(document.createElement('div'));cover.id='nzboot';cover.innerHTML='<div class="nzring"></div>';cover.style.cssText="position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#161a20 url(loading.jpg?v=11) center/cover;color:#fff;font:600 18px sans-serif";
 for(const f of ["main.js", "truck.js", "board.js", "interior-tex.js", "front.js"]){await new Promise((ok,no)=>{const e=document.createElement('script');e.src=f+'?v=20';e.onload=ok;e.onerror=()=>no(new Error(f));document.body.appendChild(e)})}
}catch(e){document.getElementById('nzboot')?.remove();if(lt)lt.textContent='File not found: '+e.message}
})();
