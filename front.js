
(()=>{const CODES=['bn','en','hi','ar'],T=`ভাষা|Language|भाषा|اللغة
খেলুন|Play|खेलें|العب
মাল্টিপ্লেয়ার|Multiplayer|मल्टीप्लेयर|متعدد اللاعبين
গ্যারেজ|Garage|गैराज|المرآب
← লবি|← Lobby|← लॉबी|← الردهة
প্রোফাইল তৈরি করুন|Create profile|प्रोफ़ाइल बनाएँ|أنشئ ملفك
সেভ|Save|सेव करें|حفظ
বন্ধ|Close|बंद करें|إغلاق
আপনার নাম|Your name|आपका नाम|اسمك
ট্রাক গ্রাফিক্স ও কন্ট্রোল|Truck graphics and controls|ट्रक ग्राफ़िक्स और कंट्रोल|رسوم وتحكم الشاحنة
Excavator গ্রাফিক্স ও কন্ট্রোল|Excavator graphics and controls|एक्सकेवेटर ग्राफ़िक्स और कंट्रोल|رسوم وتحكم الحفارة
কাস্টমাইজ|Customize|कस्टमाइज़|تخصيص
ক্যাবিন বডি|Cab body|केबिन बॉडी|هيكل المقصورة
ছাদ|Roof|छत|السقف
সাইড স্কার্ট|Side skirt|साइड स्कर्ट|التنورة الجانبية
বাম্পার|Bumper|बम्पर|المصد
ট্রেলার|Trailer|ट्रेलर|المقطورة
ভিতরে|Inside|अंदर|الداخل
বাইরে|Outside|बाहर|الخارج
শব্দ চালু|Sound on|आवाज़ चालू|الصوت يعمل
ফুল স্ক্রিন|Full screen|फ़ुल स्क्रीन|ملء الشاشة
গ্রাফিক্সের মান|Graphics quality|ग्राफ़िक्स क्वालिटी|جودة الرسوم
লো|Low|लो|منخفضة
মিডিয়াম|Medium|मीडियम|متوسطة
হাই|High|हाई|عالية
কন্ট্রোল মোড|Control mode|कंट्रोल मोड|وضع التحكم
জয়স্টিকের ধরন|Joystick type|जॉयस्टिक प्रकार|نوع عصا التحكم
আজকের পুরস্কার নেওয়া হয়ে গেছে|Today's reward already claimed|आज का इनाम मिल चुका है|تم استلام مكافأة اليوم
+১০০০ কয়েন পেলেন|You got 1000 coins|1000 सिक्के मिले|حصلت على 1000 عملة
নতুন কোনো মেসেজ নেই|No new messages|कोई नया संदेश नहीं|لا رسائل جديدة
Create Room|Create Room|रूम बनाएँ|أنشئ غرفة
Join Room|Join Room|रूम में जुड़ें|انضم إلى غرفة
Leave Room|Leave Room|रूम छोड़ें|غادر الغرفة
💬 Chat|💬 Chat|💬 चैट|💬 دردشة`.split('\n').map(r=>r.split('|'));
let lang='bn';try{lang=localStorage.getItem('nzLang')||'bn'}catch(e){}
const i=CODES.indexOf(lang),map=new Map();T.forEach(r=>r.forEach(w=>map.has(w)||map.set(w,r[i])));
const tr=s=>{const k=s.trim(),v=map.get(k);return v&&v!==k?s.replace(k,()=>v):s};
window.nzT=tr;window.nzLang=lang;
const al=window.alert.bind(window);window.alert=m=>al(tr(String(m)));
const walk=n=>{if(n.nodeType===3){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.tagName)){if(n.placeholder){const v=tr(n.placeholder);if(v!==n.placeholder)n.placeholder=v}n.childNodes.forEach(walk)}};
walk(document.body);new MutationObserver(l=>l.forEach(m=>m.type==='characterData'?walk(m.target):m.addedNodes.forEach(walk))).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
(()=>{
const W=2048,H=1152,K='niazProfile';
let P=null;try{P=JSON.parse(localStorage.getItem(K))}catch(e){}
const css=document.createElement('style');
css.textContent=`#nz,#nzb{position:fixed;z-index:200;font-family:'Hind Siliguri',sans-serif}
#nz{inset:0;background:#06101c;display:none;visibility:visible!important}#nz *{visibility:visible;box-sizing:border-box}
#nzs{position:absolute;inset:0;container-type:size;background-size:100% 100%}
#nzs>*{position:absolute}#nzs button{border:0;background:transparent;padding:0;cursor:pointer}
.nt{color:#fff;font-weight:700;background:#14283f;white-space:nowrap;overflow:hidden}.na{border-radius:50%;object-fit:cover}
.st{left:50%;top:50%;width:min(100cqw,177.78cqh);aspect-ratio:16/9;transform:translate(-50%,-50%);background:url(settings.jpg) 0 0/100% 100%}
#nzs:has(.st){background:#06101c}#nzs .st button{position:absolute;left:3%;width:95%;border-radius:4cqh}
.ep{inset:0;background:rgba(4,10,20,.72);color:#fff;font-size:5cqh}
.ep .eh{position:absolute;left:13%;top:8%;padding:2cqh 6cqh;background:linear-gradient(90deg,#2ee58b,#128a55);clip-path:polygon(0 0,92% 0,100% 100%,0 100%);font-weight:700;font-style:italic;font-size:6cqh}
.ep .eb{position:absolute;left:13%;right:13%;top:20%;bottom:10%;display:flex;gap:6%;align-items:center;justify-content:center;padding:4cqh 5%;background:linear-gradient(160deg,#13294a,#08111f);border:2px solid #2ee58b;box-shadow:0 0 4cqh rgba(46,229,139,.45);border-radius:2cqh}
#nzs .ep .ex{position:absolute;right:13%;top:8%;width:10cqh;height:10cqh;background:#0d1b2e;border:2px solid #2ee58b;border-radius:2cqh;color:#fff;font-size:5cqh}
.ep .ea{display:grid;justify-items:center;gap:2cqh;cursor:pointer}.ep .ea img{width:34cqh;height:34cqh;border-radius:50%;object-fit:cover;border:1cqh solid #2ee58b;background:#1c2e4a}
.ep .ea img:not([src]){content:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%238fb0d8'%3E%3Ccircle cx='12' cy='9' r='4'/%3E%3Cpath d='M4 21c0-4 4-6 8-6s8 2 8 6z'/%3E%3C/svg%3E")}
.ep .ea span{background:#1558b0;padding:1cqh 4cqh;border-radius:2cqh}
.ep .er{flex:1;display:grid;gap:3cqh}.ep input#nzn{width:100%;font:inherit;font-size:7cqh;padding:2cqh 3cqh;background:#050b16;color:#fff;border:2px solid #2b5b8f;border-radius:2cqh}
#nzs .ep .es{padding:3cqh;font:700 6cqh 'Hind Siliguri',sans-serif;color:#fff;background:linear-gradient(#35d26f,#14803f);border-radius:2cqh;transform:skewX(-6deg)}
.nbox{left:25%;top:18%;width:50%;background:#0d1b2e;border:2px solid #2ee58b;border-radius:12px;padding:3cqh;color:#fff;font-size:4cqh;display:grid;gap:2.5cqh}
#nzs .nbox button{background:#178a50;color:#fff;border-radius:8px;padding:1.5cqh;font:inherit}.nbox input{font:inherit;width:100%}
#nzb{left:80px;top:6px;display:none;width:40px;height:40px;padding:0;border-radius:50%;border:2px solid #c9a227;background:rgba(13,20,32,.78);box-shadow:0 2px 6px rgba(0,0,0,.4);align-items:center;justify-content:center;visibility:visible!important}#nzb[hidden]{display:none!important}
#nzg{position:absolute;inset:0;background:#10151c}#nzg canvas{display:block;touch-action:none}
`;
document.head.appendChild(css);
const root=document.body.appendChild(document.createElement('div'));root.id='nz';
const S=root.appendChild(document.createElement('div'));S.id='nzs';
const back=document.body.appendChild(document.createElement('button'));back.id='nzb';back.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg>';back.setAttribute('aria-label','লবিতে ফিরুন');
function add(tag,x,y,w,h,cls){const e=S.appendChild(document.createElement(tag));
 Object.assign(e.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});if(cls)e.className=cls;return e}
const hot=(x,y,w,h,label,fn)=>{const b=add('button',x,y,w,h);b.setAttribute('aria-label',label);b.onclick=fn};
const text=(x,y,w,h,t)=>{const d=add('div',x,y,w,h,'nt');d.textContent=t;d.style.fontSize=h/H*75+'cqh';d.style.lineHeight=h/H*100+'cqh'};
const avatar=(x,y,d)=>{if(P.pic)add('img',x,y,d,d,'na').src=P.pic};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(P))}catch(e){alert('সেভ হলো না')}};
const coins=()=>(P.coins??125400).toLocaleString('en-US');
const claim=()=>{const d=new Date().toDateString();if(P.day===d)return alert('আজকের পুরস্কার নেওয়া হয়ে গেছে');P.day=d;P.coins=(P.coins??125400)+1000;save();lobby();alert('+১০০০ কয়েন পেলেন')};
const info=t=>()=>alert(t);
const languages=()=>{const f=add('div',0,0,0,0,'nbox');f.style.cssText='';f.innerHTML='<b>ভাষা</b>';
 [['bn','বাংলা'],['en','English'],['hi','हिन्दी'],['ar','العربية'],['','✕']].forEach(([c,n])=>{const b=f.appendChild(document.createElement('button'));b.textContent=n;b.onclick=()=>{if(!c)return f.remove();try{localStorage.setItem('nzLang',c)}catch(e){return alert('সেভ হলো না')}location.reload()}})};
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
function page(bg){S.innerHTML='';S.style.backgroundImage=bg?`url(${bg})`:'none';root.style.display='block';back.style.display='none'}
function leave(){root.style.display='none';back.style.display='flex'}
setInterval(()=>{back.hidden=!!(window.TKUI&&window.TKUI.studio)},300);
function studio(){const u=window.TKUI;if(!u||!u.enter)return false;leave();u.enter();return !!u.studio}
function lobby(){page('lobby.jpg?v=5');avatar(20,90,150);text(192,96,260,48,P.name);text(455,208,105,42,coins());
 if(window.nzLang!=='en'&&localStorage.getItem('nzLang')){text(940,535,240,75,nzT('Play'));S.lastChild.style.background='#1f9e1f';text(893,715,222,52,nzT('Multiplayer'));text(960,855,145,52,nzT('Garage'))}
 hot(0,70,620,200,'প্রোফাইল',profile);
 hot(740,500,570,150,'Play',()=>{leave();window.__MP&&window.__MP.audio&&window.__MP.audio()});
 hot(760,685,525,118,'Multiplayer',()=>{if(window.nzMP){leave();window.nzMP()}else alert('মাল্টিপ্লেয়ার এখনো তৈরি হয়নি')});
 hot(760,823,518,115,'Garage',garage);
 hot(1715,48,110,84,'সেটিংস',settings);
 hot(1395,48,125,84,'মেসেজ',info('নতুন কোনো মেসেজ নেই'));hot(1530,48,120,84,'ট্রফি',profile);
 hot(1820,48,100,84,'উপহার',claim);hot(1780,985,255,75,'Claim',claim);hot(1925,48,115,84,'দোকান',info('দোকানে এখনো কোনো পণ্য নেই'));
 hot(15,1040,85,80,'চ্যাট',info('চ্যাট করতে Multiplayer রুমে ঢুকুন'));hot(120,1040,90,80,'পরিসংখ্যান',profile);hot(225,1040,90,80,'ফুল স্ক্রিন',full);
 hot(1810,1095,225,55,'ভাষা',languages)}
