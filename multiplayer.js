(()=>{
const URL_='https://truck-server-quio.onrender.com';
const css=document.createElement('style');
css.textContent=`.mx{visibility:visible!important;position:fixed;z-index:2147483000;box-sizing:border-box;font:600 13px Roboto,system-ui,sans-serif;color:#fff}
.mx[hidden],.mx [hidden]{display:none!important}
.mx button,.mx input,.mx select{font:inherit;color:#fff;border:1px solid #46566e;border-radius:7px;padding:8px 12px;background:linear-gradient(#2a3342,#10151e)}
.mx button.mxbl{background:linear-gradient(#2390ff,#0750b8);border-color:#63b4ff}.mx button.mxgr{background:linear-gradient(#4fd23a,#1f8a17);border-color:#8cf07a;font-size:17px}.mx button:disabled{opacity:.4}
#mpb{left:42%;top:4px}
#mp{inset:0;padding:8px 10px;display:flex;flex-direction:column;gap:6px;background:linear-gradient(#3f7fc0,#9fc3df 30%,#4a5059 31%,#22262d)}
.mxbar{display:flex;gap:6px;align-items:center}.mxbar h2{margin:0;flex:1;font:italic 900 22px system-ui;text-shadow:0 2px 4px #000}.mxbar h2 small{display:block;font-size:11px;font-weight:500}
.mxmid{flex:1;display:flex;gap:8px;min-height:0}.mxpane{background:rgba(12,17,25,.93);border:1px solid #56687f;border-radius:10px;overflow:auto;padding:6px}
.mxtb{flex:1}.mxside{width:30%;min-width:190px;display:flex;flex-direction:column;gap:4px}
.mxrow{display:grid;grid-template-columns:2.4fr 1fr 1fr 1.2fr auto;gap:6px;align-items:center;padding:6px 8px;margin-bottom:4px;border:1px solid #2b3647;border-radius:7px;background:#141b26}
.mxrow.mxon{border-color:#3fa2ff;box-shadow:0 0 10px #1e82ff}.mxrow small{display:block;color:#9fb0c6;font-weight:500}
.mxkv{display:flex;justify-content:space-between;border-bottom:1px solid #2b3647;padding:5px 2px}
.mxtag{transform:translate(-50%,-100%);background:rgba(15,20,28,.8);padding:3px 9px;border-radius:5px;white-space:nowrap;pointer-events:none;z-index:2147482000}
#hud{left:8px;top:44px;width:min(300px,40vw)}#log{max-height:92px;overflow:auto;background:rgba(15,20,28,.7);border-radius:7px;padding:5px}#log b{color:#ffc21a}
#inf{right:8px;top:64px;background:rgba(15,20,28,.75);border-radius:7px;padding:6px 12px}
.mx,.mx *{box-sizing:border-box}
.mx button{position:static!important;width:auto!important;height:auto!important;min-height:38px;margin:0!important;flex:none;white-space:nowrap}
.mx input,.mx select{width:100%!important;min-width:0;min-height:38px;margin:0!important}
#mp{overflow:auto}.mxbar{flex-wrap:wrap;flex:none}.mxbar input,.mxbar select{flex:1;width:110px!important}#mp .mxmid{min-height:170px}
#mp.mxin .mxtb{display:none}#mp.mxin .mxside{width:100%}
.mxacts{display:grid;grid-template-columns:1fr 1fr;gap:6px}.mxfoot{position:sticky;bottom:-6px;margin-top:auto;padding:6px 0;background:#0c1119}
.mx button.mxred{background:linear-gradient(#d8453a,#8c1d16)}
#cr{position:absolute;inset:0;z-index:5;display:flex;overflow:auto;padding:8px;background:rgba(0,0,0,.8)}
#cr .mxpane{margin:auto;width:min(460px,100%);display:grid;grid-template-columns:1fr 1fr;gap:8px;overflow:visible}#cr h3,#cr .mxacts{grid-column:1/-1;margin:0}
@media(max-height:460px){#mp{padding:4px 8px;gap:4px}.mxbar h2 small{display:none}.mx button,.mx input,.mx select{min-height:32px;padding:5px 9px}}
#mp{display:flex!important;flex-direction:column!important;height:100vh!important;height:100dvh!important;overflow:hidden!important;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))!important;gap:6px!important}
#mp .mxbar{display:flex!important;flex-wrap:wrap!important;flex:0 0 auto!important;height:auto!important;min-height:max-content!important;max-height:none!important;overflow:visible!important;position:static!important;transform:none!important;width:auto!important}
#mp .mxbar>*{flex:none}#mp .mxbar input{flex:1 1 110px!important}
#mp .mxmid{flex:1 1 0!important;min-height:120px!important;height:auto!important;overflow:hidden!important;position:static!important;display:flex!important}
#mp .mxpane{overflow:auto!important;height:auto!important;position:static!important}
#mp .mxrow,#mp .mxkv,#mp .mxacts{position:static!important;height:auto!important}
#mp .mxtb{flex:1 1 0!important;min-width:0}
#mp[hidden]{display:none!important}
`;
document.head.appendChild(css);
const el=(t,p,txt,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;p.appendChild(e);return e};
const B=(p,t,f,c)=>{const b=el('button',p,t,c);b.onclick=f;return b};
const field=(p,ph,len)=>{const i=el('input',p);i.placeholder=ph;i.maxLength=len;['keydown','keyup'].forEach(k=>i.addEventListener(k,e=>e.stopPropagation()));return i};
const btn=B(document.body,'🌐 Multiplayer',()=>{box.hidden=false;connect()},'mxbl');const bw=el('div',document.body,'','mx');bw.id='mpb';bw.append(btn);
const box=el('div',document.body,'','mx');box.id='mp';box.hidden=true;
const top=el('div',box,'','mxbar'),title=el('h2',top,'🌍 MULTIPLAYER');el('small',title,'Play Together • Drive Together');
const find=field(top,'🔍 Search name / code',30);B(top,'⟳',()=>refresh());B(top,'＋ Create Room',()=>{if(room)return say('আগে রুম থেকে বের হও');form.hidden=false},'mxbl');
const prof=el('div',box,'','mxbar'),name=field(prof,'👤 ড্রাইভারের নাম',20),flag=el('select',prof);
['🇧🇩 Bangladesh','🇮🇳 India','🇸🇦 Saudi','🇦🇪 UAE','🇲🇾 Malaysia','🇩🇪 Germany','🇬🇧 UK'].forEach(t=>el('option',flag,t).value=t.split(' ')[0]);
let tab='all';const tAll=B(prof,'☰ Public Servers',()=>setTab('all'),'mxbl'),tHis=B(prof,'🕘 History',()=>setTab('his'));
const status=el('span',prof);
const form=el('div',box);form.id='cr';form.hidden=true;const card=el('div',form,'','mxpane');el('h3',card,'＋ Create Room');
const rname=field(card,'রুমের নাম',30),max=el('select',card),priv=el('select',card),pass=field(card,'৪ সংখ্যার পাসওয়ার্ড',4);pass.hidden=true;pass.inputMode='numeric';
el('option',priv,'🌐 Public').value='';el('option',priv,'🔒 Private').value='1';priv.onchange=()=>pass.hidden=!priv.value;
[8,6,4,2].forEach(n=>el('option',max,n+' Players').value=n);
const acts=el('div',card,'','mxacts');B(acts,'✕ Cancel',()=>form.hidden=true);const bCreate=B(acts,'✔ Create Room',null,'mxgr');
const mid=el('div',box,'','mxmid'),listBox=el('div',mid,'','mxpane mxtb'),side=el('div',mid,'','mxpane mxside');
const bot=el('div',box,'','mxbar');B(bot,'❮ Back',()=>box.hidden=true);B(bot,'⚡ Quick Join',()=>{const r=all.find(r=>!r.private&&!r.locked&&r.count<r.max);r?join(r.code,''):say('খালি পাবলিক রুম নেই')});
const chatB=B(bot,'💬 Chat',()=>{if(!room)return say('আগে রুমে ঢুকুন');box.hidden=true;chat.focus()});const online=el('span',bot);
const hud=el('div',document.body,'','mx');hud.id='hud';hud.hidden=true;const log=el('div',hud);log.id='log';const line=el('div',hud,'','mxbar'),chat=field(line,'Type a message...',200);
const send=()=>{const t=chat.value.trim();if(t&&sock){sock.emit('chat',{message:t});chat.value=''}};B(line,'➤',send,'mxbl');chat.addEventListener('keydown',e=>{if(e.key==='Enter')send()});
const inf=el('div',document.body,'','mx');inf.id='inf';inf.hidden=true;
const ask=el('div',document.body,'','mx');ask.style.cssText='left:30%;top:40%;background:#121a26;border-radius:8px;padding:10px';ask.hidden=true;
let lastErr='',sock=null,room=null,loading=false,all=[],sel=null,ping=0;const others=new Map(),tags=new Map();
const say=t=>status.textContent=t;
const history_=()=>{try{return JSON.parse(localStorage.getItem('mpHist'))||[]}catch(e){return[]}};
function setTab(t){tab=t;tAll.className=t==='all'?'mxbl':'';tHis.className=t==='his'?'mxbl':'';draw()}
function refresh(){if(sock){sock.emit('list',{},rooms);say('আপডেট হলো')}else connect()}
function drop(id){const t=tags.get(id);if(t){t.remove();tags.delete(id)}const o=others.get(id);if(o){if(window.__MP.ride===o)window.__MP.ride=null;window.__MP.remove(o);others.delete(id)}}
function clear(){[...others.keys()].forEach(drop);room=null;hud.hidden=inf.hidden=true;log.textContent='';const M=window.__MP;if(M){M.ride=null;M.soil.stop()}draw()}
function show(r){room=r;window.__MP.mirror.reset();if(!window.__rec)window.__MP.soil.start();hud.hidden=inf.hidden=false;say(r.name+' • #'+r.code);draw()}
const kv=(k,v)=>{const d=el('div',side,'','mxkv');el('span',d,k);el('span',d,v)};
function draw(){box.classList.toggle('mxin',!!room);listBox.textContent='';side.textContent='';
 const q=find.value.trim().toLowerCase(),his=history_();
 const l=all.filter(r=>(tab==='all'||his.includes(r.code))&&(!q||r.name.toLowerCase().includes(q)||r.code.includes(q)));
 const h=el('div',listBox,'','mxrow');['☰ Server Name','📶 Ping','👥 Players','👤 Host',''].forEach(t=>el('span',h,t));
 if(!l.length)el('div',listBox,'কোনো রুম নেই');
 l.forEach(r=>{const c=el('div',listBox,'','mxrow'+(sel===r.code?' mxon':'')),n=el('span',c,(r.flag||'')+' '+r.name+(r.private?' 🔒':''));el('small',n,'#'+r.code+' • '+(r.started?'PLAYING':'WAITING'));
  el('span',c,ping+' ms');el('span',c,r.count+' / '+r.max);el('span',c,'👑 '+(r.host||''));
  const full=r.count>=r.max,b=B(c,full?'Full':r.locked?'Locked':'Join ❯',e=>{e.stopPropagation();join(r.code,'')},'mxbl');b.disabled=full||r.locked||!!(room&&room.code===r.code);
  c.onclick=()=>{sel=r.code;draw()}});
 if(room){el('h3',side,room.name);kv('Code',room.code);kv('👥 Players',room.players.length+' / '+room.max);
  room.players.forEach(p=>{const d=el('div',side,'','mxkv');el('span',d,(p.flag||'')+' '+p.name+(p.id===room.host?' 👑':''));
   if(p.id===sock.id)return;B(d,'Seat',()=>{sock.emit('seat_req',{id:p.id});say('অনুরোধ পাঠানো হয়েছে')});if(room.host===sock.id)B(d,'Kick',()=>sock.emit('kick',{id:p.id}))});
  const f=el('div',side,'','mxacts mxfoot');
  if(room.host===sock.id){B(f,room.locked?'🔓 Unlock':'🔒 Lock',()=>sock.emit('lock',{locked:!room.locked}));B(f,'➜ Start Game',()=>sock.emit('start'),'mxgr')}
  B(f,'Get Out (Helper)',()=>{window.__MP.ride=null;sock.emit('seat_leave')});
  B(f,'Leave Room',()=>{sock.emit('leave');clear();sock.emit('list',{},rooms)},'mxred');return}
 const r=all.find(r=>r.code===sel);if(!r)return el('div',side,'বাম পাশ থেকে রুম বাছুন');
 el('h3',side,(r.flag||'')+' '+r.name);kv('👥 Players',r.count+' / '+r.max);kv('🌐 Ping',ping+' ms');kv('👤 Host',r.host||'');kv('🔒 Password',r.private?'Yes':'No');B(side,'➜ Connect',()=>join(r.code,''),'mxgr')}
find.oninput=()=>draw();
function rooms(l){all=l;draw()}
function joined(res){
 if(!res||!res.ok){form.hidden=true;return say((res&&res.error)||'সার্ভার সাড়া দিচ্ছে না')}
 try{localStorage.setItem('mpHist',JSON.stringify([res.room.code,...history_()].slice(0,20)))}catch(e){}
 show(res.room);try{const i=res.room.players.findIndex(p=>p.id===sock.id);window.__MP.place(res.room.players[i].slot??i)}catch(e){console.error(e)}box.hidden=false;say('✔ রুম তৈরি/যুক্ত: #'+res.room.code)}
function ready(){if(!sock||!sock.connected){say('সার্ভারে সংযোগ হয়নি');return false}if(!name.value.trim()){say('আগে নাম লিখুন');name.focus();return false}window.__MP.audio();return true}
function join(c,password){if(!ready())return;
 sock.emit('join',{code:c,playerName:name.value,flag:flag.value,password},res=>{if(res.error!=='Wrong Password')return joined(res);
  say(password?'ভুল পাসওয়ার্ড':'পাসওয়ার্ড দিন');side.textContent='';el('h3',side,'🔒 Password');const i=field(side,'৪ সংখ্যা',4);i.type='password';B(side,'➜ Connect',()=>join(c,i.value),'mxgr');i.focus()})}
function connect(){
 if(sock){sock.emit('list',{},rooms);return}
 if(loading)return;loading=true;let sec=0;
 const tick=setInterval(()=>{sec++;if(!sock||!sock.connected)say('সার্ভারে যুক্ত হচ্ছে… '+sec+'s (প্রথমবার ১ মিনিট লাগতে পারে)'+(lastErr?' ['+lastErr+']':''));else clearInterval(tick)},1000);
 const srcs=[['https://cdn.jsdelivr.net/npm/socket.io-client@4.7.5/dist/socket.io.min.js',9000],['https://cdnjs.cloudflare.com/ajax/libs/socket.io/4.7.5/socket.io.min.js',9000],['https://unpkg.com/socket.io-client@4.7.5/dist/socket.io.min.js',9000],[URL_+'/socket.io/socket.io.js',90000]];
 const load=n=>{
  if(window.io)return boot();
  if(n>=srcs.length){loading=false;clearInterval(tick);return say('লাইব্রেরি লোড হয়নি, ইন্টারনেট দেখে আবার চাপো')}
  const s=document.createElement('script');let ok=0;s.src=srcs[n][0];
  const t=setTimeout(()=>{if(!ok){s.remove();load(n+1)}},srcs[n][1]);
  s.onerror=()=>{if(ok)return;clearTimeout(t);s.remove();load(n+1)};
  s.onload=()=>{ok=1;clearTimeout(t);boot()};
  document.head.appendChild(s)};
 const boot=()=>{sock=io(URL_,{transports:['polling','websocket'],reconnection:true,reconnectionDelay:1000,reconnectionDelayMax:4000,timeout:20000});
  sock.on('connect',()=>{lastErr='';say('যুক্ত হয়েছে');sock.emit('list',{},rooms)});
  sock.on('connect_error',e=>{lastErr=e.message;say('সার্ভার পাওয়া যাচ্ছে না, অপেক্ষা করো… ['+lastErr+']')});
  sock.on('disconnect',()=>{clear();say('সংযোগ কেটে গেছে')});
  sock.on('rooms',rooms);sock.on('room',show);sock.on('chat',m=>{const d=el('div',log);el('b',d,new Date().toTimeString().slice(0,5)+' '+m.name+': ');d.append(m.message);log.scrollTop=1e9;while(log.children.length>40)log.firstChild.remove()});sock.on('left',drop);
  sock.on('sync',({id,data})=>{const o=others.get(id);if(o)window.__MP.mirror.put(o,data);else setTimeout(()=>window.__MP.mirror.reset(),1000)});
  sock.on('soil',a=>window.__MP.soil.put(a));
  sock.on('seat_req',({from,name:n})=>{ask.hidden=false;ask.textContent=n+' তোমার হেল্পার সিটে বসতে চায় ';
   for(const[t,ok]of[['ACCEPT',true],['REJECT',false]])el('button',ask,t).onclick=()=>{sock.emit('seat_res',{to:from,ok});ask.textContent='';ask.hidden=true}});
  sock.on('seat_res',r=>{const o=others.get(r.id);if(r.ok&&o){window.__MP.ride=o;box.hidden=true}else say(r.full?'Seat Full':'বসা গেল না')});
  sock.on('kicked',()=>{clear();say('Host তোমাকে বের করেছে')});
  sock.on('start',()=>{box.hidden=true});
  sock.on('state',({id,data})=>{const M=window.__MP;if(!room||!M||!data||!Array.isArray(data.p))return;
   const o=others.get(id);if(o){o.d=data;if(data.bed)M.bed(o,data.bed);return}
   try{const n=M.add(data);if(n)others.set(id,n)}catch(e){console.error(e);say('সমস্যা: '+e.message)}});
 };
 load(0)
}
bCreate.onclick=()=>{if(!sock||!sock.connected){say('সার্ভারে সংযোগ হয়নি, একটু অপেক্ষা করো');return}if(!name.value.trim()){form.hidden=true;say('আগে ড্রাইভারের নাম লিখুন');name.focus();return}if(priv.value&&pass.value.length!==4){pass.value='';return pass.focus()}window.__MP&&window.__MP.audio&&window.__MP.audio();bCreate.disabled=true;say('রুম তৈরি হচ্ছে…');let done=0;const t=setTimeout(()=>{if(!done){bCreate.disabled=false;say('সার্ভার সাড়া দিচ্ছে না, আবার চেষ্টা করো')}},15000);sock.emit('create',{playerName:name.value,roomName:rname.value,password:priv.value?pass.value:'',flag:flag.value,max:+max.value,map:'quarry'},res=>{done=1;clearTimeout(t);bCreate.disabled=false;joined(res)})};
setInterval(()=>{if(!sock||!sock.connected)return;const t=Date.now();sock.emit('stats',{},n=>{ping=Date.now()-t;online.textContent='👥 Online: '+n;inf.textContent='👥 Players: '+(room?room.players.length+'/'+room.max:0)+'  📶 '+ping+' ms'})},3000);
setInterval(()=>{const M=window.__MP;if(sock&&room&&M&&others.size){const d=M.mirror.take();if(d)sock.emit('sync',d)}},200);
setInterval(()=>{const M=window.__MP;if(sock&&room&&M){const c=M.soil.take();if(c)sock.emit('soil',{c})}if(sock&&room&&M){const s=M.state();sock.volatile.emit('state',s)}},100);
connect();
(function anim(){requestAnimationFrame(anim);others.forEach((o,id)=>{window.__MP.apply(o);let t=tags.get(id);if(!t){t=el('div',document.body,'','mx mxtag');tags.set(id,t)}
 const p=room&&room.players.find(p=>p.id===id);if(p)t.textContent=(p.flag||'')+' '+p.name;window.__MP.screen(o,t);if(!box.hidden)t.style.display='none'})})();
})();
