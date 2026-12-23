/* realistic interior materials, drawn on canvas (tileable), with relief and box-mapped UVs */
(()=>{const S=256,TAU=Math.PI*2;
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const noise=(u,v,fx,fy)=>{const x=u*fx,y=v*fy,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b),h=(p,q)=>hash(p%fx,q%fy);
 return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t};
const fbm=(u,v,fx,fy)=>noise(u,v,fx,fy)*.55+noise(u,v,fx*2,fy*2)*.3+noise(u,v,fx*4,fy*4)*.15;
const cell=(u,v,n)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);let a=9,b=9;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const X=i+p,Y=j+q,d=Math.hypot(X+hash((X+n)%n,(Y+n)%n)-x,Y+hash((Y+n)%n+7,(X+n)%n)-y);if(d<a){b=a;a=d}else if(d<b)b=d}return b-a};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),clip=t=>Math.max(0,Math.min(1,t));
/* each kind returns [colour, height] */
const leather=(c,u,v)=>{const g=clip(cell(u,v,28)*3),n=fbm(u,v,6,6);return[c.map(k=>k*(.8+g*.14+n*.18)),g*.8+noise(u,v,90,90)*.2]};
const KIND={leather,
 perf:(c,u,v)=>{const r=leather(c,u,v),x=(u*16)%1-.5,y=(v*16+(Math.floor(u*16)%2)*.5)%1-.5;return Math.hypot(x,y)<.2?[c.map(k=>k*.25),-1]:r},
 quilt:(c,u,v)=>{const r=leather(c,u,v),a=((u+v)*4)%1,b=((u-v+1)*4)%1,d=Math.min(a,1-a,b,1-b),p=Math.pow(clip(d*3),.4),st=d>.05&&d<.075&&((u*48)%1<.65);return[st?mix(c,[225,205,170],.75):r[0].map(k=>k*(.55+p*.55)),p*3+r[1]*.4]},
 weave:(c,u,v)=>{const i=Math.floor(u*64),j=Math.floor(v*64),o=(i+j)%2,h=Math.sin((o?(u*64)%1:(v*64)%1)*Math.PI),n=hash(o?i:j,o);return[c.map(k=>k*(.65+h*.35+n*.25)),h]},
 velour:(c,u,v)=>{const n=noise(u,v,128,128),f=fbm(u,v,4,4);return[c.map(k=>k*(.75+n*.25+f*.25)),n*.4]},
 wood:(c,u,v,d)=>{const w=fbm(u,v,3,3),l=Math.pow(.5+.5*Math.sin((u*9+w*2.6+noise(u,v,4,2))*TAU),2),p=noise(u,v,128,10);return[mix(c,d,clip(l*.8+(p-.5)*.6)),p*.25]},
 burl:(c,u,v,d)=>{const w=fbm(u,v,5,5),q=fbm(u,v,9,9),l=Math.abs(Math.sin((w*5+q*3)*Math.PI));return[mix(c,d,clip(Math.pow(1-l,2)+(cell(u,v,14)<.08?.5:0))),.1]},
 brushed:(c,u,v)=>{const n=noise(u,v,2,200)*.6+noise(u,v,8,256)*.4,s=Math.sin(u*TAU)*.12;return[c.map(k=>k*(.78+n*.35+s)),n*.3]},
 carbon:(c,u,v)=>{const i=Math.floor(u*24),j=Math.floor(v*24),o=((i-j)%4+4)%4<2,h=Math.sin((o?(u*24)%1:(v*24)%1)*Math.PI);return[c.map(k=>k*(o?.6+h*.9:.4+h*.45)),h*.5]},
 gloss:(c,u,v)=>[c.map(k=>k*(.9+fbm(u,v,3,3)*.2)),0],
 plastic:(c,u,v)=>{const g=noise(u,v,100,100);return[c.map(k=>k*(.9+g*.18)),g]},
 ribbed:(c,u,v)=>{const h=Math.pow(Math.abs(Math.sin(u*14*Math.PI)),.5);return[c.map(k=>k*(.5+h*.55+noise(u,v,90,90)*.12)),h*2]},
 studs:(c,u,v)=>{const d=Math.hypot((u*8)%1-.5,(v*8)%1-.5),h=clip((.34-d)*8);return[c.map(k=>k*(.75+h*.3+noise(u,v,90,90)*.12)),h*2]},
 carpet:(c,u,v)=>{const n=hash(u*S|0,v*S|0),f=noise(u,v,64,64);return[c.map(k=>k*(.6+n*.45+f*.3)),n]},
 checker:(c,u,v)=>{const x=(u*6)%1-.5,y=(v*6)%1-.5,o=(Math.floor(u*6)+Math.floor(v*6))%2,a=(o?x+y:x-y)*.707,b=(o?x-y:x+y)*.707,h=clip((1-Math.hypot(a/.38,b/.09))*3);return[c.map(k=>k*(.72+h*.35+noise(u,v,3,120)*.18)),h*2.5]},
 planks:(c,u,v,d)=>{const i=Math.floor(u*4),r=KIND.wood(c,(u+i*.37)%1,(v+hash(i,3))%1,d),gap=(u*4)%1<.025;return gap?[d.map(k=>k*.4),-1]:[r[0].map(k=>k*(.85+hash(i,1)*.3)),r[1]]}};