function profile(){page('profile.jpg?v=5');avatar(275,440,240);text(578,440,165,54,P.name);text(635,670,190,46,coins());
 hot(320,780,700,125,'Edit Profile',form);hot(745,440,50,50,'নাম বদলান',form);
 hot(1030,780,680,125,'Delete Profile',()=>{if(confirm('প্রোফাইল মুছবেন?')){localStorage.removeItem(K);P=null;form()}});
 hot(1805,375,90,70,'বন্ধ',lobby)}
function form(){page('lobby.jpg?v=5');const f=add('div',0,0,0,0,'ep');f.style.cssText='';
 f.innerHTML='<div class="eh">'+(P?'EDIT PROFILE':'CREATE PROFILE')+'</div>'+(P?'<button class="ex" aria-label="বন্ধ">✕</button>':'')+
 '<div class="eb"><label class="ea"><img id="nzv" alt=""><span>ছবি বদলান</span><input id="nzf" type="file" accept="image/*" hidden></label>'+
 '<div class="er"><small>ড্রাইভারের নাম</small><input id="nzn" maxlength="14" placeholder="আপনার নাম"><button class="es">সেভ করুন</button></div></div>';
 const x=f.querySelector('.ex');if(x)x.onclick=profile;
 const n=f.querySelector('#nzn');let pic=P&&P.pic;n.value=P?P.name:'';const v=f.querySelector('#nzv');if(pic)v.src=pic;
 f.querySelector('#nzf').onchange=e=>{const file=e.target.files[0];if(!file)return;const i=new Image();
  i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=192;const m=Math.min(i.width,i.height);
   c.getContext('2d').drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,192,192);pic=v.src=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(i.src)};
  i.src=URL.createObjectURL(file)};
 f.querySelector('.es').onclick=()=>{const name=n.value.trim();if(!name)return n.focus();P={...P,name,pic};
  try{localStorage.setItem(K,JSON.stringify(P));localStorage.setItem('mpName',name)}catch(e){}lobby()}}
