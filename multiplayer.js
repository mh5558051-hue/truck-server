(()=>{
const URL_='https://truck-server-quio.onrender.com';
const css=document.createElement('style');
css.textContent='#mp,#mpb{visibility:visible!important;position:fixed;z-index:2147483000;font:14px sans-serif}#mpb{left:50%;top:calc(env(safe-area-inset-top,0px) + 4px);transform:translateX(-50%);padding:6px 12px;border:0;border-radius:16px;background:#f28c1e;color:#000}#mp{left:8%;right:8%;top:44px;max-height:75%;overflow:auto;padding:12px;border-radius:12px;background:#12151c;color:#fff}#mp input,#mp button{font-size:14px;margin:3px;padding:7px;border-radius:8px;border:0}';
document.head.appendChild(css);
const el=(t,p,txt)=>{const e=document.createElement(t);if(txt)e.textContent=txt;p.appendChild(e);return e};
const btn=el('button',document.body,'মাল্টিপ্লেয়ার');btn.id='mpb';
const box=el('div',document.body);box.id='mp';box.hidden=true;btn.onclick=()=>{box.hidden=!box.hidden;if(!box.hidden)connect()};
const name=el('input',box);name.placeholder='তোমার নাম';name.maxLength=20;
const pass=el('input',box);pass.placeholder='পাসওয়ার্ড (ইচ্ছা হলে, ৪ সংখ্যা)';pass.maxLength=4;
const bCreate=el('button',box,'রুম তৈরি'),bStart=el('button',box,'START'),bLeave=el('button',box,'বের হও');
const status=el('p',box),listBox=el('div',box);
let sock=null,room=null,loading=false;const others=new Map();
const say=t=>status.textContent=t;
function drop(id){const o=others.get(id);if(o){window.__MP.scene.remove(o.g);others.delete(id)}}
function clear(){[...others.keys()].forEach(drop);room=null}
function show(r){room=r;say('রুম কোড: '+r.code+' | খেলোয়াড় '+r.players.length+'/'+r.max+': '+r.players.map(p=>p.name+(p.id===r.host?' (Host)':'')).join(', '))}
function joined(res){
 if(!res.ok)return say(res.error);
 show(res.room);const M=window.__MP,i=res.room.players.length-1;
 if(M&&i>0)M.shift(i*9);
}
function rooms(l){listBox.textContent='';l.forEach(r=>{const b=el('button',listBox,'JOIN '+r.name+' '+r.count+'/'+r.max+(r.private?' 🔒':''));
 b.onclick=()=>{clear();sock.emit('join',{code:r.code,playerName:name.value,password:pass.value},joined)}})}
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
  sock.on('kicked',()=>{clear();say('Host তোমাকে বের করেছে')});
  sock.on('start',()=>{box.hidden=true});
  sock.on('state',({id,data})=>{const M=window.__MP;if(!room||!M||!data||!Array.isArray(data.p))return;
   let o=others.get(id);
   if(!o){const m=M.model();if(!m)return;const g=new M.T.Group();g.add(m.clone(true));M.scene.add(g);o={g,p:new M.T.Vector3().fromArray(data.p),h:data.h};g.position.copy(o.p);others.set(id,o)}
   o.p.fromArray(data.p);o.h=data.h});
 };
 document.head.appendChild(s);
}
bCreate.onclick=()=>{if(!sock)return;clear();sock.emit('create',{playerName:name.value,password:pass.value,map:'quarry'},joined)};
bStart.onclick=()=>sock&&sock.emit('start');
bLeave.onclick=()=>{if(sock){sock.emit('leave');clear();say('রুম থেকে বের হয়েছ')}};
setInterval(()=>{const M=window.__MP;if(sock&&room&&M){const s=M.state();sock.volatile.emit('state',s)}},100);
(function anim(){requestAnimationFrame(anim);others.forEach(o=>{o.g.position.lerp(o.p,.2);const d=o.h-o.g.rotation.y;o.g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*.2})})();
})();