/* id: [name, kind, colour, second colour, roughness, metalness] */
const M={
 l_blk:['কালো লেদার','leather','#26262a',0,.5],l_brn:['বাদামি লেদার','leather','#6a3a22',0,.48],l_tan:['ট্যান লেদার','leather','#b07a48',0,.5],l_crm:['ক্রিম লেদার','leather','#d8c7a6',0,.55],l_red:['লাল লেদার','leather','#80161c',0,.45],
 p_blk:['ছিদ্র লেদার','perf','#2b2b30',0,.55],p_brn:['ছিদ্র বাদামি','perf','#74462c',0,.55],q_blk:['ডায়মন্ড কালো','quilt','#2a292d',0,.48],q_tan:['ডায়মন্ড ট্যান','quilt','#9a6236',0,.48],
 f_gry:['ধূসর কাপড়','weave','#666a72',0,.95],f_blu:['নীল কাপড়','weave','#2c466e',0,.95],v_bge:['ভেলভেট বেইজ','velour','#9c8868',0,1],v_blk:['আলকানটারা','velour','#2a2a2e',0,1],
 walnut:['ওয়ালনাট','wood','#7a4a28','#2a160b',.3],oak:['ওক কাঠ','wood','#bd935c','#76522c',.45],mahog:['মেহগনি','wood','#7c2c18','#300c06',.25],ash:['কালো অ্যাশ','wood','#38332f','#0e0c0b',.35],burl:['বার্ল কাঠ','burl','#9a602c','#341804',.22],
 alu:['ব্রাশড অ্যালু','brushed','#a9aeb4',0,.35,.55],steel:['গানমেটাল','brushed','#62676e',0,.3,.55],carbon:['কার্বন ফাইবার','carbon','#35383e',0,.25,.2],piano:['পিয়ানো ব্ল্যাক','gloss','#0c0d10',0,.08,.2],
 s_blk:['কালো প্লাস্টিক','plastic','#2b2d31',0,.72],s_gry:['ধূসর প্লাস্টিক','plastic','#74777d',0,.72],
 rib:['রিবড রাবার','ribbed','#2c2d30',0,.85],stud:['স্টাড রাবার','studs','#303134',0,.82],c_blk:['কালো কার্পেট','carpet','#2c2c31',0,1],c_bge:['বেইজ কার্পেট','carpet','#97815f',0,1],
 plate:['চেকার প্লেট','checker','#9ca1a7',0,.38,.5],p_oak:['ওক ফ্লোর','planks','#b08450','#6c4724',.45],p_wal:['ওয়ালনাট ফ্লোর','planks','#6c4024','#2c170b',.4]};
const PARTS={seat:'l_blk l_brn l_tan l_crm l_red p_blk p_brn q_blk q_tan f_gry f_blu v_bge v_blk',floor:'rib stud c_blk c_bge plate p_oak p_wal',
 dash:'s_blk s_gry l_blk l_brn walnut burl ash carbon alu piano',trim:'walnut burl oak mahog ash alu steel carbon piano',wheel:'l_blk l_brn l_tan p_blk walnut mahog carbon v_blk'};
const cache={};
const dark=h=>'#'+hex(h).map(v=>(v*.4|0).toString(16).padStart(2,'0')).join('');
/* seat seams: channel folds with double stitching */
const seam=(r,u,v)=>{const d=Math.min(Math.abs((u*3)%1-.5),Math.abs((v*2)%1-.5)*1.5),t=Math.abs((u*3)%1-.5)<Math.abs((v*2)%1-.5)*1.5?v:u;
 if(d<.025)return[r[0].map(k=>k*.3),-2];if(d>.055&&d<.085&&(t*40)%1<.65)return[mix(r[0],[235,220,185],.85),2];return[r[0],r[1]+clip(d*8)*2]};