function settings(){page('');const f=add('div',0,0,0,0,'st');f.style.cssText='';
 [['Truck Setting','trk',4.5,29],['Excavator','exc',40,29.5],['Close','',76,20]].forEach(([t,p,y,h])=>{
  const b=f.appendChild(document.createElement('button'));b.setAttribute('aria-label',t);b.style.top=y+'%';b.style.height=h+'%';
  b.onclick=()=>{if(!p)return lobby();leave();document.body.classList.add('nzfull');window.openSettings&&window.openSettings(p)}})}
const COLORS=['#f57c14','#eef0ee','#a5121b','#10285c','#163d2b','#3b3f45','#f4c20d','#0c0d0f'];
const PARTS=[['bo','CabMain Door_L Door_R CabRear CabStop',/^CabSXF/],['rf','CabRoof CabSpoler',/^CabSXF/],['sk','CabSide',/^CabSXF/],['bp','CabBumper',/^CabSXF/],['tl','Trailer TrDoorL TrDoorR',/^Trailer/],['gr','GrillAlum GrilBlack',/./],['mr','MirrorFr',/./],['rm','Rim01 Rim02 Rim03 Rim04',/./]];
const NAMES={bo:'ক্যাবিন বডি',rf:'ছাদ',sk:'সাইড স্কার্ট',bp:'বাম্পার',tl:'ট্রেলার',gr:'গ্রিল',mr:'আয়নার ফ্রেম',rm:'চাকার রিম'};
const gcss=document.head.appendChild(document.createElement('style'));
gcss.textContent=`#nzg .head{left:0;top:0;width:100%;aspect-ratio:2048/270;background:url(garage_head.jpg) 0 0/100% 100%;container-type:size}
#nzg .head>*{position:absolute}#nzg .head img{border-radius:50%;object-fit:cover}#nzg .head .nt{font-size:12cqh;line-height:13cqh;background:#1b3a44}#nzg .head button.hit{background:none;border:0}
#nzg [hidden]{display:none!important}#nzg button.card{flex:none;width:auto;height:auto;border-radius:8px;border:1px solid #2ee58b66;padding:5px 10px;display:grid}#nzg button.card.on{background:#178a50}#nzg .card span{font-size:11px}
#nzg .foot{position:sticky;bottom:-8px;gap:6px;background:#0d1b2e;padding:4px 0}#nzg .foot button{flex:1}
#nzg>div,#nzg>button{position:absolute;color:#fff}#nzg button{font:600 13px 'Hind Siliguri',sans-serif;color:#fff;background:#0d1b2ee6;border:1px solid #2ee58b66;border-radius:8px;padding:8px 10px;cursor:pointer}#nzg button.on,#nzg button.go{background:#178a50;border-color:#2ee58b}
#nzg .top{left:8px;right:8px;top:13.4vw;display:flex;gap:6px;overflow-x:auto}#nzg .top button{flex:1 0 auto}
#nzg .panel{right:8px;top:calc(13.4vw + 46px);bottom:8px;width:min(28vw,210px);background:#0d1b2ed9;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:6px;font-size:13px;overflow:auto}
#nzg .row{display:flex;justify-content:space-between;align-items:center}#nzg .row i{width:18px;height:18px;border-radius:50%;border:1px solid #fff}
#nzg .bar{left:8px;right:calc(min(28vw,210px) + 16px);bottom:8px;display:flex;gap:8px;overflow-x:auto;align-items:center}#nzg .bar>*{flex:none}#nzg .bar button:not(.card),#nzg .bar input{width:44px;height:44px;border-radius:50%;border:2px solid #fff;padding:0}
#nzg>button.dot{width:24px;height:24px;margin:-12px;padding:0;border-radius:50%;background:#f57c14;border:2px solid #fff}#nzg>button.dot.on{background:#2ee58b}
#nzg .top button{transform:skewX(-10deg);font-style:italic}#nzg .top button.on,#nzg button.go,#nzg button.int,#nzg button.card.on{background:linear-gradient(#8cf25a,#14b87a);box-shadow:0 0 10px #2ee58b}
#nzg>button.int{right:calc(min(28vw,210px) + 16px);top:calc(13.4vw + 46px);border-radius:20px}#nzg .panel{border:1px solid #2ee58b}
#nzg{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh}#nzg .head{display:none}#nzg .top{top:6px}
#nzg .bar{top:auto;bottom:6px}#nzg .bar button.card{padding:4px 10px}
#nzg .panel{top:52px;bottom:6px;font-size:12px;gap:4px}#nzg>button.int{top:52px;bottom:auto}
#nzg .ovp{right:8px;top:8px;bottom:8px;width:min(32vw,260px);display:flex;flex-direction:column;gap:8px;padding:12px;background:#0d1b2ee6;border:1px solid #2ee58b;border-radius:12px;overflow:auto}
#nzg:not(.ov) .ovp,#nzg.ov>.top,#nzg.ov>.bar,#nzg.ov>.panel,#nzg.ov>button.int,#nzg.ov>button.dot{display:none}
#nzg>button.dot,#nzg>button.idot{width:22px;height:22px;margin:-11px;padding:0;border-radius:50%;background:#e8320f;border:2px solid #fff}#nzg>button.dot.on{background:#2ee58b}
#nzg .cost{right:8px;top:52px;padding:6px 10px;background:#0d1b2ee6;border-radius:8px;font-size:12px}#nzg:not(.in) .cost,#nzg:not(.in)>button.idot{display:none}
#nzg .wheel{left:8px;top:50px;width:134px;display:grid;gap:4px}#nzg .wheel canvas{width:134px;height:134px;touch-action:none}
#nzg .quick{display:flex;justify-content:space-between}#nzg .quick button{width:19px;height:19px;border-radius:50%;padding:0;border:2px solid #fff8}
#nzg .cc{display:grid;gap:3px;background:#0d1b2ee6;border:1px solid #2ee58b;border-radius:8px;padding:5px 8px;font-size:11px}#nzg .cc i{width:80px;height:24px;border-radius:4px;border:1px solid #fff}#nzg .cc button{padding:1px 6px;font-size:11px}
#nzg .bar button.skin{width:104px;height:70px;border-radius:8px;background-color:#0d1b2e;background-size:cover;border:1px solid #2ee58b;padding:0;display:grid;align-content:end}#nzg .skin span{background:#000a;font-size:11px}#nzg .bar button.plus{align-content:center;background:#8a1538}
#nzg .win{inset:0;background:#000a;display:grid;place-items:center;z-index:9}#nzg .box{width:min(92%,520px);max-height:94%;overflow:auto;background:#0b1424;border:2px solid #2ee58b;border-radius:12px;padding:10px;display:grid;gap:8px;text-align:center}#nzg .box h3{margin:0;background:#16305c;border-radius:6px;padding:6px}
#nzg .list{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;min-height:110px;align-content:center;background:#eef1f5;color:#10285c;border-radius:8px;padding:8px}#nzg .list button{width:90px;height:90px;background-size:cover;border:2px solid #10285c}#nzg .list button.on{outline:4px solid #14b87a}
#nzg .acts{display:flex;gap:8px}#nzg .acts button{flex:1}#nzg .acts button.add{background:#b00030}#nzg .acts button:disabled{opacity:.4}
#nzg .itop{left:8px;top:6px;right:8px;display:flex;gap:6px}#nzg .ibar{left:8px;right:8px;bottom:6px;display:flex;gap:8px;overflow-x:auto;align-items:center;background:#0d1b2ecc;padding:8px;border-radius:10px}
#nzg .ibar>*{flex:none}#nzg .ibar button.sw{width:38px;height:38px;border-radius:50%;border:2px solid #fff;padding:0}
#nzg:not(.in) .itop,#nzg:not(.in) .ibar,#nzg.in>.top,#nzg.in>.bar,#nzg.in>.panel,#nzg.in>button.int,#nzg.in>button.dot{display:none}
`;
const OPT={
 ch:['Chassis',[['4x2',0,'Powered/Driven 1/1'],['6x2',2000,'Powered/Driven 1/1']]],
 en:['Engine',[['DX266 Euro 3',0,'310 hp / 1550 Nm'],['DX286 Euro 4',700,'360 hp / 1550 Nm'],['DX286 Euro 3',1000,'430 hp / 2100 Nm'],['DX266 Euro 3 480',1000,'480 hp / 2100 Nm'],['V8 Custom 750',5000,'750 hp / 3600 Nm'],['V8 Custom 770',6000,'770 hp / 3700 Nm']]],
 gb:['Gearbox',[['TM 2330',0,'15.86 - 1'],['TM 3140',700,'12.29 - 0.78'],['TM 2330 R',800,'15.86 - 1, retarder'],['TM 3140 R',850,'12.29 - 0.78, retarder']]],
 sk:['Extras',[['None',0,'-'],['Plastic Skirts',300,'Skirts'],['Colored Skirts',500,'Skirts']]]};
