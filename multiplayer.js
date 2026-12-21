(()=>{
const URL_='https://truck-server-quio.onrender.com';
const css=document.createElement('style');
css.textContent=`#mp,#mpb{visibility:visible!important;position:fixed;z-index:2147483000;font:500 14px Roboto,system-ui,sans-serif;letter-spacing:.3px}
#mpb{left:50%;top:calc(env(safe-area-inset-top,0px) + 4px);transform:translateX(-50%);padding:8px 18px;border:1px solid #f5a623;border-radius:4px;background:rgba(10,14,20,.85);color:#f5a623;text-transform:uppercase}
#mp{inset:46px 4% 8px;overflow:auto;padding:14px;border-radius:8px;border:1px solid #2c3848;border-top:3px solid #f5a623;background:linear-gradient(160deg,rgba(18,25,35,.97),rgba(8,11,16,.97));color:#e8edf3}
#mp[hidden],#mp [hidden]{display:none!important}
#mp input,#mp select{background:#0c1118;color:#fff;border:1px solid #34445a;border-radius:4px;padding:10px;margin:4px;font:inherit}
#mp button{background:#1d2836;color:#fff;border:1px solid #3b4d66;border-radius:4px;padding:10px 16px;margin:4px;font:inherit;text-transform:uppercase}
#mp button.go{background:linear-gradient(#ffb938,#e08a00);border-color:#ffc65c;color:#111;font-weight:800}
#mp button:disabled{opacity:.4}#mp h3{margin:12px 4px 6px;font-size:12px;color:#8fa2ba;text-transform:uppercase;letter-spacing:2px}
#mp .card{display:flex;align-items:center;gap:10px;background:#141c28;border-left:3px solid #f5a623;margin:6px 0;padding:8px 12px;border-radius:4px}
#mp .card div{flex:1;min-width:0}#mp small{display:block;color:#8fa2ba}#mp .code{font-size:30px;font-weight:800;letter-spacing:8px;color:#ffb938;margin:4px}`;
document.head.appendChild(css);
const el=(t,p,txt,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;p.appendChild(e);return e};
const LOCK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffb938" stroke-width="2.5"><rect x="4" y="11" width="16" height="10" rx="1"/><path d="M8 11V7a4 4 0 018 0v4"/></svg> ';
const field=(p,ph,len)=>{const i=el('input',p);i.placeholder=ph;i.maxLength=len;return i};
const btn=el('button',document.body,'Multiplayer');btn.id='mpb';
const box=el('div',document.body);box.id='mp';box.hidden=true;btn.onclick=()=>{box.hidden=!box.hidden;if(!box.hidden)connect()};
const top=el('div',box),name=field(top,'ড্রাইভারের নাম',20);el('button',top,'✕').onclick=()=>box.hidden=true;
const status=el('small',box),ask=el('div',box),lobby=el('div',box),inRoom=el('div',box);inRoom.hidden=true;
const openB=el('button',lobby,'+ Create Room','go');
const form=el('div',lobby);form.hidden=true;openB.onclick=()=>form.hidden=!form.hidden;
const rname=field(form,'রুমের নাম',30),pass=field(form,'পাসওয়ার্ড (ঐচ্ছিক, ৪ সংখ্যা)',4),flag=el('select',form),max=el('select',form);
[['🇧🇩','Bangladesh'],['🇮🇳','India'],['🇸🇦','Saudi Arabia'],['🇦🇪','UAE'],['🇲🇾','Malaysia']].forEach(([v,t])=>el('option',flag,v+' '+t).value=v);
[8,6,4,2].forEach(n=>el('option',max,n+' Players').value=n);
const bCreate=el('button',form,'Create','go');
el('h3',lobby,'কোড দিয়ে খুঁজুন');
const code=field(lobby,'৬ সংখ্যার কোড',6);code.inputMode='numeric';
el('button',lobby,'Search / Join').onclick=()=>join(code.value.trim(),'');
const pw=el('div',lobby);
el('h3',lobby,'Rooms');const listBox=el('div',lobby);
const head=el('div',inRoom),codeBox=el('div',head,'','code'),people=el('div',inRoom),seats=el('div',inRoom);
const bStart=el('button',inRoom,'Start','go'),bLeave=el('button',inRoom,'Leave');
let sock=null,room=null,loading=false;const others=new Map();
const say=t=>status.textContent=t;
function drop(id){const o=others.get(id);if(o){if(window.__MP.ride===o)window.__MP.ride=null;window.__MP.remove(o);others.delete(id)}}
function view(){inRoom.hidden=!room;lobby.hidden=!!room}
function clear(){[...others.keys()].forEach(drop);room=null;const M=window.__MP;if(M){M.ride=null;M.soil.stop()}view()}
function show(r){room=r;view();window.__MP.mirror.reset();pw.textContent='';if(!window.__rec)window.__MP.soil.start();
 codeBox.textContent=r.code;say(r.name+' • '+r.players.length+'/'+r.max+(r.started?' • PLAYING':' • WAITING'));
 people.textContent='';seats.textContent='';
 r.players.forEach(p=>{const c=el('div',people,'','card'),i=el('div',c,p.name);el('small',i,p.id===r.host?'HOST':'DRIVER');
  if(p.id===sock.id)return;el('button',c,'Helper Seat').onclick=()=>{sock.emit('seat_req',{id:p.id});say('অনুরোধ পাঠানো হয়েছে')};
  if(r.host===sock.id)el('button',c,'Kick').onclick=()=>sock.emit('kick',{id:p.id})});
 el('button',seats,'Get Out').onclick=()=>{window.__MP.ride=null;sock.emit('seat_leave')};
 bStart.hidden=r.host!==sock.id}
function joined(res){
 if(!res.ok)return say(res.error);
 show(res.room);const M=window.__MP,i=res.room.players.length-1;
 if(M&&i>0)M.shift(i*9);
}
function ready(){if(!sock||!sock.connected){say('সার্ভারে সংযোগ হয়নি');return false}if(!name.value.trim()){say('আগে ড্রাইভারের নাম লিখুন');return false}window.__MP.audio();return true}
function join(c,password){if(!c||!ready())return;
 sock.emit('join',{code:c,playerName:name.value,password},res=>{if(res.error!=='Wrong Password')return joined(res);
  say(password?'ভুল পাসওয়ার্ড':'এই রুমে পাসওয়ার্ড লাগবে');pw.textContent='';
  const i=field(pw,'পাসওয়ার্ড',4);i.type='password';el('button',pw,'Join','go').onclick=()=>join(c,i.value);i.focus()})}
function rooms(l){listBox.textContent='';if(!l.length)el('small',listBox,'এখন কোনো রুম নেই');
 l.forEach(r=>{const c=el('div',listBox,'','card'),i=el('div',c),t=el('span',i);if(r.private)t.innerHTML=LOCK;t.append(r.name);
  el('small',i,(r.flag||'')+' • Host: '+(r.host||'')+' • '+r.count+'/'+r.max+' • '+(r.started?'PLAYING':'WAITING')+' • #'+r.code);
  const full=r.count>=r.max,b=el('button',c,full?'Full':r.locked?'Locked':'Join','go');b.disabled=full||r.locked;b.onclick=()=>join(r.code,'')})}
function connect(){
 if(sock){sock.emit('list',{},rooms);return}
 if(loading)return;loading=true;say('সার্ভারে যুক্ত হচ্ছে… প্রথমবার ১ মিনিট লাগতে পারে');
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/socket.io-client@4.7.5/dist/socket.io.min.js';
 s.onerror=()=>{loading=false;s.remove();say('ইন্টারনেট সমস্যা, আবার খোলো')};
 s.onload=()=>{sock=io(URL_);
  sock.on('connect',()=>{say('যুক্ত হয়েছে');sock.emit('list',{},rooms)});
  sock.on('connect_error',()=>say('সার্ভার পাওয়া যাচ্ছে না, অপেক্ষা করো…'));
  sock.on('disconnect',()=>{clear();say('সংযোগ কেটে গেছে')});
  sock.on('rooms',rooms);sock.on('room',show);sock.on('left',drop);
  sock.on('sync',({id,data})=>{const o=others.get(id);if(o)window.__MP.mirror.put(o,data);else setTimeout(()=>window.__MP.mirror.reset(),1000)});
  sock.on('soil',a=>window.__MP.soil.put(a));
  sock.on('seat_req',({from,name:n})=>{box.hidden=false;ask.textContent=n+' তোমার হেল্পার সিটে বসতে চায় ';
   for(const[t,ok]of[['ACCEPT',true],['REJECT',false]])el('button',ask,t).onclick=()=>{sock.emit('seat_res',{to:from,ok});ask.textContent=''}});
  sock.on('seat_res',r=>{const o=others.get(r.id);if(r.ok&&o){window.__MP.ride=o;box.hidden=true}else say(r.full?'Seat Full':'বসা গেল না')});
  sock.on('kicked',()=>{clear();say('Host তোমাকে বের করেছে')});
  sock.on('start',()=>{box.hidden=true});
  sock.on('state',({id,data})=>{const M=window.__MP;if(!room||!M||!data||!Array.isArray(data.p))return;
   const o=others.get(id);if(o){o.d=data;if(data.bed)M.bed(o,data.bed);return}
   try{const n=M.add(data);if(n)others.set(id,n)}catch(e){console.error(e);say('সমস্যা: '+e.message)}});
 };
 document.head.appendChild(s);
}
bCreate.onclick=()=>{if(!ready())return;sock.emit('create',{playerName:name.value,roomName:rname.value,password:pass.value,flag:flag.value,max:+max.value,map:'quarry'},joined)};
bStart.onclick=()=>sock&&sock.emit('start');
bLeave.onclick=()=>{if(sock){sock.emit('leave');clear();say('রুম থেকে বের হয়েছেন');sock.emit('list',{},rooms)}};
setInterval(()=>{const M=window.__MP;if(sock&&room&&M&&others.size){const d=M.mirror.take();if(d)sock.emit('sync',d)}},200);
setInterval(()=>{const M=window.__MP;if(sock&&room&&M){const c=M.soil.take();if(c)sock.emit('soil',{c})}if(sock&&room&&M){const s=M.state();sock.volatile.emit('state',s)}},100);
(function anim(){requestAnimationFrame(anim);others.forEach(o=>window.__MP.apply(o))})();
})();