const make=(id,cc)=>{const key=id+(cc||'');if(cache[key])return cache[key];const[,kind,a0,b0,rough,metal]=M[id],a=cc||a0,b=b0&&(cc?dark(cc):b0),seat=/^(l|p|f|v)_/.test(id),col=document.createElement('canvas'),bmp=document.createElement('canvas');col.width=col.height=bmp.width=bmp.height=S;
 const cx=col.getContext('2d'),bx=bmp.getContext('2d'),ci=cx.createImageData(S,S),bi=bx.createImageData(S,S),H=new Float32Array(S*S),C=hex(a),D=b?hex(b):C;
 for(let y=0,i=0;y<S;y++)for(let x=0;x<S;x++,i++){let r=KIND[kind](C,x/S,y/S,D);if(seat)r=seam(r,x/S,y/S);const[c,h]=r;H[i]=h;ci.data.set([c[0],c[1],c[2],255],i*4);const g=80+h*50;bi.data.set([g,g,g,255],i*4)}
 cx.putImageData(ci,0,0);bx.putImageData(bi,0,0);
 const tex=(c,srgb)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);t.anisotropy=4;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
 return cache[key]={map:tex(col,true),bump:tex(bmp),col,H,rough,metal:metal||0}};
/* preview: the real texture lit from the top left */
const thumbs={};const thumb=(id,cc)=>{const key=id+(cc||'');if(thumbs[key])return thumbs[key];const t=make(id,cc),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 const src=t.col.getContext('2d').getImageData(0,0,128,128),d=src.data;for(let y=0;y<128;y++)for(let i=0;i<128;i++){const k=y*S+i,s=(t.H[k]-t.H[k+S+1])*38,p=(y*128+i)*4;d[p]+=s;d[p+1]+=s;d[p+2]+=s}
 x.putImageData(src,0,0);const g=x.createLinearGradient(0,0,128,128),sh=t.rough<.5?.38:.14;g.addColorStop(0,'rgba(255,255,255,'+sh+')');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(0,0,128,128);return thumbs[key]=c.toDataURL()};
const boxed=new WeakMap(),orig=new WeakMap();
const unbox=o=>{const g=orig.get(o.geometry);if(g)o.geometry=g};
const box=o=>{unbox(o);let n=boxed.get(o.geometry);if(!n){o.updateWorldMatrix(true,false);n=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  const p=n.attributes.position,uv=new Float32Array(p.count*2),v=[0,1,2].map(()=>new THREE.Vector3()),e=new THREE.Vector3(),f=new THREE.Vector3();
  for(let i=0;i+2<p.count;i+=3){v.forEach((q,j)=>q.fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld));e.subVectors(v[1],v[0]).cross(f.subVectors(v[2],v[0]));
   const x=Math.abs(e.x),y=Math.abs(e.y),z=Math.abs(e.z),ax=x>y&&x>z?['z','y']:y>z?['x','z']:['x','y'];v.forEach((q,j)=>uv.set([q[ax[0]],q[ax[1]]],(i+j)*2))}
  n.setAttribute('uv',new THREE.BufferAttribute(uv,2));boxed.set(o.geometry,n);orig.set(n,o.geometry)}o.geometry=n};
const paint=(m,id)=>{const t=make(id);m.map=t.map;m.bumpMap=t.bump;m.bumpScale=.012;m.normalMap=m.roughnessMap=m.metalnessMap=null;m.color.set('#ffffff');m.roughness=t.rough;m.metalness=t.metal};
/* replaces the model's own picture and relief, so the new stitching / design shows */
const deco=(m,id,R,size,cc)=>{const t=make(id,cc);
 m.map=m.normalMap=m.roughnessMap=m.metalnessMap=m.bumpMap=m.aoMap=m.emissiveMap=null;m.color.set('#ffffff');m.roughness=t.rough;m.metalness=t.metal;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nzT:{value:t.map},nzR:{value:R},nzS:{value:1/size}});
  s.vertexShader='uniform mat4 nzR;varying vec3 nzP;varying vec3 nzN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnzP=(nzR*vec4(transformed,1.0)).xyz;nzN=mat3(nzR[0].xyz,nzR[1].xyz,nzR[2].xyz)*normal;');
  s.fragmentShader='uniform sampler2D nzT;uniform float nzS;varying vec3 nzP;varying vec3 nzN;\n'+s.fragmentShader.replace('#include <map_fragment>','vec3 nzW=pow(abs(normalize(nzN)),vec3(4.0));nzW/=(nzW.x+nzW.y+nzW.z);vec3 nzC=texture2D(nzT,nzP.zy*nzS).rgb*nzW.x+texture2D(nzT,nzP.xz*nzS).rgb*nzW.y+texture2D(nzT,nzP.xy*nzS).rgb*nzW.z;diffuseColor.rgb=pow(nzC,vec3(2.2));')};
 m.customProgramCacheKey=()=>'nzdeco2'};
window.NZTEX={M,PARTS,deco,thumb,paint,box,unbox};
})();