/* shared by garage and game: saved skin + cabin colours / accessories */
window.nzLook=(root3d,int,skin)=>{
 const under=(o,names)=>{for(let a=o;a;a=a.parent){if(names.includes(a.name))return true}return false};
 const tint=(o,set)=>{if(!o.userData.nzM)o.userData.nzM=o.material;o.material=o.userData.nzM.clone();set(o.material);o.material.needsUpdate=true};
 const G={seat:['Seats','Mattress','Bed_down','Bed_Upp'],floor:['Floor','Mats'],dash:['InGray01','InGray02','InSand01','InSand02'],trim:['InWood','InAlum','InChrome'],wheel:['Steering_wheel']};
 root3d.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;
  for(const k in G)if(int[k]&&under(o,G[k]))tint(o,m=>m.color.set(int[k]).convertSRGBToLinear());
  if(skin&&under(o,['CabMain','Door_L','Door_R','CabRear','CabRoof'])&&/^CabSXF/.test((o.userData.nzM||o.material).name))tint(o,m=>{m.map=skin;m.color.set('#ffffff')})});
 const sw0=int.light&&root3d.getObjectByName('Steering_wheel');
 if(sw0){let l=root3d.userData.nzL;if(!l){l=root3d.userData.nzL=new THREE.PointLight('#fff',0,4);root3d.updateMatrixWorld(true);const p=new THREE.Box3().setFromObject(sw0).getCenter(new THREE.Vector3());p.y+=.8;root3d.add(l);l.position.copy(root3d.worldToLocal(p))}
  l.color.set(int.light);l.intensity=int.light==='#000000'?0:1.2;l.visible=!root3d.userData.nzNoL}
 ['Blind','Mats','Mattress'].forEach(n=>{const x=root3d.getObjectByName(n);if(x)x.visible=!(int.hide||{})[n]})};
window.nzSaved=root3d=>{let i={},s=null;try{i=JSON.parse(localStorage.getItem('nzInt'))||{};s=localStorage.getItem('nzSkin')}catch(e){}
 if(!s)return window.nzLook(root3d,i);new THREE.TextureLoader().load(s,t=>{t.flipY=false;t.encoding=THREE.sRGBEncoding;window.nzLook(root3d,i,t)})};
function garage(){if(!window.__DAF||!THREE.GLTFLoader)return alert('ট্রাক মডেল লোড হয়নি');
 const g=root.appendChild(document.createElement('div'));g.id='nzg';
 const el=(t,p,txt,fn,cls)=>{const e=p.appendChild(document.createElement(t));e.textContent=txt||'';if(fn)e.onclick=fn;if(cls)e.className=cls;return e};
 const R=new THREE.WebGLRenderer({antialias:true});R.outputEncoding=THREE.sRGBEncoding;R.setPixelRatio(Math.min(devicePixelRatio,1.5));g.appendChild(R.domElement);
 const sc=new THREE.Scene(),V=(x,y,z)=>new THREE.Vector3(x,y,z),cam=new THREE.PerspectiveCamera(45,1,.05,200),C=new THREE.OrbitControls(cam,R.domElement);
 C.enablePan=false;C.minDistance=5;C.maxDistance=15;C.maxPolarAngle=1.55;
 sc.background=new THREE.Color(0x222831);
 const box=(w,h,d,x,y,z,c,basic)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshStandardMaterial({color:c,roughness:.6}));m.position.set(x,y,z);sc.add(m)};
 box(36,.2,36,0,-.11,0,0x4a4e55);
 [[0,-17,36,.4],[0,17,36,.4],[-17,0,.4,36],[17,0,.4,36]].forEach(([x,z,w,d])=>{box(w,9,d,x,4.5,z,0x6b5d50);box(w*.99,.15,d*.99,x*.98,5,z*.98,0xffe2b0,1)});
 box(30,.5,5,0,.25,-14,0x8a5a32);[-10,-3,4,11].forEach(x=>{box(3,1,1.2,x,1,-15,0x1c1f24);box(.3,2.4,.3,x+2.5,1.7,-16,0xffd9a0,1)});
 sc.add(new THREE.HemisphereLight(0xffffff,0x333333,1));const sun=new THREE.DirectionalLight(0xfff2dd,.9);sun.position.set(5,10,7);sc.add(sun);
 const hd=el('div',g,'',0,'head'),at=(t,x,y,w,hh,txt,fn,cls)=>{const e=el(t,hd,txt,fn,cls);Object.assign(e.style,{left:x/20.48+'%',top:y/2.7+'%',width:w/20.48+'%',height:hh/2.7+'%'});return e};
 if(P.pic)at('img',27,91,140,140).src=P.pic;at('div',196,102,160,40,P.name,0,'nt');const money=at('div',456,213,105,34,coins(),0,'nt');
 [[1395,()=>alert('নতুন কোনো মেসেজ নেই')],[1525,()=>{if(close())profile()}],[1705,()=>{if(close())settings()}],[1815,()=>{if(close()){claim();garage()}}],[1920,()=>alert('দোকানে এখনো কোনো পণ্য নেই')],[10,()=>{if(close())profile()}]].forEach(([x,f],i)=>at('button',x,i>4?70:45,i>4?600:110,i>4?190:90,'',f,'hit'));
 const top=el('div',g,'',0,'top'),panel=el('div',g,'',0,'panel'),bar=el('div',g,'',0,'bar');
 const read=()=>{try{return JSON.parse(localStorage.getItem('dafcust4'))||{}}catch(e){return{}}};
 let live=true,saved=false,goal=null,sel=null,draft=read(),m,h,len,tab='ch';const DEF={ch:0,en:0,gb:0,sk:0},own=P.own||[];let cfg={...DEF,...P.truck};const dots={},tabs={},mats=new Map();
 const changed=()=>JSON.stringify(draft)!==JSON.stringify(read())||JSON.stringify(cfg)!==JSON.stringify({...DEF,...P.truck});
 const price=()=>Object.keys(OPT).reduce((t,k)=>t+(own.includes(k+cfg[k])?0:OPT[k][1][cfg[k]][1]),0);
 const fit=()=>{const w=innerWidth,H=innerHeight;R.setSize(w,H);cam.aspect=w/H;cam.setViewOffset(w,H,panel.offsetWidth/2,0,w,H)};
 const close=()=>{if(changed()&&!confirm('সেভ না করেই বের হবেন?'))return false;if(saved){location.reload();return false}live=false;removeEventListener('resize',fit);R.dispose();R.forceContextLoss();g.remove();return true};
 const apply=()=>(m.traverse(o=>delete o.userData.nzM),setTimeout(()=>{if(live)nzSaved(m)},0),PARTS).forEach(p=>{const hex=(draft[p[0]]||{}).c;m.traverse(o=>{if(!o.isMesh)return;for(let a=o;a&&a!==m;a=a.parent)if(p[1].split(' ').includes(a.name)){
   const base=mats.get(o)||o.material;if(!p[2].test(base.name))break;mats.set(o,base);if(!hex){o.material=base;break}
   if(o.material===base)o.material=base.clone();o.material.map=null;o.material.color.set(hex).convertSRGBToLinear();o.material.needsUpdate=true;break}})});
 const partBox=id=>{const b=new THREE.Box3();PARTS.find(p=>p[0]===id)[1].split(' ').forEach(n=>{const x=m.getObjectByName(n);if(x)b.expandByObject(x)});return b};
 const skirt=()=>{const x=m.getObjectByName('CabSide');if(x)x.visible=cfg.sk>0};
 const summary=()=>{panel.innerHTML='';el('b',panel,'Summary');const e=OPT.en[1][cfg.en][2].split(' / '),gb=OPT.gb[1][cfg.gb],hp=parseInt(e[0]);
  [['Engine Power',hp+' hp ('+Math.round(hp*.7355)+'kW)'],['Torque',e[1]],['Cabin','-'],['Axle Count',cfg.ch?3:2],['Powered/Driven','1 / 1'],['Gears Count',12],['Gear Ratios',gb[2].split(',')[0]],['Retarder',cfg.gb>1?'Yes':'No'],['Additional Price',price()+' coins']].forEach(([n,v])=>{const r=el('div',panel,'',0,'row');el('span',r,n);el('b',r,String(v))});
  const f=el('div',panel,'',0,'row foot');
  el('button',f,'Reset',()=>{draft=read();cfg={...DEF,...P.truck};apply();skirt();show(tab)});
  el('button',f,'Confirm',()=>{const c=price(),have=P.coins??125400;if(c>have)return alert('যথেষ্ট কয়েন নেই');
   try{localStorage.setItem('dafcust4',JSON.stringify(draft))}catch(x){return alert('সেভ হলো না')}
   P.coins=have-c;P.truck={...cfg};for(const k in OPT)if(!own.includes(k+cfg[k]))own.push(k+cfg[k]);P.own=own;save();money.textContent=coins();saved=true;summary();alert('সেভ হয়েছে')},'go')};
 const show=id=>{if(id==='col')return color();if(!OPT[id])return focus(id);tab=id;mark(id);bar.innerHTML='';
  OPT[id][1].forEach(([n,c,d],i)=>{const x=el('button',bar,'',()=>{cfg[id]=i;if(id==='sk'){draft.sk={...draft.sk,c:i===1?'#222428':(draft.bo||{}).c};apply();skirt()}show(id)},'card'+(cfg[id]===i?' on':''));
   el('b',x,n);el('span',x,d);el('span',x,(own.includes(id+i)?0:c)+' coins')});
  summary();view(id==='sk'?.9:0)};
 const paint=c=>{draft[sel]={...draft[sel],c};apply();summary()};
 const mark=id=>{for(const k in tabs)tabs[k].classList.toggle('on',k===id);for(const k in dots)dots[k].classList.toggle('on',k===id)};
 const focus=id=>{sel=id;tab=id;mark(id);bar.innerHTML='';summary();el('b',bar,NAMES[id]);
  COLORS.forEach(c=>{const x=el('button',bar,'',()=>paint(c));x.style.background=c;x.setAttribute('aria-label','রং '+c)});
  const any=el('input',bar);any.type='color';any.oninput=()=>paint(any.value);
  aim(id)};
 const aim=id=>{const b=partBox(id);if(b.isEmpty())return;const c=b.getCenter(V()),d=Math.max(b.getSize(V()).length()*1.1,5.5);
  goal={pos:c.clone().add(V(c.x<-.1?-1:1,.4,c.z<-.1?-1:1).normalize().multiplyScalar(d)),at:c}};
 const out=()=>{goal={pos:V(10,4.5,9),at:V(0,h/2,0)}};
 const view=turn=>{const v=partBox('bp').getCenter(V()),f=Math.abs(v.x)>Math.abs(v.z)?V(Math.sign(v.x),0,0):V(0,0,Math.sign(v.z)||1),p=V(0,1,0).cross(f).negate().addScaledVector(f,turn).normalize().multiplyScalar(11.5);p.y=h*.8;goal={pos:p,at:V(0,h/2,0)}};
 const color=()=>{focus('bo');tab='col';mark('col');view(0)};
 el('button',top,'← Back',()=>{if(close())lobby()});C.addEventListener('start',()=>goal=null);addEventListener('resize',fit);fit();el('b',panel,'ট্রাক লোড হচ্ছে…');
 new THREE.GLTFLoader().parse(Uint8Array.from(atob(window.__DAF),c=>c.charCodeAt(0)).buffer,'',o=>{if(!live)return;m=o.scene;for(const t of [...m.children])if(/^(Tr|Trailer)|^(Tyre|Rim)Tr/.test(t.name))m.remove(t);
  const b0=new THREE.Box3().setFromObject(m),s=b0.getSize(V()),c=b0.getCenter(V()),k=8/Math.max(s.x,s.y,s.z);
  m.scale.multiplyScalar(k);m.position.set(-c.x*k,-b0.min.y*k,-c.z*k);sc.add(m);m.updateMatrixWorld(true);h=s.y*k;len=s.z*k;
  cam.position.set(10,4.5,9);C.target.set(0,h/2,0);
  const full=t=>{if(!window.TKUI)return alert('পুরো কাস্টমাইজ স্ক্রিন এখনো লোড হয়নি');if(saved){try{sessionStorage.setItem('nzGo',t)}catch(e){}}if(close()){if(studio()){window.TKUI.custom&&window.TKUI.custom(t);const w=setInterval(()=>{if(!window.TKUI.studio){clearInterval(w);garage()}},300)}else alert('পুরো কাস্টমাইজ স্ক্রিন এখনো লোড হয়নি')}};
  [['ch','Chassis'],['bo','Cabin'],['en','Engine'],['gb','Gearbox'],['sk','Extras'],['ac','Accessories'],['wh','Wheels'],['col','Color & Skin']].forEach(([id,n])=>tabs[id]=el('button',top,n,()=>{if(id==='ac'){focus('gr');tabs.ac.classList.add('on');out()}else if(id==='wh'){focus('rm');tabs.wh.classList.add('on');
   [['Type #1','#c9ced4',500],['Type #2','#17191d',500],['Type #3','#c9a227',700]].forEach(([n,c,p])=>{const x=el('button',bar,'',()=>paint(c),'card');el('b',x,n);el('span',x,p+' coins (ডেমো)')})}else show(id)}));
  const int=el('button',g,'🖌 Interior',()=>inside(),'int');el('button',top,'বাইরে',out);
  PARTS.forEach(p=>{const id=p[0],b=partBox(id);if(b.isEmpty())return;dots[id]=el('button',g,'',()=>show(id),'dot');dots[id].setAttribute('aria-label',NAMES[id]);dots[id].at=b.getCenter(V());if(id==='rf')dots[id].at.y=b.max.y});
  apply();skirt();
  /* first page, skin upload and cabin view, all inside this garage */
  m.userData.nzNoL=true;setTimeout(()=>{if(live)nzSaved(m)},50);
  const ov=el('div',g,'',0,'ovp');g.classList.add('ov');
  el('b',ov,'DAF XF');[['Chassis',cfg.ch?'6x2':'4x2'],['Engine',OPT.en[1][cfg.en][2]],['Balance',coins()+' coins']].forEach(([a,b])=>{const r=el('div',ov,'',0,'row');el('span',r,a);el('b',r,String(b))});
  el('button',ov,'▶ Customize',()=>{g.classList.remove('ov');top.hidden=bar.hidden=int.hidden=false;show('ch')},'go');
  el('button',ov,'← Exit',()=>{if(close())lobby()});
  const pick=el('input',g);pick.type='file';pick.accept='image/png,image/jpeg';pick.hidden=true;
  /* Color & Skin: colour wheel, saved skins and the load-skin window */
  const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch(e){return false}};
  const skins=()=>{try{return JSON.parse(store('nzSkins'))||[]}catch(e){return[]}};
  const demo=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#eef0ee';x.fillRect(0,0,256,256);['#a5121b','#10285c','#f57c14'].forEach((col,n)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,110+n*34);x.lineTo(256,50+n*34);x.lineTo(256,72+n*34);x.lineTo(0,132+n*34);x.fill()});return c.toDataURL('image/jpeg',.85)})();
  const unskin=()=>{store('nzSkin',null);m.traverse(o=>{if(o.userData.nzM){o.material=o.userData.nzM;delete o.userData.nzM}});apply()};
  const wear=url=>{unskin();if(!store('nzSkin',url))return alert('স্কিন সেভ হলো না');nzSaved(m)};
  const colour=c=>{if(store('nzSkin'))unskin();paint(c);chip.style.background=c};
  const win=el('div',g,'',0,'win');win.hidden=true;let chosen=null;
  const dialog=()=>{win.hidden=false;win.innerHTML='';const box=el('div',win,'',0,'box');el('h3',box,'Load custom skin');const list=el('div',box,'',0,'list'),all=skins();
    if(!all.length)el('p',list,'এখনো কোনো স্কিন নেই। "Add new skin" চেপে গ্যালারি থেকে ছবি দিন।');
    all.forEach(u=>{const b=el('button',list,'',()=>{chosen=u;dialog()},chosen===u?'on':'');b.style.backgroundImage='url('+u+')';b.setAttribute('aria-label','স্কিন')});
    const f=el('div',box,'',0,'acts');el('button',f,'Cancel',()=>win.hidden=true);el('button',f,'Add new skin',()=>pick.click(),'add');
    const go=el('button',f,'Load skin',()=>{wear(chosen);win.hidden=true},'go');go.disabled=!chosen};
  pick.onchange=()=>{const file=pick.files[0];pick.value='';if(!file)return;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);URL.revokeObjectURL(im.src);
    const u=c.toDataURL('image/jpeg',.82);if(!store('nzSkins',JSON.stringify([u,...skins()].slice(0,6))))return alert('জায়গা নেই, ছোট ছবি দিন');chosen=u;dialog()};im.onerror=()=>alert('ছবিটা খোলা গেল না');im.src=URL.createObjectURL(file)};
  const wheel=el('div',g,'',0,'wheel'),cv=el('canvas',wheel,'');cv.width=cv.height=260;const x=cv.getContext('2d');let hue=0,sat=1,val=.75;
  const hex=()=>'#'+[5,3,1].map(n=>{const k=(n+hue/60)%6;return Math.round(255*(val-val*sat*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')}).join('');
  const ring=(px,py)=>{x.beginPath();x.arc(px,py,10,0,7);x.strokeStyle='#fff';x.lineWidth=4;x.stroke()};
  const draw=()=>{x.clearRect(0,0,260,260);for(let a=0;a<360;a+=2){x.beginPath();x.arc(130,130,112,a*Math.PI/180,(a+3)*Math.PI/180);x.strokeStyle='hsl('+a+',100%,50%)';x.lineWidth=30;x.stroke()}
    x.fillStyle='hsl('+hue+',100%,50%)';x.fillRect(68,68,124,124);let q=x.createLinearGradient(68,0,192,0);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(68,68,124,124);
    q=x.createLinearGradient(0,68,0,192);q.addColorStop(0,'#0000');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(68,68,124,124);ring(130+112*Math.cos(hue*Math.PI/180),130+112*Math.sin(hue*Math.PI/180));ring(68+sat*124,68+(1-val)*124)};
  let part=null;const move=e=>{const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*260/r.width,py=(e.clientY-r.top)*260/r.height;
    if(part==='hue')hue=(Math.atan2(py-130,px-130)*180/Math.PI+360)%360;else{sat=Math.max(0,Math.min(1,(px-68)/124));val=Math.max(0,Math.min(1,1-(py-68)/124))}draw();colour(hex())};
  cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();part=Math.hypot((e.clientX-r.left)*260/r.width-130,(e.clientY-r.top)*260/r.height-130)>92?'hue':'sv';cv.setPointerCapture(e.pointerId);move(e)};
  cv.onpointermove=e=>{if(part)move(e)};cv.onpointerup=cv.onpointercancel=()=>part=null;draw();
  const dotsRow=el('div',wheel,'',0,'quick');['#cf1010','#12921f','#1256c4','#f4c20d','#0c0d0f','#eef0ee'].forEach(c=>{const b=el('button',dotsRow,'',()=>colour(c));b.style.background=c;b.setAttribute('aria-label','রং '+c)});
  let chip;const skinBar=()=>{bar.innerHTML='';const card=el('div',bar,'',0,'cc');el('span',card,'Color · 0 coins');chip=el('i',card,'');chip.style.background=(draft.bo||{}).c||'#a5121b';el('button',card,'Reset',()=>{unskin();draft.bo={...draft.bo};delete draft.bo.c;apply();chip.style.background='#a5121b';summary()},'card');
    const t=el('button',bar,'',()=>wear(demo),'skin');t.style.backgroundImage='url('+demo+')';el('span',t,'750 (ডেমো)');
    el('button',bar,'＋ Add New Skin',()=>{chosen=null;dialog()},'skin plus')};
  tabs.col.addEventListener('click',skinBar);
  new MutationObserver(()=>{const on=tabs.col.classList.contains('on');wheel.hidden=!on;if(!on)win.hidden=true}).observe(tabs.col,{attributes:true});wheel.hidden=true;
  let back3=null;const lamp=new THREE.PointLight('#fff2d8',0,4);sc.add(lamp);
  const inside=()=>{const w=m.getObjectByName('Steering_wheel');if(!w)return alert('কেবিনের মডেল পাওয়া যায়নি');
    const sw=new THREE.Box3().setFromObject(w).getCenter(V()),b=partBox('bp').getCenter(V()),f=Math.abs(b.x)>Math.abs(b.z)?V(Math.sign(b.x),0,0):V(0,0,Math.sign(b.z)||1);
    const eye=sw.clone().addScaledVector(f,-.85).add(V(0,.55,0));
    {const c=get().light;if(c){lamp.color.set(c)}}back3={p:cam.position.clone(),t:C.target.clone(),a:C.minDistance,z:C.maxDistance,q:C.maxPolarAngle,n:cam.near,v:cam.fov};
    goal=null;C.minDistance=C.maxDistance=.05;C.maxPolarAngle=Math.PI;C.enableZoom=C.enablePan=false;cam.near=.03;cam.fov=78;cam.updateProjectionMatrix();
    C.target.copy(eye).addScaledVector(f,.05).add(V(0,-.012,0));cam.position.copy(eye);C.update();lamp.position.copy(eye).add(V(0,.3,0));lamp.intensity=.6;g.classList.add('in');cab('Textures')};
  const leaveCab=()=>{C.minDistance=back3.a;C.maxDistance=back3.z;C.maxPolarAngle=back3.q;C.enableZoom=C.enablePan=true;cam.near=back3.n;cam.fov=back3.v;cam.updateProjectionMatrix();cam.position.copy(back3.p);C.target.copy(back3.t);lamp.intensity=0;g.classList.remove('in');show('ch')};
  const itop=el('div',g,'',0,'itop'),ibar=el('div',g,'',0,'ibar');
  const get=()=>{try{return JSON.parse(localStorage.getItem('nzInt'))||{}}catch(e){return{}}};
  const set=fn=>{const i=get();fn(i);try{localStorage.setItem('nzInt',JSON.stringify(i))}catch(e){}m.traverse(o=>{if(o.userData.nzM&&!localStorage.getItem('nzSkin'))o.material=o.userData.nzM});nzSaved(m)};
  const sw=(label,key)=>{el('b',ibar,label);['#1b1d21','#6b6f76','#c9b28f','#8a1c22','#17407a','#e8e8e8'].forEach(c=>{const x=el('button',ibar,'',()=>set(i=>i[key]=c),'sw');x.style.background=c;x.setAttribute('aria-label',label+' '+c)})};
  const cab=name=>{ibar.innerHTML='';[...itop.children].forEach(x=>x.classList.toggle('on',x.textContent===name));
    if(name==='Textures'){sw('সিট','seat');sw('ফ্লোর','floor')}
    if(name==='Details'){sw('ড্যাশবোর্ড','dash');sw('ট্রিম','trim');sw('স্টিয়ারিং','wheel')}
    if(name==='Lights')[['বন্ধ','#000000'],['সাদা','#ffffff'],['হলুদ','#ffd28a'],['গোলাপি','#ff5fc8'],['নীল','#4f8cff']].forEach(([n,c])=>el('button',ibar,n,()=>{lamp.color.set(c);lamp.intensity=c==='#000000'?0:1.2;set(i=>i.light=c)},'card'));
    if(name==='Accessories')[['Blind','পর্দা'],['Mats','ম্যাট'],['Mattress','ম্যাট্রেস']].forEach(([k,n])=>el('button',ibar,n+' দেখাও/লুকাও',()=>set(i=>{i.hide=i.hide||{};i.hide[k]=!i.hide[k]}),'card'))};
  el('button',itop,'← Back',leaveCab);['Textures','Details','Lights','Accessories'].forEach(n=>el('button',itop,n,()=>cab(n)));
  el('button',itop,'Presets',()=>{ibar.innerHTML='';[...itop.children].forEach(x=>x.classList.toggle('on',x.textContent==='Presets'));
    [['Classic',{seat:'#1b1d21',floor:'#1b1d21',dash:'#6b6f76',trim:'#e8e8e8',light:'#ffffff'}],['Luxury',{seat:'#c9b28f',floor:'#1b1d21',dash:'#1b1d21',trim:'#c9b28f',light:'#ffd28a'}],['Sport',{seat:'#8a1c22',floor:'#1b1d21',dash:'#1b1d21',trim:'#8a1c22',light:'#4f8cff'}]].forEach(([n,v])=>el('button',ibar,n,()=>{set(i=>Object.assign(i,v));lamp.color.set(v.light);lamp.intensity=1.2},'card'))});
  const cost=el('div',g,'',0,'cost'),spot={Seats:'Textures',Floor:'Textures',InGray01:'Details',InWood:'Details',Steering_wheel:'Details',Blind:'Accessories'},pins=[];
  for(const n in spot){const o=m.getObjectByName(n);if(!o)continue;const d=el('button',g,'',()=>cab(spot[n]),'idot');d.setAttribute('aria-label',n);pins.push([d,new THREE.Box3().setFromObject(o).getCenter(V())])}
  (function pin(){if(!live)return;requestAnimationFrame(pin);if(!g.classList.contains('in'))return;
    pins.forEach(([d,at])=>{const p=at.clone().project(cam);d.style.display=p.z<1?'':'none';d.style.left=(p.x+1)*50+'%';d.style.top=(1-p.y)*50+'%'});
    const i=get();cost.textContent='Additional Price: '+((i.seat||i.floor?750:0)+(i.dash||i.trim||i.wheel?500:0)+(i.light?300:0)+(i.hide?200:0))+' coins (ডেমো)'})();
  const info=()=>{panel.innerHTML='';el('h3',panel,'NIYAZ S730');[['Chassis',OPT.ch[1][cfg.ch][0]],['Engine',OPT.en[1][cfg.en][2]]].forEach(([n,v])=>{const r=el('div',panel,'',0,'row');el('span',r,n);el('b',r,v)});
   el('button',panel,'Customize ›',()=>{top.hidden=bar.hidden=int.hidden=false;show('ch')},'go')};
  top.hidden=bar.hidden=int.hidden=true;info();el('button',panel,'Exit',()=>{if(close())lobby()});view(0)},()=>{panel.textContent='মডেল খোলা গেল না'});
 (function loop(){if(!live)return;requestAnimationFrame(loop);if(goal){const a=new THREE.Spherical().setFromVector3(cam.position.clone().sub(C.target)),b=new THREE.Spherical().setFromVector3(goal.pos.clone().sub(goal.at)),t=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta));a.theta+=t*.15;a.phi+=(b.phi-a.phi)*.15;a.radius+=(b.radius-a.radius)*.15;C.target.lerp(goal.at,.15);cam.position.setFromSpherical(a).add(C.target);if(Math.abs(t)<.005&&Math.abs(b.phi-a.phi)<.005&&Math.abs(b.radius-a.radius)<.02&&C.target.distanceTo(goal.at)<.02)goal=null}C.update();R.render(sc,cam);
  for(const k in dots){const p=dots[k].at.clone().project(cam);dots[k].style.display=p.z<1?'':'none';dots[k].style.left=(p.x+1)*50+'%';dots[k].style.top=(1-p.y)*50+'%'}})()}
function slim(){const st=document.getElementById('set'),open=window.openSettings;if(!st||!open)return;
 const c=document.head.appendChild(document.createElement('style')),q='body:not(.nzfull) #set ';
 c.textContent=['.tab:not([data-tab=gen]):not([data-tab=gfx])','section[data-sec=gen]>:not(#snd):not(label.sl)','#backHome','#adv .nzx'].map(x=>q+x).join(',')+'{display:none!important}';
 window.openSettings=p=>{const full=document.body.classList.contains('nzfull');
  if(!full&&p==='home')p=document.body.classList.contains('intruck')?'trk':'exc';
  open(p);let keep=true;const a=document.getElementById('adv');
  if(a)for(const e of a.children){if(e.tagName==='H4')keep=/গ্রাফিক্স|শ্যাডো|সাসপেনশন|সাউন্ড/.test(e.textContent);
   e.classList.toggle('nzx',!keep||e.classList.contains('rs'))}};
 new MutationObserver(()=>{if(!st.classList.contains('open'))document.body.classList.remove('nzfull')}).observe(st,{attributes:true,attributeFilter:['class']})}
back.onclick=()=>P?lobby():form();
/* first tap on the lobby switches the browser to full screen */
root.addEventListener('click',()=>{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen().catch(()=>{})});
const wait=setInterval(()=>{const l=document.getElementById('load');
 if(l){const c=getComputedStyle(l);if(c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0)return}
 if(!window.openSettings)return;clearInterval(wait);slim();P?lobby():form();
 /* after a garage purchase reloads the page, continue to the screen that was asked for */
 let t;try{t=sessionStorage.getItem('nzGo');sessionStorage.removeItem('nzGo')}catch(e){}if(t&&P&&studio())window.TKUI.custom&&window.TKUI.custom(t)},300);
})();
