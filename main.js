/* ===== আসল গায়ের সংঘর্ষ: মডেলের প্রতিটি ত্রিভুজ ধরে (অদৃশ্য বাক্স নয়) ===== */
const NZS=(()=>{
const V=()=>new THREE.Vector3(),BV=new WeakMap(),SM=new WeakMap();
// যা চোখে দেখা যায় না বা শুধু আলোর প্রভাব, তার সাথে ধাক্কা নেই
const solidMat=m=>{const a=Array.isArray(m)?m:[m];return a.some(x=>x&&x.visible!==false&&!(x.transparent&&x.opacity<.04)&&x.blending!==THREE.AdditiveBlending&&!(x.transparent&&x.depthWrite===false&&x.isMeshBasicMaterial))};
function meshes(root,skip){const out=[];(function go(o){if(!o.visible&&o!==root)return;if(o.userData.walker||o.userData.noSolid||(skip&&skip(o)))return;
  if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.attributes.position&&solidMat(o.material))out.push(o);
  for(const c of o.children)go(c)})(root);return out}
// ত্রিভুজের গাছ (BVH): জ্যামিতি প্রতি একবার বানানো হয়
function bvh(g){let b=BV.get(g);const p=g.attributes.position,ix=g.index;if(b&&b.ix===ix&&b.ver===p.version)return b;
  const n=((ix?ix.count:p.count)/3)|0,P=new Float32Array(n*9),C=new Float32Array(n*3),id=new Int32Array(n);
  for(let t=0;t<n;t++){id[t]=t;for(let k=0;k<3;k++){const i=ix?ix.getX(t*3+k):t*3+k;P[t*9+k*3]=p.getX(i);P[t*9+k*3+1]=p.getY(i);P[t*9+k*3+2]=p.getZ(i)}
    for(let q=0;q<3;q++)C[t*3+q]=(P[t*9+q]+P[t*9+3+q]+P[t*9+6+q])/3}
  const build=(s,e)=>{const bx=[1e18,1e18,1e18,-1e18,-1e18,-1e18],cb=[1e18,1e18,1e18,-1e18,-1e18,-1e18];
    for(let i=s;i<e;i++){const t=id[i];for(let q=0;q<3;q++){for(let k=0;k<3;k++){const v=P[t*9+k*3+q];if(v<bx[q])bx[q]=v;if(v>bx[q+3])bx[q+3]=v}const c=C[t*3+q];if(c<cb[q])cb[q]=c;if(c>cb[q+3])cb[q+3]=c}}
    const node={bx,s,e};if(e-s>8){let a=0;for(let q=1;q<3;q++)if(cb[q+3]-cb[q]>cb[a+3]-cb[a])a=q;
      const sub=Array.from(id.subarray(s,e)).sort((x,y)=>C[x*3+a]-C[y*3+a]);id.set(sub,s);const m=(s+e)>>1;node.l=build(s,m);node.r=build(m,e)}return node};
  b={P,id,root:n?build(0,n):null,ix,ver:p.version};BV.set(g,b);return b}
const inv=new THREE.Matrix4(),lb=new THREE.Box3(),wb=new THREE.Box3(),mw=new THREE.Matrix4(),im=new THREE.Matrix4(),tri=new THREE.Triangle(),cp=V(),nr=V();
// একটি বাক্সের ভেতরে পড়া প্রতিটি ত্রিভুজ (বিশ্ব স্থানাঙ্কে) cb-তে যায়
function query(list,box,cb){for(const o of list){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const ni=o.isInstancedMesh?o.count:1;
  for(let k=0;k<ni;k++){if(o.isInstancedMesh){o.getMatrixAt(k,im);mw.multiplyMatrices(o.matrixWorld,im)}else mw.copy(o.matrixWorld);
    if(!wb.copy(g.boundingBox).applyMatrix4(mw).intersectsBox(box))continue;
    const B=bvh(g);if(!B.root)continue;lb.copy(box).applyMatrix4(inv.copy(mw).invert());
    const st=[B.root],mn=lb.min,mx=lb.max,P=B.P;
    while(st.length){const n=st.pop(),b=n.bx;if(b[0]>mx.x||b[3]<mn.x||b[1]>mx.y||b[4]<mn.y||b[2]>mx.z||b[5]<mn.z)continue;
      if(n.l){st.push(n.l,n.r);continue}
      for(let i=n.s;i<n.e;i++){const j=B.id[i]*9;tri.a.set(P[j],P[j+1],P[j+2]).applyMatrix4(mw);tri.b.set(P[j+3],P[j+4],P[j+5]).applyMatrix4(mw);tri.c.set(P[j+6],P[j+7],P[j+8]).applyMatrix4(mw);cb(tri,o)}}}}}
const qb=new THREE.Box3();
// p থেকে r দূরত্বের মধ্যে সবচেয়ে কাছের গায়ের বিন্দু
function closest(list,p,r){let best=r*r,hit=null;qb.min.set(p.x-r,p.y-r,p.z-r);qb.max.set(p.x+r,p.y+r,p.z+r);
  query(list,qb,(t,o)=>{t.closestPointToPoint(p,cp);const d=cp.distanceToSquared(p);if(d<best){best=d;t.getNormal(nr);hit={q:cp.clone(),n:nr.clone(),d,o}}});
  if(hit)hit.d=Math.sqrt(hit.d);return hit}
// উপর থেকে নিচে রশ্মি: পা রাখার মতো (প্রায় সমতল) সবচেয়ে উঁচু তল
const ray=new THREE.Ray(),hp=V();
function floor(list,x,y,z,drop){let best=null;ray.origin.set(x,y,z);ray.direction.set(0,-1,0);qb.min.set(x-.002,y-drop,z-.002);qb.max.set(x+.002,y,z+.002);
  query(list,qb,(t,o)=>{if(!ray.intersectTriangle(t.a,t.b,t.c,false,hp))return;t.getNormal(nr);if(Math.abs(nr.y)<.5)return;if(!best||hp.y>best.y)best={y:hp.y,o}});return best}
// ===== মানুষের শরীর =====
const R=.23,H=[.43,.66,.9,1.14,1.38,1.6],sp=V();
// pos = পায়ের অবস্থান; গায়ে ঢুকলে ঠিক ছোঁয়ার জায়গা পর্যন্ত পাশে সরিয়ে দেয়
function push(list,pos){let any=false;for(let it=0;it<4;it++){let moved=false;
  for(const h of H){sp.set(pos.x,pos.y+h,pos.z);const c=closest(list,sp,R);if(!c)continue;
    let dx=sp.x-c.q.x,dz=sp.z-c.q.z,l=Math.hypot(dx,dz);const dy=sp.y-c.q.y,need=Math.sqrt(Math.max(0,R*R-dy*dy));
    if(l<1e-4){dx=c.n.x;dz=c.n.z;l=Math.hypot(dx,dz);if(l<.3)continue;dx/=l;dz/=l;l=0}else{dx/=l;dz/=l}
    const k=need-l;if(k>1e-4){pos.x+=dx*(k+.001);pos.z+=dz*(k+.001);moved=any=true}}
  if(!moved)break}return any}
// (x0,z0) থেকে (x1,z1): ছোট ছোট ধাপে হাঁটে, যাতে পাতলা দেয়াল ভেদ না হয়
function move(list,pos,x1,z1){const x0=pos.x,z0=pos.z,dx=x1-x0,dz=z1-z0,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07)),p={x:x0,y:pos.y,z:z0};
  for(let i=0;i<n;i++){const bx=p.x,bz=p.z;p.x+=dx/n;p.z+=dz/n;push(list,p);
    if(blocked(list,p)){p.x=bx;p.z=bz;break}}
  return p}
function blocked(list,p){for(const h of H){sp.set(p.x,p.y+h,p.z);if(closest(list,sp,R*.7))return true}return false}
// পায়ের নিচের শক্ত তল (মাঝখান ও চারপাশ থেকে)
function ground(list,pos,up=.45){let best=null;for(const[a,b]of[[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]]){const f=floor(list,pos.x+a,pos.y+up,pos.z+b,up+30);if(f&&(!best||f.y>best.y))best=f}return best}
// ===== মেশিনের গায়ের নমুনা বিন্দু (ট্রাকের সাথে ঠিক ছোঁয়া ধরতে) =====
function samples(mesh,step){let c=SM.get(mesh.geometry);const s=mesh.matrixWorld.getMaxScaleOnAxis()||1;if(c&&c.s===s)return c.list;
  const B=bvh(mesh.geometry),P=B.P,seen=new Set(),cells=new Map(),h=step/s,a=V(),b=V(),d=V(),q=V(),big=1/s;
  const add=v=>{const k=Math.round(v.x/h)+','+Math.round(v.y/h)+','+Math.round(v.z/h);if(seen.has(k))return;seen.add(k);const ck=Math.floor(v.x/big)+','+Math.floor(v.y/big)+','+Math.floor(v.z/big);
    let l=cells.get(ck);if(!l)cells.set(ck,l={p:[],box:new THREE.Box3()});l.p.push(v.x,v.y,v.z);l.box.expandByPoint(v)};
  for(let j=0;j<P.length;j+=9){a.fromArray(P,j);b.fromArray(P,j+3);d.fromArray(P,j+6);const e=Math.max(a.distanceTo(b),b.distanceTo(d),d.distanceTo(a)),n=Math.max(1,Math.min(200,Math.ceil(e/h)));
    for(let i=0;i<=n;i++)for(let k=0;k<=n-i;k++){const u=i/n,v=k/n,w=1-u-v;q.set(a.x*w+b.x*u+d.x*v,a.y*w+b.y*u+d.y*v,a.z*w+b.z*u+d.z*v);add(q)}}
  const list=[...cells.values()];SM.set(mesh.geometry,{s,list});return list}
return{meshes,bvh,closest,floor,push,move,ground,samples,solidMat,R}})();

(function(){
const $=id=>document.getElementById(id),T=THREE,V3=T.Vector3,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(75,1,.05,900);scene.fog=new T.Fog(0xcfd9e2,60,380);
// sky
// sky — বাস্তবসম্মত আকাশ: দিগন্তের কুয়াশা, গাঢ় নীল মাথার ওপর, সূর্য + আভা, দুই স্তরের চলমান মেঘ
window.__E={sd:[28,45,18],si:1,hi:1,ex:1,on:0,dirty:0};const skyU={uN:{value:0},uW:{value:0},uO:{value:0},uT:{value:0},uSun:{value:new T.Vector3(28,45,18).normalize()}};
const sky=new T.Mesh(new T.SphereGeometry(600,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
 fragmentShader:`precision highp float;varying vec3 vD;uniform vec3 uSun;uniform float uT,uN,uW,uO;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*ns(p);p=m*p;a*=.5;}return s;}
float fb3(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){s+=a*ns(p);p=m*p;a*=.5;}return s;}
void main(){
 vec3 d=normalize(vD),sn=normalize(uSun);float y=d.y,sd=max(dot(d,sn),0.);
 vec3 hor=vec3(.812,.851,.886),mid=vec3(.46,.66,.90),zen=vec3(.13,.32,.72);
 float t=clamp(y,0.,1.);
 vec3 col=mix(hor,mix(mid,zen,smoothstep(.18,.95,t)),smoothstep(0.,.32,t));
 col+=vec3(1.,.80,.52)*pow(sd,5.)*.20+vec3(1.,.90,.70)*pow(sd,40.)*.30;
 col=mix(col,vec3(1.,.97,.9),smoothstep(.9996,.99987,sd));
 if(y>-.02){
  float yy=max(y,0.);
  vec2 w=vec2(uT*.007,uT*.0025);
  vec2 ci=d.xz/(yy+.55)*vec2(1.1,3.2)*1.6+w*.6;
  float cr=smoothstep(.52,.9,fb3(ci))*.45*smoothstep(.12,.5,y);
  col=mix(col,vec3(.98,.99,1.),cr);
  vec2 uv=d.xz/(yy+.2)*.62+w;
  float c=fbm(uv*1.3),cov=.46;
  float dens=smoothstep(cov,cov+.2,c);
  float c2=fbm(uv*1.3+sn.xz*.07);
  float lit=clamp((c-c2)*3.4+.58,0.,1.);
  vec3 cb=mix(vec3(.58,.64,.74),vec3(1.,.99,.96),lit);
  cb+=vec3(1.,.84,.58)*pow(sd,7.)*.30*lit;
  float edge=smoothstep(cov,cov+.05,c)*(1.-smoothstep(cov+.05,cov+.18,c));
  cb+=vec3(1.,.95,.85)*edge*.35*pow(sd,2.);
  cb=mix(cb,hor,(1.-smoothstep(0.,.2,y))*.55);
  col=mix(col,cb,dens*smoothstep(.0,.2,y)*.97);
 }
 col=mix(col,hor*.86,clamp(-y*5.,0.,1.));
 col=mix(col,vec3(.50,.53,.58)*(.8+.2*fb3(d.xz/(max(y,0.)+.4)*2.+uT*.004)),uO*clamp(y*6.+.35,0.,1.));
 col=mix(col,col*vec3(1.12,.74,.52)+vec3(.10,.04,0.)*(1.-clamp(y*2.2,0.,1.)),uW);
 vec3 nc=vec3(.006,.010,.030)+vec3(.015,.025,.06)*pow(1.-clamp(y,0.,1.),2.5);
 nc+=vec3(1.)*step(.9972,hs(floor(d.xz/(abs(y)+.35)*160.)))*smoothstep(.04,.3,y)*(1.-uO*.9);
 float md=dot(d,normalize(vec3(-.45,.5,.55)));nc+=(vec3(.95,.97,1.)*smoothstep(.9988,.9993,md)+vec3(.12,.16,.26)*pow(max(md,0.),80.))*(1.-uO);
 col=mix(col,nc,uN);
 col+=(hs(gl_FragCoord.xy+uT)-.5)/255.;
 gl_FragColor=vec4(col,1.);}`}));sky.frustumCulled=false;sky.onBeforeRender=()=>{skyU.uT.value=performance.now()*.001};scene.add(sky);
scene.add(new T.HemisphereLight(0xdbe8ff,0x6b5a45,.75));
const sun=new T.DirectionalLight(0xfff1d6,1.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
try{const envS=new T.Scene();envS.add(new T.Mesh(new T.SphereGeometry(50,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 c=h>0.?mix(vec3(.8,.86,.92),vec3(.2,.45,.85),pow(h,.5)):mix(vec3(.45,.38,.3),vec3(.16,.13,.1),-h);c+=vec3(1.,.93,.8)*pow(max(dot(d,normalize(vec3(.5,.8,.32))),0.),500.)*5.;c+=vec3(.12)*smoothstep(.0,.05,h)*smoothstep(.22,.05,h);gl_FragColor=vec4(c*.45,1.);}'})));const pg=new T.PMREMGenerator(renderer);pg.dispose()}catch(e){console.error(e)}
// ground
function cv(w,f){const c=document.createElement('canvas');c.width=c.height=w;const x=c.getContext('2d');f(x,w);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const dirt=cv(512,(x,w)=>{x.fillStyle='#8a6b47';x.fillRect(0,0,w,w);for(let i=0;i<2600;i++){const v=60+Math.random()*90|0;x.fillStyle=`rgba(${v+40},${v+10},${v-20},${.08+Math.random()*.18})`;x.beginPath();x.arc(Math.random()*w,Math.random()*w,1+Math.random()*9,0,7);x.fill()}});
dirt.repeat.set(90,90);
const gm=new T.MeshStandardMaterial({map:dirt,roughness:1}),CS=.25,GN=1361,HALF=170,TS=40,TN=34,H=new Float32Array(GN*GN);
const hole=new T.Shape([[-600,-600],[600,-600],[600,600],[-600,600]].map(p=>new T.Vector2(...p)));
const og=new T.ShapeGeometry(hole);{const p=og.attributes.position,u=og.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1200+.5,p.getY(i)/1200+.5)}
const ground=new T.Mesh(og,gm);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const tm=gm.clone();tm.vertexColors=true;
const TILE=new Map(),TDIRTY=new Set(),tmask=new Uint8Array(TN*TN*4),tmt=new T.DataTexture(tmask,TN,TN,T.RGBAFormat);
gm.onBeforeCompile=sh=>{sh.uniforms.uM={value:tmt};sh.vertexShader='varying vec2 vG;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.0)).xz;');sh.fragmentShader='uniform sampler2D uM;varying vec2 vG;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{vec2 q=(vG+170.0)/340.0;if(q.x>0.0&&q.x<1.0&&q.y>0.0&&q.y<1.0&&texture2D(uM,q).r>0.5)discard;}')};
function tilePut(t,i,j,v){const k=j*GN+i,q=(j-t.j0)*(TS+1)+i-t.i0,n=hs(k)-.5;t.pos.setY(q,v);
  if(v<-.04){const d=Math.min(1,-v/1.2),m=1+n*.3;t.col.setXYZ(q,(.76-.44*d)*m,(.6-.39*d)*m,(.46-.33*d)*m)}
  else if(v>.04){const m=1+n*.5;t.col.setXYZ(q,.84*m,.71*m,.57*m)}
  else t.col.setXYZ(q,1,.95,.9)}
function tile(a,b){const id=b*TN+a;let t=TILE.get(id);if(t)return t;const W=TS*CS,g=new T.PlaneGeometry(W,W,TS,TS).rotateX(-Math.PI/2).translate((a+.5)*W-HALF,0,(b+.5)*W-HALF),pos=g.attributes.position,u=g.attributes.uv,col=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3);
  for(let i=0;i<pos.count;i++)u.setXY(i,pos.getX(i)/1200+.5,.5-pos.getZ(i)/1200);g.setAttribute('color',col);
  t={g,pos,col,i0:a*TS,j0:b*TS};for(let j=t.j0;j<=t.j0+TS;j++)for(let i=t.i0;i<=t.i0+TS;i++)tilePut(t,i,j,H[j*GN+i]);
  const m=new T.Mesh(g,tm);m.receiveShadow=true;g.computeBoundingSphere();g.boundingSphere.radius+=8;scene.add(m);TILE.set(id,t);TDIRTY.add(t);tmask[id*4]=255;tmt.needsUpdate=true;return t}
function tileFlush(){for(const t of TDIRTY){const n=t.g.attributes.normal;for(let j=t.j0,q=0;j<=t.j0+TS;j++)for(let i=t.i0;i<=t.i0+TS;i++,q++){const k=j*GN+i,x=(H[i<GN-1?k+1:k]-H[i>0?k-1:k])/(2*CS),z=(H[j<GN-1?k+GN:k]-H[j>0?k-GN:k])/(2*CS),l=Math.hypot(x,1,z);n.setXYZ(q,-x/l,1/l,-z/l)}t.pos.needsUpdate=t.col.needsUpdate=n.needsUpdate=true}TDIRTY.clear()}
let dirty=false;
const TW=2048,tcv=document.createElement('canvas');tcv.width=tcv.height=TW;const tcx=tcv.getContext('2d');tcx.fillStyle='#fff';tcx.fillRect(0,0,TW,TW);const ttex=new T.CanvasTexture(tcv);ttex.anisotropy=8;
tm.onBeforeCompile=sh=>{sh.uniforms.uTrk={value:ttex};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vTP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTP=position.xz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vTP;uniform sampler2D uTrk;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=texture2D(uTrk,vec2(vTP.x/60.+.5,.5-vTP.y/60.)).rgb;')};
let MK_;const cell=(x,z)=>{const i=Math.round((x+HALF)/CS),j=Math.round((z+HALF)/CS);return i<1||j<1||i>GN-2||j>GN-2?-1:j*GN+i},hAt=(x,z)=>{const k=cell(x,z);return k<0?0:H[k]};
// DUG: খোঁড়া ঘর (এখানে ঝরা মাটি জমে না), ACT: যে মাটি এখনো গড়িয়ে বসছে
const DUG=new Uint8Array(GN*GN),ACT=new Set();
function hs(k){const x=Math.sin(k*12.9898)*43758.5453;return x-Math.floor(x)}
function setH(k,v){if(window.__rec)window.__rec.set(k,v);H[k]=v;const i=k%GN,j=(k/GN)|0;
  for(let b=j%TS?(j/TS)|0:j/TS-1;b<=((j/TS)|0);b++)for(let a=i%TS?(i/TS)|0:i/TS-1;a<=((i/TS)|0);a++){if(a<0||b<0||a>=TN||b>=TN)continue;
   let t=TILE.get(b*TN+a);if(!t){if(Math.abs(v)<.05)continue;t=tile(a,b)}tilePut(t,i,j,v);TDIRTY.add(t)}
  dirty=true}
function addSoil(x,z,v){const k=cell(x,z);if(k<0){farAdd(x,z,v);return}if(DUG[k])return;const q=[],w=[];let sum=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=k+a*GN+b;if(DUG[c])continue;const r=.3+Math.random()*1.4;q.push(c);w.push(r);sum+=r}
 q.forEach((c,i)=>{setH(c,H[c]+v*w[i]/sum/(CS*CS));ACT.add(c)})}
// আলগা মাটি বেশি খাড়া হলে গড়িয়ে পড়ে (আয়তন একই থাকে)
function slump(){let n=0;for(const k of ACT){if(++n>500)break;ACT.delete(k);for(const c of[k-1,k+1,k-GN,k+GN]){if(c<0||c>=GN*GN||DUG[c]||H[k]<=.02)continue;const over=H[k]-H[c]-(.13+.1*hs(c));if(over>.004){setH(k,H[k]-over*.4);setH(c,H[c]+over*.4);ACT.add(k);ACT.add(c)}}}}
 // Dump Trailer-এর ঝরা মাটি: প্রতিটি দানা নামার জায়গা থেকে ঢাল বেয়ে সবচেয়ে নিচু ঘরে গড়িয়ে বসে — ফলে বাস্তব শঙ্কু-আকার স্তূপ জমে
 const RSN=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 const FAR=new Map();
function farSet(key,v){let m=FAR.get(key);if(!m){const g=new T.ConeGeometry(1,1,24,5,true),p=g.attributes.position;g.translate(0,.5,0);for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.02&&y<.98){const n=1+.22*(hs(Math.round(p.getX(i)*97+p.getZ(i)*131+y*53))-.5);p.setX(i,p.getX(i)*n);p.setZ(i,p.getZ(i)*n)}}g.computeVertexNormals();m=new T.Mesh(g,pm);m.castShadow=m.receiveShadow=true;const[,i,j]=key.split(':');m.position.set(i*2.5,0,j*2.5);scene.add(m);FAR.set(key,m)}
 m.userData.v=v;const r=Math.cbrt(3*v/(Math.PI*.7));m.scale.set(r,r*.7,r);if(window.__rec)window.__rec.set(key,v)}
function farAdd(x,z,v){const key='f:'+Math.round(x/2.5)+':'+Math.round(z/2.5),m=FAR.get(key);farSet(key,(m?m.userData.v:0)+v)}
function rollSoil(x,z,v){if(cell(x,z)<0){farAdd(x,z,v);return}const parts=3,pv=v/parts;
  for(let p=0;p<parts;p++){let k=cell(x+(Math.random()-.5)*.4,z+(Math.random()-.5)*.4);if(k<0)continue;
   for(let n=0;n<56;n++){const i0=k%GN,j0=(k/GN)|0;let bk=-1,bd=0;
    for(let q=0;q<8;q++){const di=RSN[q][0],dj=RSN[q][1],i=i0+di,j=j0+dj;if(i<1||j<1||i>GN-2||j>GN-2)continue;const c=j*GN+i;
     const d=H[k]-H[c]-(di&&dj?1.414:1)*(.14+.05*hs(c));if(d>bd){bd=d;bk=c}}
    if(bk<0)break;k=bk}
   setH(k,H[k]+pv/(CS*CS));ACT.add(k)}}
const pm=new T.MeshStandardMaterial({map:dirt,roughness:1,color:0xcaa77a}),rm=new T.MeshStandardMaterial({color:0x7d7f82,roughness:.95,flatShading:true});
function pile(x,z,r,h){for(let k=0;k<H.length;k++){const d=Math.hypot(k%GN*CS-HALF-x,(k/GN|0)*CS-HALF-z)/r;if(d<1)setH(k,Math.max(H[k],h*(1-d*d)*(1+.06*Math.sin(k*7.3))))}tileFlush()} for(let b=14;b<20;b++)for(let a=14;a<20;a++)tile(a,b);
pile(0,15,5,3);pile(-9,19,4,2.2);pile(10,21,4.5,2.6);pile(-18,-6,5,2.6);pile(22,-12,5.5,3);const bgProps=new T.Group();scene.add(bgProps);
for(let i=0;i<26;i++){const a=Math.random()*6.28,d=22+Math.random()*60,r=.3+Math.random()*.9,m=new T.Mesh(new T.DodecahedronGeometry(r),rm);m.position.set(Math.cos(a)*d,r*.4,Math.sin(a)*d);m.rotation.set(Math.random()*3,Math.random()*3,0);m.castShadow=m.receiveShadow=true;bgProps.add(m)}
const cone=new T.Mesh(new T.ConeGeometry(.28,.8,14),new T.MeshStandardMaterial({color:0xff6a00,roughness:.6}));
for(let i=0;i<10;i++){const c=cone.clone();const a=i/10*6.28;c.position.set(Math.cos(a)*13+3,.4,Math.sin(a)*13+3);c.castShadow=true;bgProps.add(c)}
// machine
const machine=new T.Group();scene.add(machine);
const J={boom:0,arm:0,bucket:0,swing:0},LIM={boom:[-.96,.79],arm:[-2.32,.03],bucket:[-2.45,.03]};
const S={x:0,z:0,h:0,v:0,w:0},I={swing:0,arm:0,bucket:0,boom:0,tl:0,tr:0},K={swing:0,arm:0,bucket:0,boom:0,tl:0,tr:0},sm={swing:0,arm:0,bucket:0,boom:0,tl:0,tr:0};
let B={},base={},root,bucketPts=[],bucketMesh,P0,rH,rI,B2b,lastP,eye=new V3(.75,1.33,.2);
const X=new V3(1,0,0),Yv=new V3(0,1,0),qa=new T.Quaternion(),tq=new T.Quaternion(),tp=new T.Quaternion(),td=new T.Quaternion();
const wp=n=>n.getWorldPosition(new V3()),wy=n=>new V3(0,1,0).transformDirection(n.matrixWorld);
function aim(n,cur,tg){n.getWorldQuaternion(tq);td.setFromUnitVectors(cur,tg);tq.premultiply(td);n.parent.getWorldQuaternion(tp);n.quaternion.copy(tp.invert().multiply(tq));n.updateMatrixWorld(true)}
const rs=(...a)=>a.forEach(n=>B[n].quaternion.copy(base[n]));
function cyl(h1,t1,h2,t2){rs(h1,h2);root.updateMatrixWorld(true);const d=wp(B[t2]).sub(wp(B[t1])).normalize();aim(B[h1],wy(B[t1]),d);aim(B[h2],wy(B[t2]),d.clone().negate())}
function apply(){
 B.Swing.quaternion.copy(base.Swing).multiply(qa.setFromAxisAngle(Yv,J.swing));
 B.Boom.quaternion.copy(base.Boom).multiply(qa.setFromAxisAngle(X,J.boom));
 B.Arm.quaternion.copy(base.Arm).multiply(qa.setFromAxisAngle(X,J.arm));
 B.Bucket.quaternion.copy(base.Bucket).multiply(qa.setFromAxisAngle(X,J.bucket));
 machine.updateMatrixWorld(true);
 cyl('Bone.018','Bone.019','Bone.016','Bone.017');cyl('Bone.012','Bone.013','Bone.014','Bone.015');
 // bucket linkage (4-bar): H-link on arm + I-link on bucket
 rs('Bone.004','Bone.005','Bone.007','Bone.010');root.updateMatrixWorld(true);
 const A2=B['Bone.004'].position,b2=B2b.clone().applyMatrix4(B.Bucket.matrix),dx=b2.y-A2.y,dz=b2.z-A2.z,d=Math.hypot(dx,dz);
 let a=(rH*rH-rI*rI+d*d)/(2*d),h2=rH*rH-a*a;
 if(h2>=0&&d>1e-4){const h=Math.sqrt(h2),mx=A2.y+a*dx/d,mz=A2.z+a*dz/d,c1=[mx-h*dz/d,mz+h*dx/d],c2=[mx+h*dz/d,mz-h*dx/d];
  const e1=Math.hypot(c1[0]-lastP[0],c1[1]-lastP[1]),e2=Math.hypot(c2[0]-lastP[0],c2[1]-lastP[1]);lastP=e1<e2?c1:c2}
 const Pw=B.Arm.localToWorld(new V3(0,lastP[0],lastP[1])),Bw=B.Bucket.localToWorld(B2b.clone());
 aim(B['Bone.004'],wy(B['Bone.004']),Pw.clone().sub(wp(B['Bone.004'])).normalize());
 aim(B['Bone.005'],wy(B['Bone.005']),Bw.sub(wp(B['Bone.005'])).normalize());
 cyl('Bone.007','Bone.009','Bone.010','Bone.011');
}
function lowest(){let m=1e9;const v=new V3();for(const p of bucketPts){v.copy(p).applyMatrix4(bucketMesh.matrixWorld);if(v.y<m)m=v.y}return m}
function resetMachine(){Object.assign(J,{boom:0,arm:0,bucket:0,swing:0});Object.assign(S,{x:0,z:0,h:0,v:0,w:0});apply()}

// tracks: animated chain + rotating wheels (split out of the static undercarriage mesh)
const wheels=[],chains=[],dist={1:0,'-1':0},PT={zf:2.2575,zr:-2.3375,yc:.625,r:.59},L1=PT.zf-PT.zr,L2=Math.PI*PT.r,LT=2*L1+2*L2,NL=Math.round(LT/.19),SP=LT/NL,dm=new T.Object3D();
function pathAt(s){s=(s%LT+LT)%LT;let z,y,tz,ty,a;
 if(s<L1){z=PT.zr+s;y=PT.yc-PT.r;tz=1;ty=0}
 else if(s<L1+L2){a=-Math.PI/2+(s-L1)/PT.r;z=PT.zf+PT.r*Math.cos(a);y=PT.yc+PT.r*Math.sin(a);tz=-Math.sin(a);ty=Math.cos(a)}
 else if(s<2*L1+L2){z=PT.zf-(s-L1-L2);y=PT.yc+PT.r;tz=-1;ty=0}
 else{a=Math.PI/2+(s-2*L1-L2)/PT.r;z=PT.zr+PT.r*Math.cos(a);y=PT.yc+PT.r*Math.sin(a);tz=-Math.sin(a);ty=Math.cos(a)}
 return[z,y,Math.atan2(-ty,tz)]}
function chainUpd(c,off){for(let i=0;i<NL;i++){const p=pathAt(i*SP+off);dm.position.set(c.x,p[1],p[0]);dm.rotation.set(p[2],0,0);dm.updateMatrix();c.m.forEach(m=>m.setMatrixAt(i,dm.matrix))}c.m.forEach(m=>m.instanceMatrix.needsUpdate=true)}
function setupTracks(){
 const grp=root.getObjectByName('model_2');if(!grp)return;const ms=[];grp.traverse(o=>{if(o.isMesh)ms.push(o)});
 const trk=ms.find(m=>m.geometry.index&&m.geometry.index.count===4608),met=ms.find(m=>m.geometry.index&&m.geometry.index.count===34338);
 if(trk)trk.visible=false;
 const mP=new T.MeshStandardMaterial({color:0x3b3c3f,roughness:.5,metalness:.65}),mG=new T.MeshStandardMaterial({color:0x1c1d1f,roughness:.7,metalness:.4});
 [1,-1].forEach(sd=>{const c={x:sd*1.67,m:[]};
  [[new T.BoxGeometry(.6,.045,SP*.94),mP,0],[new T.BoxGeometry(.6,.035,.04).translate(0,-.038,0),mG,0],[new T.BoxGeometry(.07,.07,SP*.5).translate(0,.05,0),mG,0]].forEach(a=>{const m=new T.InstancedMesh(a[0],a[1],NL);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;machine.add(m);c.m.push(m)});
  chains.push(c);c.sd=sd;chainUpd(c,0)});
 if(!met)return;
 const g=met.geometry,pos=g.attributes.position,nor=g.attributes.normal,uv=g.attributes.uv,idx=g.index.array,n=pos.count;
 met.updateWorldMatrix(true,false);const mw=met.matrixWorld,nm=new T.Matrix3().getNormalMatrix(mw),wx=new Float32Array(n*3),v=new V3();
 for(let i=0;i<n;i++){v.fromBufferAttribute(pos,i).applyMatrix4(mw);wx[i*3]=v.x;wx[i*3+1]=v.y;wx[i*3+2]=v.z}
 const par=new Int32Array(n);for(let i=0;i<n;i++)par[i]=i;const f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a},mp=new Map();
 for(let i=0;i<n;i++){const k=Math.round(wx[i*3]*1000)+','+Math.round(wx[i*3+1]*1000)+','+Math.round(wx[i*3+2]*1000),o=mp.get(k);if(o===undefined)mp.set(k,i);else{const a=f(i),b=f(o);if(a!==b)par[a]=b}}
 for(let t=0;t<idx.length;t+=3){let a=f(idx[t]),b=f(idx[t+1]);if(a!==b)par[b]=a;a=f(idx[t]);b=f(idx[t+2]);if(a!==b)par[b]=a}
 const cs=new Map();
 for(let t=0;t<idx.length;t+=3){const r=f(idx[t]);let c=cs.get(r);if(!c){c={t:[],mn:[1e9,1e9,1e9],mx:[-1e9,-1e9,-1e9]};cs.set(r,c)}c.t.push(t);for(let k=0;k<3;k++)for(let q=0;q<3;q++){const w=wx[idx[t+k]*3+q];if(w<c.mn[q])c.mn[q]=w;if(w>c.mx[q])c.mx[q]=w}}
 const drop=new Set();
 cs.forEach(c=>{const sx=c.mx[0]-c.mn[0],sy=c.mx[1]-c.mn[1],sz=c.mx[2]-c.mn[2],ax=Math.abs((c.mx[0]+c.mn[0])/2);
  if(c.t.length<30||sx>.3||Math.min(sy,sz)/Math.max(sy,sz)<.9||sy<.12||sy>1.2||Math.min(sy,sz)/Math.max(sy,sz)<.65||Math.max(Math.abs(c.mn[0]),Math.abs(c.mx[0]))>1.95||ax<1.2)return;
  const cy=(c.mn[1]+c.mx[1])/2,cz=(c.mn[2]+c.mx[2])/2,rm=new Map(),P=[],Nn=[],U=[],I=[];
  c.t.forEach(t=>{drop.add(t);for(let k=0;k<3;k++){const o=idx[t+k];let j=rm.get(o);if(j===undefined){j=P.length/3;rm.set(o,j);P.push(wx[o*3],wx[o*3+1]-cy,wx[o*3+2]-cz);v.fromBufferAttribute(nor,o).applyMatrix3(nm).normalize();Nn.push(v.x,v.y,v.z);if(uv)U.push(uv.getX(o),uv.getY(o))}I.push(j)}});
  const ng=new T.BufferGeometry();ng.setAttribute('position',new T.Float32BufferAttribute(P,3));ng.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));if(uv)ng.setAttribute('uv',new T.Float32BufferAttribute(U,2));ng.setIndex(I);
  const m=new T.Mesh(ng,met.material);m.position.set(0,cy,cz);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;machine.add(m);wheels.push({m,sd:(c.mx[0]+c.mn[0])>0?1:-1,r:Math.max(sy,sz)/2})});
 const keep=[];for(let t=0;t<idx.length;t+=3)if(!drop.has(t))keep.push(idx[t],idx[t+1],idx[t+2]);g.setIndex(keep);
}
// PBR metal + rain
const MATS=new Map(),wetM=[];let rainOn=false,wet=0;window.__setRain=v=>{rainOn=v};
function shine(){root.traverse(o=>{if(!o.isMesh)return;const a=Array.isArray(o.material),ms=a?o.material:[o.material];const out=ms.map(m=>{if(!m||!m.isMeshStandardMaterial||(m.emissive&&m.emissive.getHex()>0))return m;let n=MATS.get(m);if(n)return n;
 const c=m.color,lum=.3*c.r+.6*c.g+.1*c.b,paint=c.r>.35&&c.g>.2&&c.b<c.r*.5,glass=m.transparent||m.opacity<.99;
 n=new T.MeshPhysicalMaterial({color:c.clone(),map:m.map,normalMap:m.normalMap,side:m.side,transparent:m.transparent,opacity:m.opacity,vertexColors:m.vertexColors,name:m.name});if(m.normalScale)n.normalScale.copy(m.normalScale);
 if(glass){n.metalness=0;n.roughness=.06;n.envMapIntensity=.5;n.clearcoat=0}
 else if(m.map){n.metalness=.4;n.roughness=.5;n.envMapIntensity=.5;n.clearcoat=.5;n.clearcoatRoughness=.15}
 else if(paint){n.metalness=.35;n.roughness=.4;n.envMapIntensity=.6;n.clearcoat=1;n.clearcoatRoughness=.07}
 else if(lum<.06){n.metalness=0;n.roughness=.85;n.envMapIntensity=.15}
 else{n.metalness=.85;n.roughness=.35;n.envMapIntensity=.8}
 n.userData.r=n.roughness;n.userData.e=n.envMapIntensity;MATS.set(m,n);wetM.push(n);return n});o.material=a?out:out[0]})}
const RN=900,rg=new T.BufferGeometry(),rp=new Float32Array(RN*6);for(let i=0;i<RN;i++){const x=(Math.random()-.5)*40,y=Math.random()*20,z=(Math.random()-.5)*40;rp.set([x,y,z,x-.05,y-.6,z-.03],i*6)}
rg.setAttribute('position',new T.BufferAttribute(rp,3));const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xcfdcee,transparent:true,opacity:.45,fog:false}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
function rainUpd(dt){wet+=((rainOn?1:0)-wet)*Math.min(1,dt*.5);rain.visible=rainOn;if(rainOn){const a=rg.attributes.position.array,d=22*dt;for(let i=0;i<RN;i++){const k=i*6;a[k+1]-=d;a[k+4]-=d;if(a[k+1]<0){a[k+1]+=20;a[k+4]+=20}}rg.attributes.position.needsUpdate=true;rain.position.set(S.x,0,S.z)}
 wetM.forEach(m=>{m.roughness=m.userData.r*(1-.65*wet);m.envMapIntensity=m.userData.e*(1+.25*wet)});gm.color.setScalar(1-.3*wet);tm.color.setScalar(1-.3*wet)}
// load
const bin=atob($('glb').textContent.trim()),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
new T.GLTFLoader().parse(buf.buffer,'',g=>{
 root=g.scene;machine.add(root);const G=n=>root.getObjectByName(n.replace(/\./g,''));
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;if(/^TCom/.test(o.name))o.visible=false}});
 ['Swing','Boom','Arm','Bucket','Bone.003','Bone.004','Bone.005','Bone.007','Bone.009','Bone.010','Bone.011','Bone.012','Bone.013','Bone.014','Bone.015','Bone.016','Bone.017','Bone.018','Bone.019'].forEach(n=>{B[n]=G(n);base[n]=B[n].quaternion.clone()});
 machine.updateMatrixWorld(true);
 const Pw0=wp(B['Bone.005']);P0=B.Arm.worldToLocal(Pw0.clone());lastP=[P0.y,P0.z];
 const A20=B['Bone.004'].position;rH=Math.hypot(P0.y-A20.y,P0.z-A20.z);
 const B2w=Pw0.clone().add(wy(B['Bone.005']).multiplyScalar(.72));B2b=B.Bucket.worldToLocal(B2w);rI=.72;
 bucketMesh=G('model_3.166');const pos=bucketMesh.geometry.attributes.position,st=Math.max(1,Math.floor(pos.count/700));for(let i=0;i<pos.count;i+=st)bucketPts.push(new V3().fromBufferAttribute(pos,i));
 apply();try{setupTracks()}catch(err){console.error(err)}computeEyes();for(const step of[removeGrill,setupParts,setupScreen,dressCab])try{step()}catch(err){console.error(err);$('msg').textContent='সমস্যা: '+step.name+' — '+err.message;$('msg').style.display='block'}setCam(2);{const hideLoad=()=>{$('load').style.opacity=0;setTimeout(()=>$('load').remove(),700)},t0=performance.now();(function w(){if(window.TRL||performance.now()-t0>12000)hideLoad();else setTimeout(w,40)})()}
},e=>{$('lt').textContent='মডেল লোড হয়নি'});
// controls
// আসল ৩ডি স্টিক: রাবার বেলো, ক্রোম কলার, বাঁকানো গ্রিপ ও বোতাম
function stick3d(g,cx,cy){const F=[],A=cx*.46,Bt=cy*.56,N=22,CA=Math.cos(.4),SA=Math.sin(.4);
 const tilt=(x,y,z,h)=>{let w=Math.min(1,Math.max(0,h/105));w=w*w*(3-2*w);const a=A*w,b=Bt*w;y-=10;let X=x*Math.cos(a)+y*Math.sin(a),Y=-x*Math.sin(a)+y*Math.cos(a);const Z=z*Math.cos(b)-Y*Math.sin(b);Y=z*Math.sin(b)+Y*Math.cos(b);return[X,Y+10,Z]};
 const P=p=>{const d=p[2]*CA+p[1]*SA,s=900/(900-d);return[210+p[0]*s*1.08,352-(p[1]*CA-p[2]*SA)*s*1.08,d]};
 const L=[-.45,.62,.64],H=[-.25,.45,.86];
 const face=(pts,col,sp,bias)=>{const a=pts[0],b=pts[1],c=pts[2],d=pts[pts.length-1];const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const m=Math.hypot(nx,ny,nz)||1;nx/=m;ny/=m;nz/=m;
  const q=pts.map(P);let z=0;for(const p of q)z+=p[2];const df=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),s=Math.pow(Math.max(0,nx*H[0]+ny*H[1]+nz*H[2]),18)*sp;
  F.push({q,z:z/q.length+(bias||0),c:`rgb(${col.map(v=>Math.min(255,v*(.42+.85*df)+s)|0).join()})`})};
 // রিং: [উচ্চতা, চওড়া, গভীরতা, চৌকো ভাব, সামনে সরা]
 const ring=r=>{const o=[],e=2/r[3];for(let i=0;i<N;i++){const t=i/N*6.28319,c=Math.cos(t),s=Math.sin(t);o.push(tilt(Math.sign(c)*Math.pow(Math.abs(c),e)*r[1],r[0],Math.sign(s)*Math.pow(Math.abs(s),e)*r[2]+(r[4]||0),r[0]))}return o};
 const loft=(R,col,sp,bias)=>{let a=ring(R[0]);for(let j=1;j<R.length;j++){const b=ring(R[j]);for(let i=0;i<N;i++){const k=(i+1)%N;face([a[k],a[i],b[i],b[k]],col,sp,bias)}a=b}return a};
 // গোড়ার ধাতব প্লেট ও স্ক্রু (নড়ে না)
 const plate=(h,r)=>{const o=[];for(let i=0;i<N;i++){const t=i/N*6.28319,c=Math.cos(t),s=Math.sin(t);o.push([Math.sign(c)*Math.pow(Math.abs(c),.45)*r,h,Math.sign(s)*Math.pow(Math.abs(s),.45)*r*.9])}return o};
 g.save();g.lineWidth=1;
 const paint=()=>{F.sort((a,b)=>a.z-b.z);for(const f of F){g.beginPath();f.q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=g.strokeStyle=f.c;g.fill();g.stroke()}F.length=0};
 {const a=plate(-18,108),b=plate(-4,104);for(let i=0;i<N;i++){const k=(i+1)%N;face([a[k],a[i],b[i],b[k]],[92,101,112],90)}paint();face(b.slice().reverse(),[52,58,66],20);paint();
  for(const x of[-84,84])for(const z of[-70,70]){const p=P([x,-3,z]);g.beginPath();g.arc(p[0],p[1],6,0,6.3);g.fillStyle='#c3ccd6';g.fill();g.beginPath();g.moveTo(p[0]-4,p[1]);g.lineTo(p[0]+4,p[1]);g.strokeStyle='#39424d';g.lineWidth=2;g.stroke();g.lineWidth=1}}
 const bel=[[-3,82,74,4]];for(let i=0;i<5;i++){const w=78-i*9.5,h=i*20;bel.push([h+7,w,w*.9,3.6],[h+13,w-2,(w-2)*.9,3.6],[h+19,w-20,(w-20)*.9,3])}
 loft(bel,[38,40,46],70);paint();
 loft([[98,31,31,2],[103,34,34,2],[114,34,34,2],[118,27,27,2]],[190,198,208],190);
 loft([[118,23,23,2],[150,20,21,2],[182,23,24,2,2]],[58,63,72],140);paint();
 const top=loft([[178,27,28,2.4,2],[192,33,33,2.4,4],[222,30,31,2.6,3],[246,37,35,3,6],[268,45,39,3,9],[290,44,37,2.8,9],[304,35,29,2.4,7],[312,18,15,2,5]],[34,37,44],120);
 face(top.slice().reverse(),[40,44,52],60);paint();
 // বোতাম: লাল, হলুদ ও দুটি কালো, মাঝে রোলার
 const knob=(x,h,r,col,lift)=>{const z=h>255?48:42,mk=(rr,dz)=>{const o=[];for(let i=0;i<14;i++){const t=i/14*6.28319;o.push(tilt(x+Math.cos(t)*rr,h+Math.sin(t)*rr,z+dz,h))}return o};const a=mk(r*1.25,-5),b=mk(r,lift),c=mk(r*.6,lift+3);for(let i=0;i<14;i++){const k=(i+1)%14;face([a[i],a[k],b[k],b[i]],[20,22,26],60);face([b[i],b[k],c[k],c[i]],col,150)}face(c,col,150);paint()};
 knob(-19,286,11,[196,42,34],5);knob(19,286,11,[240,176,8],5);knob(-24,262,8,[92,100,112],4);knob(24,262,8,[92,100,112],4);
 {const z=49;for(let i=0;i<8;i++){const h=240+i*3.6,w=11;face([tilt(-w,h,z,h),tilt(w,h,z,h),tilt(w,h+2.8,z+2,h),tilt(-w,h+2.8,z+2,h)],i%2?[150,160,172]:[70,77,88],100)}paint()}
 g.restore()}
const JD={size:1,dz:1,curve:1.2,diag:'auto',vib:true,lx:false,ly:false,rx:false,ry:false},JO={...JD};try{Object.assign(JO,JSON.parse(localStorage.getItem('exc_joy')))}catch(e){}
function joy(el,cb){const img=el.querySelector('.stk'),k=document.createElement('canvas'),g=k.getContext('2d');let id=null,r,tx=0,ty=0,cx=0,cy=0,raf=0;
 k.className='stk';k.width=420;k.height=460;g.translate(0,40);img.replaceWith(k);
 // রাবারের গোড়া (BOT) সবসময় আটকে থাকে, যত উপরে তত বেশি বাঁকে
 const BOT=339,draw=()=>{g.clearRect(0,-40,420,460);if(document.body.classList.contains('stick3d'))return stick3d(g,cx,cy);const sy=1+cy*(cy>0?.1:.18);
  for(let y=0;y<420;y+=2){const h=Math.max(0,BOT-y),w=h<60?h*h/120:h-30;g.drawImage(img,0,y,420,3,cx*w*.34,h?BOT-h*sy:y,420,h?3*sy+.5:3)}};
 el.redraw=draw;img.decode().then(draw,()=>{img.onload=draw});
 const anim=()=>{cx+=(tx-cx)*.35;cy+=(ty-cy)*.35;if(Math.abs(tx-cx)+Math.abs(ty-cy)<.005){cx=tx;cy=ty;raf=0}else raf=requestAnimationFrame(anim);draw()};
 const knob=el.querySelector('.knob'),c=v=>{const st=Math.min(.7,(document.body.classList.contains('round')?.18:.35)*JO.dz);return Math.pow(clamp((v-st)/(.95-st),0,1),JO.curve)};
 const set=(x,y)=>{const ax=Math.abs(x),ay=Math.abs(y),hi=Math.max(ax,ay),lo=Math.min(ax,ay),m=Math.hypot(x,y),dom=ax>=ay?'x':'y';let ox=0,oy=0;
  // কোনো আটকে রাখা নেই: আঙুল এই মুহূর্তে যে অংশে, শুধু সেটাই চলে
  knob.style.transform=`translate(${x*65}%,${-y*65}%)`;
  if(m>=Math.min(.8,(document.body.classList.contains('round')?.22:.45)*JO.dz)){if(JO.diag!=='one'&&lo/hi>(JO.diag==='both'?.3:.75)){ox=Math.sign(x)*c(JO.diag==='both'?ax:m);oy=Math.sign(y)*c(JO.diag==='both'?ay:m)}else if(dom=='x')ox=Math.sign(x)*c(ax);else oy=Math.sign(y)*c(ay)}
  tx=ox;ty=oy;if(!raf)raf=requestAnimationFrame(anim);const k=el.id==='jl'?'l':'r';cb(JO[k+'x']?-ox:ox,JO[k+'y']?-oy:oy)};
 const rel=e=>[(e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2)];
 const mv=e=>{const p=rel(e);let x=p[0],y=p[1];const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}set(x,-y)};
 el.addEventListener('pointerdown',e=>{knob.style.transition='none';id=e.pointerId;el.setPointerCapture(id);r=el.getBoundingClientRect();if(!engine)toast();if(JO.vib&&navigator.vibrate)try{navigator.vibrate(15)}catch(_){}mv(e);startAudio()});
 el.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
 const up=e=>{if(e.pointerId===id){id=null;knob.style.transition='transform .15s ease-out';set(0,0)}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
function lever(el,cb){const k=el.querySelector('i');let id=null,r;
 const set=y=>{k.style.transform=`translateY(${-y*68}%)`;cb(Math.abs(y)<.18?0:Math.sign(y)*Math.pow((Math.abs(y)-.18)/.82,1.3))};
 const mv=e=>set(clamp(-(e.clientY-r.top-r.height/2)/(r.height/2.5),-1,1));
 el.addEventListener('pointerdown',e=>{k.style.transition='none';id=e.pointerId;el.setPointerCapture(id);r=el.getBoundingClientRect();mv(e);startAudio()});
 el.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
 const up=e=>{if(e.pointerId===id){id=null;k.style.transition='transform .18s cubic-bezier(.2,.9,.3,1)';set(0)}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
joy($('jl'),(x,y)=>{I.swing=x;if(sae)I.boom=-y;else I.arm=y});joy($('jr'),(x,y)=>{I.bucket=x;if(sae)I.arm=y;else I.boom=-y});
let hornN=null;
function horn(on){$('horn').classList.toggle('on',on);if(!on){if(hornN){const{g,os}=hornN;g.gain.setTargetAtTime(0,ac.currentTime,.04);os.forEach(o=>o.stop(ac.currentTime+.3));hornN=null}return}
 startAudio();if(!ac||muted||hornN||!vol)return;const g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=2200;g.gain.value=0;g.gain.setTargetAtTime(.22*vol,ac.currentTime,.015);f.connect(g);g.connect(ac.destination);
 hornN={g,os:[349,440].map(h=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=h;o.connect(f);o.start();return o})}}
{const h=$('horn');h.addEventListener('pointerdown',e=>{e.preventDefault();h.setPointerCapture(e.pointerId);horn(true)});for(const n of['pointerup','pointercancel','lostpointercapture'])h.addEventListener(n,()=>horn(false));h.oncontextmenu=e=>e.preventDefault();
 addEventListener('keydown',e=>{if(e.code=='KeyH'&&!e.repeat)horn(true)});addEventListener('keyup',e=>{if(e.code=='KeyH')horn(false)});addEventListener('blur',()=>horn(false))}
lever($('lL'),y=>I.tl=y);lever($('lR'),y=>I.tr=y);
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(/^Digit[1-5]$/.test(e.code))choose(+e.code[5]-1);startAudio();if(e.code.startsWith('Arrow'))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);
const kk=c=>keys[c]?1:0;
function readKeys(){K.swing=kk('ArrowRight')-kk('ArrowLeft');K.arm=kk('ArrowUp')-kk('ArrowDown');K.boom=kk('KeyI')-kk('KeyK');K.bucket=kk('KeyL')-kk('KeyJ');
 const f=kk('KeyW')-kk('KeyS'),t=kk('KeyD')-kk('KeyA');K.tl=clamp(f+t*.8,-1,1);K.tr=clamp(f-t*.8,-1,1)}
// cameras
const orbit=new T.OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.dampingFactor=.08;orbit.maxPolarAngle=1.52;orbit.minDistance=4;orbit.maxDistance=70;orbit.enablePan=false;
const seat={z:0,y:0,tz:0,ty:0},seatF=new V3(),seatU=new V3(),seatV=new V3(),CAB=[{e:[1.17,2.92,.62],y:0,p:-.03,f:78},{e:[1.42,3.22,.26],y:.1,p:-.2,f:68},null,null,null];
const names=[['🪟','ককপিট ক্যামেরা'],['👷','অপারেটর ভিউ'],['🚜','জেনারেল ক্যামেরা'],['🔍','ডিটেইল ক্যামেরা'],['🖥️','মনিটর ক্যামেরা']];
const CIC=['<path d="M4 4h16v13H4zM4 12h16M9 21h6M12 17v4"/>', '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4.500 4-6 7-6s6 1.500 7 6"/>', '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>', '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5M8 10.500h5M10.500 8v5"/>', '<path d="M3 4h18v12H3zM8 20h8M12 16v4M7 12l3-3 2 2 5-4"/>'];
let cm=0,lookY=0,lookP=0,lastH=0,eyeL=[],drag=null,lookLocked=false;
$('lb').onclick=()=>{lookLocked=!lookLocked;$('lb').classList.toggle('on',lookLocked);$('lb').style.background=lookLocked?'linear-gradient(145deg,#f5b301,#9a6500)':'';$('lb').title=lookLocked?'ক্যাবিন ভিউ আনলক':'ক্যাবিন ভিউ লক';drag=null;toast(lookLocked?'ক্যাবিনের চারদিক দেখা লক':'ক্যাবিনের চারদিক দেখা আনলক')};
 names.forEach((n,i)=>{const b=document.createElement('button');b.innerHTML='<svg viewBox="0 0 24 24">'+CIC[i]+'</svg><span>'+n[1]+'</span><em></em>';b.onclick=()=>choose(i);$('cams').appendChild(b)});
function computeEyes(){eyeL=CAB.map(c=>c?B.Swing.worldToLocal(new V3(...c.e)):null);const o=B.Swing.worldToLocal(new V3());seatF.copy(B.Swing.worldToLocal(new V3(0,0,1))).sub(o);seatU.copy(B.Swing.worldToLocal(new V3(0,1,0))).sub(o)}
function follow(){return cm==3&&B.Bucket?wp(B.Bucket):new V3(S.x,2.4,S.z)}
function setCam(i){cm=i;[...$('cams').children].forEach((b,j)=>b.classList.toggle('on',j==i));document.body.classList.toggle('mon',i==4);
 const c=CAB[i];orbit.enabled=!c&&i!=4;camera.fov=c?c.f:i==4?50:55;camera.updateProjectionMatrix();
 if(c){lookY=c.y;lookP=c.p;return}if(i==4)return;
 const t=follow(),r=(x,y,z)=>new V3(x,y,z).applyAxisAngle(Yv,S.h).add(t);
 orbit.minDistance=i==3?3:6;camera.position.copy(i==2?r(0,6.5,-17):r(6,2.4,4.5));orbit.target.copy(t);orbit.update()}
function fullscreen(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||document.fullscreenElement||document.webkitFullscreenElement)return;
 try{const p=f.call(d);p&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
function choose(i){document.body.classList.add('play');$('cams').classList.remove('open');setCam(i);startAudio()}
$('cb').onclick=()=>{$('set').classList.remove('open');$('cams').classList.toggle('open')};
function setPage(p){const st=$('set');st.dataset.page=p;$('settitle').textContent=p==='trk'?'ট্রাক সেটিংস':p==='exc'?'Excavator সেটিং':'';st.scrollTop=0;if(p==='trk'&&window.TKSET){try{TKSET.open()}catch(e){console.error(e)}}}
window.openSettings=function(p){$('cams').classList.remove('open');const st=$('set'),o=!st.classList.contains('open');st.classList.toggle('open',o);if(o)setPage(p||'home')};
$('sb').onclick=()=>window.openSettings('home');
$('goTrk').onclick=()=>setPage('trk');$('goExc').onclick=()=>setPage('exc');$('backHome').onclick=()=>setPage('home');
// real monitor, gate, lamps, soil
let mode=1,sens=1,lookS=1,vol=1,muted=false,engine=false,lightOn=false,page='home',scr,scrT=0,gateOpen=false,leaf,load=0,fr=0,fi=0,scL,scN,fill,TIP,MOUTH;const MS=[.45,1,1.7];
const sc=document.createElement('canvas');sc.width=512;sc.height=442;const sx=sc.getContext('2d'),stex=new T.CanvasTexture(sc);stex.encoding=T.sRGBEncoding;
const SN=new V3(.37,.34,-.865).normalize(),SC=new V3(.815,2.39,1.665);
const rt=(w,h)=>{const r=new T.WebGLRenderTarget(w,h);r.texture.encoding=T.sRGBEncoding;return r},comp=rt(768,663),feeds=[0,1,2,3,4,5].map(()=>rt(256,124)),cs=new T.Scene(),oc=new T.OrthographicCamera(0,512,442,0,-1,1),fc=new T.PerspectiveCamera(75,2.07,.3,500);
function quad(x,y,w,h,map,z){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,fog:false,depthTest:false}));m.position.set(x+w/2,442-y-h/2,z);m.renderOrder=z*10;cs.add(m);return m}
quad(0,0,512,442,stex,0);const fq=feeds.map(r=>quad(0,0,1,1,r.texture,.5));
const VIEWS=[['সামনে',[0,4.4,2.4],[0,0,8]],['পেছনে',[0,4,-3.8],[0,0,-9]],['বাঁয়ে',[2.4,4,0],[8,0,1]],['ডানে',[-2.4,4,0],[-8,0,1]]];let vp,act=[0];
const CN=['বালতি ৩ডি',...VIEWS.map(v=>v[0]),'বালতি পজিশন','বালতি ক্যাম'];
act=[0,1,2,3,4,5];try{const a=JSON.parse(localStorage.getItem('exc_moncams2'));if(Array.isArray(a))act=[0,...a.filter(i=>i>0&&i<6)]}catch(e){}
function camAim(id){const up=new V3(0,1,0);if(id>0&&id<5){const v=vp[id-1];fc.position.copy(B.Swing.localToWorld(v[0].clone()));fc.lookAt(B.Swing.localToWorld(v[1].clone()));return}
 const tip=B.Bucket.localToWorld(TIP.clone()),mid=B.Bucket.localToWorld(TIP.clone().multiplyScalar(.7)),base=B.Swing.getWorldPosition(new V3()),f=new V3(tip.x-base.x,0,tip.z-base.z).normalize(),side=new V3().crossVectors(up,f).normalize(),g=hAt(tip.x,tip.z);
 if(id==7){const c=B.Swing.getWorldPosition(new V3());fc.position.set(c.x+11,c.y+3,c.z+4);fc.lookAt(c.x,c.y,c.z+2);return}
  let at;if(id==6){fc.position.copy(mid).addScaledVector(up,1.15).addScaledVector(side,1.25).addScaledVector(f,-.65);fc.position.y=Math.max(fc.position.y,hAt(fc.position.x,fc.position.z)+.4);at=mid.clone();at.y=mid.y-Math.min(1.2,Math.max(0,mid.y-g)*.5);fc.lookAt(at);return}
  if(id==0){at=mid.clone();at.y=(mid.y+g)/2;const d=1+Math.max(0,mid.y-g)*.22;fc.position.copy(at).addScaledVector(side,3.2*d).addScaledVector(f,-1.2*d).addScaledVector(up,2.6*d)}
 else{at=mid;fc.position.copy(mid).addScaledVector(f,-1.3).addScaledVector(side,.5).addScaledVector(up,1.7)}
 fc.position.y=Math.max(fc.position.y,hAt(fc.position.x,fc.position.z)+.5);fc.lookAt(at)}
const setMode=m=>()=>mode=m,go=p=>()=>page=p;
let sae=false,cam=6,sig='',fuel=78,temp=40,keyG,keyRot,keyRing,ka=0,kv=0,eWas=false,shake=0;
const CAMS=[6,0,1,2,3,4,5],nextCam=d=>{const L=CAMS.filter(i=>i==6||act.includes(i));return cam=L[(L.indexOf(cam)+d+L.length)%L.length]};
const view=()=>page=='home'?[cam,7]:page=='cam'?[cam]:[];
const rects=()=>page=='home'?[[12,48,242,194],[12,250,242,104]]:[[12,46,436,276]];
function layoutCams(){rects().forEach(([x,y,w,h],i)=>{fq[i].scale.set(w,h,1);fq[i].position.set(x+w/2,442-y-h/2,.5);feeds[i].setSize(w,h)})}
function setSae(v){if(v===sae)return;sae=v;I.arm=I.boom=0;for(const c of['.u','.d']){const a=$('jl').querySelector(c),b=$('jr').querySelector(c),h=a.innerHTML,t=a.title;a.innerHTML=b.innerHTML;a.title=b.title;b.innerHTML=h;b.title=t}try{localStorage.setItem('exc_mode',v?'sae':'iso')}catch(e){}if($('cmt').textContent)showMode()}
const showMode=()=>{document.querySelectorAll('[data-cm]').forEach(b=>b.classList.toggle('on',(b.dataset.cm==='sae')===sae));
 $('cmt').textContent='বাম স্টিক: ডানে-বামে সুইং, ওপরে-নিচে '+(sae?'বড় বুম (ওপরে ঠেললে নামে, নিচে টানলে ওঠে)':'ছোট হাতল (ওপরে ঠেললে দূরে, নিচে টানলে কাছে)')+'\nডান স্টিক: বামে বালতি লোড, ডানে আনলোড, ওপরে-নিচে '+(sae?'ছোট হাতল (ওপরে ঠেললে দূরে, নিচে টানলে কাছে)':'বড় বুম (ওপরে ঠেললে নামে, নিচে টানলে ওঠে)')};
{let m=null;try{m=localStorage.getItem('exc_mode')}catch(e){}setSae(m!=='iso');showMode()}
document.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>setSae(b.dataset.cm==='sae'));
function click(big){startAudio();if(!ac||muted)return;const n=ac.sampleRate*(big?.09:.035)|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=((Math.random()*2-1)*.5+Math.sin(i*(big?.04:.22)))*Math.exp(-i/(n*.18));const q=ac.createBufferSource(),g=ac.createGain();q.buffer=b;g.gain.value=.35*vol;q.connect(g);g.connect(ac.destination);q.start()}
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))click()},true);
function power(){click(true);engine=!engine;page='home';startAudio();drawScr()}

// CAT touchscreen UI replacement: old screen controls are fully replaced.
function buttons(){
 const hon=()=>{horn(true);setTimeout(()=>horn(false),600)};
 if(!engine)return [[176,280,160,76,'POWER',power,0]];
 if(page==='set')return [
  // Settings mode selectors: touch the radio control or its row.
  [55,127,330,46,'SLOW',setMode(0),mode===0],
  [55,175,330,46,'NORMAL',setMode(1),mode===1],
  [55,223,330,46,'FAST',setMode(2),mode===2],
  [72,318,80,38,'SAE',()=>setSae(true),sae],
  [304,318,80,38,'ISO',()=>setSae(false),!sae],
  // Raised right-side physical controls shown in the reference.
  [431,48,70,62,'HORN',hon,0],
  [431,117,70,62,'TASK',go('mach'),0],
  [431,186,70,62,'ARM',()=>{page='mach'},0],
  [431,255,70,62,'LIGHTS',toggleLight,lightOn],
  [431,324,70,62,'GEAR',go('set'),1],
  // Bottom hardware keys.
  [112,378,84,48,'TASK',go('mach'),0],
  [217,378,84,48,'MODE',go('set'),1],
  [322,378,84,48,'LIGHTS',toggleLight,lightOn]
 ];
 return [
  [431,48,70,62,'UP',()=>{mode=Math.min(2,mode+1)},0],
  [431,118,70,62,'DOWN',()=>{mode=Math.max(0,mode-1)},0],
  [431,188,70,62,'BACK',go('home'),0],
  [431,258,70,62,'OK',()=>page=page==='cam'?'home':'cam',0],
  [15,362,82,67,'HOME',go('home'),page==='home'],
  [111,362,82,67,'MENU',go('mach'),page==='mach'],
  [207,362,82,67,'SETTINGS',go('set'),page==='set'],
  [303,362,82,67,'WARNING',go('diag'),page==='diag'],
  [399,362,82,67,'CAMERA',go('cam'),page==='cam']
 ];
}
function drawScr(){
 const c=sx;c.clearRect(0,0,512,442);c.fillStyle='#070b10';c.fillRect(0,0,512,442);
 const gr=(y,h,a)=>{let g=c.createLinearGradient(0,y,0,y+h);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g};
 const box=(x,y,w,h,col,stroke='#58636e',r=8)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}};
 const text=(t,x,y,z,col='#fff',wt=600)=>{c.font=wt+' '+z+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)};
 const key=(x,y,w,h,col,shape='rect')=>{c.save();c.shadowColor='#000';c.shadowBlur=7;c.shadowOffsetY=3;if(shape==='circle'){c.beginPath();c.arc(x+w/2,y+h/2,Math.min(w,h)*.44,0,7);c.fillStyle='#090c10';c.fill();c.strokeStyle='#68737e';c.lineWidth=3;c.stroke();c.beginPath();c.arc(x+w/2,y+h/2,Math.min(w,h)*.36,0,7);c.fillStyle=gr(y,h,['#fff',col,'#15191f']);c.fill()}else{box(x,y+3,w,h,'#05070a','#68737e',7);box(x+4,y+4,w-8,h-11,gr(y,h,['#7a8794',col,'#171d25']),null,6)}c.restore()};
 const ico=(k,x,y,col='#eaf0f6')=>{c.save();c.translate(x,y);c.strokeStyle=col;c.lineWidth=3;c.lineCap=c.lineJoin='round';const p=d=>{c.beginPath();c.stroke(new Path2D(d))};
 if(k==='home')p('M-17 0L0 -15 17 0M-12 -3V16H-3V5H5V16H13V-3');else if(k==='menu')p('M-15 -11H15M-15 0H15M-15 11H15');else if(k==='gear'){p('M0 -17V-11M0 11V17M-17 0H-11M11 0H17M-12 -12L-8 -8M8 8L12 12');c.beginPath();c.arc(0,0,9,0,7);c.stroke()}else if(k==='warn')p('M0 -18L18 15H-18ZM0 -7V4M0 10V11');else if(k==='camera'){c.strokeRect(-17,-10,34,24);c.beginPath();c.arc(0,2,7,0,7);c.stroke()}else if(k==='up')p('M-12 8L0 -9 12 8');else if(k==='down')p('M-12 -8L0 9 12 -8');else if(k==='back')p('M7 -12L-6 0 7 12M-6 0H15');else if(k==='ok')p('M-13 0L-3 10 15 -12');else if(k==='horn')p('M-16 -6H-7L12 -15V15L-7 6H-16');else if(k==='machine')p('M-17 12H16M-13 10V2L-2 -12 8 -7 4 2 16 5 13 12');else if(k==='light')p('M0 -17V-12M0 12V17M-17 0H-12M12 0H17M-12 -12L-8 -8M8 8L12 12');c.restore()};
 c.fillStyle=gr(0,42,['#25313e','#080d13']);c.fillRect(0,0,512,42);text('10:32 AM',66,21,17);ico('gear',256,21);text('2487.6 h',338,21,17);for(let i=0;i<4;i++){c.fillStyle='#eaf0f6';c.fillRect(465+i*8,30-(i+1)*5,5,(i+1)*5)}
 if(!engine){text('CAT',256,135,54,'#f5c414',800);text('EXCAVATOR CONTROL',256,195,21);text('চাবি ঘুরিয়ে ইঞ্জিন চালু করুন',256,239,16,'#b9c5d1');key(176,280,160,76,'#c52229');text('POWER',256,318,23)}
 else if(page==='set'){
  box(8,7,496,428,'#15191e','#89939c',18);box(17,16,478,410,'#22262b','#080b0e',12);text('EXCAVATOR CONTROL PANEL',250,34,17,'#f4f6f8',800);c.fillStyle='#f5d02f';c.fillRect(52,55,360,3);text('SETTINGS',250,91,34);c.fillRect(52,115,360,3);
  [['🐌','SLOW',0],['🐢','NORMAL',1],['🐇','FAST',2]].forEach(([em,t,n],i)=>{let y=150+i*48;text(em,90,y,37);text(t,218,y,22);c.beginPath();c.arc(370,y,16,0,7);c.lineWidth=4;c.strokeStyle=mode===n?'#fff':'#e1262e';c.stroke();if(mode===n){c.beginPath();c.arc(370,y,8,0,7);c.fillStyle='#fff';c.fill()}});
  c.fillStyle='#f5d02f';c.fillRect(52,278,360,3);text('CONTROL MODE',230,299,19);[['SAE',sae,112],['ISO',!sae,344]].forEach(([t,on,x])=>{c.beginPath();c.arc(x,337,17,0,7);c.lineWidth=4;c.strokeStyle=on?'#fff':'#e1262e';c.stroke();if(on){c.beginPath();c.arc(x,337,8,0,7);c.fillStyle='#fff';c.fill()}text(t,x+(t==='SAE'?44:-44),337,20,'#fff',800)});
  [['horn','#ed1c24','circle'],['machine','#00cce8','diamond'],['machine','#9024e8','diamond'],['light','#ffd21c','diamond'],['gear','#f28b16','diamond']].forEach(([ic,col,shape],i)=>{let y=48+i*69;if(shape==='circle'){key(431,y,70,62,col,'circle');ico(ic,466,y+30,'#12171d')}else{c.save();c.translate(466,y+31);c.rotate(Math.PI/4);c.shadowColor='#000';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle='#07090c';c.fillRect(-23,-23,46,46);c.fillStyle=gr(y,62,[col,'#171c22']);c.fillRect(-18,-18,36,36);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.strokeRect(-18,-18,36,36);c.restore();ico(ic,466,y+31,'#111820')}});
  [['TASK','#39e34f'],['MODE','#f0809d'],['LIGHTS','#ffd21c']].forEach(([t,col],i)=>{let x=112+i*105;key(x,378,84,46,col);text(t,x+42,402,14,'#111820',800)});
 }else if(page==='home'){
  box(8,48,244,198,'#0b1118','#718293');box(8,253,244,99,'#101923','#718293');text('LIVE CAMERA',130,60,11,'#cbd5df');text('MACHINE VIEW',130,265,11,'#cbd5df');
  const gauge=(x,y,v,val,label,col)=>{c.beginPath();c.arc(x,y,39,Math.PI,Math.PI*2);c.lineWidth=11;c.strokeStyle='#26313c';c.stroke();c.beginPath();c.arc(x,y,39,Math.PI,Math.PI+Math.PI*clamp(v,0,1));c.strokeStyle=col;c.stroke();text(val,x,y+7,20);text(label,x,y+28,10,'#b4c0cc')};
  const act=Math.abs(sm.swing)+Math.abs(sm.boom)+Math.abs(sm.arm)+Math.abs(sm.bucket),mpa=engine?5+Math.min(1,act)*29.5:0;gauge(330,116,fuel/100,Math.round(fuel)+'%','FUEL','#28d84d');gauge(330,276,temp/120,Math.round(temp)+'°C','COOLANT','#e33b35');gauge(432,276,mpa/40,mpa.toFixed(1)+' MPa','HYDRAULIC','#27c7e8');
  [['home','#f5c414'],['menu','#a8c6df'],['gear','#a8c6df'],['warn','#f5c414'],['camera','#a8c6df']].forEach(([ic,col],i)=>{let x=15+i*96;key(x,362,82,67,ic==='home'?'#dba900':'#202b38');ico(ic,x+41,395,col)});
 }else{
  box(12,52,488,310,'#111820','#586674',12);text(page==='cam'?'CAMERA VIEW':page==='mach'?'MACHINE STATUS':'MACHINE WARNING',256,85,25,'#f4c414',800);
  if(page==='cam'){text(CN[cam],256,180,25);text('‹     CAMERA ANGLE     ›',256,250,17,'#d5dee7')}
  else {const rows=page==='mach'?[['গতি',bn(Math.abs(S.v*3.6).toFixed(1))+' কিমি/ঘ'],['বালতিতে মাটি',bn(Math.round(load/1.2*100))+'%'],['ঘোরা',bn(Math.round(J.swing*57.3)%360)+'°'],['বুম',bn(Math.round(J.boom*57.3))+'°']]:[['ইঞ্জিন','চালু'],['তাপমাত্রা',temp>100?'বেশি':'স্বাভাবিক'],['জ্বালানি',fuel<15?'কম':'স্বাভাবিক'],['গেট',gateOpen?'খোলা':'বন্ধ']];rows.forEach((r,i)=>{box(35,112+i*58,442,48,'#202a35','#43505e');text(r[0],150,136+i*58,18);text(r[1],360,136+i*58,18,'#3df58a')})}
 }
 if(page!=='set')[['up'],['down'],['back'],['ok']].forEach(([ic],i)=>{let y=48+i*70;key(431,y,70,62,'#25313e');ico(ic,466,y+30)});
 c.fillStyle='rgba(255,255,255,.025)';for(let y=0;y<442;y+=4)c.fillRect(0,y,512,1);
 stex.needsUpdate=true;fq.forEach((q,i)=>q.visible=engine&&page==='home'&&i<view().length);
}


function buildHousing(mid,R,U,N){const w=scr.userData.w,h=scr.userData.h,G=new T.Group();G.position.copy(mid);G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R,U,N));
 const M=(c,me,ro)=>new T.MeshStandardMaterial({color:c,metalness:me,roughness:ro}),dark=M(0x15181d,.3,.55),yel=M(0xffc414,.2,.5),chr=M(0xd8dde3,.9,.25),blk=M(0x08090b,.1,.6);
 const add=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},B3=(a,b,c)=>new T.BoxGeometry(a,b,c),t=w*.06;
 const rr=(p,x,y,W,H,r)=>{p.moveTo(x+r,y);p.lineTo(x+W-r,y);p.quadraticCurveTo(x+W,y,x+W,y+r);p.lineTo(x+W,y+H-r);p.quadraticCurveTo(x+W,y+H,x+W-r,y+H);p.lineTo(x+r,y+H);p.quadraticCurveTo(x,y+H,x,y+H-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p};
 const sh=rr(new T.Shape(),-w/2-t,-h/2-2*t,w+2*t,h+3*t,t*1.7);sh.holes.push(rr(new T.Path(),-w/2,-h/2,w,h,t*.9));
 add(G,new T.ExtrudeGeometry(sh,{depth:t*.6,bevelEnabled:true,bevelSize:t*.18,bevelThickness:t*.22,bevelSegments:5,curveSegments:16}),dark,0,0,0);
 for(const sd of[-1,1])add(G,B3(t*.2,h*.36,t*.08),yel,sd*(w/2+t*.62),h*.15,t*.85);
   keyG=new T.Group();keyG.position.set(-w/2+t*.8,-h/2-t,t*.95+w*.045);keyG.rotation.set(.2,-.62,0);G.add(keyG);const u=w*.05;
  const tex=(W,H,f)=>{const c=document.createElement('canvas');c.width=W;c.height=H;f(c.getContext('2d'),W,H);const q=new T.CanvasTexture(c);q.encoding=T.sRGBEncoding;q.anisotropy=8;return q};
  const plate=tex(256,256,(g,W)=>{g.fillStyle='#0b0d10';g.fillRect(0,0,W,W);g.translate(128,128);g.textAlign='center';g.textBaseline='middle';
   [['OFF',0],['ON',60],['START',112]].forEach(([s,a])=>{const r=a*Math.PI/180;g.save();g.rotate(r);g.fillStyle=a==60?'#ffc414':'#e8edf2';g.fillRect(-3,-114,6,24);g.font='700 24px sans-serif';g.translate(0,-72);g.rotate(-r);g.fillText(s,0,0);g.restore()});
   g.strokeStyle='#8b95a1';g.lineWidth=3;g.beginPath();g.arc(0,0,44,0,6.3);g.stroke()});
  const tagTex=(W,H)=>tex(W,H,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2d333b');gr.addColorStop(1,'#0e1115');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#ffc414';g.fillRect(0,H*.04,W,H*.06);g.fillRect(0,H*.9,W,H*.06);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='800 '+Math.round(H*.3)+'px Arial,sans-serif';g.shadowColor='#ffc414';g.shadowBlur=H*.05;g.fillText('NYZ',W/2,H*.52);g.shadowBlur=0;g.fillStyle='#ffc414';g.font='700 '+Math.round(H*.075)+'px Arial,sans-serif';g.fillText('EXCAVATOR',W/2,H*.78)});
  const tag=(wd,ht,r,dep,par,x,y,z,top)=>{const q=tagTex(256,Math.round(256*ht/wd));q.repeat.set(1/wd,1/ht);q.offset.set(.5,.5);
   const sh2=rr(new T.Shape(),-wd/2,-ht/2,wd,ht,r),hole=new T.Path();hole.absarc(0,top?ht/2-r*.9:-ht/2+r*.9,r*.36,0,6.29,true);sh2.holes.push(hole);
   return add(par,new T.ExtrudeGeometry(sh2,{depth:dep,bevelEnabled:true,bevelSize:dep*.18,bevelThickness:dep*.22,bevelSegments:4,curveSegments:16}),[new T.MeshStandardMaterial({map:q,roughness:.45,metalness:.05}),M(0x0a0b0d,.1,.5)],x,y,z)};
  add(keyG,new T.CylinderGeometry(u*1.9,u*2.05,u*1.6,48),dark,0,0,-u*.75).rotation.x=Math.PI/2;
  add(keyG,new T.CylinderGeometry(u*1.75,u*1.85,u*.5,48),dark,0,0,u*.1).rotation.x=Math.PI/2;
  add(keyG,new T.TorusGeometry(u*1.55,u*.17,16,48),chr,0,0,u*.38);
  add(keyG,new T.CircleGeometry(u*1.5,48),new T.MeshStandardMaterial({map:plate,roughness:.5,metalness:.2}),0,0,u*.37);
  add(keyG,new T.CylinderGeometry(u*.8,u*.88,u*.3,32),chr,0,0,u*.5).rotation.x=Math.PI/2;
  add(keyG,B3(u*.2,u*.7,u*.08),blk,0,0,u*.66);
  keyRot=new T.Group();keyRot.position.z=u*.62;keyG.add(keyRot);const nick=M(0xc9ced4,.95,.28),plastic=M(0x14161a,.15,.38);
  // চ্যাপ্টা অংশের আকৃতি: আকৃতির x = চাবির লম্বা দিক, y = চওড়া দিক
  const flat2=(sh,th,m,bev)=>{const q=new T.ExtrudeGeometry(sh,{depth:th,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:3,curveSegments:20});q.translate(0,0,-th/2);return add(keyRot,q,m,0,0,0).rotation.y=-Math.PI/2};
  const bl=new T.Shape();bl.moveTo(0,u*.36);bl.lineTo(u*1.3,u*.36);bl.lineTo(u*1.3,-u*.36);
  [[1.08,-.36],[.96,-.2],[.82,-.38],[.68,-.16],[.55,-.34],[.4,-.14],[.26,-.32],[.1,-.2],[0,-.05]].forEach(p=>bl.lineTo(u*p[0],u*p[1]));flat2(bl,u*.14,nick,u*.025);
  add(keyRot,B3(u*.17,u*.07,u*1.15),blk,0,u*.08,u*.62);
  add(keyRot,B3(u*.34,u*1.05,u*.22),chr,0,0,u*1.34);
  const bow=new T.Shape(),p=(a,b)=>[u*a,u*b];
  bow.moveTo(...p(1.45,.55));bow.bezierCurveTo(...p(1.75,.6),...p(1.7,1.12),...p(2.25,1.12));bow.bezierCurveTo(...p(3.05,1.12),...p(3.4,.75),...p(3.4,0));
  bow.bezierCurveTo(...p(3.4,-.75),...p(3.05,-1.12),...p(2.25,-1.12));bow.bezierCurveTo(...p(1.7,-1.12),...p(1.75,-.6),...p(1.45,-.55));bow.lineTo(...p(1.45,.55));
  const eye=new T.Path();eye.absarc(u*3,0,u*.22,0,6.29,true);bow.holes.push(eye);flat2(bow,u*.3,plastic,u*.09);
  const logo=tex(256,192,(g,W,H)=>{g.fillStyle='#ffc414';g.beginPath();g.ellipse(W/2,H/2,W*.47,H*.46,0,0,6.3);g.fill();g.lineWidth=8;g.strokeStyle='#e8edf2';g.stroke();g.fillStyle='#111';g.textAlign='center';g.textBaseline='middle';g.font='800 92px Arial,sans-serif';g.fillText('NYZ',W/2,H/2+4)});
  for(const s of[1,-1])add(keyRot,new T.PlaneGeometry(u*1.15,u*.86),new T.MeshStandardMaterial({map:logo,transparent:true,roughness:.35,metalness:.3}),s*u*.255,0,u*2.2).rotation.y=s*Math.PI/2;
  keyRing=new T.Group();keyRing.position.set(0,0,u*3);keyRot.add(keyRing);
  add(keyRing,new T.TorusGeometry(u*.55,u*.07,12,36),chr,0,-u*.5,0).rotation.y=.9;
  add(keyRing,new T.TorusGeometry(u*.4,u*.065,12,28),chr,0,-u*1.3,0).rotation.y=-.5;
  // রিং-এ ঝোলানো বাড়তি চাবি
  const sp=new T.Group();sp.position.set(u*.35,-u*.9,-u*.1);sp.rotation.z=.42;keyRing.add(sp);
  add(sp,new T.TorusGeometry(u*.33,u*.14,10,24),nick,0,-u*.35,0);add(sp,B3(u*.24,u*1.3,u*.08),nick,0,-u*1.3,0);
  for(let i=0;i<3;i++)add(sp,B3(u*.16,u*.14,u*.08),nick,u*.17,-u*(1.3+i*.25),0);
  tag(u*1.7,u*2.4,u*.45,u*.3,keyRing,0,-u*2.95,-u*.15,true);
scene.add(G);B.Swing.attach(G)}
let kt=performance.now();
function animKey(){const n=performance.now(),dt=Math.min(.05,(n-kt)/1000);kt=n;if(!keyG)return;if(engine!==eWas){eWas=engine;kv+=engine?5:-3;shake=engine?1.6:0}shake=Math.max(0,shake-dt);
 keyRot.rotation.z+=((engine?-1.05:0)-keyRot.rotation.z)*Math.min(1,dt*12);
 kv+=(-40*ka-2.2*kv)*dt+(engine?(Math.random()-.5)*(.25+shake*3+Math.abs(sm.tl)+Math.abs(sm.tr)):0);ka+=kv*dt;keyRing.rotation.z=ka-keyRot.rotation.z;
 if(engine){fuel=Math.max(5,fuel-dt*.02);temp+=(92-temp)*dt*.05}else temp+=(40-temp)*dt*.02}
function screenPass(){animKey();const list=view();if(fr++%3==0&&engine&&list.length&&(cm==4||CAB[cm])){const k=fi++%list.length,[,,w,h]=rects()[k];fc.aspect=w/h;fc.fov=list[k]==0||list[k]>4?55:75;fc.updateProjectionMatrix();camAim(list[k]);scr.visible=false;renderer.setRenderTarget(feeds[k]);renderer.render(scene,fc);scr.visible=true}
  renderer.setRenderTarget(comp);renderer.render(cs,oc);renderer.setRenderTarget(null)}
function meshes(){const a=[];root.traverse(o=>{if(o.isMesh&&o.geometry.index)a.push(o)});return a}
function pick(o,test){const p=o.geometry.attributes.position,I=o.geometry.index.array,yes=[],no=[],v=[new V3(),new V3(),new V3()];for(let t=0;t<I.length;t+=3){v.forEach((q,k)=>q.fromBufferAttribute(p,I[t+k]).applyMatrix4(o.matrixWorld));(test(v)?yes:no).push(I[t],I[t+1],I[t+2])}return[yes,no]}
let cabUpd=()=>{};
function dressCab(){root.updateMatrixWorld(true);
 const grain=(base,n)=>(x,w)=>{x.fillStyle=base;x.fillRect(0,0,w,w);for(let i=0;i<n;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.045)':'rgba(0,0,0,.22)';const d=.6+Math.random()*.7;x.fillRect(Math.random()*w,Math.random()*w,d,d)}};
 const flat=col=>cv(8,(x,w)=>{x.fillStyle=col;x.fillRect(0,0,w,w)});
 const std=(map,r,m=0)=>new T.MeshStandardMaterial({map,roughness:r,metalness:m,side:T.DoubleSide});
 const seatTex=logo=>cv(1024,(x,w)=>{grain('#2b2c2f',60000)(x,w);
  const line=(d,c,l,dash=[])=>{x.strokeStyle=c;x.lineWidth=l;x.setLineDash(dash);x.stroke(new Path2D(d));x.setLineDash([])};
  for(const d of['M150 0C95 330 95 690 150 1024','M874 0C929 330 929 690 874 1024']){line(d,'#0c0c0e',34);for(const o of[-24,24]){x.save();x.translate(o,0);line(d,'#f2bd16',8,[24,11]);x.restore()}}
  for(const y of[250,780]){const d='M160 '+y+'Q512 '+(y+28)+' 864 '+y;line(d,'#0b0b0d',16);x.save();x.translate(0,-11);line(d,'rgba(255,255,255,.12)',4);x.restore()}
  if(logo){x.fillStyle='#fff';x.font='900 190px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('NYZ',512,470);x.fillStyle='#f2bd16';x.beginPath();x.moveTo(512,515);x.lineTo(612,610);x.lineTo(412,610);x.fill()}});
 const leather=cv(512,grain('#27282b',14000)),rubber=flat('#1d1e20');
 const ribs=cv(256,(x,w)=>{for(let y=0;y<w;y+=32){const g=x.createLinearGradient(0,y,0,y+32);g.addColorStop(0,'#08090a');g.addColorStop(.45,'#3a3c40');g.addColorStop(1,'#101113');x.fillStyle=g;x.fillRect(0,y,w,32)}});
 const M={top:std(seatTex(true),.48),back:std(seatTex(false),.48),side:std(leather,.55),arm:std(leather,.6),grip:std(rubber,.42),boot:std(ribs,.55),rod:std(flat('#a9aeb4'),.32,.75),con:std(flat('#8d9196'),.6,.2)};
 // [কোন অংশ, সর্বনিম্ন x,y,z, সর্বোচ্চ x,y,z] — ক্রম গুরুত্বপূর্ণ
 const Z=[['hide',.81,2.39,1.09,.90,2.49,1.18],['hide',1.43,2.39,1.09,1.52,2.49,1.18],['boot',1.09,1.76,1.55,1.16,1.89,1.77],['boot',1.18,1.76,1.55,1.24,1.89,1.77],
  ['hide',.85,2.48,1.14,.90,2.58,1.20],['hide',1.44,2.48,1.14,1.49,2.58,1.20],['gripR',1.04,2.47,1.49,1.17,2.53,1.54],['gripL',1.17,2.47,1.49,1.30,2.53,1.54],['rodR',1.14,1.76,1.51,1.155,2.50,1.80],['rodL',1.175,1.76,1.51,1.20,2.50,1.80],
  ['arm',.83,2.47,.58,.91,2.53,.90],['arm',1.43,2.47,.58,1.50,2.53,.90],['seat',.91,2.18,.50,1.42,2.90,1.18],
  ['hide',.81,2.385,.935,.905,2.41,1.052],['hide',1.425,2.385,.935,1.522,2.41,1.052],['con',.80,2.09,.70,.92,2.41,1.19],['con',1.42,2.09,.70,1.54,2.41,1.19]];
 const hold=(x,y,z)=>{const h=new T.Group(),p=new T.Group();h.position.set(x,y,z);h.add(p);scene.add(h);h.updateMatrixWorld(true);B.Swing.attach(h);return p};
 const TL={L:hold(1.19,1.82,1.70),R:hold(1.145,1.82,1.70)};
 const a=new V3(),b=new V3(),c=new V3(),n=new V3(),e=new V3();
 meshes().forEach(o=>{if(!/model_0002/.test(o.name+o.parent.name)||!o.geometry.index)return;const p=o.geometry.attributes.position,I=o.geometry.index.array,keep=[],out={};
  for(let t=0;t<I.length;t+=3){const V=[a,b,c].map((v,k)=>v.fromBufferAttribute(p,I[t+k]).applyMatrix4(o.matrixWorld));
   const z=Z.find(z=>V.every(v=>v.x>=z[1]-.006&&v.x<=z[4]+.006&&v.y>=z[2]-.006&&v.y<=z[5]+.006&&v.z>=z[3]-.006&&v.z<=z[6]+.006));
   if(!z){keep.push(I[t],I[t+1],I[t+2]);continue}
   n.subVectors(b,a).cross(e.subVectors(c,a)).normalize();const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
   let k=z[0];if(k==='seat')k=ay>.7&&a.y<2.4&&a.y>2.25?'top':az>.7&&a.z>.6?'back':'side';
   const d=out[k]||(out[k]={p:[],u:[]});
   for(let i=0;i<3;i++){const v=V[i];d.p.push(p.getX(I[t+i]),p.getY(I[t+i]),p.getZ(I[t+i]));
    if(k==='top')d.u.push((1.40-v.x)/.46,(v.z-.72)/.45);else if(k==='back')d.u.push((1.40-v.x)/.46,(v.y-2.39)/.5);
    else if(k==='boot')d.u.push((v.x+v.z)*4,v.y*9);else if(ay>=ax&&ay>=az)d.u.push(v.x*4,v.z*4);else if(ax>=az)d.u.push(v.z*4,v.y*4);else d.u.push(v.x*4,v.y*4)}}
  if(keep.length===I.length)return;o.geometry.setIndex(keep);
  for(const k in out){if(k==='hide')continue;const side=/^(grip|rod)/.test(k)?k.slice(-1):'';const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out[k].p,3));g.setAttribute('uv',new T.Float32BufferAttribute(out[k].u,2));g.computeVertexNormals();
   const m=new T.Mesh(g,M[side?k.slice(0,-1):k]);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.receiveShadow=true;m.frustumCulled=false;o.parent.add(m);m.updateMatrixWorld(true);if(side)TL[side].attach(m)}});
 const l=new T.PointLight(0xfff1de,.45,1.9);l.position.set(1.17,3.1,1.0);scene.add(l);B.Swing.attach(l)
 // বাস্তবসম্মত জয়স্টিক ও বাটন
 const mt=(c,r,m=.1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const blk=mt(0x0b0c0e,.34,.25),rub=mt(0x08090a,.6),met=mt(0x34383e,.35,.85),sil=mt(0x9aa0a8,.3,.9);
 const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o};
 const slab=(w,d,h,r)=>{const s=new T.Shape(),x=w/2,y=d/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:h*.35,bevelSize:h*.35,bevelSegments:3,curveSegments:8});g.rotateX(-Math.PI/2);return g};
 const lathe=pts=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),28);
 const stick=x=>{const root=hold(x,2.40,1.135);add(root,slab(.098,.108,.012,.018),met);
  for(const sx of[-1,1])for(const sz of[-1,1])add(root,new T.CylinderGeometry(.005,.005,.005,12),sil,sx*.04,.018,sz*.045);
  let p=root,y=.018;const seg=[];
  for(let i=0;i<7;i++){const g=new T.Group();g.position.y=y;p.add(g);p=g;y=.012;const w=.084-i*.0075;add(g,slab(w,w,.007,w*.3),rub,0,.002,0);add(g,slab(w*.72,w*.72,.006,w*.2),rub,0,.008,0);seg.push(g)}
  const s=new T.Group();s.position.y=.012;p.add(s);
  add(s,lathe([[0,0],[.022,0],[.022,.01],[.017,.018],[.0145,.045],[.019,.075],[0,.075]]),blk);
  const h=new T.Group();h.position.y=.068;h.rotation.x=.12;s.add(h);
  add(h,lathe([[0,0],[.019,0],[.022,.018],[.027,.048],[.028,.068],[.022,.082],[.01,.088],[0,.089]]),blk).scale.z=.85;
  const f=new T.Group();f.position.set(0,.056,-.022);f.rotation.x=.3;h.add(f);
  add(f,slab(.046,.056,.004,.016),blk).rotation.x=-Math.PI/2;
  for(const [bx,by] of[[-.011,.022],[.011,.022],[-.012,.004],[.012,.004]]){add(f,new T.CylinderGeometry(.0085,.0085,.006,20),sil,bx,by,-.007).rotation.x=Math.PI/2;add(f,new T.CylinderGeometry(.0065,.0065,.009,20),rub,bx,by,-.009).rotation.x=Math.PI/2}
  add(f,new T.BoxGeometry(.022,.022,.005),met,0,-.018,-.005);
  for(let i=0;i<5;i++)add(f,new T.CylinderGeometry(.0035,.0035,.016,10),sil,0,-.026+i*.004,-.008).rotation.z=Math.PI/2;
  return{seg,h,x:0,y:0}};
 const SL=stick(1.475),SR=stick(.855);
 const anc=(p,x,y,z)=>{const o=new T.Object3D();o.position.set(x,y,z);p.add(o);return o};
 ANC.jL=anc(SL.h,0,0,0);ANC.jR=anc(SR.h,0,0,0);ANC.tL=anc(TL.L,.065,.695,-.189);ANC.tR=anc(TL.R,-.063,.695,-.189);setTimeout(makeWalker);
 // বাটন: উঁচু ক্যাপ ও আইকন
 const ICONS=['☀','♫','▲','▼','A/C','P','⚠','⟳'],COL=['#e8edf2','#e8edf2','#ffc414','#e8edf2','#7fd4ff','#e8edf2','#ff5a4d','#3df58a'];
 [.8575,1.4775].forEach(cx=>{add(hold(cx,2.398,.993),slab(.108,.142,.004,.012),mt(0x050607,.5));
  for(let i=0;i<8;i++){const top=cv(128,(c,w)=>{c.fillStyle='#24272c';c.fillRect(0,0,w,w);c.strokeStyle='#747c86';c.lineWidth=7;c.strokeRect(5,5,w-10,w-10);c.fillStyle=COL[i];c.font='bold '+(ICONS[i].length>1?48:66)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(ICONS[i],64,68)});
   const h=hold(cx+(i%2?-.025:.025),2.404,.945+(i>>1)*.032);add(h,slab(.038,.024,.009,.006),blk);
   const q=add(h,new T.PlaneGeometry(.034,.022),new T.MeshStandardMaterial({map:top,roughness:.4,emissive:0xffffff,emissiveMap:top,emissiveIntensity:.18}),0,.0128,0);q.rotation.set(-Math.PI/2,0,Math.PI)}});
 // কন্ট্রোল নাড়ালে কেবিনের লিভারও নড়বে
 let tl=0,tr=0;const get=n=>clamp(I[n]+K[n],-1,1),bend=(s,x,y,k)=>{s.x+=(x-s.x)*k;s.y+=(y-s.y)*k;for(const g of s.seg)g.rotation.set(s.y*.052,0,s.x*.052)};
 cabUpd=dt=>{const k=1-Math.exp(-dt*12),fx=n=>JO[n]?-1:1;
  bend(SL,get('swing')*fx('lx'),(sae?-get('boom'):get('arm'))*fx('ly'),k);
  bend(SR,get('bucket')*fx('rx'),(sae?get('arm'):-get('boom'))*fx('ry'),k);
  tl+=(get('tl')-tl)*k;tr+=(get('tr')-tr)*k;TL.L.rotation.x=tl*.2;TL.R.rotation.x=tr*.2}}

let walker={tick(){},cam(){}};const ANC={};
function makeWalker(){
 const col=(c,r=.75,m=0)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:r,metalness:m});
 const skin=col('#b9805c',.6),shirt=col('#2f5d8a'),vest=col('#e8761c'),jean=col('#27364d'),boot=col('#3a2a1c',.55),hat=col('#f2bd16',.35),hair=col('#17110d'),white=col('#eeeae4',.3),dark=col('#1a120d',.3),lip=col('#8a4a42'),refl=col('#d8dde2',.25,.6);
 setupLook({hat,vest,shirt,jean,boot,skin,hair});
 const rig=new T.Group(),space=new T.Group();rig.userData.walker=1;window.__rig=rig;scene.add(space);space.updateMatrixWorld(true);B.Swing.attach(space);
 const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.frustumCulled=false;p.add(o);return o};
 const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(p,new T.SphereGeometry(r,20,16),m,x,y,z);o.scale.set(sx,sy,sz);return o};
 const limb=(rs,m)=>{const g=new T.Group();add(g,new T.LatheGeometry(rs.map((r,i)=>new T.Vector2(r,i/(rs.length-1))),20),m);const a=ball(rig,rs[0],m),b=ball(rig,rs[rs.length-1],m);rig.add(g);
  return(p,q)=>{const d=q.clone().sub(p),l=d.length();g.position.copy(p);g.scale.set(1,l,1);g.quaternion.setFromUnitVectors(Yv,d.divideScalar(l||1));a.position.copy(p);b.position.copy(q)}};
 const torso=new T.Group();rig.add(torso);
 const lathe=(pts,m)=>{const o=add(torso,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),24),m);o.scale.z=.66;return o};
 lathe([[0,-.04],[.12,-.02],[.115,.1]],jean);lathe([[.115,.09],[.12,.2],[.15,.38],[.14,.45],[.06,.5],[0,.51]],shirt);lathe([[.128,.16],[.158,.38],[.145,.455],[.09,.48]],vest);lathe([[.14,.245],[.148,.285]],refl);
 const head=new T.Group();rig.add(head);
 add(head,new T.CylinderGeometry(.042,.05,.09,14),skin,0,.02,0);ball(head,.1,skin,0,.14,0,.92,1.12,.98);ball(head,.102,hair,0,.165,-.018,.95,.95,.95);
 const eyes=[];for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.033,.155,.086);head.add(e);eyes.push(e);ball(e,.015,white,0,0,0,1.25,.8,.7);ball(e,.0075,dark,0,0,.01);
  add(head,new T.BoxGeometry(.038,.007,.012),hair,s*.034,.18,.092);ball(head,.022,skin,s*.094,.14,0,.5,1.1,.8)}
 add(head,new T.ConeGeometry(.016,.055,10),skin,0,.128,.1).rotation.x=-.25;ball(head,.012,skin,0,.108,.103,1.4,.8,1);ball(head,.026,lip,0,.078,.087,1,.22,.45);
 ball(head,.115,hat,0,.198,0,1,.72,1.08);add(head,new T.CylinderGeometry(.128,.128,.012,28),hat,0,.2,.012);
 const nail=col('#d9a39a',.22),lace=col('#c9b48a',.8);
 // হাতের গড়ন: আঙুল [লম্বা] × তিন গিঁট; তর্জনী বুড়ো আঙুলের পাশে
 const FL=[.033,.038,.036,.028].map(L=>[L,L*.66,L*.5]),FX=[-.021,-.007,.007,.021],FY=[.07,.07,.07,.064],FR=[.0084,.0086,.0083,.0074],TL_=[.029,.022,.018],TR=.0106;
 // ধরার হিসাব: জিনিসটার গায়ে হাত ঠেকানো — তালু বসে, তারপর প্রতিটা আঙুল ছোঁয়া পর্যন্ত মোড়ে (ভিতরে ঢোকে না)
 const fitGrip=(sd,s,C,Y0,Z0,off,thumb)=>{const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
   Y=nm(Y0),Z=nm(add(Z0,Y,-dot(Z0,Y))),X=[Y[1]*Z[2]-Y[2]*Z[1],Y[2]*Z[0]-Y[0]*Z[2],Y[0]*Z[1]-Y[1]*Z[0]];
  let W=add(add(C,Y,-off),Z,-.02);const at=p=>[0,1,2].map(i=>W[i]+X[i]*p[0]+Y[i]*p[1]+Z[i]*p[2]);
  const palm=[];for(const x of[-.024,-.012,0,.012,.024])for(const y of[.012,.026,.04,.054,.066])palm.push([x,y,.014]);
  for(let i=0;i<120&&palm.some(p=>sd(at(p))<-.0015);i++)W=add(W,Z,-.001);
  const fingers=FL.map((lens,f)=>{let q=[s*FX[f],FY[f],0],th=0;return lens.map((l,j)=>{const r=FR[f]*(1-j*.11),clear=a=>{let m=9;for(const t of[.2,.4,.6,.8,.9,1])m=Math.min(m,sd(at([q[0],q[1]+Math.cos(a)*l*t,q[2]+Math.sin(a)*l*t]))-r*(1-.14*t));return m};
     let best=null,far=-.45,fm=-9;for(let d=-.45;d<=[1.5,1.75,1.35][j];d+=.008){const c=clear(th+d);if(c>fm){fm=c;far=d}if(c>=-.0004)best=d;else if(best!==null)break}
     const d=best===null?far:best;th+=d;q=[q[0],q[1]+Math.cos(th)*l,q[2]+Math.sin(th)*l];return d})});
  // বুড়ো আঙুল: লক্ষ্য বিন্দুর দিকে বাড়ে, পথে বাধা পেলে গা ঘেঁষে যায়
  const inv=p=>{const d=add(p,W,-1);return[dot(d,X),dot(d,Y),dot(d,Z)]},base=[-s*.027,.022,.008],T=inv(thumb.tip),H=inv(thumb.via),len=(a,b,l)=>add(a,nm(add(b,a,-1)),l);
  const J=[base,len(base,H,TL_[0])];J[2]=len(J[1],T,TL_[1]);J[3]=len(J[2],T,TL_[2]);
  const push=(p,r)=>{for(let n=0;n<8;n++){const w=at(p),v=sd(w);if(v>=r)break;const g=[0,1,2].map(i=>{const e=[...w];e[i]+=.001;return sd(e)-v}),u=nm(g),lu=[dot(u,X),dot(u,Y),dot(u,Z)];p=add(p,lu,r-v)}return p};
  for(let it=0;it<30;it++){J[3]=add(J[3],add(T,J[3],-1),.5);for(let i=2;i>0;i--)J[i]=len(J[i+1],J[i],TL_[i]);for(let i=1;i<4;i++)J[i]=push(len(J[i-1],J[i],TL_[i-1]),TR*(1-(i-1)*.1))}
  for(let i=1;i<4;i++)J[i]=len(J[i-1],J[i],TL_[i-1]);
  return{W,X,Y,Z,fingers,thumb:[0,1,2].map(i=>nm(add(J[i+1],J[i],-1))),J}};
 // জয়স্টিকের মাথা (লেদ-আকৃতি + সামনের বাটন প্লেট) আর ট্রাভেল লিভারের হাতল — কত দূরে, ঋণাত্মক মানে ভিতরে
 const KN=[[-.06,.017],[-.023,.0145],[0,.019],[.018,.022],[.048,.027],[.068,.028],[.082,.022],[.088,.01],[.09,0]];
 const sdKnob=p=>{const[x,y,z]=p,rho=Math.hypot(x,z/.85);let R=0,m=9;for(let i=1;i<KN.length;i++){const[y0,r0]=KN[i-1],[y1,r1]=KN[i],dy=y1-y0,dr=r1-r0,t=Math.max(0,Math.min(1,((y-y0)*dy+(rho-r0)*dr)/(dy*dy+dr*dr)));m=Math.min(m,Math.hypot(y-y0-dy*t,rho-r0-dr*t));if(y>=y0&&y<=y1)R=r0+dr*(y-y0)/dy}
  const c=Math.cos(.3),sn=Math.sin(.3),by=y-.056,bz=z+.022,q=[Math.abs(x)-.023,Math.abs(by*c+bz*sn)-.028,Math.abs(-by*sn+bz*c+.0045)-.0085],box=Math.hypot(...q.map(v=>Math.max(v,0)))+Math.min(0,Math.max(...q));
  return Math.min(rho<R?-m:m,box)};
 const sdBar=s=>p=>{const hub=Math.max(0,1-Math.abs(p[0]+s*.064)/.018),r=.0155+.008*hub,q=Math.hypot(p[1],p[2])-r,e=Math.abs(p[0])-.05;return e>0?Math.hypot(e,Math.max(q,0)):Math.max(q,e)};
 // s=1 বাম হাত, s=-1 ডান হাত
 const GJ=s=>fitGrip(sdKnob,s,[0,.046,0],[-s*.08,-.16,1],[-s,-.3,0],.06,{via:[s*.022,.084,-.026],tip:[-s*.012,.072,-.0375]});
 const GT=s=>fitGrip(sdBar(s),s,[0,0,0],[0,-.34,.94],[0,-.94,-.34],.066,{via:[-s*.045,-.012,-.022],tip:[-s*.02,-.028,.006]});
 const bone=(p,r,l)=>{add(p,new T.CylinderGeometry(r*.86,r,l,12),skin,0,l/2,0);ball(p,r*1.02,skin,0,0,0);ball(p,r*.86,skin,0,l,0)};
 // ছোট নখ: আঙুলের ডগার ভিতরেই থাকে, ডগা ছাড়িয়ে বের হয় না
 const finger=(p,x,y,z,r,lens,J)=>{let q=p,o=[x,y,z];lens.forEach((l,i)=>{const g=new T.Group();g.position.set(...o);q.add(g);bone(g,r*(1-i*.11),l);J.push([g,i]);q=g;o=[0,l,0]});const R3=r*.78;ball(q,R3*.56,nail,0,lens[2]*.58,-R3*.9,1.25,1.28,.26);ball(q,R3*.3,nail,0,lens[2]*.86,-R3*.84,1.2,.6,.22)};
 const mkArm=s=>{const h=new T.Group();rig.add(h);const J=[];ball(h,.031,skin,0,.038,0,1,1.35,.5);ball(h,.015,skin,-s*.019,.028,.008,1,1.5,.8);
  FL.forEach((lens,i)=>finger(h,s*FX[i],FY[i],0,FR[i],lens,J));
  const th=new T.Group();th.position.set(-s*.027,.022,.008);th.rotation.set(.35,0,s*.7);h.add(th);const TJ=[];finger(th,0,0,0,TR,TL_,TJ);
  return{u:limb([.052,.056,.05,.038],shirt),f:limb([.037,.041,.031,.022],skin),h,J,TJ,th}};
 const mkLeg=()=>({t:limb([.078,.082,.068,.052],jean),s:limb([.054,.06,.047,.043],jean),f:(()=>{const g=new T.Group();rig.add(g);ball(g,.062,boot,0,.04,.005,.95,.85,1.05);ball(g,.058,boot,0,.028,.095,1,.65,1.35);
  add(g,new T.CylinderGeometry(.05,.056,.1,18),boot,0,.08,-.005);add(g,new T.TorusGeometry(.049,.008,8,20),dark,0,.128,-.005).rotation.x=Math.PI/2;
  add(g,new T.BoxGeometry(.118,.022,.23),dark,0,-.002,.045);for(let i=0;i<5;i++)add(g,new T.BoxGeometry(.122,.01,.018),dark,0,-.014,-.045+i*.045);
  for(let i=0;i<4;i++)add(g,new T.BoxGeometry(.05,.006,.008),lace,0,.082-i*.008,.05+i*.022);return g})()});
 const AL=mkArm(1),AR=mkArm(-1),LL=mkLeg(),LR=mkLeg();
 const V=(a,b,c)=>new V3(a,b,c);
 const Xv=V(1,0,0),Q0=new T.Quaternion(),PINK=new T.Color(0xd98a86).convertSRGBToLinear();
 const grips=[[AL,1],[AR,-1]].map(([A,s])=>{const make=g=>{let prev=A.th.quaternion.clone();
   const t=g.thumb.map(d=>{const abs=new T.Quaternion().setFromUnitVectors(Yv,V(...d)),loc=prev.clone().invert().multiply(abs);prev=abs;return loc});
   return{W:V(...g.W),Y:V(...g.Y),Z:V(...g.Z),f:{J:g.fingers.flat().map(a=>new T.Quaternion().setFromAxisAngle(Xv,a)),TJ:t}}};return{j:make(GJ(s)),t:make(GT(s))}});
 const ik=(a,t,l1,l2,pole)=>{const u=t.clone().sub(a),d=clamp(u.length(),.08,l1+l2-.002);u.normalize();const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),n=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return[a.clone().addScaledVector(u,l1*c).addScaledVector(n,l1*Math.sqrt(1-c*c)),a.clone().addScaledVector(u,d)]};
 let pose;
  // ===== আসল ক্যারেক্টার: construction-worker-rigged.glb (হাঁটা/দৌড় মডেলের নিজের রিগ, বাকি সব হাড়ে পোজ) =====
 const root=new T.Group(),HU={t:{value:0},h:{value:0},l:{value:0}},B2={},R0=new Map(),RQ={},HB={},HI={},LN={LeftArm:.26,LeftForeArm:.25,LeftUpLeg:.366,LeftLeg:.334},IDM=new T.Matrix4();const HFu={uHW:{value:[new V3(),new V3()]},uHD:{value:[new V3(),new V3()]},uHN:{value:[new V3(),new V3()]},uHP:{value:[new T.Vector2(),new T.Vector2()]},uHC:{value:new T.Vector2()}};let SMesh=null;const HF_=[];let chr=null,mixer=null,CW=null,CR=null,cph=0,wR=0,ANK=.145;
 const MF=new T.Matrix4(),QF=new T.Quaternion(),TQ=new T.Quaternion();
 const fp=o=>o.getWorldPosition(new V3()).applyMatrix4(MF),fq=o=>QF.clone().multiply(o.getWorldQuaternion(TQ));
 const sync=()=>{const p=root.parent;if(p){p.updateWorldMatrix(true,false);MF.copy(p.matrixWorld).invert();p.getWorldQuaternion(QF).invert()}else{MF.identity();QF.identity()}root.updateMatrixWorld(true)};
 const rest=()=>R0.forEach((v,o)=>{o.position.copy(v[0]);o.quaternion.copy(v[1])});
 const setQ=(b,q)=>{b.quaternion.copy(fq(b.parent).invert().multiply(q))};
 const setP=(b,p)=>{b.position.copy(b.parent.worldToLocal(p.clone().applyMatrix4(root.parent?root.parent.matrixWorld:IDM)))};
 const aim=(b,c,d)=>{sync();setQ(b,new T.Quaternion().setFromUnitVectors(fp(c).sub(fp(b)).normalize(),d).multiply(fq(b)))};
 const bq=(y,n)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(n),y,n));
 const E=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YXZ'));
 let errShown=false;const err=e=>{console.error(e);if(errShown)return;errShown=true;const m=$('msg');if(m){m.textContent='ক্যারেক্টার ত্রুটি: '+(e&&e.message||e);m.style.display='block'}};
 (async()=>{try{
  const sx=atob($('chr').textContent.trim()),u8=new Uint8Array(sx.length);for(let i=0;i<sx.length;i++)u8[i]=sx.charCodeAt(i);
  const ab=await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  new T.GLTFLoader().parse(ab,'',g=>{try{
   const C=g.scene;root.add(C);
   const HN=['neck','Head','head_end','headfront'],TN=['Hips','Spine','Spine01','Spine02','LeftShoulder','RightShoulder'];const LGN=['LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase'],HDN=['LeftHand','RightHand'];
   C.traverse(o=>{if(o.isBone){B2[o.name]=o;R0.set(o,[o.position.clone(),o.quaternion.clone()])}
    if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;
     if(o.isSkinnedMesh){SMesh=o;const ge=o.geometry,si=ge.attributes.skinIndex,sw=ge.attributes.skinWeight,nm=o.skeleton.bones.map(b=>b.name),n=si.count,nw=sw.array instanceof Float32Array?1:sw.array instanceof Uint8Array?255:65535,ah=new Float32Array(n),at=new Float32Array(n),al=new Float32Array(n),ad=new Float32Array(n);
      for(let i=0;i<n;i++){const ws=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)],ix=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)];for(let k=0;k<4;k++){const w=ws[k],b=nm[ix[k]];if(HN.includes(b))ah[i]+=w;else if(TN.includes(b))at[i]+=w;else if(LGN.includes(b))al[i]+=w;else if(HDN.includes(b))ad[i]+=w}}
      ge.setAttribute('aHH',new T.BufferAttribute(ah,1));ge.setAttribute('aHT',new T.BufferAttribute(at,1));ge.setAttribute('aHL',new T.BufferAttribute(al,1));ge.setAttribute('aHD',new T.BufferAttribute(ad,1));
      try{const mp=o.material.map,im=mp&&mp.image;if(im){const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');cx.drawImage(im,0,0,256,256);const dd=cx.getImageData(0,0,256,256).data,uv=ge.attributes.uv,wp=v=>Math.min(255,Math.floor(((v%1+1)%1)*256));let cr=0,cg=0,cb=0,cc=0;
       for(let i=0;i<n&&cc<800;i+=3)if(ad[i]>.6){const k=(wp(uv.getY(i))*256+wp(uv.getX(i)))*4;cr+=dd[k];cg+=dd[k+1];cb+=dd[k+2];cc++}
       if(cc>10)skin.color.setRGB(cr/cc/255,cg/cc/255,cb/cc/255).convertSRGBToLinear()}}catch(e){console.warn(e)}
      (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.metalnessMap=null;m.roughnessMap=null;m.metalness=0;m.roughness=.8;m.envMapIntensity=.6;m.customProgramCacheKey=()=>'chr';m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,HFu);sh.uniforms.uHT=HU.t;sh.uniforms.uHH=HU.h;sh.uniforms.uHL=HU.l;
        sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aHH;attribute float aHT;attribute float aHL;attribute float aHD;varying float vHH;varying float vHT;varying float vHL;varying float vHD;uniform vec3 uHW[2];uniform vec3 uHD[2];uniform vec3 uHN[2];uniform vec2 uHP[2];uniform vec2 uHC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHH=aHH;vHT=aHT;vHL=aHL;vHD=aHD;\nif(aHD>.5){int hi=distance(position,uHW[1])<distance(position,uHW[0])?1:0;vec3 hw=uHW[hi];vec3 hd=uHD[hi];vec3 hn=uHN[hi];float t0=uHP[hi].x;float hl=uHP[hi].y;float cu=hi==1?uHC.y:uHC.x;vec3 rp=position-hw;float tt=dot(rp,hd);float ll=tt-t0;if(ll>0.&&cu>.01){float k=cu*2.4/max(hl-t0,.01);float hh=dot(rp,hn);vec3 lat=rp-hd*tt-hn*hh;float ph=k*ll;float R=1./k;transformed=hw+hd*t0+lat+hd*((R-hh)*sin(ph))+hn*(R-(R-hh)*cos(ph));}}');
        sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHT;uniform float uHH;uniform float uHL;varying float vHH;varying float vHT;varying float vHL;varying float vHD;').replace('void main() {','void main() {\nif((uHH>.5&&vHH>.5)||(uHT>.5&&vHT>.5)||(uHL>.5&&vHL>.5))discard;')};m.needsUpdate=true})}}});
   try{const sk=SMesh.skeleton,bp=b=>new V3().setFromMatrixPosition(new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(b)]).invert()),pa=SMesh.geometry.attributes.position,ad2=SMesh.geometry.attributes.aHD;
    [1,-1].forEach((s,hi)=>{const sd=s>0?'Left':'Right',w=bp(B2[sd+'Hand']),fa=bp(B2[sd+'ForeArm']),d=w.clone().sub(fa).normalize();let n=new V3(-s,0,0);n.addScaledVector(d,-n.dot(d));if(n.length()<.3){n=new V3(0,-1,0);n.addScaledVector(d,-n.dot(d))}n.normalize();HFu.uHW.value[hi].copy(w);HFu.uHD.value[hi].copy(d);HFu.uHN.value[hi].copy(n);HF_[hi]={w,d,n}});
    const o0=HFu.uHW.value;let mx=[0,0];const tmp=new V3();for(let i=0;i<pa.count;i++){if(ad2.getX(i)<=.5)continue;tmp.set(pa.getX(i),pa.getY(i),pa.getZ(i));const hi=tmp.distanceTo(o0[1])<tmp.distanceTo(o0[0])?1:0,t=tmp.sub(o0[hi]).dot(HFu.uHD.value[hi]);if(t>mx[hi])mx[hi]=t}
    for(let hi=0;hi<2;hi++)HFu.uHP.value[hi].set(mx[hi]*.5,mx[hi])}catch(e){console.warn(e)}
   for(const bn of['LeftForeArm','LeftHand','RightForeArm','RightHand'])R0.get(B2[bn])[0].multiplyScalar(1.12);rest();C.updateMatrixWorld(true);
   for(const k in B2)RQ[k]=B2[k].getWorldQuaternion(new T.Quaternion());
   const PW=k=>B2[k].getWorldPosition(new V3());ANK=PW('LeftFoot').y;
   for(const[a,b]of[['LeftArm','LeftForeArm'],['LeftForeArm','LeftHand'],['LeftUpLeg','LeftLeg'],['LeftLeg','LeftFoot']])LN[a]=PW(a).distanceTo(PW(b));
   for(const s of[1,-1]){const sd=s>0?'Left':'Right',d0=PW(sd+'Hand').sub(PW(sd+'ForeArm')).normalize();let n0=V(-s,0,0);n0.addScaledVector(d0,-n0.dot(d0));if(n0.length()<.3){n0=V(0,-1,0);n0.addScaledVector(d0,-n0.dot(d0))}const bb=bq(d0,n0.normalize());HB[s]=bb.clone().invert();HI[s]=bb}
   root.add(AL.h);root.add(AR.h);AL.h.visible=false;AR.h.visible=false;chr=C}catch(e){err(e)}
  })}catch(e){err(e)}})();
 const placeHand=(s,q,g,H)=>{const Ah=s>0?AL:AR,sd=s>0?'Left':'Right';if(s>0)HFu.uHC.value.x=g;else HFu.uHC.value.y=g;sync();nail.color.copy(skin.color).lerp(PINK,.22);Ah.h.position.copy(fp(B2[sd+'Hand']));Ah.h.quaternion.copy(q);
  const fa=H&&H.A.f,fb=H&&H.B.f;for(const[list,key,curl]of[[Ah.J,'J',[.75,1.15,.8]],[Ah.TJ,'TJ',[.2,.45,.5]]])list.forEach(([j,i],m)=>{j.rotation.set(g*curl[i],0,0);if(!fa&&!fb)return;const q2=(fa?fa[key][m]:j.quaternion).clone().slerp(fb?fb[key][m]:j.quaternion,H.k);const lf=clamp((H.lift-(key==='J'?.11*(3-Math.floor(m/3)):0))/.67,0,1);j.quaternion.copy(q2.slerp(Q0,.65*lf))})};
 function draw(P){pose=P;
  const F=V(Math.sin(P.yaw),0,Math.cos(P.yaw)),X=V(F.z,0,-F.x),up=V(0,Math.cos(P.lean),0).addScaledVector(F,Math.sin(P.lean));
  // পা না পৌঁছালে কোমর সামান্য নামে (গাড়ির সিট/প্যাডেলের মাপ ঠিক রেখে)
  let drop=0;for(const[s,ft]of[[1,P.fl],[-1,P.fr]]){const hp=P.h.clone().addScaledVector(X,s*.108);hp.y-=.091;drop=Math.max(drop,hp.distanceTo(ft.clone().add(V(0,ANK,0)))-(LN.LeftUpLeg+LN.LeftLeg)+.01)}
  const h2=P.h.clone();h2.y-=clamp(drop*1.4,0,.13);
  const AS=[1,-1].map(s=>{const sh=h2.clone().addScaledVector(up,.41).addScaledVector(X,s*.17),H=hands(P,s,sh,X,F);WR[s>0?0:1].copy(H.wr);return{s,sh,H}});
  if(!chr)return;
  root.position.set(0,0,0);root.rotation.set(0,0,0);rest();sync();
  const Qy=E(0,P.yaw,0),Qt=E(P.lean,P.yaw+(P.tw||0),0);
  setP(B2.Hips,h2);setQ(B2.Hips,Qy.clone().multiply(RQ.Hips));
  const Ds=new T.Quaternion().slerp(Qt.clone().multiply(Qy.clone().invert()),1/3);
  for(const n of['Spine02','Spine01','Spine']){sync();setQ(B2[n],Ds.clone().multiply(fq(B2[n])))}
  sync();setQ(B2.Head,E(P.hp||0,P.yaw+(P.hy||0),0).multiply(RQ.Head));
  AS.forEach(({s,sh,H})=>{const sd=s>0?'Left':'Right',A=B2[sd+'Arm'],FA=B2[sd+'ForeArm'],HD=B2[sd+'Hand'];
   sync();const a=fp(A),[el,end]=ik(a,H.wr,LN.LeftArm,LN.LeftForeArm,H.el.clone().sub(sh));
   aim(A,FA,el.clone().sub(a).normalize());aim(FA,HD,end.clone().sub(el).normalize());
   const fy=H.wr.clone().sub(H.el).normalize(),hq=R=>{const y=(R.y||fy).clone(),n=R.n?R.n.clone():R.c>.8?V(0,-1,0):X.clone().multiplyScalar(-s);n.addScaledVector(y,-n.dot(y)).normalize();return bq(y,n)};
   const q2=hq(H.A).slerp(hq(H.B),H.k);sync();setQ(HD,q2.clone().multiply(HB[s]).multiply(RQ[sd+'Hand']));placeHand(s,q2,H.c,H)});
  [[1,P.fl,P.pl],[-1,P.fr,P.pr]].forEach(([s,ft,pt])=>{const sd=s>0?'Left':'Right',U=B2[sd+'UpLeg'],K=B2[sd+'Leg'],FT=B2[sd+'Foot'];
   sync();const a=fp(U),[kn,an]=ik(a,ft.clone().add(V(0,ANK,0)),LN.LeftUpLeg,LN.LeftLeg,F.clone().addScaledVector(X,s*.1));
   aim(U,K,kn.clone().sub(a).normalize());aim(K,FT,an.clone().sub(kn).normalize());
   sync();setQ(FT,E(pt||0,P.yaw,0).multiply(RQ[sd+'Foot']))})}
 const quick=p=>window.NOANIM?[p[p.length-1],{...p[p.length-1],t:.001}]:p;
  const P0=()=>({h:V(1.17,2.55,.86),yaw:0,lean:.05,hl:V(1.47,2.56,1.11),hr:V(.86,2.56,1.11),fl:V(1.30,1.86,1.28),fr:V(1.04,1.86,1.28),hy:0,hp:0});
 const Y=-Math.PI/2;
 // হাত কী ধরছে: rail = দরজার সামনের হ্যান্ডেল, jamb = দরজার পেছনের ফ্রেম, edge = পাটাতনের কিনারা, free = ঝোলানো হাত
 // p = ধরার জায়গা, ax = রডের দিক, n = তালু কোন দিকে, c = আঙুল কতটা মুড়বে
 const rail=y=>({p:V(1.712,y,1.98-(y-2)*.14),ax:V(0,1,-.14).normalize(),n:V(-.4,0,-1).normalize(),c:1});
 const jamb=y=>({p:V(1.712,y,.87),ax:V(0,1,0),n:V(-.4,0,1).normalize(),c:1});
 const edge=z=>({p:V(2.205,1.715,z),ax:V(0,0,1),n:V(0,-1,0),y:V(-1,0,0),c:.85});
 const free=(x,y,z,c=.3)=>({p:V(x,y,z),c});
 const key=(t,h,yaw,lean,L,R,fl,fr,hp=0)=>({t,h:V(...h),yaw,lean,hl:L.p,hr:R.p,gl:L,gr:R,fl:V(...fl),fr:V(...fr),hy:0,hp});
 // দরজার বাইরে থেকে সিট পর্যন্ত: তিন জায়গায় ভর রেখে, একবারে একটা হাত/পা সরে
 const LG=free(1.47,2.56,1.11,.9),RG=free(.86,2.56,1.11,.9);
 const PATH=[
  key(0,  [2.42,.86,1.36],Y,.04,free(2.40,.77,1.62),free(2.40,.77,1.10),[2.42,0,1.46],[2.42,0,1.26]),
  key(.75,[2.40,.88,1.36],Y,.2, edge(1.45),        free(2.38,.79,1.10),[2.42,0,1.46],[2.42,0,1.26],-.25),
  key(.7,[2.40,.88,1.36],Y,.2, edge(1.45),        edge(1.20),         [2.42,0,1.46],[2.42,0,1.26],-.1),
  key(.55,[2.38,.92,1.34],Y,.2, edge(1.45),        edge(1.04),         [2.42,0,1.46],[2.07,.51,1.28],.3),
  key(.75,[2.30,1.18,1.38],Y,.26,edge(1.45),       edge(1.04),         [2.07,.91,1.47],[2.07,.51,1.28],.1),
  key(.55,[2.24,1.28,1.42],Y,.34,rail(1.92),       edge(1.04),         [2.07,.91,1.47],[2.07,.51,1.28],-.3),
  key(.7, [2.24,1.56,1.42],Y,.32,rail(2.05),       edge(1.02),         [2.07,.91,1.47],[2.05,.91,1.28],-.2),
  key(.45,[2.22,1.60,1.42],Y,.3, rail(2.25),       edge(1.02),         [2.07,.91,1.47],[2.05,.91,1.28],-.35),
  key(.55,[2.20,1.64,1.40],Y,.3, rail(2.25),       edge(1.02),         [2.07,.91,1.47],[2.05,1.52,1.34],.25),
  key(.55,[2.16,1.74,1.34],Y,.3, rail(2.25),       jamb(2.20),         [2.07,.91,1.47],[2.05,1.52,1.34],0),
  key(.8, [2.14,2.10,1.40],Y,.28,rail(2.45),       jamb(2.30),         [2.02,1.52,1.48],[2.05,1.52,1.34],-.1),
  key(.5, [2.12,2.14,1.40],Y,.3,rail(2.70),        jamb(2.30),         [2.02,1.52,1.48],[2.05,1.52,1.34],-.2),
  key(.45,[2.10,2.20,1.38],Y,.34,rail(2.70),       jamb(2.62),         [2.02,1.52,1.48],[2.05,1.52,1.34],.1),
  key(.7, [1.95,2.34,1.38],Y,.5, rail(2.70),       jamb(2.62),         [1.64,1.76,1.46],[2.05,1.52,1.34],.25),
  key(.75,[1.64,2.42,1.32],-1.35,.58,rail(2.66),   jamb(2.62),         [1.55,1.76,1.45],[1.52,1.76,1.20],.2),
  key(.6, [1.45,2.47,1.18],-.85,.5, rail(2.62),    RG,                 [1.40,1.76,1.42],[1.20,1.76,1.30],.1),
  key(.6, [1.26,2.52,.92],-.25,.4, LG,             RG,                 [1.34,1.76,1.33],[1.04,1.76,1.30]),
  {t:.7,...P0()}];
 // আঙুল-কবজি সহ হাত কোথায় বসবে: কনুই থেকে রডের দিকে তাকিয়ে তালু রডে লাগানো হয়
 const solve=(g,tgt,sh,F,pole,c)=>{if(g&&g.fit)return{wr:g.p.clone(),y:g.y,n:g.n,c:.9,f:g.f};if(!g||!g.ax)return{wr:tgt.clone(),c:g?g.c:c};let wr=g.p.clone(),y,n;
  for(let i=0;i<5;i++){if(g.y){y=g.y.clone();n=g.n.clone()}else{const el=ik(sh,wr,.29,.29,pole)[0];y=g.p.clone().sub(el).normalize().addScaledVector(F,.35);y.addScaledVector(g.ax,-y.dot(g.ax)).normalize();n=g.ax.clone().cross(y).normalize();if(n.dot(g.n)<0)n.negate()}
   wr=g.p.clone().addScaledVector(y,-.066).addScaledVector(n,-.026)}
  return{wr,y,n,c:g.c}};
 const hands=(P,s,sh,X,F)=>{const[a,b,k]=P.mx||[P,P,1],pole=V(0,-1,0).addScaledVector(F,-.4).addScaledVector(X,s*.6).lerp(F.clone().multiplyScalar(-1).addScaledVector(X,s*.1),P.arm||0),
   one=Q=>solve(s>0?Q.gl:Q.gr,s>0?Q.hl:Q.hr,sh,F,pole,Q.grip===undefined?.9:Q.grip),A=one(a),B=one(b),d=A.wr.distanceTo(B.wr),lift=Math.sin(k*Math.PI)*Math.min(1,d*3),wr=A.wr.clone().lerp(B.wr,k);
  // এক জায়গা থেকে আরেক জায়গায় যাওয়ার সময় হাত গাড়ি থেকে একটু সরে, আঙুল খুলে যায়
  wr.y+=lift*.05;{const push=Math.max(0,.34-wr.distanceTo(sh))*Math.min(1,lift*2.5);wr.addScaledVector(F,push).addScaledVector(X,s*push*.6)}
  if(A.wr.x>1.6&&B.wr.x>1.6)wr.x+=lift*.09;
  // লিভার দূরে ঠেললে কাঁধ একটু এগোয়, যাতে হাত ছুটে না যায়
  if(A.f||B.f){const over=sh.distanceTo(wr)-.565;if(over>0)sh.addScaledVector(wr.clone().sub(sh).normalize(),Math.min(.12,over))}
  const[el,end]=ik(sh,wr,.29,.29,pole);return{A,B,k,lift,el,wr:end,c:(A.c+(B.c-A.c)*k)*(1-.65*lift),want:wr}};
 const mix=(a,b,k)=>{const o={mx:[a,b,k]};for(const n of['h','hl','hr','fl','fr']){o[n]=a[n].clone().lerp(b[n],k);if(n[0]==='f'){const u=Math.sin(k*Math.PI),d=a[n].distanceTo(b[n]);o[n].y+=u*Math.min(.16,d*.4);if(o[n].x>1.6&&Math.abs(a[n].y-b[n].y)>.1)o[n].x+=u*.1}}for(const n of['yaw','lean','hy','hp'])o[n]=a[n]+(b[n]-a[n])*k;o.arm=(a.arm||0)*(1-k)+(b.arm||0)*k;return o};
 let mode='sit',path=[],seg=0,st=0,pos=V(0,0,0),vy=0,yaw=0,spd=0,ph=0,crouch=0,cy=0,cp=.25,jx=0,jy=0,tw=0,time=0,started=false,camY=0,me=false,fpv=false,fpT=0,lx=0,ly=0,fp0=V(0,0,0);
 const look=V(0,0,1),WR=[V(0,0,0),V(0,0,0)];
 // নিয়ন্ত্রণ
 document.head.insertAdjacentHTML('beforeend','<style>#wj,#wa{position:fixed;z-index:30;display:none;touch-action:none;user-select:none}#wj{left:calc(env(safe-area-inset-left,0px) + 26px);bottom:calc(env(safe-area-inset-bottom,0px) + 22px);width:128px;height:128px;border-radius:50%;background:radial-gradient(circle,#0006 55%,#0009);border:2px solid #d9a92e}#wj i{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#6b737d,#111418);border:2px solid #f2bd16;box-shadow:0 6px 12px #000a}#wa{left:0;top:0;width:86px;height:112px;margin:0;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}#wa .b{position:absolute;left:8px;top:8px;width:70px;height:70px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 28%,#ffe98a,#ffc311 46%,#e08e00 100%);border:4px solid #ffdf4d;box-shadow:inset 0 3px 4px #fffa,inset 0 -6px 8px #8a4b0099,0 6px 0 #9a5b00,0 10px 12px #0008,0 0 0 4px #ffcc0055,0 0 22px 8px #ffc400aa;animation:wab 1.4s ease-in-out infinite}#wa .b svg{width:44px;height:44px;fill:#fff;filter:drop-shadow(0 2px 1px #7a4300cc)}#wa .t{position:absolute;left:29px;top:92px;width:28px;height:19px;background:linear-gradient(#ffe45c,#e89500);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 5px #ffc400);animation:wat 1.4s ease-in-out infinite}#wa:active .b{transform:translateY(5px);box-shadow:inset 0 3px 4px #fffa,inset 0 -6px 8px #8a4b0099,0 1px 0 #9a5b00,0 3px 6px #0008,0 0 26px 12px #ffd000cc;animation:none}@keyframes wab{50%{transform:translateY(-4px)}}@keyframes wat{50%{transform:translateY(3px)}}body.walk #wj{display:block}body.walk #jl,body.walk #jr,body.walk #lL,body.walk #lR,body.walk #seatb{display:none!important}</style>');
 document.body.insertAdjacentHTML('beforeend','<div id="wj"><i></i></div><button id="wa" aria-label="গাড়িতে উঠুন"><span class="b"><svg viewBox="0 0 24 24"><path d="M3 3.500L12.500 1.800V22.200L3 20.500zM9.300 11a1.100 1.300 0 100 2.600a1.100 1.300 0 000-2.600z" fill-rule="evenodd"/><path d="M13.500 3.500H18V8.500H16V5.500H13.500zM13.500 18.500H16V16H18V20.500H13.500zM14 10.700H18.500V8L23 12l-4.500 4v-2.700H14z"/></svg></span><span class="t"></span></button>');
 document.head.insertAdjacentHTML('beforeend','<style>#wv{display:none;position:fixed!important;z-index:30;left:calc(env(safe-area-inset-left,0px) + 14px)!important;top:calc(env(safe-area-inset-top,0px) + 14px)!important;right:auto!important}body.walk #wv{display:grid;place-items:center}body.walk #cb{display:none!important}</style>');
 document.body.insertAdjacentHTML('beforeend','<button class="ib" id="wv" aria-label="ক্যারেক্টার ভিউ বদলান">'+$('cb').innerHTML+'</button>');
 const view=()=>{if(mode==='tsit'){fpv=!fpv;lx=ly=tt=0;cy=TK.h+Math.PI;cp=.3;return}if(mode!=='walk')return;me=!me;cp=me?.15:.25};$('wv').onclick=view;addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat)view()});
 const wj=$('wj'),kn=wj.querySelector('i'),wa=$('wa');let jid=null;
 const mv=e=>{if(e.pointerId!==jid)return;const r=wj.getBoundingClientRect();let x=(e.clientX-r.left-64)/48,y=(e.clientY-r.top-64)/48,l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;kn.style.transform=`translate(${jx*36}px,${jy*36}px)`};
 wj.onpointerdown=e=>{jid=e.pointerId;wj.setPointerCapture(jid);mv(e)};wj.onpointermove=mv;wj.onpointerup=wj.onpointercancel=()=>{jid=null;jx=jy=0;kn.style.transform=''};
 let dg=null;const cv_=renderer.domElement;cv_.addEventListener('pointerdown',e=>{if(mode!=='sit')dg=[e.pointerId,e.clientX,e.clientY]});const dgEnd=e=>{if(dg&&e.pointerId===dg[0])dg=null};addEventListener('pointerup',dgEnd);addEventListener('pointercancel',dgEnd);
 addEventListener('pointermove',e=>{if(dg&&e.pointerId===dg[0]){if(mode!=='walk'&&fpv){lx=clamp(lx-(e.clientX-dg[1])*.006,-1.8,1.8);ly=clamp(ly-(e.clientY-dg[2])*.004,-.9,.9);dg=[e.pointerId,e.clientX,e.clientY];return}cy-=(e.clientX-dg[1])*.008;cp=clamp(cp+(e.clientY-dg[2])*.004,me?-.8:-.2,me?1.25:1.1);dg=[e.pointerId,e.clientX,e.clientY]}});
 const door=()=>{gateOpen=true;$('gate').classList.add('on')},shut=()=>{gateOpen=false;$('gate').classList.remove('on')};
 const local=P=>{const o={...P};for(const n of['h','hl','hr','fl','fr'])o[n]=space.worldToLocal(P[n].clone());const d=space.worldToLocal(P.h.clone().add(V(Math.sin(P.yaw),0,Math.cos(P.yaw)))).sub(o.h);o.yaw=Math.atan2(d.x,d.z);return o};
 const outPt=()=>space.localToWorld(V(2.4,0,1.35));
 const near=()=>{if(window.__MP&&window.__MP.role==='truck')return false;const p=outPt();return Math.hypot(p.x-pos.x,p.z-pos.z)<2.6&&Math.abs(pos.y-hAt(p.x,p.z))<1};
 function enter(){if(mode!=='walk'||!near())return;const from=local(pose);from.yaw=Y+Math.atan2(Math.sin(from.yaw-Y),Math.cos(from.yaw-Y));space.add(root);door();fpv=me;fpT=lx=ly=0;fp0.copy(camera.position);camera.getWorldDirection(look);path=[{...from},{...PATH[0],t:.8},...PATH.slice(1)];path=quick(path);mode='in';seg=st=0;document.body.classList.remove('walk');wa.style.display='none'}
 function exit(){if(mode!=='sit')return;if(!started){started=true;space.add(root);draw(P0())}door();path=[{...pose}];for(let i=PATH.length-2;i>=0;i--)path.push({...PATH[i],t:PATH[i+1].t});path=quick(path);mode='out';seg=st=0;
  // সিট/মনিটর ভিউ থেকে নামলে নিজের চোখে, বাইরের ক্যামেরা থেকে নামলে বাইরে থেকে
  fpv=me=!!CAB[cm]||cm===4;fpT=lx=ly=0;fp0.copy(camera.position);camera.getWorldDirection(look);cp=fpv?.15:.28;
  if(!fpv){const W=(x,z)=>space.localToWorld(V(x,2.2,z)),c=W(1.9,1.35),n=W(2.9,1.35).sub(c),v=camera.position.clone().sub(c),seen=(v.x*n.x+v.z*n.z)/(Math.hypot(v.x,v.z)*Math.hypot(n.x,n.z)||1);
   const d=seen>.25?v:W(4.3,3.1).sub(c);cy=Math.atan2(d.x,d.z)}
  setCam(2);camera.position.copy(fp0)}
 wa.onclick=()=>{if(mode==='tsit')leave();else if(near())enter();else if(mode==='walk'&&nearTk())board()};addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&mode==='walk'){if(near())enter();else if(nearTk())board()}});
 $('more').insertAdjacentHTML('beforeend','<button class="ic" id="walkb" aria-label="Walk" style="font:700 12px sans-serif">Walk</button>');
 $('walkb').onclick=()=>{$('more').classList.remove('open');exit()};
 const G=(x,z)=>{const u=(x+HALF)/CS,v=(z+HALF)/CS,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,h=(p,q)=>hAt(p*CS-HALF,q*CS-HALF);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
 // ক্যারেক্টার যেসবের সাথে ধাক্কা খায়: নিজের ও অন্য সব খেলোয়াড়ের ট্রাক, ট্রেলার, এক্সকাভেটর
 let ride=null,cache=[],cacheT=0;
 function solids(){const now=performance.now();if(now-cacheT<250)return cache;cacheT=now;const roots=[],M_=window.__MP;
  if(TK.on){roots.push(TK.g);if(window.TRL&&TRL.grp)roots.push(TRL.grp)}
  if(machine.visible)roots.push(machine);
  if(M_&&M_.others)for(const[,o]of M_.others){if(o.far)continue;const rl=o.d&&o.d.role,P=o.parts;if(rl!=='excavator'){if(P.tk)roots.push(P.tk.g);if(P.tr)roots.push(P.tr.g)}if(P.ex&&rl!=='truck')roots.push(P.ex.g)}
  cache=[];for(const r of roots)cache.push(...NZS.meshes(r));return cache}
 function update(list){const seen=new Set();for(const o of list){let p=o;while(p.parent&&p.parent!==scene)p=p.parent;if(!seen.has(p)){seen.add(p);p.updateMatrixWorld(true)}}}
 function walk(dt){const ix=clamp(jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),iy=clamp(jy+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),-1,1),m=Math.min(1,Math.hypot(ix,iy));
  const want=m<.1?0:m*(keys.ShiftLeft||m>.95?5.2:2.8);spd+=(want-spd)*Math.min(1,dt*(want>spd?24:26));
  let mh=yaw;if(me)yaw=mh=cy+Math.PI;if(m>.1){const t=cy+Math.PI+Math.atan2(-ix,-iy),d=Math.atan2(Math.sin(t-yaw),Math.cos(t-yaw));mh=t;if(!me)yaw+=d*Math.min(1,dt*24)}
  window.__feet=pos;window.__feetT=performance.now();tkSetup();const all=solids();update(all);
  const around=new THREE.Box3(new THREE.Vector3(pos.x-2,pos.y-30,pos.z-2),new THREE.Vector3(pos.x+2,pos.y+3,pos.z+2)),bb_=new THREE.Box3();
  const list=all.filter(o=>{if(o.isInstancedMesh)return true;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();return bb_.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(around)});
  // যে তলের উপর দাঁড়িয়ে (যেমন বালতি), সেটা নড়লে সাথে সাথে উঠবে-নামবে-সরবে
  if(ride){const o=ride.o;if(list.includes(o)){const w=o.localToWorld(ride.p.clone());if(w.distanceTo(pos)<3){pos.copy(w)}}ride=null}
  NZS.push(list,pos);
  const nx=clamp(pos.x+Math.sin(mh)*spd*dt,-170,170),nz=clamp(pos.z+Math.cos(mh)*spd*dt,-170,170),to=NZS.move(list,pos,nx,nz);
  const tg_=G(to.x,to.z);let climb=false;
  if(tg_-pos.y>.45){climb=spd>.1;if(climb)pos.y+=dt*.9}else{pos.x=to.x;pos.z=to.z;
   const f=NZS.ground(list,pos),g=Math.max(tg_,f?f.y:-1e9);
   if(pos.y>g+.14){vy-=9.8*dt;pos.y+=vy*dt;if(pos.y<=g){crouch=Math.min(.35,-vy*.06);pos.y=g;vy=0}}else{pos.y=f&&g===f.y?g:pos.y+(g-pos.y)*Math.min(1,dt*15);vy=0}
   if(f&&f.y>tg_+.02&&Math.abs(pos.y-f.y)<.15)ride={o:f.o,p:f.o.worldToLocal(pos.clone())}}
  const footG=p=>{const t=G(p.x,p.z);if(!ride)return t;const f=NZS.floor(list,p.x,pos.y+.4,p.z,.8);return f?Math.max(t,f.y):pos.y};
  crouch*=Math.exp(-dt*5);const air=vy<-1,run=spd>2.2;
  wR+=((run?1:0)-wR)*Math.min(1,dt*7);const r=wR,a=climb?1:Math.min(1,spd/.9),cyc=1.35+.95*r,duty=.62-.22*r,S_=cyc*duty;
  if(!air)ph=(ph+dt*(climb?.9:spd)/cyc)%1;
  const F=V(Math.sin(yaw),0,Math.cos(yaw)),X=V(F.z,0,-F.x),W=ph*Math.PI*2,br=Math.sin(time*1.8)*.004;
  const h=pos.clone().addScaledVector(X,Math.sin(W)*.022*a*(1-r));h.y+=.89-crouch-r*.05*a-Math.cos(W*2)*(.022+.018*r)*a+br;
  // মাটিতে থাকা পা শরীরের গতির সমান পেছনে যায় (পিছলায় না), তোলা পা হাঁটু ভেঙে সামনে আসে
  const foot=(sd,o)=>{const q=(ph+o)%1;let z,y=0,pt=0;if(q<duty){const k=q/duty;z=S_*(.5-k);pt=k<.18?-.3*(1-k/.18):k>.7?(k-.7)*1.7:0}else{const k=(q-duty)/(1-duty),e=k*k*(3-2*k);z=S_*(e-.5);y=Math.sin(Math.PI*Math.pow(k,.8))*(.1+.18*r);pt=.51*(1-k)-.3*k}
   const f=pos.clone().addScaledVector(X,sd*.1).addScaledVector(F,z*a);f.y=air?pos.y+.18:footG(f)*.5+pos.y*.5+y*a;return[f,pt*a]};
  const[fl,pl]=foot(1,0),[fr,pr]=foot(-1,.5);
  // হাত দুটো শরীরের পাশে নিচে ঝোলে, পায়ের উল্টো তালে দোলে; দৌড়ালে কনুই ভাঁজ হয়
  const hand=sd=>{if(air||climb)return h.clone().addScaledVector(X,sd*.27).addScaledVector(F,.2).add(V(0,climb?.55+Math.sin(W+sd)*.12:.12,0));
   const th=-sd*Math.cos(W)*a*(.38+.4*r),len=.55-.17*r;
   return h.clone().addScaledVector(X,sd*.215).addScaledVector(F,Math.sin(th)*len+.02+.13*r).add(V(0,.43-Math.cos(th)*len,0))};
  root.position.set(0,0,0);
  draw({h,yaw,lean:climb?.4:.03+a*(.02+.18*r)+crouch,hl:hand(1),hr:hand(-1),fl,fr,pl,pr,hy:0,hp:0,tw:-Math.cos(W)*.07*a,arm:.85,grip:.3})}
  let grab=0;
 function sit(dt){const get=n=>clamp(I[n]+K[n],-1,1),drv=Math.abs(get('tl'))+Math.abs(get('tr'))>.05;tw+=((drv?1:0)-tw)*(1-Math.exp(-dt*6));grab=Math.min(1,grab+dt/.35);
  const inv=space.getWorldQuaternion(new T.Quaternion()).invert();
  const spec=(o,G)=>{const q=inv.clone().multiply(o.getWorldQuaternion(new T.Quaternion()));return{fit:true,p:G.W.clone().applyQuaternion(q).add(space.worldToLocal(o.getWorldPosition(new V3()))),y:G.Y.clone().applyQuaternion(q),n:G.Z.clone().applyQuaternion(q),f:G.f}};
  const base=P0();base.lean=.05+tw*.45+Math.sin(time*1.7)*.008+tw*Math.max(0,get('tl'),get('tr'))*.1;base.h.z+=tw*.12;base.hy=-get('swing')*.55*(1-tw);base.hp=tw?.02:clamp(.12-get('boom')*.2,-.1,.3);
  const hold=(a,b,k)=>{const gl=spec(a,grips[0][k]),gr=spec(b,grips[1][k]);return{...base,gl,gr,hl:gl.p,hr:gr.p}};
  const joy=hold(ANC.jL,ANC.jR,'j'),lev=hold(ANC.tL,ANC.tR,'t'),main=tw<.5?joy:lev;
  draw({...main,mx:grab<1?[base,joy,grab]:[joy,lev,tw]})}
// সিটের ভিউয়ের সাথে কতটা মিশবে (ওঠার শেষ ধাপ / নামার প্রথম ধাপ)
 const ease=k=>k*k*(3-2*k);
 // ===== প্রিমিয়াম ওঠা-নামা: শরীর কী-ফ্রেমে না থেমে একটানা মসৃণ বাঁকা পথে চলে; হাত আগে পৌঁছে আঙুল ধীরে মুড়ে; ভর সাপোর্ট পায়ের দিকে সরে; শ্বাসের দোলা =====
 const sm5=k=>k*k*k*(k*(k*6-15)+10);
 const tan=(i,get)=>{if(i<=0||i>=path.length-1)return 0;const d0=get(path[i])-get(path[i-1]),d1=get(path[i+1])-get(path[i]),t0=path[i].t,t1=path[i+1].t;if(d0*d1<=0)return 0;const m=(d0+d1)/(t0+t1),lim=3*Math.min(Math.abs(d0)/t0,Math.abs(d1)/t1);return Math.sign(m)*Math.min(Math.abs(m),lim)};
 const hs=(k,T,p0,p1,m0,m1)=>{const k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*p0+(k3-2*k2+k)*T*m0+(-2*k3+3*k2)*p1+(k3-k2)*T*m1};
 const spl=(k,get)=>hs(k,path[seg+1].t,get(path[seg]),get(path[seg+1]),tan(seg,get),tan(seg+1,get));
 const pmix=(a,b,k)=>{const o=mix(a,b,ease(k));o.mx=[a,b,sm5(Math.min(1,k/.84))];
  o.h=V(spl(k,p=>p.h.x),spl(k,p=>p.h.y),spl(k,p=>p.h.z));for(const n of['yaw','lean','hp'])o[n]=spl(k,p=>p[n]||0);
  const mvf=(x,y)=>x.distanceTo(y)>.12?Math.sin(k*Math.PI):0,L=mvf(a.fl,b.fl),R=mvf(a.fr,b.fr),F=V(Math.sin(o.yaw),0,Math.cos(o.yaw)),X=V(F.z,0,-F.x);
  o.h.addScaledVector(X,(R-L)*.014);const br=Math.sin(time*1.7);o.lean+=br*.005;o.h.y+=br*.002;return o};
 const seatW=()=>{if(!path[seg+1])return 0;const k=ease(Math.min(1,st/path[seg+1].t));return mode==='in'?(seg===path.length-2?k:0):mode==='out'&&seg===0?1-k:0};
 // নিজের চোখে ওঠা-নামা: মাথার জায়গা থেকে, হাত যেখানে ধরছে সেদিকে তাকিয়ে
 function eyeCam(dt){fpT+=dt;const F=V(Math.sin(pose.yaw),0,Math.cos(pose.yaw)),up=V(0,Math.cos(pose.lean),0).addScaledVector(F,Math.sin(pose.lean));
  const eye=pose.h.clone().addScaledVector(up,.645).addScaledVector(F,.1),mid=WR[0].clone().lerp(WR[1],.5),dir=mid.sub(eye).normalize().addScaledVector(F,1.35).normalize();
  dir.y=clamp(dir.y,-.6,.35);dir.normalize();
  if(mode==='out'&&seg===path.length-2){const k=ease(Math.min(1,st/path[seg+1].t));dir.lerp(V(F.x,-.15,F.z).normalize(),k).normalize();eye.lerp(pose.h.clone().add(V(0,.66,0)).addScaledVector(F,.11),k)}
  const u=seatW();dir.lerp(V(0,-.03,1),u).normalize();
  const w=sp().localToWorld(eye.clone()),d=sp().localToWorld(eye.clone().add(dir)).sub(w).normalize();
  if(u&&eyeL[0])w.lerp(B.Swing.localToWorld(eyeL[0].clone().add(seatV)),u);
  const ya=Math.atan2(d.x,d.z)+lx*(1-u),pi=clamp(Math.asin(clamp(d.y,-1,1))+ly*(1-u),-1.3,1.2);
  look.lerp(V(Math.sin(ya)*Math.cos(pi),Math.sin(pi),Math.cos(ya)*Math.cos(pi)),1-Math.exp(-dt*(u>.9?14:5))).normalize();
  camera.position.copy(fp0).lerp(w,ease(Math.min(1,fpT/.6)));camera.lookAt(camera.position.clone().add(look));
  const fov=72+6*u;if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}}
 // বাটনটা দরজার গায়ে লেগে থাকে; ক্যামেরা ঘুরলেও দরজার জায়গাতেই দেখা যায়
 function placeBtn(){if(mode==='tsit'){wa.style.transform='translate('+(innerWidth-104)+'px,'+(innerHeight-150)+'px)';wa.style.display='block';return}const ex=mode==='walk'&&near(),ts=ex||mode!=='walk'?'':tkSide();let on=ex||!!ts;if(on){camera.updateMatrixWorld();const p=(ex?space.localToWorld(V(1.74,1.95,1.33)):TK.g.localToWorld(M(-7.4,2,ts==='R'?-1.5:1.5))).applyMatrix4(camera.matrixWorldInverse);on=p.z<-.15;
   if(on){p.applyMatrix4(camera.projectionMatrix);const x=clamp((p.x+1)/2*innerWidth,50,innerWidth-50),y=clamp((1-p.y)/2*innerHeight,120,innerHeight-30);wa.style.transform='translate('+(x-43)+'px,'+(y-112)+'px)'}}
  wa.style.display=on?'block':'none'}
 // ===== ট্রাকে ওঠা, ড্রাইভারের চোখে দেখা, চালানো =====
 const tsp=new T.Group();TK.g.add(tsp);let wasMe=false,tv=0,steer=0,tt=0,door3=null,half=8;
 const inTk=()=>mode==='tin'||mode==='tsit'||mode==='tout',sp=()=>inTk()?tsp:space;
 const M=(x,y,z)=>V(x,y,z).applyMatrix4(TK.model.matrix);   // মডেলের মাপ → ট্রাকের মাপ
 // ===== ট্রেলার: আলাদা বডি + ফিফথ হুইল জয়েন্ট =====

  function trlSetup(m){
    const DUMP_SCALE=1.08, KINGPIN_Z=4.98, L=8.20*DUMP_SCALE;
    const K=M(-3.81,0,0); K.y=0;
    const grp=new T.Group(), hold=new T.Group();
    // পুরোনো কন্টেইনার ট্রেইলারের mesh গেমের ট্রাক মডেল থেকে সরানো হচ্ছে।
    for(const o of [...m.children]){
      if(/^(Tr|Trailer)|^(Tyre|Rim)Tr/.test(o.name)) m.remove(o);
    }

    function buildDumpRig(){
    const HINGE_PIVOT = [0, 1.28, -5.18];
    const TAILGATE_PIVOT = [0, 3.12, -5.08];
    const HYDRAULIC_BASE = [0, 1.615, 4.42];
    const HYDRAULIC_TOP_LOCAL = [0, 2.86, 5.02];

    // 13.4-degree Back Dala Slope: Top inside (-5.04), Bottom outside (-5.45)
    const REAR_Y_BOT = 1.37;
    const REAR_Y_TOP = 3.09;
    const REAR_Z_BOT = -5.45;
    const REAR_Z_TOP = -5.04;
    function rearSlopeZ(y, zOffset = 0) {
      const t = (y - REAR_Y_BOT) / (REAR_Y_TOP - REAR_Y_BOT);
      return REAR_Z_BOT + (REAR_Z_TOP - REAR_Z_BOT) * t + zOffset;
    }

    const AXLE_Z_POSITIONS = [-1.85, -3.22, -4.59];
    const WHEEL_TRACK_X = 1.07;
    const FRAME_RAIL_X = 0.54;
    const TIRE_RADIUS = 0.57;
    const TIRE_CENTER_Y = 0.57;

    const PAINT_PRESETS = {
      maroon: new THREE.Color(0.24, 0.022, 0.026),
      blue:   new THREE.Color(0.032, 0.115, 0.255),
      orange: new THREE.Color(0.48, 0.12, 0.018),
      grey:   new THREE.Color(0.14, 0.155, 0.185),
    };

    const CAMERA_PRESETS = {
      front: { yaw: -38, pitch: 15, dist: 9.4, ty: 1.65 },
      rear:  { yaw: 144, pitch: 16, dist: 9.0, ty: 1.65 },
      side:  { yaw: -90, pitch: 6,  dist: 10.6, ty: 1.70 },
      top:   { yaw: -90, pitch: 84, dist: 11.4, ty: 1.55 },
      under: { yaw: -52, pitch: -24, dist: 9.2, ty: 1.35 },
    };

    const state = {
      dumpAngleDeg: 0,
      tailgateOpenDeg: 0,
      tarpOpenFraction: 0,
      explodeFactor: 0,
      showTarp: true,
      showDolly: false,
      landingGearExtended: true,
      paintKey: 'maroon',
      studioLightBg: true,
      wireframe: false,
      autoOrbit: false,
    };

    // =========================================================================
    // 2. PROCEDURAL HIGH-RES PBR TEXTURES
    // =========================================================================
    function makeCanvas(w, h, drawFn, repeat = false) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      tex.anisotropy = 8;
      return tex;
    }

    const texMemphisBadge = makeCanvas(512, 160, (ctx, w, h) => {
      ctx.fillStyle = '#14161b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#eef2f8'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 14); ctx.stroke();
      ctx.strokeStyle = '#9ba5b2'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(22, 22, w - 44, h - 44, 8); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'italic bold 82px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('MEMPHIS', w / 2, h / 2 + 3);
    });

    const texTubWeather = makeCanvas(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#fcfcfc'); g.addColorStop(0.25, '#eeecea');
      g.addColorStop(0.5, '#d4ceca'); g.addColorStop(0.75, '#eeecea'); g.addColorStop(1, '#fcfcfc');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 1; i <= 6; i++) {
        const y = h * (i / 7);
        ctx.strokeStyle = 'rgba(22,16,14,0.28)'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, y + 2); ctx.lineTo(w, y + 2); ctx.stroke();
      }
      let seed = 42;
      const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 1500; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(20,16,14,0.10)' : 'rgba(255,255,255,0.06)';
        ctx.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
      }
    });

    const texTarpWeave = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#3a4a60'; ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1.2;
      for (let p = 0; p < w; p += 4) {
        ctx.strokeStyle = 'rgba(168,188,212,0.15)';
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, h); ctx.stroke();
        ctx.strokeStyle = 'rgba(20,28,40,0.18)';
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(w, p); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(24,32,46,0.47)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(w, 4); ctx.moveTo(0, h - 4); ctx.lineTo(w, h - 4); ctx.stroke();
    }, true);
    texTarpWeave.repeat.set(8, 5);

    const texTireRubber = makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#0f1013'; ctx.fillRect(0, 0, w, h);
      let seed = 99;
      const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 4500; i++) {
        const v = 10 + Math.floor(rnd() * 15);
        ctx.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
        ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
      ctx.strokeStyle = 'rgba(36,39,44,0.43)'; ctx.lineWidth = 3;
      for (const ry of [38, 64, 94, 122, h - 38, h - 64, h - 94, h - 122]) {
        ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(w, ry); ctx.stroke();
      }
      const numLugs = 48, stepX = w / numLugs;
      for (let i = 0; i < numLugs; i++) {
        const x = i * stepX;
        ctx.fillStyle = '#181a1e';
        ctx.fillRect(x + 1, 88, stepX * 0.58, 50);
        ctx.fillRect(x + 1, h - 138, stepX * 0.58, 50);
        ctx.strokeStyle = '#07080a'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, 150); ctx.lineTo(x + stepX * 0.7, 238);
        ctx.moveTo(x + stepX * 0.5, 274); ctx.lineTo(x + stepX * 1.2, 362);
        ctx.stroke();
      }
      for (const cy of [184, 232, 280, 328]) {
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
      }
      ctx.fillStyle = '#3c4048'; ctx.font = 'bold 14px system-ui, sans-serif';
      for (const lx of [22, 195, 368]) {
        ctx.fillText('425/65R22.5', lx, 456);
        ctx.fillText('425/65R22.5', lx, 68);
      }
      for (const lx of [125, 298, 450]) {
        ctx.fillText('ALL STEEL', lx, 456);
      }
    }, true);

    const texMudflapMemphis = makeCanvas(512, 160, (ctx, w, h) => {
      ctx.fillStyle = '#101114'; ctx.fillRect(0, 0, w, h);
      let seed = 77;
      const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 1800; i++) {
        const v = 12 + Math.floor(rnd() * 14);
        ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
        ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
      ctx.strokeStyle = '#34373e'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.roundRect(12, 12, w - 24, h - 24, 10); ctx.stroke();
      ctx.fillStyle = '#42464e';
      ctx.font = 'italic bold 82px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('MEMPHIS', w / 2, h / 2 + 3);
    });

    const texDiamondPlate = makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#6e747e'; ctx.fillRect(0, 0, w, h);
      let seed = 31;
      const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 2200; i++) {
        const v = 96 + Math.floor(rnd() * 32);
        ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
        ctx.fillRect(rnd() * w, rnd() * h, 3, 1.5);
      }
      const cell = 32;
      for (let y = 0, row = 0; y < h; y += cell, row++) {
        for (let x = 0, col = 0; x < w; x += cell, col++) {
          const cx = x + cell * 0.5, cy = y + cell * 0.5;
          const horiz = (row + col) % 2 === 0;
          const dx = horiz ? 8 : 0, dy = horiz ? 0 : 8;
          ctx.lineCap = 'round'; ctx.lineWidth = 5.5;
          ctx.strokeStyle = '#343840';
          ctx.beginPath(); ctx.moveTo(cx - dx + 1.5, cy - dy + 1.5); ctx.lineTo(cx + dx + 1.5, cy + dy + 1.5); ctx.stroke();
          ctx.strokeStyle = '#d0d6e0';
          ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
        }
      }
    }, true);
    texDiamondPlate.repeat.set(1.8, 1.8);

    const texBraidedHose = makeCanvas(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#14161a'; ctx.fillRect(0, 0, w, h);
      const step = 12;
      for (let x = -w; x < w * 2; x += step) {
        ctx.strokeStyle = '#5c626c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, h); ctx.stroke();
        ctx.strokeStyle = '#383c44'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(x + w, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    }, true);
    texBraidedHose.repeat.set(12, 2);

    // =========================================================================
    // 3. 14 PBR MATERIALS (WITH CLEARCOAT & BUMP RELIEF)
    // =========================================================================
    const MATERIALS = {
      TUB_PAINT: new THREE.MeshPhysicalMaterial({
        color: PAINT_PRESETS.maroon.clone(),
        map: texTubWeather,
        bumpMap: texTubWeather,
        bumpScale: 0.004,
        metalness: 0.30,
        roughness: 0.28,
        clearcoat: 0.92,
        clearcoatRoughness: 0.07,
      }),
      CHASSIS_STEEL: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.055, 0.058, 0.066),
        metalness: 0.56,
        roughness: 0.38,
      }),
      CHROME_METAL: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.88, 0.91, 0.94),
        metalness: 0.97,
        roughness: 0.10,
      }),
      RUBBER_TIRE: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.95, 0.95, 0.95),
        map: texTireRubber,
        bumpMap: texTireRubber,
        bumpScale: 0.015,
        metalness: 0.0,
        roughness: 0.84,
      }),
      TARP_FABRIC: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.76, 0.82, 0.90),
        map: texTarpWeave,
        bumpMap: texTarpWeave,
        bumpScale: 0.008,
        metalness: 0.0,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
      REFLECTIVE_WHITE: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.95, 0.96, 0.97),
        metalness: 0.18,
        roughness: 0.20,
        emissive: new THREE.Color(0.08, 0.08, 0.08),
      }),
      REFLECTIVE_RED: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.86, 0.12, 0.12),
        metalness: 0.18,
        roughness: 0.20,
        emissive: new THREE.Color(0.06, 0.01, 0.01),
      }),
      LIGHT_RED: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.72, 0.03, 0.03),
        metalness: 0.05,
        roughness: 0.12,
        emissive: new THREE.Color(0.45, 0.02, 0.02),
      }),
      LIGHT_AMBER: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.84, 0.38, 0.02),
        metalness: 0.05,
        roughness: 0.14,
        emissive: new THREE.Color(0.42, 0.18, 0.01),
      }),
      MEMPHIS_DECAL: new THREE.MeshStandardMaterial({
        color: new THREE.Color(1, 1, 1),
        map: texMemphisBadge,
        metalness: 0.20,
        roughness: 0.30,
      }),
      MUDFLAP_MEMPHIS: new THREE.MeshStandardMaterial({
        color: new THREE.Color(1, 1, 1),
        map: texMudflapMemphis,
        bumpMap: texMudflapMemphis,
        bumpScale: 0.012,
        metalness: 0.0,
        roughness: 0.84,
      }),
      BRASS_FITTING: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.76, 0.56, 0.14),
        metalness: 0.90,
        roughness: 0.22,
      }),
      HYDRAULIC_HOSE: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.48, 0.50, 0.54),
        map: texBraidedHose,
        bumpMap: texBraidedHose,
        bumpScale: 0.008,
        metalness: 0.45,
        roughness: 0.42,
      }),
      DIAMOND_PLATE: new THREE.MeshStandardMaterial({
        color: new THREE.Color(0.86, 0.88, 0.92),
        map: texDiamondPlate,
        bumpMap: texDiamondPlate,
        bumpScale: 0.018,
        metalness: 0.78,
        roughness: 0.32,
      }),
    };

    // =========================================================================
    // 4. MESH ACCUMULATOR (WATER-TIGHT PRISMS, BEVELED BOXES & SMOOTH GRIDS)
    // =========================================================================
    class MeshAccumulator {
      constructor() {
        this.buckets = new Map();
      }
      getBucket(matKey) {
        if (!this.buckets.has(matKey)) {
          this.buckets.set(matKey, { pos: [], nrm: [], uv: [], idx: [] });
        }
        return this.buckets.get(matKey);
      }
      addVertex(matKey, x, y, z, nx, ny, nz, u = 0, v = 0) {
        const b = this.getBucket(matKey);
        const len = Math.hypot(nx, ny, nz);
        let nnx = nx, nny = ny, nnz = nz;
        if (len > 1e-6) { nnx /= len; nny /= len; nnz /= len; } else { nny = 1; }
        const id = b.pos.length / 3;
        b.pos.push(x, y, z);
        b.nrm.push(nnx, nny, nnz);
        b.uv.push(u, v);
        return id;
      }
      addTriangle(matKey, i0, i1, i2) {
        this.getBucket(matKey).idx.push(i0, i1, i2);
      }
      addQuad(matKey, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, u0 = 0, v0 = 0, u1 = 1, v1 = 0, u2 = 1, v2 = 1, u3 = 0, v3 = 1) {
        const ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
        const bx = x2 - x0, by = y2 - y0, bz = z2 - z0;
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const i0 = this.addVertex(matKey, x0, y0, z0, nx, ny, nz, u0, v0);
        const i1 = this.addVertex(matKey, x1, y1, z1, nx, ny, nz, u1, v1);
        const i2 = this.addVertex(matKey, x2, y2, z2, nx, ny, nz, u2, v2);
        const i3 = this.addVertex(matKey, x3, y3, z3, nx, ny, nz, u3, v3);
        this.addTriangle(matKey, i0, i1, i2);
        this.addTriangle(matKey, i0, i2, i3);
      }
      addOutwardQuad(matKey, cx, cy, cz, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3) {
        const ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
        const bx = x2 - x0, by = y2 - y0, bz = z2 - z0;
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const mx = (x0 + x1 + x2 + x3) * 0.25 - cx;
        const my = (y0 + y1 + y2 + y3) * 0.25 - cy;
        const mz = (z0 + z1 + z2 + z3) * 0.25 - cz;
        if (nx * mx + ny * my + nz * mz >= 0) {
          this.addQuad(matKey, x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3);
        } else {
          this.addQuad(matKey, x0, y0, z0, x3, y3, z3, x2, y2, z2, x1, y1, z1);
        }
      }
      addOutwardTri(matKey, cx, cy, cz, x0, y0, z0, x1, y1, z1, x2, y2, z2) {
        const ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
        const bx = x2 - x0, by = y2 - y0, bz = z2 - z0;
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const mx = (x0 + x1 + x2) / 3 - cx, my = (y0 + y1 + y2) / 3 - cy, mz = (z0 + z1 + z2) / 3 - cz;
        const flip = (nx * mx + ny * my + nz * mz) < 0;
        if (flip) { nx = -nx; ny = -ny; nz = -nz; }
        const i0 = this.addVertex(matKey, x0, y0, z0, nx, ny, nz, 0, 0);
        const i1 = this.addVertex(matKey, x1, y1, z1, nx, ny, nz, 1, 0);
        const i2 = this.addVertex(matKey, x2, y2, z2, nx, ny, nz, 0.5, 1);
        if (flip) this.addTriangle(matKey, i0, i2, i1); else this.addTriangle(matKey, i0, i1, i2);
      }
      addHexahedron(matKey, b0, b1, b2, b3, t0, t1, t2, t3) {
        const cx = (b0[0] + b1[0] + b2[0] + b3[0] + t0[0] + t1[0] + t2[0] + t3[0]) * 0.125;
        const cy = (b0[1] + b1[1] + b2[1] + b3[1] + t0[1] + t1[1] + t2[1] + t3[1]) * 0.125;
        const cz = (b0[2] + b1[2] + b2[2] + b3[2] + t0[2] + t1[2] + t2[2] + t3[2]) * 0.125;
        this.addOutwardQuad(matKey, cx, cy, cz, b0[0], b0[1], b0[2], b1[0], b1[1], b1[2], b2[0], b2[1], b2[2], b3[0], b3[1], b3[2]);
        this.addOutwardQuad(matKey, cx, cy, cz, t0[0], t0[1], t0[2], t1[0], t1[1], t1[2], t2[0], t2[1], t2[2], t3[0], t3[1], t3[2]);
        this.addOutwardQuad(matKey, cx, cy, cz, b0[0], b0[1], b0[2], b1[0], b1[1], b1[2], t1[0], t1[1], t1[2], t0[0], t0[1], t0[2]);
        this.addOutwardQuad(matKey, cx, cy, cz, b1[0], b1[1], b1[2], b2[0], b2[1], b2[2], t2[0], t2[1], t2[2], t1[0], t1[1], t1[2]);
        this.addOutwardQuad(matKey, cx, cy, cz, b2[0], b2[1], b2[2], b3[0], b3[1], b3[2], t3[0], t3[1], t3[2], t2[0], t2[1], t2[2]);
        this.addOutwardQuad(matKey, cx, cy, cz, b3[0], b3[1], b3[2], b0[0], b0[1], b0[2], t0[0], t0[1], t0[2], t3[0], t3[1], t3[2]);
      }
      addBox(matKey, cx, cy, cz, sx, sy, sz) {
        const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
        const x0 = cx - hx, x1 = cx + hx, y0 = cy - hy, y1 = cy + hy, z0 = cz - hz, z1 = cz + hz;
        this.addQuad(matKey, x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1);
        this.addQuad(matKey, x1, y0, z0, x0, y0, z0, x0, y1, z0, x1, y1, z0);
        this.addQuad(matKey, x1, y0, z1, x1, y0, z0, x1, y1, z0, x1, y1, z1);
        this.addQuad(matKey, x0, y0, z0, x0, y0, z1, x0, y1, z1, x0, y1, z0);
        this.addQuad(matKey, x0, y1, z1, x1, y1, z1, x1, y1, z0, x0, y1, z0);
        this.addQuad(matKey, x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1);
      }
      addBeveledBox(matKey, cx, cy, cz, sx, sy, sz, bevel = 0.014) {
        const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
        const b = Math.min(bevel, hx * 0.28, hy * 0.28, hz * 0.28);
        if (b < 0.002) { this.addBox(matKey, cx, cy, cz, sx, sy, sz); return; }
        const ox0 = cx - hx, ox1 = cx + hx, oy0 = cy - hy, oy1 = cy + hy, oz0 = cz - hz, oz1 = cz + hz;
        const ix0 = ox0 + b, ix1 = ox1 - b, iy0 = oy0 + b, iy1 = oy1 - b, iz0 = oz0 + b, iz1 = oz1 - b;
        this.addOutwardQuad(matKey, cx, cy, cz, ix0, iy0, oz1, ix1, iy0, oz1, ix1, iy1, oz1, ix0, iy1, oz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ix1, iy0, oz0, ix0, iy0, oz0, ix0, iy1, oz0, ix1, iy1, oz0);
        this.addOutwardQuad(matKey, cx, cy, cz, ox1, iy0, iz1, ox1, iy0, iz0, ox1, iy1, iz0, ox1, iy1, iz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ox0, iy0, iz0, ox0, iy0, iz1, ox0, iy1, iz1, ox0, iy1, iz0);
        this.addOutwardQuad(matKey, cx, cy, cz, ix0, oy1, iz1, ix1, oy1, iz1, ix1, oy1, iz0, ix0, oy1, iz0);
        this.addOutwardQuad(matKey, cx, cy, cz, ix0, oy0, iz0, ix1, oy0, iz0, ix1, oy0, iz1, ix0, oy0, iz1);

        this.addOutwardQuad(matKey, cx, cy, cz, ix0, iy1, oz1, ix1, iy1, oz1, ix1, oy1, iz1, ix0, oy1, iz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ix0, oy0, iz1, ix1, oy0, iz1, ix1, iy0, oz1, ix0, iy0, oz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ix1, iy1, oz0, ix0, iy1, oz0, ix0, oy1, iz0, ix1, oy1, iz0);
        this.addOutwardQuad(matKey, cx, cy, cz, ix1, oy0, iz0, ix0, oy0, iz0, ix0, iy0, oz0, ix1, iy0, oz0);

        this.addOutwardQuad(matKey, cx, cy, cz, ix1, iy0, oz1, ox1, iy0, iz1, ox1, iy1, iz1, ix1, iy1, oz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ox0, iy0, iz1, ix0, iy0, oz1, ix0, iy1, oz1, ox0, iy1, iz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ix0, iy0, oz0, ox0, iy0, iz0, ox0, iy1, iz0, ix0, iy1, oz0);
        this.addOutwardQuad(matKey, cx, cy, cz, ox1, iy0, iz0, ix1, iy0, oz0, ix1, iy1, oz0, ox1, iy1, iz0);

        this.addOutwardQuad(matKey, cx, cy, cz, ox1, iy1, iz1, ox1, iy1, iz0, ix1, oy1, iz0, ix1, oy1, iz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ix1, oy0, iz1, ix1, oy0, iz0, ox1, iy0, iz0, ox1, iy0, iz1);
        this.addOutwardQuad(matKey, cx, cy, cz, ox0, iy1, iz0, ox0, iy1, iz1, ix0, oy1, iz1, ix0, oy1, iz0);
        this.addOutwardQuad(matKey, cx, cy, cz, ix0, oy0, iz0, ix0, oy0, iz1, ox0, iy0, iz1, ox0, iy0, iz0);

        for (const sxSign of [-1, 1]) {
          const pxX = sxSign > 0 ? ox1 : ox0, pxI = sxSign > 0 ? ix1 : ix0;
          for (const sySign of [-1, 1]) {
            const pyY = sySign > 0 ? oy1 : oy0, pyI = sySign > 0 ? iy1 : iy0;
            for (const szSign of [-1, 1]) {
              const pzZ = szSign > 0 ? oz1 : oz0, pzI = szSign > 0 ? iz1 : iz0;
              this.addOutwardTri(matKey, cx, cy, cz, pxX, pyI, pzI, pxI, pyY, pzI, pxI, pyI, pzZ);
            }
          }
        }
      }
      addCylinderBetween(matKey, x0, y0, z0, x1, y1, z1, r0, r1, segments = 24, capStart = true, capEnd = true) {
        const vx = x1 - x0, vy = y1 - y0, vz = z1 - z0;
        const len = Math.hypot(vx, vy, vz);
        if (len < 1e-6) return;
        const ux = vx / len, uy = vy / len, uz = vz / len;
        let rx, ry, rz;
        if (Math.abs(uy) < 0.92) { rx = -uz; ry = 0; rz = ux; } else { rx = 1; ry = 0; rz = 0; }
        const rLen = Math.hypot(rx, ry, rz);
        rx /= rLen; ry /= rLen; rz /= rLen;
        const bx = uy * rz - uz * ry, by = uz * rx - ux * rz, bz = ux * ry - uy * rx;

        const ring0 = [], ring1 = [];
        for (let i = 0; i <= segments; i++) {
          const a = (2 * Math.PI * i) / segments;
          const ca = Math.cos(a), sa = Math.sin(a);
          const nx = rx * ca + bx * sa, ny = ry * ca + by * sa, nz = rz * ca + bz * sa;
          const u = i / segments;
          ring0.push(this.addVertex(matKey, x0 + nx * r0, y0 + ny * r0, z0 + nz * r0, nx, ny, nz, u, 0));
          ring1.push(this.addVertex(matKey, x1 + nx * r1, y1 + ny * r1, z1 + nz * r1, nx, ny, nz, u, 1));
        }
        for (let i = 0; i < segments; i++) {
          this.addTriangle(matKey, ring0[i], ring0[i + 1], ring1[i + 1]);
          this.addTriangle(matKey, ring0[i], ring1[i + 1], ring1[i]);
        }
        if (capStart && r0 > 1e-5) {
          const c0 = this.addVertex(matKey, x0, y0, z0, -ux, -uy, -uz, 0.5, 0.5);
          const capRing = [];
          for (let i = 0; i <= segments; i++) {
            const a = (2 * Math.PI * i) / segments, ca = Math.cos(a), sa = Math.sin(a);
            const px = x0 + (rx * ca + bx * sa) * r0, py = y0 + (ry * ca + by * sa) * r0, pz = z0 + (rz * ca + bz * sa) * r0;
            capRing.push(this.addVertex(matKey, px, py, pz, -ux, -uy, -uz, 0.5 + 0.5 * ca, 0.5 + 0.5 * sa));
          }
          for (let i = 0; i < segments; i++) this.addTriangle(matKey, c0, capRing[i + 1], capRing[i]);
        }
        if (capEnd && r1 > 1e-5) {
          const c1 = this.addVertex(matKey, x1, y1, z1, ux, uy, uz, 0.5, 0.5);
          const capRing = [];
          for (let i = 0; i <= segments; i++) {
            const a = (2 * Math.PI * i) / segments, ca = Math.cos(a), sa = Math.sin(a);
            const px = x1 + (rx * ca + bx * sa) * r1, py = y1 + (ry * ca + by * sa) * r1, pz = z1 + (rz * ca + bz * sa) * r1;
            capRing.push(this.addVertex(matKey, px, py, pz, ux, uy, uz, 0.5 + 0.5 * ca, 0.5 + 0.5 * sa));
          }
          for (let i = 0; i < segments; i++) this.addTriangle(matKey, c1, capRing[i], capRing[i + 1]);
        }
      }
      addCurvedTube(matKey, points, radius, radialSegments = 12) {
        if (points.length < 2) return;
        const rings = [];
        for (let k = 0; k < points.length; k++) {
          const prev = points[Math.max(0, k - 1)];
          const next = points[Math.min(points.length - 1, k + 1)];
          let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
          const tl = Math.hypot(tx, ty, tz) || 1;
          tx /= tl; ty /= tl; tz /= tl;
          let rx, ry, rz;
          if (Math.abs(ty) < 0.92) { rx = -tz; ry = 0; rz = tx; } else { rx = 1; ry = 0; rz = 0; }
          const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
          const bx = ty * rz - tz * ry, by = tz * rx - tx * rz, bz = tx * ry - ty * rx;
          const vCoord = k / (points.length - 1);
          const ring = [];
          for (let i = 0; i <= radialSegments; i++) {
            const a = (2 * Math.PI * i) / radialSegments, ca = Math.cos(a), sa = Math.sin(a);
            const nx = rx * ca + bx * sa, ny = ry * ca + by * sa, nz = rz * ca + bz * sa;
            ring.push(this.addVertex(matKey, points[k][0] + nx * radius, points[k][1] + ny * radius, points[k][2] + nz * radius, nx, ny, nz, i / radialSegments, vCoord));
          }
          rings.push(ring);
        }
        for (let k = 0; k < rings.length - 1; k++) {
          for (let i = 0; i < radialSegments; i++) {
            this.addTriangle(matKey, rings[k][i], rings[k][i + 1], rings[k + 1][i + 1]);
            this.addTriangle(matKey, rings[k][i], rings[k + 1][i + 1], rings[k + 1][i]);
          }
        }
      }
      addWheelLatheX(matKey, cx, cy, cz, profilePoints, radialSegments = 64) {
        const ringCount = profilePoints.length;
        const grid = Array.from({ length: ringCount }, () => new Array(radialSegments + 1));
        for (let j = 0; j < ringCount; j++) {
          const [px, pr] = profilePoints[j];
          const jPrev = Math.max(0, j - 1), jNext = Math.min(ringCount - 1, j + 1);
          const dx = profilePoints[jNext][0] - profilePoints[jPrev][0];
          const dr = profilePoints[jNext][1] - profilePoints[jPrev][1];
          let nX = dr, nR = -dx;
          const nLen = Math.hypot(nX, nR);
          if (nLen > 1e-6) { nX /= nLen; nR /= nLen; } else { nX = 0; nR = 1; }
          const vCoord = j / (ringCount - 1);
          for (let i = 0; i <= radialSegments; i++) {
            const a = (2 * Math.PI * i) / radialSegments, ca = Math.cos(a), sa = Math.sin(a);
            const y = cy + pr * ca, z = cz + pr * sa;
            grid[j][i] = this.addVertex(matKey, cx + px, y, z, nX, nR * ca, nR * sa, i / radialSegments, vCoord);
          }
        }
        for (let j = 0; j < ringCount - 1; j++) {
          for (let i = 0; i < radialSegments; i++) {
            this.addTriangle(matKey, grid[j][i], grid[j + 1][i], grid[j + 1][i + 1]);
            this.addTriangle(matKey, grid[j][i], grid[j + 1][i + 1], grid[j][i + 1]);
          }
        }
      }
      addSmoothGrid(matKey, points, flipWinding = false) {
        const rows = points.length, cols = points[0].length;
        const normals = Array.from({ length: rows }, () => Array.from({ length: cols }, () => [0, 1, 0]));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const rP = Math.max(0, r - 1), rN = Math.min(rows - 1, r + 1);
            const cP = Math.max(0, c - 1), cN = Math.min(cols - 1, c + 1);
            const drx = points[rN][c][0] - points[rP][c][0], dry = points[rN][c][1] - points[rP][c][1], drz = points[rN][c][2] - points[rP][c][2];
            const dcx = points[r][cN][0] - points[r][cP][0], dcy = points[r][cN][1] - points[r][cP][1], dcz = points[r][cN][2] - points[r][cP][2];
            let nx = dry * dcz - drz * dcy, ny = drz * dcx - drx * dcz, nz = drx * dcy - dry * dcx;
            if (flipWinding) { nx = -nx; ny = -ny; nz = -nz; }
            const l = Math.hypot(nx, ny, nz);
            normals[r][c] = l > 1e-6 ? [nx / l, ny / l, nz / l] : [0, 1, 0];
          }
        }
        const vGrid = Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (__, c) => {
            const p = points[r][c], n = normals[r][c];
            return this.addVertex(matKey, p[0], p[1], p[2], n[0], n[1], n[2], c / (cols - 1), r / (rows - 1));
          })
        );
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < cols - 1; c++) {
            const i00 = vGrid[r][c], i10 = vGrid[r + 1][c], i11 = vGrid[r + 1][c + 1], i01 = vGrid[r][c + 1];
            if (!flipWinding) { this.addTriangle(matKey, i00, i10, i11); this.addTriangle(matKey, i00, i11, i01); }
            else { this.addTriangle(matKey, i00, i11, i10); this.addTriangle(matKey, i00, i01, i11); }
          }
        }
      }
      addPerforatedFrameWeb(matKey, xCenter, thickness, yBottom, yTop, zStart, zEnd, holeCentersZ, holeRadius, holeSegments = 32) {
        const xL = xCenter - thickness * 0.5, xR = xCenter + thickness * 0.5, yMid = (yBottom + yTop) * 0.5;
        const halfSpanZ = ((zEnd - zStart) / holeCentersZ.length) * 0.5;
        const mapZ = (ca, sa, cz, z0, z1) => {
          const hz = (z1 - z0) * 0.5, hy = (yTop - yBottom) * 0.5;
          const t = Math.min(Math.abs(ca) > 1e-5 ? hz / Math.abs(ca) : 1e9, Math.abs(sa) > 1e-5 ? hy / Math.abs(sa) : 1e9);
          return Math.max(z0, Math.min(z1, cz + ca * t));
        };
        const mapY = (ca, sa, cz, z0, z1) => {
          const hz = (z1 - z0) * 0.5, hy = (yTop - yBottom) * 0.5;
          const t = Math.min(Math.abs(ca) > 1e-5 ? hz / Math.abs(ca) : 1e9, Math.abs(sa) > 1e-5 ? hy / Math.abs(sa) : 1e9);
          return Math.max(yBottom, Math.min(yTop, yMid + sa * t));
        };
        for (let idx = 0; idx < holeCentersZ.length; idx++) {
          const cz = holeCentersZ[idx];
          const cellZ0 = idx === 0 ? zStart : cz - halfSpanZ;
          const cellZ1 = idx === holeCentersZ.length - 1 ? zEnd : cz + halfSpanZ;
          for (let s = 0; s < holeSegments; s++) {
            const a0 = (2 * Math.PI * s) / holeSegments, a1 = (2 * Math.PI * (s + 1)) / holeSegments;
            const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
            const iz0 = cz + holeRadius * ca0, iy0 = yMid + holeRadius * sa0;
            const iz1 = cz + holeRadius * ca1, iy1 = yMid + holeRadius * sa1;
            const oz0 = mapZ(ca0, sa0, cz, cellZ0, cellZ1), oy0 = mapY(ca0, sa0, cz, cellZ0, cellZ1);
            const oz1 = mapZ(ca1, sa1, cz, cellZ0, cellZ1), oy1 = mapY(ca1, sa1, cz, cellZ0, cellZ1);
            this.addQuad(matKey, xR, iy0, iz0, xR, iy1, iz1, xR, oy1, oz1, xR, oy0, oz0);
            this.addQuad(matKey, xL, oy0, oz0, xL, oy1, oz1, xL, iy1, iz1, xL, iy0, iz0);
            const v0 = this.addVertex(matKey, xL, iy0, iz0, 0, -sa0, -ca0);
            const v1 = this.addVertex(matKey, xR, iy0, iz0, 0, -sa0, -ca0);
            const v2 = this.addVertex(matKey, xR, iy1, iz1, 0, -sa1, -ca1);
            const v3 = this.addVertex(matKey, xL, iy1, iz1, 0, -sa1, -ca1);
            this.addTriangle(matKey, v0, v1, v2);
            this.addTriangle(matKey, v0, v2, v3);
          }
        }
      }
      toGroup(name) {
        const grp = new THREE.Group();
        grp.name = name;
        for (const [matKey, b] of this.buckets.entries()) {
          if (b.idx.length === 0) continue;
          const geom = new THREE.BufferGeometry();
          geom.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
          geom.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
          geom.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
          geom.setIndex(b.idx);
          const mesh = new THREE.Mesh(geom, MATERIALS[matKey]);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          grp.add(mesh);
        }
        return grp;
      }
    }

    // =========================================================================
    // 5. COMPONENT GEOMETRY BUILDERS (100% MATCHING ANDROID APP)
    // =========================================================================
    function addHeavyTruckWheel(acc, cx, cy, cz, isLeft) {
      const dir = isLeft ? -1 : 1;
      const halfW = 0.218, rimR = 0.312, segs = 64;
      const tireProfile = [
        [-dir * 0.148, rimR], [-dir * 0.168, 0.334], [-dir * 0.202, 0.388], [-dir * 0.224, 0.472],
        [-dir * 0.215, 0.544], [-dir * 0.186, 0.568], [-dir * 0.142, 0.570], [-dir * 0.130, 0.550],
        [-dir * 0.118, 0.570], [-dir * 0.070, 0.570], [-dir * 0.058, 0.550], [-dir * 0.046, 0.570],
        [-dir * 0.010, 0.570], [0, 0.550], [dir * 0.010, 0.570], [dir * 0.046, 0.570],
        [dir * 0.058, 0.550], [dir * 0.070, 0.570], [dir * 0.118, 0.570], [dir * 0.130, 0.550],
        [dir * 0.142, 0.570], [dir * 0.186, 0.568], [dir * 0.215, 0.544], [dir * 0.224, 0.472],
        [dir * 0.202, 0.388], [dir * 0.168, 0.334], [dir * 0.148, rimR]
      ];
      acc.addWheelLatheX('RUBBER_TIRE', cx, cy, cz, tireProfile, segs);

      const lugCount = 48;
      for (let i = 0; i < lugCount; i++) {
        const a0 = (2 * Math.PI * i) / lugCount, a1 = a0 + ((2 * Math.PI) / lugCount) * 0.56;
        const ca0 = Math.cos(a0), sa0 = Math.sin(a0), ca1 = Math.cos(a1), sa1 = Math.sin(a1);
        const rIn = 0.550, rOut = 0.575;
        for (const s of [-1, 1]) {
          const xIn = cx + s * (halfW - 0.058), xOut = cx + s * (halfW - 0.008);
          acc.addQuad('RUBBER_TIRE', xIn, cy + rOut * ca0, cz + rOut * sa0, xOut, cy + rOut * ca0, cz + rOut * sa0, xOut, cy + rOut * ca1, cz + rOut * sa1, xIn, cy + rOut * ca1, cz + rOut * sa1);
          acc.addQuad('RUBBER_TIRE', xIn, cy + rIn * ca0, cz + rIn * sa0, xOut, cy + rIn * ca0, cz + rIn * sa0, xOut, cy + rOut * ca0, cz + rOut * sa0, xIn, cy + rOut * ca0, cz + rOut * sa0);
          acc.addQuad('RUBBER_TIRE', xOut, cy + rIn * ca1, cz + rIn * sa1, xIn, cy + rIn * ca1, cz + rIn * sa1, xIn, cy + rOut * ca1, cz + rOut * sa1, xOut, cy + rOut * ca1, cz + rOut * sa1);
        }
      }

      const rimProfile = [
        [-dir * 0.158, 0.298], [-dir * 0.148, rimR], [-dir * 0.088, 0.304], [dir * 0.012, 0.244],
        [dir * 0.068, 0.242], [dir * 0.128, 0.296], [dir * 0.168, 0.322], [dir * 0.180, 0.322],
        [dir * 0.174, 0.296], [dir * 0.112, 0.268], [dir * 0.042, 0.226], [dir * 0.010, 0.185], [dir * 0.010, 0.075]
      ];
      acc.addWheelLatheX('CHROME_METAL', cx, cy, cz, rimProfile, segs);

      acc.addCylinderBetween('CHASSIS_STEEL', cx - dir * 0.175, cy, cz, cx + dir * 0.022, cy, cz, 0.228, 0.198, 36);
      acc.addCylinderBetween('CHROME_METAL', cx + dir * 0.012, cy, cz, cx + dir * 0.126, cy, cz, 0.096, 0.084, 32);
      acc.addCylinderBetween('CHASSIS_STEEL', cx + dir * 0.124, cy, cz, cx + dir * 0.144, cy, cz, 0.054, 0.046, 24);
      acc.addCylinderBetween('REFLECTIVE_RED', cx + dir * 0.142, cy, cz, cx + dir * 0.150, cy, cz, 0.022, 0.020, 16);

      for (let k = 0; k < 10; k++) {
        const a = (2 * Math.PI * k) / 10, ly = cy + 0.152 * Math.cos(a), lz = cz + 0.152 * Math.sin(a);
        acc.addCylinderBetween('CHROME_METAL', cx + dir * 0.015, ly, lz, cx + dir * 0.062, ly, lz, 0.019, 0.017, 6);
        acc.addCylinderBetween('CHASSIS_STEEL', cx + dir * 0.060, ly, lz, cx + dir * 0.074, ly, lz, 0.010, 0.009, 10);
      }
      for (let b = 0; b < 8; b++) {
        const a = (2 * Math.PI * b) / 8, hy = cy + 0.068 * Math.cos(a), hz = cz + 0.068 * Math.sin(a);
        acc.addCylinderBetween('CHROME_METAL', cx + dir * 0.118, hy, hz, cx + dir * 0.138, hy, hz, 0.009, 0.009, 6);
      }
      for (let v = 0; v < 10; v++) {
        const a = (2 * Math.PI * (v + 0.5)) / 10, vy = cy + 0.247 * Math.cos(a), vz = cz + 0.247 * Math.sin(a);
        acc.addCylinderBetween('CHROME_METAL', cx + dir * 0.068, vy, vz, cx + dir * 0.086, vy, vz, 0.028, 0.026, 14);
        acc.addCylinderBetween('CHASSIS_STEEL', cx + dir * 0.064, vy, vz, cx + dir * 0.089, vy, vz, 0.021, 0.021, 14);
      }
      acc.addCylinderBetween('BRASS_FITTING', cx + dir * 0.085, cy + 0.258, cz, cx + dir * 0.145, cy + 0.242, cz, 0.007, 0.007, 8);
    }

    function buildDumpTub() {
      const acc = new MeshAccumulator();
      const zRearTop = -5.02, zNoseBottom = 2.68, zNoseTop = 5.02;

      const outerProfile = [[-1.33, 3.08], [-1.30, 2.94], [-1.27, 2.04]];
      for (let i = 1; i <= 10; i++) {
        const a = Math.PI * (i / 11);
        outerProfile.push([-Math.cos(a) * 1.27, 2.04 - Math.sin(a) * 0.80]);
      }
      outerProfile.push([1.27, 2.04], [1.30, 2.94], [1.33, 3.08]);

      const innerProfile = [[-1.22, 3.08], [-1.20, 2.92], [-1.17, 2.06]];
      for (let i = 1; i <= 10; i++) {
        const a = Math.PI * (i / 11);
        innerProfile.push([-Math.cos(a) * 1.17, 2.06 - Math.sin(a) * 0.72]);
      }
      innerProfile.push([1.17, 2.06], [1.20, 2.92], [1.22, 3.08]);

      const zAtStation = (y, zb, zt) => zb + (zt - zb) * Math.max(0, Math.min(1, (y - 1.24) / (3.08 - 1.24)));

      const bodyCols = outerProfile.length, zStations = 18;
      const outerGrid = Array.from({ length: zStations + 1 }, () => new Array(bodyCols));
      const innerGrid = Array.from({ length: zStations + 1 }, () => new Array(bodyCols));
      for (let r = 0; r <= zStations; r++) {
        const t = r / zStations;
        for (let c = 0; c < bodyCols; c++) {
          const [ox, oy] = outerProfile[c], [ix, iy] = innerProfile[c];
          const ozR = rearSlopeZ(oy), izR = rearSlopeZ(iy);
          const ozF = zAtStation(oy, zNoseBottom, zNoseTop), izF = zAtStation(iy, zNoseBottom - 0.08, zNoseTop - 0.08);
          outerGrid[r][c] = [ox, oy, ozR + (ozF - ozR) * t];
          innerGrid[r][c] = [ix, iy, izR + (izF - izR) * t];
        }
      }
      acc.addSmoothGrid('TUB_PAINT', outerGrid, true);
      acc.addSmoothGrid('TUB_PAINT', innerGrid, false);

      for (let r = 0; r < zStations; r++) {
        const z0 = outerGrid[r][0][2], z1 = outerGrid[r + 1][0][2];
        acc.addQuad('TUB_PAINT', -1.33, 3.08, z0, -1.22, 3.08, z0, -1.22, 3.08, z1, -1.33, 3.08, z1);
        acc.addQuad('TUB_PAINT', 1.22, 3.08, z0, 1.33, 3.08, z0, 1.33, 3.08, z1, 1.22, 3.08, z1);
      }

      // Thick under-tub rear steel sill & raised height channel above main frame rail
      acc.addBeveledBox('CHASSIS_STEEL', 0, 1.340, -5.28, 2.38, 0.055, 0.28, 0.008);

      // Interior floor wear strips
      for (const fx of [-0.62, -0.30, 0, 0.30, 0.62]) {
        const wy = Math.abs(fx) > 0.45 ? 1.44 : 1.36;
        acc.addBeveledBox('CHASSIS_STEEL', fx, wy, (-5.20 + zNoseBottom) * 0.5, 0.060, 0.028, (zNoseBottom + 5.20) - 0.30, 0.006);
      }

      // Smooth sloped front bulkhead with deep recessed hydraulic pocket
      const noseRows = 12, noseCols = 13;
      const noseOut = Array.from({ length: noseRows }, () => new Array(noseCols));
      const noseIn = Array.from({ length: noseRows }, () => new Array(noseCols));
      for (let r = 0; r < noseRows; r++) {
        const ty = r / (noseRows - 1), y = 1.26 + (3.08 - 1.26) * ty;
        const zOut = zAtStation(y, zNoseBottom, zNoseTop), zIn = zOut - 0.09;
        const curveT = Math.max(0, Math.min(1, (y - 1.24) / (2.04 - 1.24)));
        const hw = Math.max(0.24, y < 2.04 ? Math.sqrt(1 - (1 - curveT) * (1 - curveT)) * 1.27 : 1.27 + (1.33 - 1.27) * ((y - 2.04) / (3.08 - 2.04)));
        for (let c = 0; c < noseCols; c++) {
          const x = ((c / (noseCols - 1)) * 2 - 1) * hw, ax = Math.abs(x);
          const pocket = (ax < 0.30 && ty > 0.08 && ty < 0.94) ? -0.28 * (1 - (ax / 0.30) * 0.65) : 0;
          noseOut[r][c] = [x, y, zOut + pocket];
          noseIn[r][c] = [x * 0.93, y, zIn + pocket];
        }
      }
      acc.addSmoothGrid('TUB_PAINT', noseOut, true);
      acc.addSmoothGrid('TUB_PAINT', noseIn, false);

      // Tapered trapezoidal hydraulic doghouse box
      const dhWT = 0.23, dhWB = 0.30, dhZBT = 4.82, dhZBB = 4.46, dhZFT = 5.30, dhZFB = 5.42, dhYT = 3.12, dhYB = 2.56;
      acc.addQuad('TUB_PAINT', -dhWT, dhYT, dhZFT, dhWT, dhYT, dhZFT, dhWT, dhYT, dhZBT, -dhWT, dhYT, dhZBT);
      acc.addQuad('TUB_PAINT', -dhWB, dhYB, dhZFB, dhWB, dhYB, dhZFB, dhWT, dhYT, dhZFT, -dhWT, dhYT, dhZFT);
      acc.addQuad('CHASSIS_STEEL', dhWB, dhYB, dhZBB, -dhWB, dhYB, dhZBB, -dhWT, dhYT, dhZBT, dhWT, dhYT, dhZBT);
      acc.addQuad('TUB_PAINT', -dhWB, dhYB, dhZBB, -dhWB, dhYB, dhZFB, -dhWT, dhYT, dhZFT, -dhWT, dhYT, dhZBT);
      acc.addQuad('TUB_PAINT', dhWB, dhYB, dhZFB, dhWB, dhYB, dhZBB, dhWT, dhYT, dhZBT, dhWT, dhYT, dhZFT);
      acc.addQuad('CHASSIS_STEEL', -dhWB + 0.02, dhYB, dhZFB - 0.03, -dhWB + 0.02, dhYB, dhZBB, -dhWT + 0.02, dhYT - 0.03, dhZBT, -dhWT + 0.02, dhYT - 0.03, dhZFT - 0.03);
      acc.addQuad('CHASSIS_STEEL', dhWB - 0.02, dhYB, dhZBB, dhWB - 0.02, dhYB, dhZFB - 0.03, dhWT - 0.02, dhYT - 0.03, dhZFT - 0.03, dhWT - 0.02, dhYT - 0.03, dhZBT);

      for (const side of [-1, 1]) {
        acc.addCylinderBetween('CHASSIS_STEEL', side * (dhWB - 0.01), dhYB + 0.075, dhZFB - 0.12, side * (dhWB + 0.025), dhYB + 0.075, dhZFB - 0.12, 0.016, 0.016, 8);
        const rxIn = Math.min(side * 0.28, side * 0.42), rxOut = Math.max(side * 0.28, side * 0.42);
        acc.addQuad('TUB_PAINT', rxIn, 1.38, 3.04, rxOut, 1.38, 3.04, rxOut, 3.06, 5.18, rxIn, 3.06, 5.18);
        acc.addQuad('TUB_PAINT', rxIn, 1.38, 2.66, rxIn, 1.38, 3.04, rxIn, 3.06, 5.18, rxIn, 3.06, 4.78);
        acc.addQuad('TUB_PAINT', rxOut, 1.38, 3.04, rxOut, 1.38, 2.66, rxOut, 3.06, 4.78, rxOut, 3.06, 5.18);
        acc.addQuad('TUB_PAINT', rxIn, 3.06, 5.18, rxOut, 3.06, 5.18, rxOut, 3.06, 4.78, rxIn, 3.06, 4.78);
        acc.addQuad('TUB_PAINT', rxIn, 1.38, 2.66, rxOut, 1.38, 2.66, rxOut, 1.38, 3.04, rxIn, 1.38, 3.04);

        const wxIn = Math.min(side * 0.96, side * 1.07), wxOut = Math.max(side * 0.96, side * 1.07);
        acc.addQuad('TUB_PAINT', wxIn, 1.96, 3.64, wxOut, 1.96, 3.64, wxOut, 3.04, 5.04, wxIn, 3.04, 5.04);
        acc.addQuad('TUB_PAINT', wxIn, 1.96, 3.48, wxIn, 1.96, 3.64, wxIn, 3.04, 5.04, wxIn, 3.04, 4.86);
        acc.addQuad('TUB_PAINT', wxOut, 1.96, 3.64, wxOut, 1.96, 3.48, wxOut, 3.04, 4.86, wxOut, 3.04, 5.04);
      }

      const railCZ = (zRearTop + zNoseTop) * 0.5, railLen = zNoseTop - zRearTop;
      for (const side of [-1, 1]) {
        acc.addBeveledBox('TUB_PAINT', side * 1.31, 3.05, railCZ, 0.16, 0.11, railLen, 0.014);
        acc.addBeveledBox('TUB_PAINT', side * 1.315, 2.86, railCZ, 0.085, 0.082, railLen - 0.10, 0.012);
        acc.addBox('REFLECTIVE_WHITE', side * 1.360, 2.86, railCZ - 0.04, 0.010, 0.036, railLen - 0.34);
        for (const mz of [-4.55, -2.70, -0.85, 1.05, 2.95, 4.60]) {
          acc.addBox('CHROME_METAL', side * 1.365, 2.86, mz, 0.012, 0.052, 0.114);
          acc.addBox('LIGHT_AMBER', side * 1.374, 2.86, mz, 0.010, 0.032, 0.080);
        }
        acc.addBox('CHROME_METAL', side * 1.29, 2.75, 4.78, 0.028, 0.052, 0.105);
        acc.addBox('LIGHT_AMBER', side * 1.305, 2.75, 4.78, 0.014, 0.032, 0.074);
        acc.addBox('REFLECTIVE_WHITE', side * 1.285, 2.84, 4.68, 0.010, 0.068, 0.145);
        for (const hz of [-4.05, -2.25, -0.45, 1.35, 3.15, 4.55]) {
          acc.addBeveledBox('TUB_PAINT', side * 1.33, 2.955, hz, 0.068, 0.13, 0.095, 0.008);
          acc.addCylinderBetween('CHROME_METAL', side * 1.362, 3.04, hz, side * 1.380, 3.04, hz, 0.009, 0.009, 6);
        }

        // Thick solid 13.4-deg sloped rear corner steel buttress plate ("Frame Panel Thickness")
        const pxIn = Math.min(side * 1.20, side * 1.38), pxOut = Math.max(side * 1.20, side * 1.38);
        const pzFront = -4.88, pzBotBack = rearSlopeZ(1.36, -0.02), pzTopBack = rearSlopeZ(3.12, -0.02);
        acc.addHexahedron('TUB_PAINT',
          [pxIn, 1.36, pzBotBack], [pxOut, 1.36, pzBotBack], [pxOut, 1.36, pzFront], [pxIn, 1.36, pzFront],
          [pxIn, 3.12, pzTopBack], [pxOut, 3.12, pzTopBack], [pxOut, 3.12, pzFront], [pxIn, 3.12, pzFront]
        );
        const fxIn = Math.min(side * 1.225, side * 1.36), fxOut = Math.max(side * 1.225, side * 1.36);
        acc.addHexahedron('TUB_PAINT',
          [fxIn, 1.36, rearSlopeZ(1.36, -0.19)], [fxOut, 1.36, rearSlopeZ(1.36, -0.19)], [fxOut, 1.36, pzBotBack], [fxIn, 1.36, pzBotBack],
          [fxIn, 3.12, rearSlopeZ(3.12, -0.19)], [fxOut, 3.12, rearSlopeZ(3.12, -0.19)], [fxOut, 3.12, pzTopBack], [fxIn, 3.12, pzTopBack]
        );
        acc.addBeveledBox('TUB_PAINT', side * 1.29, 3.13, -5.01, 0.17, 0.16, 0.25, 0.014);
        acc.addBeveledBox('CHASSIS_STEEL', side * 1.32, 3.13, -4.97, 0.13, 0.10, 0.15, 0.010);
        acc.addCylinderBetween('RUBBER_TIRE', side * 1.26, 3.13, -4.97, side * 1.40, 3.13, -4.97, 0.032, 0.032, 14);
        acc.addCylinderBetween('CHROME_METAL', side * 1.39, 3.13, -4.97, side * 1.42, 3.13, -4.97, 0.016, 0.016, 10);
      }

      acc.addBeveledBox('TUB_PAINT', 0, 3.05, zNoseTop + 0.06, 2.74, 0.12, 0.18, 0.014);

      // Left access ladder
      const lX = -1.38, lZ0 = -4.60, lZ1 = -4.10;
      acc.addCylinderBetween('CHASSIS_STEEL', lX, 1.24, lZ0, lX, 3.06, lZ0, 0.020, 0.020, 12);
      acc.addCylinderBetween('CHASSIS_STEEL', lX, 1.24, lZ1, lX, 3.06, lZ1, 0.020, 0.020, 12);
      for (const rY of [1.42, 1.72, 2.02, 2.32, 2.62, 2.92]) {
        acc.addCylinderBetween('CHASSIS_STEEL', lX, rY, lZ0, lX, rY, lZ1, 0.015, 0.015, 12);
      }
      for (const sy of [1.54, 2.86]) for (const sz of [lZ0, lZ1]) {
        acc.addCylinderBetween('CHASSIS_STEEL', -1.27, sy, sz, lX, sy, sz, 0.016, 0.016, 10);
      }

      // MEMPHIS flank decals
      acc.addBox('CHASSIS_STEEL', -1.305, 2.49, 2.435, 0.018, 0.34, 1.02);
      acc.addQuad('MEMPHIS_DECAL', -1.317, 2.34, 1.95, -1.317, 2.34, 2.92, -1.317, 2.64, 2.92, -1.317, 2.64, 1.95, 0, 1, 1, 1, 1, 0, 0, 0);
      acc.addBox('CHASSIS_STEEL', 1.305, 2.49, 2.435, 0.018, 0.34, 1.02);
      acc.addQuad('MEMPHIS_DECAL', 1.317, 2.34, 2.92, 1.317, 2.34, 1.95, 1.317, 2.64, 1.95, 1.317, 2.64, 2.92, 0, 1, 1, 1, 1, 0, 0, 0);

      return acc.toGroup('dump');
    }

    function buildRearTailgate() {
      const acc = new MeshAccumulator();
      const zInnerOff = -0.01, zPocketOff = -0.06, zOuterOff = -0.195;
      const addSlopedBox = (mat, x0, x1, y0, y1, zBack, zFront) => {
        acc.addHexahedron(mat,
          [x0, y0, rearSlopeZ(y0, zFront)], [x1, y0, rearSlopeZ(y0, zFront)],
          [x1, y0, rearSlopeZ(y0, zBack)],  [x0, y0, rearSlopeZ(y0, zBack)],
          [x0, y1, rearSlopeZ(y1, zFront)], [x1, y1, rearSlopeZ(y1, zFront)],
          [x1, y1, rearSlopeZ(y1, zBack)],  [x0, y1, rearSlopeZ(y1, zBack)]
        );
      };

      addSlopedBox('TUB_PAINT', -1.19, 1.19, 1.44, 3.06, zInnerOff, zPocketOff);

      const zTopO = rearSlopeZ(3.09, zOuterOff), zTopI = rearSlopeZ(3.09, zInnerOff), archSegs = 22;
      for (let i = 0; i < archSegs; i++) {
        const t0 = (i / archSegs) * 2 - 1, t1 = ((i + 1) / archSegs) * 2 - 1;
        const x0 = t0 * 1.21, x1 = t1 * 1.21;
        const y0 = 3.09 + 0.30 * (1 - t0 * t0), y1 = 3.09 + 0.30 * (1 - t1 * t1);
        acc.addQuad('TUB_PAINT', x1, 3.09, zTopO, x0, 3.09, zTopO, x0, y0, zTopO, x1, y1, zTopO);
        acc.addQuad('TUB_PAINT', x0, 3.09, zTopI, x1, 3.09, zTopI, x1, y1, zTopI, x0, y0, zTopI);
        acc.addQuad('TUB_PAINT', x0, y0, zTopI, x1, y1, zTopI, x1, y1, zTopO, x0, y0, zTopO);
      }

      addSlopedBox('TUB_PAINT', -1.22, 1.22, 2.94, 3.09, zInnerOff, zOuterOff);
      addSlopedBox('TUB_PAINT', -1.22, 1.22, 1.36, 1.56, zInnerOff, zOuterOff);
      addSlopedBox('REFLECTIVE_WHITE', -1.17, 1.17, 2.985, 3.035, zOuterOff + 0.002, zOuterOff - 0.014);

      const gateTapeSegs = 12, gateTapeW = 2.32, gateSegW = gateTapeW / gateTapeSegs;
      for (let i = 0; i < gateTapeSegs; i++) {
        const gx0 = -gateTapeW * 0.5 + gateSegW * i + 0.003;
        const gx1 = -gateTapeW * 0.5 + gateSegW * (i + 1) - 0.003;
        addSlopedBox(i % 2 === 0 ? 'REFLECTIVE_RED' : 'REFLECTIVE_WHITE', gx0, gx1, 1.385, 1.432, zOuterOff + 0.002, zOuterOff - 0.014);
      }

      // Bold high-relief sloped horizontal Center V-Rib
      const rW = 1.08;
      acc.addQuad('TUB_PAINT', rW, 2.31, rearSlopeZ(2.31, zOuterOff), -rW, 2.31, rearSlopeZ(2.31, zOuterOff), -rW, 2.37, rearSlopeZ(2.37, zPocketOff), rW, 2.37, rearSlopeZ(2.37, zPocketOff));
      acc.addQuad('TUB_PAINT', rW, 2.22, rearSlopeZ(2.22, zOuterOff), -rW, 2.22, rearSlopeZ(2.22, zOuterOff), -rW, 2.31, rearSlopeZ(2.31, zOuterOff), rW, 2.31, rearSlopeZ(2.31, zOuterOff));
      acc.addQuad('TUB_PAINT', rW, 2.15, rearSlopeZ(2.15, zPocketOff), -rW, 2.15, rearSlopeZ(2.15, zPocketOff), -rW, 2.22, rearSlopeZ(2.22, zOuterOff), rW, 2.22, rearSlopeZ(2.22, zOuterOff));

      for (const side of [-1, 1]) {
        const sx0 = Math.min(side * 1.08, side * 1.22), sx1 = Math.max(side * 1.08, side * 1.22);
        addSlopedBox('TUB_PAINT', sx0, sx1, 1.38, 3.09, zInnerOff, zOuterOff);
        acc.addCylinderBetween('TUB_PAINT', side * 1.21, 1.42, rearSlopeZ(1.42, -0.115), side * 1.21, 3.06, rearSlopeZ(3.06, -0.115), 0.028, 0.028, 14);
        for (const hy of [1.74, 2.86]) {
          acc.addCylinderBetween('TUB_PAINT', side * 1.21, hy - 0.075, rearSlopeZ(hy - 0.075, -0.115), side * 1.21, hy + 0.075, rearSlopeZ(hy + 0.075, -0.115), 0.044, 0.044, 14);
          acc.addCylinderBetween('CHROME_METAL', side * 1.21, hy - 0.095, rearSlopeZ(hy - 0.095, -0.115), side * 1.21, hy + 0.095, rearSlopeZ(hy + 0.095, -0.115), 0.020, 0.020, 10);
        }
        acc.addBeveledBox('TUB_PAINT', side * 1.22, 3.11, rearSlopeZ(3.11, -0.05), 0.13, 0.16, 0.22, 0.012);
        acc.addCylinderBetween('CHROME_METAL', side * 1.12, 3.12, rearSlopeZ(3.12, -0.05), side * 1.32, 3.12, rearSlopeZ(3.12, -0.05), 0.026, 0.026, 14);
        acc.addBox('CHASSIS_STEEL', side * 1.10, 1.34, rearSlopeZ(1.34, -0.07), 0.11, 0.16, 0.22);
        acc.addCylinderBetween('CHROME_METAL', side * 1.10, 1.32, rearSlopeZ(1.32, -0.13), side * 1.10, 1.44, rearSlopeZ(1.44, -0.19), 0.022, 0.018, 10);
        addSlopedBox('RUBBER_TIRE', Math.min(side * 1.195, side * 1.225), Math.max(side * 1.195, side * 1.225), 1.40, 3.06, 0.01, -0.015);

        const lx0 = Math.min(side * 0.77, side * 0.97), lx1 = Math.max(side * 0.77, side * 0.97);
        const vx0 = Math.min(side * 0.945, side * 0.975), vx1 = Math.max(side * 0.945, side * 0.975);
        addSlopedBox('REFLECTIVE_WHITE', lx0, lx1, 2.815, 2.845, zPocketOff + 0.002, zPocketOff - 0.010);
        addSlopedBox('REFLECTIVE_WHITE', vx0, vx1, 2.645, 2.835, zPocketOff + 0.002, zPocketOff - 0.010);
        if (side > 0) {
          addSlopedBox('REFLECTIVE_WHITE', lx0, lx1, 1.635, 1.665, zPocketOff + 0.002, zPocketOff - 0.010);
          addSlopedBox('REFLECTIVE_WHITE', vx0, vx1, 1.645, 1.835, zPocketOff + 0.002, zPocketOff - 0.010);
        }
      }

      acc.addBox('RUBBER_TIRE', 0, 1.36, rearSlopeZ(1.36, -0.01), 2.38, 0.035, 0.026);
      addSlopedBox('CHASSIS_STEEL', -0.39, 0.39, 1.82, 2.06, zPocketOff + 0.002, zPocketOff - 0.012);
      acc.addQuad('MEMPHIS_DECAL',
        0.37, 1.83, rearSlopeZ(1.83, zPocketOff - 0.016),
        -0.37, 1.83, rearSlopeZ(1.83, zPocketOff - 0.016),
        -0.37, 2.05, rearSlopeZ(2.05, zPocketOff - 0.016),
        0.37, 2.05, rearSlopeZ(2.05, zPocketOff - 0.016),
        0, 1, 1, 1, 1, 0, 0, 0
      );
      addSlopedBox('CHROME_METAL', -0.95, -0.73, 1.605, 1.755, zPocketOff + 0.002, zPocketOff - 0.012);
      addSlopedBox('CHASSIS_STEEL', -0.925, -0.755, 1.63, 1.73, zPocketOff - 0.010, zPocketOff - 0.018);

      return acc.toGroup('rear_door');
    }

    function buildScallopedTarpCover(openFrac) {
      const acc = new MeshAccumulator();
      const zRearClosed = -4.98, zFrontRoller = 4.98;
      const clamped = Math.max(0, Math.min(0.96, openFrac));
      const zStart = zRearClosed + (zFrontRoller - 0.35 - zRearClosed) * clamped;
      const bays = 6, segsBay = 14, totalRows = bays * segsBay + 1, archCols = 24, halfW = 1.28, baseY = 3.09, archH = 0.30;
      const grid = Array.from({ length: totalRows }, () => new Array(archCols));
      for (let r = 0; r < totalRows; r++) {
        const tz = r / (totalRows - 1), z = zStart + (zFrontRoller - zStart) * tz;
        const bayPos = tz * bays, bayFrac = bayPos - Math.floor(bayPos);
        const sag = 0.12 * (1 - clamped * 0.4) * 4 * bayFrac * (1 - bayFrac);
        for (let c = 0; c < archCols; c++) {
          const tx = (c / (archCols - 1)) * 2 - 1, x = tx * halfW, arch = archH * (1 - tx * tx);
          grid[r][c] = [x, baseY + arch * (1 - sag / archH) - sag * 0.25 * (1 - tx * tx), z];
        }
      }
      acc.addSmoothGrid('TARP_FABRIC', grid, true);

      for (let b = 0; b <= bays; b++) {
        const bz = zStart + (zFrontRoller - zStart) * (b / bays);
        for (let i = 0; i < 16; i++) {
          const t0 = (i / 16) * 2 - 1, t1 = ((i + 1) / 16) * 2 - 1;
          acc.addCylinderBetween('CHASSIS_STEEL', t0 * halfW, baseY + archH * (1 - t0 * t0) + 0.008, bz, t1 * halfW, baseY + archH * (1 - t1 * t1) + 0.008, bz, 0.015, 0.015, 8);
        }
      }
      for (const side of [-1, 1]) {
        acc.addCylinderBetween('CHROME_METAL', side * 1.28, 3.12, zRearClosed, side * 1.28, 3.12, zFrontRoller + 0.16, 0.015, 0.015, 10);
        if (clamped < 0.35) {
          for (const hz of [-3.9, -2.1, -0.3, 1.5, 3.2, 4.4]) {
            const sz = Math.max(zStart + 0.05, hz);
            acc.addCylinderBetween('CHASSIS_STEEL', side * 1.28, 3.09, sz, side * 1.35, 2.91, sz, 0.011, 0.011, 8);
          }
        }
      }
      acc.addCylinderBetween('CHROME_METAL', -1.39, 3.15, 5.14, 1.39, 3.15, 5.14, 0.052, 0.052, 24);
      const rolledR = 0.056 + clamped * 0.085;
      acc.addCylinderBetween('TARP_FABRIC', -1.27, 3.15, 5.14, 1.27, 3.15, 5.14, rolledR, rolledR, 24);
      for (const side of [-1, 1]) {
        acc.addCylinderBetween('CHROME_METAL', side * 1.33, 3.15, 5.14, side * 1.43, 3.15, 5.14, 0.088, 0.088, 24);
        acc.addCylinderBetween('CHASSIS_STEEL', side * 1.428, 3.15, 5.14, side * 1.442, 3.15, 5.14, 0.068, 0.064, 20);
        acc.addCylinderBetween('BRASS_FITTING', side * 1.440, 3.15, 5.14, side * 1.464, 3.15, 5.14, 0.034, 0.028, 16);
        acc.addCylinderBetween('CHROME_METAL', side * 1.462, 3.15, 5.14, side * 1.474, 3.15, 5.14, 0.015, 0.015, 6);
      }
      return acc.toGroup('cover');
    }

    function buildTelescopicHydraulicCylinder(dumpAngleDeg) {
      const acc = new MeshAccumulator();
      const rad = (dumpAngleDeg * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad);
      const dy = HYDRAULIC_TOP_LOCAL[1] - HINGE_PIVOT[1], dz = HYDRAULIC_TOP_LOCAL[2] - HINGE_PIVOT[2];
      const topY = HINGE_PIVOT[1] + dy * c + dz * s, topZ = HINGE_PIVOT[2] - dy * s + dz * c;
      const [bx, by, bz] = HYDRAULIC_BASE;
      const vx = -bx, vy = topY - by, vz = topZ - bz, totalLen = Math.hypot(vx, vy, vz);
      const ux = vx / totalLen, uy = vy / totalLen, uz = vz / totalLen;
      const fLen = Math.max(1e-5, Math.hypot(-uz, uy)), fy = -uz / fLen, fz = uy / fLen;

      // Top Mount Plate + Inner Bolster Pad + Pin Joint
      acc.addBeveledBox('CHASSIS_STEEL', 0, 1.506, 4.54, 0.84, 0.036, 0.78, 0.008);
      const padY = 1.537;
      acc.addBeveledBox('CHASSIS_STEEL', 0, padY, 4.44, 0.46, 0.026, 0.42, 0.006);
      for (const bSide of [-1, 1]) {
        for (const bzOff of [-0.145, 0, 0.145]) {
          acc.addCylinderBetween('CHROME_METAL', bSide * 0.195, padY + 0.010, 4.44 + bzOff, bSide * 0.195, padY + 0.025, 4.44 + bzOff, 0.012, 0.012, 6);
        }
        const eXIn = Math.min(bSide * 0.140, bSide * 0.195), eXOut = Math.max(bSide * 0.140, bSide * 0.195);
        acc.addQuad('CHASSIS_STEEL', eXIn, padY + 0.012, bz + 0.14, eXOut, padY + 0.012, bz + 0.14, eXOut, by + 0.055, bz + 0.075, eXIn, by + 0.055, bz + 0.075);
        acc.addQuad('CHASSIS_STEEL', eXOut, padY + 0.012, bz - 0.14, eXIn, padY + 0.012, bz - 0.14, eXIn, by + 0.055, bz - 0.075, eXOut, by + 0.055, bz - 0.075);
        acc.addQuad('CHASSIS_STEEL', eXIn, padY + 0.012, bz - 0.14, eXIn, padY + 0.012, bz + 0.14, eXIn, by + 0.055, bz + 0.075, eXIn, by + 0.055, bz - 0.075);
        acc.addQuad('CHASSIS_STEEL', eXOut, padY + 0.012, bz + 0.14, eXOut, padY + 0.012, bz - 0.14, eXOut, by + 0.055, bz - 0.075, eXOut, by + 0.055, bz + 0.075);
        acc.addQuad('CHASSIS_STEEL', eXIn, by + 0.055, bz + 0.075, eXOut, by + 0.055, bz + 0.075, eXOut, by + 0.055, bz - 0.075, eXIn, by + 0.055, bz - 0.075);
        acc.addCylinderBetween('CHASSIS_STEEL', bSide * 0.140, by, bz, bSide * 0.215, by, bz, 0.076, 0.076, 24);
        acc.addCylinderBetween('CHROME_METAL', bSide * 0.212, by, bz, bSide * 0.232, by, bz, 0.048, 0.046, 24);
        acc.addCylinderBetween('CHASSIS_STEEL', bSide * 0.230, by, bz, bSide * 0.238, by, bz, 0.024, 0.024, 16);
      }
      acc.addCylinderBetween('CHASSIS_STEEL', -0.145, by, bz, 0.145, by, bz, 0.098, 0.098, 24);

      const stageRadii = [0.145, 0.125, 0.107, 0.090, 0.074, 0.058];
      const baseBarrelLen = 1.18, extraExtend = Math.max(0.05, totalLen - 1.32);
      acc.addCylinderBetween('CHASSIS_STEEL', bx, by - 0.02, bz, bx + ux * 0.20, by + uy * 0.20, bz + uz * 0.20, 0.160, 0.156, 32);

      let prevEnd = 0;
      for (let st = 0; st < stageRadii.length; st++) {
        const segLen = st === 0 ? baseBarrelLen : (extraExtend / 5 + 0.14);
        const sStart = Math.max(0, prevEnd - (st > 0 ? 0.12 : 0)), sEnd = Math.min(totalLen, sStart + segLen);
        acc.addCylinderBetween(st === 0 ? 'CHASSIS_STEEL' : 'CHROME_METAL', bx + ux * sStart, by + uy * sStart, bz + uz * sStart, bx + ux * sEnd, by + uy * sEnd, bz + uz * sEnd, stageRadii[st], stageRadii[st], 32);
        acc.addCylinderBetween('CHASSIS_STEEL', bx + ux * (sEnd - 0.038), by + uy * (sEnd - 0.038), bz + uz * (sEnd - 0.038), bx + ux * sEnd, by + uy * sEnd, bz + uz * sEnd, stageRadii[st] + 0.013, stageRadii[st] + 0.013, 32);
        prevEnd = sEnd;
      }

      const rOuter = stageRadii[0], portS = Math.min(totalLen * 0.7, baseBarrelLen * 0.56);
      const px = bx + ux * portS, py = by + uy * portS, pz = bz + uz * portS;
      acc.addBox('CHASSIS_STEEL', px, py + fy * (rOuter + 0.02), pz + fz * (rOuter + 0.02), 0.10, 0.11, 0.10);
      const e0y = py + fy * (rOuter + 0.04), e0z = pz + fz * (rOuter + 0.04);
      const e1y = py + fy * (rOuter + 0.105), e1z = pz + fz * (rOuter + 0.105);
      const e2y = e1y - uy * 0.06 + fy * 0.015, e2z = e1z - uz * 0.06 + fz * 0.015;
      const e3y = e2y - uy * 0.15, e3z = e2z - uz * 0.15;
      acc.addCurvedTube('CHROME_METAL', [[px, e0y, e0z], [px, e1y, e1z], [px, e2y, e2z], [px, e3y, e3z]], 0.020, 14);
      acc.addCylinderBetween('BRASS_FITTING', px, e3y, e3z, px, e3y - uy * 0.042, e3z - uz * 0.042, 0.028, 0.028, 6);

      const port2S = Math.min(totalLen * 0.45, baseBarrelLen * 0.24);
      const p2x = bx + ux * port2S, p2y = by + uy * port2S, p2z = bz + uz * port2S;
      const vOutY = p2y + fy * (rOuter + 0.045), vOutZ = p2z + fz * (rOuter + 0.045);
      acc.addBox('CHASSIS_STEEL', p2x, p2y + fy * (rOuter + 0.015), p2z + fz * (rOuter + 0.015), 0.08, 0.09, 0.08);
      acc.addCylinderBetween('BRASS_FITTING', p2x, p2y + fy * rOuter, p2z + fz * rOuter, p2x, vOutY + fy * 0.04, vOutZ + fz * 0.04, 0.024, 0.020, 8);
      acc.addCurvedTube('HYDRAULIC_HOSE', [[px, e3y - uy * 0.03, e3z - uz * 0.03], [px - 0.04, (e3y + vOutY) * 0.5, (e3z + vOutZ) * 0.5 + 0.04], [p2x - 0.03, vOutY + 0.03, vOutZ + 0.02]], 0.015, 10);
      acc.addCurvedTube('HYDRAULIC_HOSE', [[p2x - 0.03, vOutY, vOutZ], [-0.20, by + 0.10, bz + 0.12], [-0.26, 1.42, 3.88], [-0.24, 1.32, 3.20], [-0.18, 1.08, 2.75]], 0.015, 10);
      acc.addCurvedTube('HYDRAULIC_HOSE', [[-0.14, by + 0.14, bz - 0.10], [-0.18, 1.44, 3.72], [-0.15, 1.34, 3.12], [-0.12, 1.08, 2.72]], 0.015, 10);
      acc.addCylinderBetween('CHROME_METAL', -0.20, topY, topZ, 0.20, topY, topZ, 0.048, 0.048, 16);

      return acc.toGroup('hydraulic_cylinder');
    }

    function buildChassisFrame() {
      const acc = new MeshAccumulator();
      const railW = 0.036;
      for (const side of [-1, 1]) {
        const rx = side * FRAME_RAIL_X;
        acc.addBox('CHASSIS_STEEL', rx, 1.10, -3.185, railW, 0.36, 4.47);
        acc.addBox('CHASSIS_STEEL', rx, 1.28, -3.185, 0.15, 0.028, 4.47);
        acc.addBox('CHASSIS_STEEL', rx, 0.92, -3.185, 0.15, 0.028, 4.47);

        acc.addPerforatedFrameWeb('CHASSIS_STEEL', rx, railW, 0.92, 1.27, -0.95, 1.85, [-0.72, -0.25, 0.22, 0.69, 1.16, 1.63], 0.122, 32);
        acc.addBox('CHASSIS_STEEL', rx, 1.28, 0.45, 0.15, 0.028, 2.80);
        acc.addBox('CHASSIS_STEEL', rx, 0.92, 0.45, 0.15, 0.028, 2.80);

        const cTapeSegs = 16, cTapeStart = -5.10, cSegLen = 6.95 / cTapeSegs;
        for (let i = 0; i < cTapeSegs; i++) {
          acc.addBox(i % 2 === 0 ? 'REFLECTIVE_RED' : 'REFLECTIVE_WHITE', side * (FRAME_RAIL_X + 0.080), 1.28, cTapeStart + cSegLen * (i + 0.5), 0.008, 0.026, cSegLen - 0.01);
        }
        for (const bz of [-4.8, -3.5, -2.2, -0.95, 0.0, 0.92, 1.85]) {
          acc.addCylinderBetween('CHROME_METAL', side * (FRAME_RAIL_X + 0.068), 0.92, bz, side * (FRAME_RAIL_X + 0.084), 0.92, bz, 0.011, 0.011, 6);
        }
        acc.addBox('CHASSIS_STEEL', rx, 1.23, 3.80, railW, 0.17, 3.90);
        acc.addBox('CHASSIS_STEEL', rx, 1.315, 3.80, 0.15, 0.028, 3.90);
        acc.addBox('CHASSIS_STEEL', rx, 1.145, 3.80, 0.15, 0.028, 3.90);
        acc.addBox('CHASSIS_STEEL', rx, 1.04, 1.94, 0.13, 0.24, 0.22);

        // Flared diamond-plate catwalk wings protruding from Bottom Base Plate side slot
        const xIn = side * 0.58, xMid = side * 1.24, xOut = side * 1.32, yTop = 1.34, ySkirt = 1.19;
        const zRW = 2.52, zRS = 2.84, zFS = 4.86, zFW = 5.20;
        if (side > 0) {
          acc.addQuad('DIAMOND_PLATE', xIn, yTop, zRW, xMid, yTop, zRS, xMid, yTop, zFS, xIn, yTop, zFW, 0, 0, 2.5, 0.5, 2.5, 4.5, 0, 5);
          acc.addQuad('DIAMOND_PLATE', xMid, yTop, zRS, xOut, ySkirt, zRS, xOut, ySkirt, zFS, xMid, yTop, zFS, 0, 0, 0.6, 0, 0.6, 4, 0, 4);
          acc.addQuad('CHASSIS_STEEL', xIn, yTop - 0.028, zFW, xMid, yTop - 0.028, zFS, xMid, yTop - 0.028, zRS, xIn, yTop - 0.028, zRW);
        } else {
          acc.addQuad('DIAMOND_PLATE', xIn, yTop, zFW, xMid, yTop, zFS, xMid, yTop, zRS, xIn, yTop, zRW, 0, 0, 2.5, 0.5, 2.5, 4.5, 0, 5);
          acc.addQuad('DIAMOND_PLATE', xMid, yTop, zFS, xOut, ySkirt, zFS, xOut, ySkirt, zRS, xMid, yTop, zRS, 0, 0, 0.6, 0, 0.6, 4, 0, 4);
          acc.addQuad('CHASSIS_STEEL', xIn, yTop - 0.028, zRW, xMid, yTop - 0.028, zRS, xMid, yTop - 0.028, zFS, xIn, yTop - 0.028, zFW);
        }
        acc.addCylinderBetween('CHROME_METAL', xOut, ySkirt, zRS, xOut, ySkirt, zFS, 0.015, 0.015, 8);
        for (const ribZ of [3.15, 3.85, 4.55]) acc.addBeveledBox('DIAMOND_PLATE', side * 0.90, 1.29, ribZ, 0.60, 0.065, 0.05, 0.008);
        acc.addBox('REFLECTIVE_WHITE', side * 0.618, 1.23, 5.46, 0.008, 0.075, 0.16);
      }

      for (const cz of [-5.15, -3.90, -2.52, -1.15, 0.25, 1.75, 3.25, 4.35, 5.18, 5.70]) {
        acc.addBox('CHASSIS_STEEL', 0, cz > 1.85 ? 1.23 : 1.10, cz, 1.04, cz > 1.85 ? 0.15 : 0.26, 0.10);
      }

      // Front bumper, gladhands, 7-way electrical ports, coiled hoses
      acc.addBeveledBox('CHASSIS_STEEL', 0, 1.23, 5.78, 1.34, 0.16, 0.14, 0.012);
      acc.addBeveledBox('DIAMOND_PLATE', 0, 1.31, 5.80, 1.38, 0.028, 0.18, 0.006);
      acc.addBox('CHROME_METAL', -0.38, 1.23, 5.88, 0.09, 0.10, 0.12);
      acc.addBox('CHROME_METAL', 0.38, 1.23, 5.88, 0.09, 0.10, 0.12);
      acc.addBox('CHASSIS_STEEL', 0, 1.23, 5.852, 0.62, 0.11, 0.018);
      for (const bx of [-0.27, 0.27]) for (const by of [1.19, 1.27]) acc.addCylinderBetween('CHROME_METAL', bx, by, 5.855, bx, by, 5.872, 0.010, 0.010, 6);
      for (const sx of [-0.21, -0.135]) {
        acc.addBox('CHROME_METAL', sx, 1.23, 5.864, 0.048, 0.068, 0.018);
        acc.addBox('RUBBER_TIRE', sx, 1.23, 5.872, 0.032, 0.048, 0.012);
      }
      for (const gx of [-0.01, 0.11]) {
        acc.addCylinderBetween('CHROME_METAL', gx, 1.23, 5.855, gx, 1.23, 5.885, 0.034, 0.034, 18);
        acc.addCylinderBetween('RUBBER_TIRE', gx, 1.23, 5.878, gx, 1.23, 5.890, 0.020, 0.020, 14);
      }
      acc.addCurvedTube('REFLECTIVE_RED', [[-0.18, 1.23, 5.82], [-0.24, 1.11, 5.68], [-0.20, 1.04, 5.48], [-0.12, 1.15, 5.32]], 0.013, 8);
      acc.addCurvedTube('TARP_FABRIC', [[0.11, 1.23, 5.82], [0.22, 1.11, 5.68], [0.18, 1.04, 5.48], [0.10, 1.15, 5.32]], 0.013, 8);

      // Multi-layer Hydraulic Bottom Base Plate -> Sloped Middle Plate Ramp -> Kingpin
      acc.addBox('CHASSIS_STEEL', 0, 1.13, 4.95, 1.10, 0.035, 1.28);
      acc.addBeveledBox('CHASSIS_STEEL', 0, 1.350, 4.84, 1.18, 0.070, 1.82, 0.012);
      acc.addHexahedron('CHASSIS_STEEL',
        [-0.52, 1.382, 3.96], [0.52, 1.382, 3.96], [0.52, 1.382, 5.56], [-0.52, 1.382, 5.56],
        [-0.42, 1.488, 4.16], [0.42, 1.488, 4.16], [0.42, 1.488, 5.02], [-0.42, 1.488, 5.02]
      );
      for (const bSide of [-1, 1]) for (const bz of [4.15, 4.65, 5.15, 5.58]) {
        acc.addCylinderBetween('CHROME_METAL', bSide * 0.54, 1.380, bz, bSide * 0.54, 1.398, bz, 0.011, 0.011, 6);
      }
      acc.addCylinderBetween('CHROME_METAL', 0, 1.12, 4.98, 0, 1.02, 4.98, 0.072, 0.050, 24);
      acc.addCylinderBetween('CHROME_METAL', 0, 1.02, 4.98, 0, 0.99, 4.98, 0.072, 0.072, 24);

      // Wet-kit hydraulic tank, pump & manifold + landing gear bulkhead quick-coupler hoses
      acc.addCylinderBetween('CHASSIS_STEEL', -0.36, 1.06, 2.68, 0.36, 1.06, 2.68, 0.135, 0.135, 24);
      acc.addCylinderBetween('CHROME_METAL', 0.18, 1.19, 2.68, 0.18, 1.24, 2.68, 0.032, 0.032, 12);
      acc.addBox('CHASSIS_STEEL', -0.20, 1.06, 2.38, 0.28, 0.18, 0.22);
      acc.addBox('BRASS_FITTING', -0.18, 1.08, 2.52, 0.16, 0.09, 0.11);

      for (const side of [-1, 1]) {
        acc.addBox('CHASSIS_STEEL', side * 0.66, 1.06, 2.02, 0.09, 0.14, 0.14);
        acc.addCylinderBetween('CHROME_METAL', side * 0.68, 1.05, 1.98, side * 0.72, 1.04, 1.84, 0.038, 0.034, 16);
        acc.addCylinderBetween('BRASS_FITTING', side * 0.71, 1.04, 1.85, side * 0.72, 1.03, 1.80, 0.028, 0.024, 6);
        acc.addBox('CHASSIS_STEEL', side * 0.60, 0.87, 0.30, 0.08, 0.07, 0.10);
        acc.addCylinderBetween('BRASS_FITTING', side * 0.62, 0.86, 0.24, side * 0.64, 0.86, 0.38, 0.024, 0.024, 8);
        acc.addCurvedTube('HYDRAULIC_HOSE', [[side * 0.72, 1.03, 1.80], [side * 0.71, 0.86, 1.50], [side * 0.67, 0.82, 0.90], [side * 0.64, 0.86, 0.36]], 0.017, 10);
        acc.addCylinderBetween('CHROME_METAL', side * 0.72, 1.01, 1.78, side * 0.71, 0.95, 1.68, 0.024, 0.024, 8);
        acc.addCylinderBetween('CHROME_METAL', side * 0.65, 0.85, 0.42, side * 0.64, 0.86, 0.36, 0.024, 0.024, 8);
        for (const clZ of [1.20, 0.62, -0.35, -0.95]) acc.addBox('CHROME_METAL', side * 0.65, 0.84, clZ, 0.046, 0.046, 0.022);
        acc.addCurvedTube('HYDRAULIC_HOSE', [[side * 0.64, 0.86, 0.24], [side * 0.64, 0.84, -0.45], [side * 0.68, 0.80, -1.05], [side * 0.74, 0.74, -1.42]], 0.016, 10);
        acc.addCylinderBetween('CHROME_METAL', side * 0.70, 0.78, -1.26, side * 0.74, 0.74, -1.42, 0.023, 0.023, 10);
      }

      // Rear hinge ears + raised rear chassis C-channel cross-sill
      acc.addBeveledBox('CHASSIS_STEEL', 0, 1.285, -5.36, 2.34, 0.045, 0.14, 0.008);
      for (const side of [-1, 1]) {
        acc.addBeveledBox('CHASSIS_STEEL', side * 0.54, 1.28, -5.18, 0.18, 0.18, 0.24, 0.014);
        acc.addCylinderBetween('CHROME_METAL', side * 0.43, 1.28, -5.18, side * 0.65, 1.28, -5.18, 0.040, 0.040, 18);
      }

      // Tri-Axle suspension, U-bolts, S-cam slack adjusters & air hoses
      for (const az of AXLE_Z_POSITIONS) {
        acc.addCylinderBetween('CHASSIS_STEEL', -1.00, TIRE_CENTER_Y, az, 1.00, TIRE_CENTER_Y, az, 0.078, 0.078, 24);
        for (const side of [-1, 1]) {
          const sx = side * FRAME_RAIL_X;
          acc.addBeveledBox('CHASSIS_STEEL', sx, 0.82, az + 0.38, 0.12, 0.28, 0.15, 0.010);
          acc.addCylinderBetween('CHASSIS_STEEL', sx, 0.72, az + 0.38, sx, 0.57, az - 0.20, 0.060, 0.052, 14);
          acc.addBox('CHASSIS_STEEL', sx, 0.655, az, 0.14, 0.028, 0.18);
          acc.addCylinderBetween('CHROME_METAL', sx - 0.045, 0.49, az + 0.07, sx - 0.045, 0.675, az + 0.07, 0.011, 0.011, 8);
          acc.addCylinderBetween('CHROME_METAL', sx + 0.045, 0.49, az - 0.07, sx + 0.045, 0.675, az - 0.07, 0.011, 0.011, 8);
          acc.addCylinderBetween('RUBBER_TIRE', sx, 0.61, az - 0.24, sx, 0.92, az - 0.24, 0.125, 0.125, 24);
          acc.addCylinderBetween('CHROME_METAL', side * 0.66, 0.58, az - 0.10, side * 0.66, 0.92, az + 0.04, 0.025, 0.022, 12);
          acc.addCylinderBetween('CHASSIS_STEEL', side * 0.70, 0.62, az + 0.14, side * 0.82, 0.62, az + 0.14, 0.072, 0.072, 16);
          acc.addCylinderBetween('CHROME_METAL', side * 0.76, 0.62, az + 0.14, side * 0.76, 0.56, az + 0.04, 0.012, 0.012, 8);
          acc.addCylinderBetween('CHASSIS_STEEL', side * 0.75, 0.56, az + 0.02, side * 0.94, 0.56, az + 0.02, 0.018, 0.018, 10);
          acc.addCurvedTube('HYDRAULIC_HOSE', [[side * 0.38, 0.96, az + 0.06], [side * 0.54, 0.84, az + 0.12], [side * 0.66, 0.68, az + 0.15], [side * 0.74, 0.62, az + 0.14]], 0.012, 8);
        }
      }
      return acc.toGroup('chassis_frame');
    }

    function buildTriAxleFenders() {
      const acc = new MeshAccumulator();
      const archR = 0.645, thick = 0.020, segs = 32;
      for (const side of [-1, 1]) {
        const xIn = side * 0.78, xOut = side * 1.31;
        for (const az of AXLE_Z_POSITIONS) {
          const aS = -0.35, aE = Math.PI + 0.35;
          const ptsT = [new Array(segs + 1), new Array(segs + 1)], ptsB = [new Array(segs + 1), new Array(segs + 1)];
          for (let i = 0; i <= segs; i++) {
            const a = aS + (aE - aS) * (i / segs), ca = Math.cos(a), sa = Math.sin(a);
            const x0 = side > 0 ? xIn : xOut, x1 = side > 0 ? xOut : xIn;
            ptsT[0][i] = [x0, TIRE_CENTER_Y + archR * sa, az + archR * ca];
            ptsT[1][i] = [x1, TIRE_CENTER_Y + archR * sa, az + archR * ca];
            ptsB[0][i] = [x0, TIRE_CENTER_Y + (archR - thick) * sa, az + (archR - thick) * ca];
            ptsB[1][i] = [x1, TIRE_CENTER_Y + (archR - thick) * sa, az + (archR - thick) * ca];
          }
          acc.addSmoothGrid('CHASSIS_STEEL', ptsT, true);
          acc.addSmoothGrid('CHASSIS_STEEL', ptsB, false);
          for (let i = 0; i < segs; i++) {
            const a0 = aS + (aE - aS) * (i / segs), a1 = aS + (aE - aS) * ((i + 1) / segs);
            const y0T = TIRE_CENTER_Y + archR * Math.sin(a0), z0T = az + archR * Math.cos(a0);
            const y1T = TIRE_CENTER_Y + archR * Math.sin(a1), z1T = az + archR * Math.cos(a1);
            const y0B = TIRE_CENTER_Y + (archR - 0.048) * Math.sin(a0), z0B = az + (archR - 0.048) * Math.cos(a0);
            const y1B = TIRE_CENTER_Y + (archR - 0.048) * Math.sin(a1), z1B = az + (archR - 0.048) * Math.cos(a1);
            if (side > 0) acc.addQuad('CHASSIS_STEEL', xOut, y0B, z0B, xOut, y1B, z1B, xOut, y1T, z1T, xOut, y0T, z0T);
            else acc.addQuad('CHASSIS_STEEL', xOut, y0T, z0T, xOut, y1T, z1T, xOut, y1B, z1B, xOut, y0B, z0B);
          }
          acc.addCylinderBetween('CHASSIS_STEEL', side * 0.56, 1.00, az, side * 1.24, 1.00, az, 0.024, 0.024, 12);
        }
      }
      return acc.toGroup('fenders');
    }

    function buildLandingGear(extended) {
      const acc = new MeshAccumulator();
      const legZ = 2.18, legX = 0.64, footY = extended ? 0.02 : 0.48;
      for (const side of [-1, 1]) {
        const lx = side * legX;
        acc.addBox('CHASSIS_STEEL', lx, 0.88, legZ, 0.14, 0.72, 0.14);
        const h = Math.max(0.10, 0.54 - footY);
        acc.addBox('CHROME_METAL', lx, footY + h * 0.5, legZ, 0.095, h, 0.095);
        acc.addBox('CHASSIS_STEEL', lx, footY, legZ, 0.26, 0.045, 0.28);
        for (const fbx of [-0.09, 0.09]) for (const fbz of [-0.10, 0.10]) {
          acc.addCylinderBetween('CHROME_METAL', lx + fbx, footY + 0.02, legZ + fbz, lx + fbx, footY + 0.036, legZ + fbz, 0.009, 0.009, 6);
        }
        acc.addCylinderBetween('CHASSIS_STEEL', lx, 0.56, legZ, lx * 0.90, 1.18, legZ + 1.05, 0.030, 0.030, 12);
        acc.addCylinderBetween('CHASSIS_STEEL', lx, 0.56, legZ, 0, 0.92, legZ, 0.026, 0.026, 12);
      }
      acc.addCylinderBetween('CHASSIS_STEEL', -legX - 0.13, 0.92, legZ, legX + 0.08, 0.92, legZ, 0.026, 0.026, 16);
      const cx = -legX - 0.15;
      acc.addCylinderBetween('CHROME_METAL', cx, 0.92, legZ, cx - 0.07, 0.64, legZ - 0.15, 0.017, 0.017, 12);
      acc.addCylinderBetween('CHROME_METAL', cx - 0.07, 0.64, legZ - 0.15, cx - 0.26, 0.64, legZ - 0.15, 0.019, 0.019, 12);
      return acc.toGroup('landing_gear');
    }

    function buildTailLightsAndBumper() {
      window.__TLM=MATERIALS;
      const acc = new MeshAccumulator();
      acc.addBeveledBox('CHASSIS_STEEL', 0, 0.59, -5.42, 2.54, 0.13, 0.16, 0.010);
      acc.addBeveledBox('CHASSIS_STEEL', 0, 0.78, -5.41, 2.56, 0.20, 0.14, 0.010);
      for (const side of [-1, 1]) {
        acc.addBeveledBox('CHASSIS_STEEL', side * 0.55, 0.73, -5.42, 0.11, 0.34, 0.15, 0.008);
        acc.addCylinderBetween('CHROME_METAL', side * 0.16, 0.68, -5.47, side * 0.16, 0.68, -5.51, 0.022, 0.022, 10);
      }
      acc.addBeveledBox('CHASSIS_STEEL', 0, 0.69, -5.46, 0.16, 0.15, 0.10, 0.008);
      acc.addBox('LIGHT_AMBER', 0, 0.595, -5.504, 1.12, 0.036, 0.016);
      for (const cx of [-0.14, 0, 0.14]) {
        acc.addCylinderBetween('RUBBER_TIRE', cx, 0.78, -5.47, cx, 0.78, -5.49, 0.028, 0.028, 16);
        acc.addCylinderBetween('LIGHT_RED', cx, 0.78, -5.485, cx, 0.78, -5.508, 0.021, 0.018, 16);
      }
      for (const side of [-1, 1]) {
        const boxX = side * 0.93;
        acc.addBeveledBox('CHROME_METAL', boxX, 0.74, -5.435, 0.68, 0.205, 0.11, 0.012);
        acc.addBox('CHASSIS_STEEL', boxX, 0.74, -5.488, 0.62, 0.152, 0.018);
        for (const bx of [boxX - 0.29, boxX + 0.29, boxX]) for (const by of [0.665, 0.815]) {
          acc.addCylinderBetween('CHROME_METAL', bx, by, -5.488, bx, by, -5.508, 0.009, 0.009, 6);
        }
        const specs = [[1.155, 'LIGHT_AMBER'], [1.005, 'LIGHT_RED'], [0.855, 'LIGHT_RED'], [0.705, 'REFLECTIVE_WHITE']];
        for (const [off, mat] of specs) {
          const lx = side * off;
          acc.addCylinderBetween('RUBBER_TIRE', lx, 0.74, -5.490, lx, 0.74, -5.524, 0.064, 0.058, 24);
          acc.addCylinderBetween('CHROME_METAL', lx, 0.74, -5.518, lx, 0.74, -5.530, 0.049, 0.046, 24);
          acc.addCylinderBetween(mat, lx, 0.74, -5.524, lx, 0.74, -5.546, 0.042, 0.032, 24);
        }
      }
      const flapXs = [-1.03, -0.34, 0.34, 1.03];
      flapXs.forEach((fx, idx) => {
        const isInner = idx === 1 || idx === 2;
        const flapH = isInner ? 0.44 : 0.56, flapY = isInner ? 0.34 : 0.32, topY = flapY + flapH * 0.5;
        acc.addBox('CHROME_METAL', fx, topY + 0.02, -5.33, 0.56, 0.038, 0.038);
        for (const mbx of [fx - 0.22, fx - 0.07, fx + 0.07, fx + 0.22]) acc.addCylinderBetween('CHROME_METAL', mbx, topY + 0.02, -5.345, mbx, topY + 0.02, -5.362, 0.009, 0.009, 6);
        acc.addBox('RUBBER_TIRE', fx, flapY, -5.33, 0.54, flapH, 0.022);
        for (let r = -5; r <= 5; r++) acc.addBox('RUBBER_TIRE', fx + r * 0.046, flapY + 0.06, -5.344, 0.012, flapH - 0.16, 0.012);
        const badgeY = flapY - flapH * 0.5 + 0.075;
        acc.addBox('CHASSIS_STEEL', fx, badgeY, -5.346, 0.45, 0.115, 0.014);
        acc.addQuad('MUDFLAP_MEMPHIS', fx + 0.21, badgeY - 0.050, -5.356, fx - 0.21, badgeY - 0.050, -5.356, fx - 0.21, badgeY + 0.050, -5.356, fx + 0.21, badgeY + 0.050, -5.356, 0, 1, 1, 1, 1, 0, 0, 0);
      });
      return acc.toGroup('tail_lights');
    }

    function buildTriAxleWheels() {
      const root = new THREE.Group();
      root.name = 'wheels_tri_axle';
      root.userData.wheels = [];
      for (const az of AXLE_Z_POSITIONS) {
        for (const left of [true, false]) {
          const acc = new MeshAccumulator();
          addHeavyTruckWheel(acc, 0, 0, 0, left);
          const g = acc.toGroup('wheel');
          g.position.set(left ? -WHEEL_TRACK_X : WHEEL_TRACK_X, TIRE_CENTER_Y, az);
          root.add(g);
          root.userData.wheels.push(g);
        }
      }
      return root;
    }

    function buildRearBoosterDolly() {
      const acc = new MeshAccumulator();
      acc.addCylinderBetween('CHASSIS_STEEL', 0, 0.72, -5.52, -0.48, 0.76, -6.78, 0.048, 0.048, 16);
      acc.addCylinderBetween('CHASSIS_STEEL', 0, 0.72, -5.52, 0.48, 0.76, -6.78, 0.048, 0.048, 16);
      acc.addCylinderBetween('CHROME_METAL', 0, 0.72, -5.55, 0, 0.72, -5.46, 0.068, 0.068, 16);
      for (const side of [-1, 1]) acc.addBox('CHASSIS_STEEL', side * 0.50, 0.90, -7.95, 0.13, 0.24, 2.45);
      acc.addCylinderBetween('CHASSIS_STEEL', 0, 1.02, -7.95, 0, 1.11, -7.95, 0.48, 0.48, 28);
      acc.addBox('CHASSIS_STEEL', 0, 0.70, -9.16, 2.48, 0.17, 0.13);
      for (const side of [-1, 1]) acc.addBox('RUBBER_TIRE', side * 0.98, 0.37, -9.10, 0.54, 0.52, 0.022);
      for (const dz of [-7.38, -8.56]) {
        acc.addCylinderBetween('CHASSIS_STEEL', -1.00, TIRE_CENTER_Y, dz, 1.00, TIRE_CENTER_Y, dz, 0.075, 0.075, 24);
        addHeavyTruckWheel(acc, -WHEEL_TRACK_X, TIRE_CENTER_Y, dz, true);
        addHeavyTruckWheel(acc, WHEEL_TRACK_X, TIRE_CENTER_Y, dz, false);
      }
      return acc.toGroup('rear_dolly');
    }


      state.landingGearExtended=false;
      state.showDolly=false;
      const trailerRoot=new THREE.Group();
      const chassisNode=buildChassisFrame();
      const fendersNode=buildTriAxleFenders();
      const tailLightsNode=buildTailLightsAndBumper();
      const wheelsNode=buildTriAxleWheels();
      const dollyNode=buildRearBoosterDolly();
      let landingGearNode=buildLandingGear(false);

      const dumpPivotGrp=new THREE.Group();
      dumpPivotGrp.position.set(HINGE_PIVOT[0],HINGE_PIVOT[1],HINGE_PIVOT[2]);
      const dumpNode=buildDumpTub();
      dumpNode.position.set(-HINGE_PIVOT[0],-HINGE_PIVOT[1],-HINGE_PIVOT[2]);
      dumpPivotGrp.add(dumpNode);

      const gatePivotGrp=new THREE.Group();
      gatePivotGrp.position.set(TAILGATE_PIVOT[0]-HINGE_PIVOT[0],TAILGATE_PIVOT[1]-HINGE_PIVOT[1],TAILGATE_PIVOT[2]-HINGE_PIVOT[2]);
      const rearDoorNode=buildRearTailgate();
      rearDoorNode.position.set(-TAILGATE_PIVOT[0],-TAILGATE_PIVOT[1],-TAILGATE_PIVOT[2]);
      gatePivotGrp.add(rearDoorNode);
      dumpPivotGrp.add(gatePivotGrp);

      let coverNode=buildScallopedTarpCover(0);
      coverNode.position.set(-HINGE_PIVOT[0],-HINGE_PIVOT[1],-HINGE_PIVOT[2]);
      dumpPivotGrp.add(coverNode);
      let hydraulicNode=buildTelescopicHydraulicCylinder(0);

      trailerRoot.add(chassisNode,fendersNode,tailLightsNode,wheelsNode,dollyNode,landingGearNode,dumpPivotGrp,hydraulicNode);
      dollyNode.visible=false;

      function updateSceneTransforms(){
        const e=state.explodeFactor;
        dumpPivotGrp.position.set(HINGE_PIVOT[0],HINGE_PIVOT[1]+e*1.25,HINGE_PIVOT[2]);
        dumpPivotGrp.rotation.x=-(state.dumpAngleDeg*Math.PI)/180;
        gatePivotGrp.position.set(TAILGATE_PIVOT[0]-HINGE_PIVOT[0],TAILGATE_PIVOT[1]-HINGE_PIVOT[1],TAILGATE_PIVOT[2]-HINGE_PIVOT[2]-e*1.35);
        if(!state._gi){gatePivotGrp.rotation.x=(state.tailgateOpenDeg*Math.PI)/180;state._gi=1}
        coverNode.position.set(-HINGE_PIVOT[0],-HINGE_PIVOT[1]+e*1.65,-HINGE_PIVOT[2]);
        coverNode.visible=state.showTarp;
        fendersNode.position.y=e*.40;
        wheelsNode.position.z=-e*.30;
        dollyNode.position.z=-e*1.55;
        dollyNode.visible=state.showDolly;
      }
      function rebuildHydraulic(){
        trailerRoot.remove(hydraulicNode);
        hydraulicNode.traverse(o=>{if(o.geometry)o.geometry.dispose()});
        hydraulicNode=buildTelescopicHydraulicCylinder(state.dumpAngleDeg);
        trailerRoot.add(hydraulicNode);
      }
      function rebuildCover(){
        dumpPivotGrp.remove(coverNode);
        coverNode.traverse(o=>{if(o.geometry)o.geometry.dispose()});
        coverNode=buildScallopedTarpCover(state.tarpOpenFraction);
        coverNode.position.set(-HINGE_PIVOT[0],-HINGE_PIVOT[1]+state.explodeFactor*1.65,-HINGE_PIVOT[2]);
        coverNode.visible=state.showTarp;
        dumpPivotGrp.add(coverNode);
      }
      function setDumpAngle(a,quick){
        state.dumpAngleDeg=Math.max(0,Math.min(45,a));
        state.tailgateOpenDeg=state.dumpAngleDeg>5?48:0;
        if(!quick||Math.abs(state.dumpAngleDeg-(state._lh===undefined?-99:state._lh))>=.04){rebuildHydraulic();state._lh=state.dumpAngleDeg}
        updateSceneTransforms();
        return state.dumpAngleDeg;
      }
      function toggleTarp(){
        state.tarpOpenFraction=state.tarpOpenFraction<.5?.96:0;
        state.showTarp=true; rebuildCover(); updateSceneTransforms();
        return state.tarpOpenFraction;
      }
      updateSceneTransforms();
      trailerRoot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
      return {root:trailerRoot,pivot:dumpPivotGrp,hinge:HINGE_PIVOT,wheels:wheelsNode.userData.wheels,axz:AXLE_Z_POSITIONS,setDumpAngle,toggleTarp,spin(d){const a=d/TIRE_RADIUS;for(const w of wheelsNode.userData.wheels)w.rotation.x+=a},get cover(){return coverNode},get gate(){return gatePivotGrp.rotation.x/(48*Math.PI/180)},tickGate(dt){const t=(state.tailgateOpenDeg*Math.PI)/180;gatePivotGrp.rotation.x+=(t-gatePivotGrp.rotation.x)*Math.min(1,dt*3.2)},get angle(){return state.dumpAngleDeg},get tarp(){return state.tarpOpenFraction}};
    }

    const dumpRig=buildDumpRig();
    const dumpModel=dumpRig.root;
    dumpModel.scale.setScalar(DUMP_SCALE);
    // Dump Trailer-এর kingpin-কে coupling origin-এ আনা।
    dumpModel.position.set(0,0,-KINGPIN_Z*DUMP_SCALE);
    grp.add(dumpModel);
    // মাটির গ্রিড ডালার (টিপিং অংশের) ভেতরে বসানো: ডালা উঁচু হলে মাটিও সাথে কাত হয়
    const soilG=new THREE.Group();soilG.position.set(-dumpRig.hinge[0],-dumpRig.hinge[1],-dumpRig.hinge[2]);dumpRig.pivot.add(soilG);tubAttach(soilG,dumpRig,DUMP_SCALE);
    const iRoot=new THREE.Matrix4(),iTub=new THREE.Matrix4(),tp=new THREE.Vector3(),whl=dumpRig.wheels,AXZ=dumpRig.axz;grp.rotation.order='YXZ';
    // ===== আসল মডেলের গায়ে ধাক্কা: মডেলের জালি (mesh) থেকে ভক্সেল-গ্রিড বানিয়ে পরীক্ষা =====
    const VX={cell:.05,done:false,tub:null,stat:null,truck:null},iTruck=new THREE.Matrix4(),tp2=new THREE.Vector3();
    const vget=(G,p)=>{if(!G||p.x<G.x0||p.y<G.y0||p.z<G.z0)return false;const i=((p.x-G.x0)*G.k)|0,j=((p.y-G.y0)*G.k)|0,l=((p.z-G.z0)*G.k)|0;if(i>=G.nx||j>=G.ny||l>=G.nz)return false;return G.d[i+G.nx*(j+G.ny*l)]===1};
    function voxBuild(root,frame,skip){root.updateWorldMatrix(true,true);frame.updateWorldMatrix(true,false);
      const inv=new THREE.Matrix4().copy(frame.matrixWorld).invert(),meshes=[],mat=new THREE.Matrix4();let cell=VX.cell;
      root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.attributes.position||!NZS.solidMat(o.material))return;for(let p=o;p;p=p.parent){if(!p.visible||skip(p))return;if(p===root)break}meshes.push(o)});
      const mn=new THREE.Vector3(1e9,1e9,1e9),mx=new THREE.Vector3(-1e9,-1e9,-1e9),q=new THREE.Vector3();
      for(const o of meshes){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();mat.multiplyMatrices(inv,o.matrixWorld);const b=g.boundingBox;
        for(let c=0;c<8;c++){q.set(c&1?b.max.x:b.min.x,c&2?b.max.y:b.min.y,c&4?b.max.z:b.min.z).applyMatrix4(mat);mn.min(q);mx.max(q)}}
      if(!meshes.length||mn.x>mx.x)return null;mn.subScalar(.1);mx.addScalar(.1);
      let nx,ny,nz;for(;;){nx=Math.ceil((mx.x-mn.x)/cell)+1;ny=Math.ceil((mx.y-mn.y)/cell)+1;nz=Math.ceil((mx.z-mn.z)/cell)+1;if(nx*ny*nz<=1.6e7)break;cell*=1.2}
      const G={x0:mn.x,y0:mn.y,z0:mn.z,nx,ny,nz,k:1/cell,d:new Uint8Array(nx*ny*nz)};
      const mark=(x,y,z)=>{const i=((x-G.x0)*G.k)|0,j=((y-G.y0)*G.k)|0,l=((z-G.z0)*G.k)|0;if(i>=0&&j>=0&&l>=0&&i<nx&&j<ny&&l<nz)G.d[i+nx*(j+ny*l)]=1};
      const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
      for(const o of meshes){const g=o.geometry,pos=g.attributes.position,idx=g.index,nt=idx?idx.count/3:pos.count/3;mat.multiplyMatrices(inv,o.matrixWorld);
        for(let t=0;t<nt;t++){const i0=idx?idx.getX(t*3):t*3,i1=idx?idx.getX(t*3+1):t*3+1,i2=idx?idx.getX(t*3+2):t*3+2;
          a.fromBufferAttribute(pos,i0).applyMatrix4(mat);b.fromBufferAttribute(pos,i1).applyMatrix4(mat);c.fromBufferAttribute(pos,i2).applyMatrix4(mat);
          const e=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)),n=Math.min(300,Math.ceil(e/(cell*.6)));
          if(n<=1){mark(a.x,a.y,a.z);mark(b.x,b.y,b.z);mark(c.x,c.y,c.z)}
          else for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;mark(a.x*w+b.x*u+c.x*v,a.y*w+b.y*u+c.y*v,a.z*w+b.z*u+c.z*v)}}}
      return G}
    function voxAll(){const mdl=TK.model&&TK.model.children[0],T_=(k,f)=>{try{VX[k]=f()}catch(e){console.error('vox '+k,e)}};
      T_('tub',()=>voxBuild(dumpRig.pivot,soilG,o=>o===soilG||o===dumpRig.cover||o===targetMarker));
      T_('stat',()=>voxBuild(dumpModel,dumpModel,o=>o===dumpRig.pivot||o===targetMarker));
      if(mdl)T_('truck',()=>voxBuild(mdl,mdl,()=>false))}


    hold.position.set(-K.x,0,-K.z);
    dumpModel.add(targetMarker);targetMarker.position.set(0,5.4,-1.2);targetMarker.scale.setScalar(2.2);
    grp.add(hold);
    scene.add(grp);

    const box=document.createElement('div');
    box.style.cssText='position:fixed;right:3vw;top:17%;width:25vh;height:18vh;z-index:61;pointer-events:none;visibility:visible!important;opacity:0;transform:scale(.15);transition:transform .35s cubic-bezier(.3,1.5,.5,1),opacity .25s';
    const PL='M8 100Q6 82 16 64L40 20Q46 10 58 10H72Q82 10 82 22V66H98V22Q98 10 108 10H122Q134 10 140 20L164 64Q174 82 172 100Q170 118 146 121Q90 128 34 121Q10 118 8 100Z';
    box.innerHTML='<svg viewBox="0 -14 180 148" width="100%" height="100%" style="overflow:visible;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))"><path class="e" d="'+PL+'" transform="translate(0 6)"/><path class="p" d="'+PL+'" stroke-width="2"/><g fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2.5"><path d="M72 52H46L40 84H140L134 52H108"/><rect x="62" y="96" width="56" height="10" rx="5"/><circle cx="24" cy="78" r="5"/><circle cx="156" cy="78" r="5"/></g><g class="k"><rect x="-5" y="-22" width="10" height="30" rx="5" fill="#eef1f4" stroke="#69717a" stroke-width="2"/><circle cy="8" r="7" fill="#c3c9d0" stroke="#69717a" stroke-width="2"/></g></svg>';
    document.body.appendChild(box);
    const P=box.querySelector('.p'),E=box.querySelector('.e'),KP=box.querySelector('.k');
    let until=0,was=true;
    const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const F=(x=TK.x,z=TK.z,h=TK.h)=>[x+K.x*Math.cos(h)+K.z*Math.sin(h),z-K.x*Math.sin(h)+K.z*Math.cos(h)];
    let px=0,pz=0,th=0,ax=0,az=0,armed=false,jy=0,jv=0,jk=200,ac,ox=0,oz=0,oh=0,svx=0,svz=0,svh=0;
    const snd=heavy=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),d=heavy?.45:.06;o.type=heavy?'sine':'square';o.frequency.setValueAtTime(heavy?110:1800,t);o.frequency.exponentialRampToValueAtTime(heavy?32:600,t+d);const kv=window.TKX?TKX.vol:1;g.gain.setValueAtTime((heavy?.8:.2)*kv,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}};
    const R={
      K,on:true,x:0,z:0,h:0,
      pose(dt,bob){const SC=DUMP_SCALE,c=Math.cos(grp.rotation.y),s=Math.sin(grp.rotation.y),X0=grp.position.x,Z0=grp.position.z,hk=1.4;dt=Math.min(dt,.033);
        const eff=(lx,lz)=>{let m=-1e9;for(const o of [-.5,-.25,0,.25,.5]){const q=hBil(X0+lx*c+(lz+o)*s,Z0-lx*s+(lz+o)*c)-o*o/1.1;if(q>m)m=q}return m};
        const ps=R.ps||(R.ps={dy:bob,a:0,r:0,va:0,vr:0,vy:0,wg:[0,0,0,0,0,0],init:0}),kf=ps.init?1-Math.exp(-dt*13):1;
        const W=[];let A=0,hP=0,hN=0,i=0;
        for(let ai=0;ai<3;ai++)for(const side of[-1,1]){const lx=side*1.07*SC,lz=(AXZ[ai]-4.98)*SC,g0=eff(lx,lz);ps.wg[i]+=Math.max(-5*dt,Math.min(6*dt,(g0-ps.wg[i])*kf));if(!ps.init)ps.wg[i]=g0;const g=ps.wg[i];W.push({lx,lz,g});A+=g/6;if(side>0)hP+=g/3;else hN+=g/3;i++}
        const dykT=R.on?bob:eff(0,0),Lr=8.2*SC;let al=0;for(let k=0;k<4;k++)al=Math.asin(Math.max(-.9,Math.min(.9,(A-dykT-hk*(1-Math.cos(al)))/Lr)));
        const ro=Math.atan((hP-hN)/(2*1.07*SC)),ta=Math.max(-.4,Math.min(.4,al)),tr=Math.max(-.3,Math.min(.3,ro));
        if(!ps.init){ps.dy=dykT;ps.a=ta;ps.r=tr;ps.va=ps.vr=ps.vy=0;ps.init=1}
        else{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n,K=45,C=2*Math.sqrt(K)*.95;for(let k=0;k<n;k++){ps.vy+=((dykT-ps.dy)*K-ps.vy*C)*h;ps.dy+=ps.vy*h;ps.va+=((ta-ps.a)*K-ps.va*C)*h;ps.a+=ps.va*h;ps.vr+=((tr-ps.r)*K-ps.vr*C)*h;ps.r+=ps.vr*h}}
        grp.rotation.x=ps.a;grp.rotation.z=ps.r;
        const q=new THREE.Quaternion().setFromEuler(grp.rotation),pv=new THREE.Vector3(0,hk,0).applyQuaternion(q);
        grp.position.set(X0-pv.x,hk+ps.dy-pv.y,Z0-pv.z);
        const ca=Math.cos(ps.a),sa=Math.sin(ps.a),cr=Math.cos(ps.r),sr=Math.sin(ps.r);
        W.forEach((w,i)=>{const y1=w.lx*sr-hk*cr,y2=y1*ca-w.lz*sa,by=hk+ps.dy+y2,dr=Math.max(-.3,Math.min(.1,w.g-by)),g=whl[i];if(g)g.position.y=.57+dr/SC})}
,
      slide(vx,vz,vh){if(R.on)return;if(Math.hypot(vx,vz)>Math.hypot(svx,svz)){svx=vx;svz=vz}svh=vh},knock(lat,lon,k){const p=R.ps;if(!p)return;p.vr=Math.max(-2,Math.min(2,p.vr+lat*k*.9));p.va=Math.max(-2,Math.min(2,p.va-lon*k*.7));jv=Math.max(-1.2,Math.min(1.2,jv-k*.5))},get vox(){return !!(VX.tub&&VX.stat)},get voxT(){return !!VX.truck},
      prep(){if(!VX.done){VX.done=true;try{voxAll()}catch(e){console.error('vox',e)}}dumpModel.updateWorldMatrix(true,false);soilG.updateWorldMatrix(true,false);iRoot.copy(dumpModel.matrixWorld).invert();iTub.copy(soilG.matrixWorld).invert();
        const mdl=TK.model&&TK.model.children[0];if(mdl){mdl.updateWorldMatrix(true,false);iTruck.copy(mdl.matrixWorld).invert()}},
      truckHit(w){if(!VX.truck)return false;tp2.copy(w).applyMatrix4(iTruck);return vget(VX.truck,tp2)},
      frames:[dumpModel,soilG],
      revox(){VX.done=false;this.prep()},
      voxAt(w,f){if(f.tk){tp2.copy(w).applyMatrix4(f.tk);if(vget(VX.truck,tp2))return true}if(f.st){tp2.copy(w).applyMatrix4(f.st);if(vget(VX.stat,tp2))return true}if(f.tu){tp2.copy(w).applyMatrix4(f.tu);if(vget(VX.tub,tp2))return true}return false},
      rootLocal(v){dumpModel.updateWorldMatrix(true,false);return dumpModel.worldToLocal(v.clone())},
      inside(w){if(VX.tub&&VX.stat){tp.copy(w).applyMatrix4(iTub);if(vget(VX.tub,tp))return true;tp.copy(w).applyMatrix4(iRoot);return vget(VX.stat,tp)}tp.copy(w).applyMatrix4(iTub);const x=tp.x,y=tp.y,z=tp.z,ax=Math.abs(x);
        if(z>-5.55&&z<5.05&&y>1.2&&y<3.22){if(ax>1.15&&ax<1.42)return true;if(z<-5.0&&ax<1.42)return true;if(z>4.75&&ax<1.42)return true;if(ax<=1.15&&z>-5.5&&z<4.9){const f=tubFloor(x,z);if(y<f&&y>f-.5)return true}}
        tp.copy(w).applyMatrix4(iRoot);return Math.abs(tp.x)<1.5&&tp.y>.1&&tp.y<1.3&&tp.z>-5.65&&tp.z<4.6},

      snap(){th=TK.h;[px,pz]=F();ax=px-L*Math.sin(th);az=pz-L*Math.cos(th);R.on=true},
      err(x=TK.x,z=TK.z,h=TK.h){const[fx,fz]=F(x,z,h),dx=fx-px,dz=fz-pz;return{lon:dx*Math.sin(th)+dz*Math.cos(th),lat:dx*Math.cos(th)-dz*Math.sin(th),ang:wrap(h-th),d:Math.hypot(dx,dz)}},
      detach(){if(!R.on)return TKUI.toast('ট্রেলার আগেই খোলা');if(Math.abs(TKUI.speed())>1.4)return TKUI.toast('আগে ট্রাক থামান');R.on=false;armed=false;jk=260;jv=1.3;snd(false);TKUI.toast('লক খুলেছে, সামনে যান')},
      block(x,z,h){if(R.on)return false;const e=R.err(x,z,h),o=R.err();return e.lon<-1.2&&e.d<2.6&&e.lon<o.lon&&(TKUI.toast('মেলেনি, সামনে গিয়ে সোজা করে আবার আসুন'),true)},
      dumpMove(da){return dumpRig.setDumpAngle(dumpRig.angle+da,true)},dumpAngle(){return dumpRig.angle},
      dumpUp(){const a=dumpRig.setDumpAngle(dumpRig.angle+5);TKUI.toast('ডালা '+a+'°');return a},
      dumpDown(){const a=dumpRig.setDumpAngle(dumpRig.angle-5);TKUI.toast('ডালা '+a+'°');return a},
      toggleTarp(){const f=dumpRig.toggleTarp();TKUI.toast(f>.5?'ত্রিপল গুটানো হয়েছে':'ত্রিপল বিছানো হয়েছে');return f},
      upd(dt){
        const[fx,fz]=F(),v=TKUI.state().v;
        {const kd=Math.exp(-dt*7);ox*=kd;oz*=kd;oh*=kd;if(Math.abs(ox)+Math.abs(oz)+Math.abs(oh)<1e-4)ox=oz=oh=0}
        if(R.on){
          if(Math.abs(Math.hypot(fx-ax,fz-az)-L)>2)R.snap();
          else{
            th=Math.atan2(fx-ax,fz-az);th=TK.h+Math.max(-1.4,Math.min(1.4,wrap(th-TK.h)));
            {const dd=((fx-px)*Math.sin(th)+(fz-pz)*Math.cos(th))/DUMP_SCALE;if(Math.abs(dd)<2)dumpRig.spin(dd)}px=fx;pz=fz;ax=px-L*Math.sin(th);az=pz-L*Math.cos(th);
          }
        }else{
          if(Math.abs(svx)+Math.abs(svz)+Math.abs(svh)>.004){px+=svx*dt;pz+=svz*dt;th+=svh*dt;const k=Math.exp(-dt*1.7);dumpRig.spin((svx*Math.sin(th)+svz*Math.cos(th))*dt/DUMP_SCALE);svx*=k;svz*=k;svh*=k;ax=px-L*Math.sin(th);az=pz-L*Math.cos(th)}else svx=svz=svh=0;
          const e=R.err();if(e.d>.8)armed=true;
          if(armed&&Math.abs(v)<8/3.6&&e.lon<.5&&e.lon>-1.1&&Math.abs(e.lat)<.55&&Math.abs(e.ang)<.35){
            const gh=th;th=TK.h;px=fx;pz=fz;ax=fx-L*Math.sin(th);az=fz-L*Math.cos(th);ox=oz=0;oh=wrap(gh-th);R.on=true;jk=80;jv=-2.2;snd(true);if(navigator.vibrate)try{navigator.vibrate(180)}catch(x){}TKUI.toast('Dump Trailer লক হয়েছে');
          }
        }
        jv+=(-jy*jk-jv*(jk>150?9:6))*dt;jy+=jv*dt;
        const bob=R.bob||0;grp.rotation.y=th+oh;grp.position.set(px+ox,bob,pz+oz);dumpRig.tickGate(dt);if(TK.on)R.pose(dt,bob);grp.visible=TK.on;R.h=th;R.x=px-K.x*Math.cos(th)-K.z*Math.sin(th);R.z=pz+K.x*Math.sin(th)-K.z*Math.cos(th);
      },
      get jy(){return jy},tyrePts(){return whl.map(w=>{w.updateWorldMatrix(true,false);return w.getWorldPosition(new THREE.Vector3())})},shock(v){jv=Math.max(-1.2,Math.min(1.2,jv+v))},
      cam(){const e=R.err(),now=performance.now();if(R.on&&!was)until=now+1400;was=R.on;const show=mode==='tsit'&&tside!=='R'&&(R.on?now<until:e.d<10);box.style.opacity=show?1:0;box.style.transform='scale('+(show?1:.15)+')';if(!show)return;const bad=R.on?0:Math.min(1,Math.max(0,Math.abs(e.lat)-.2)/.5+Math.max(0,Math.abs(e.ang)-.12)/.3+Math.max(0,e.lon-.5)/3),c=(a,b)=>Math.round(a+(b-a)*bad);const col='rgb('+c(236,236)+','+c(240,82)+','+c(244,112)+')';P.setAttribute('fill',col);P.setAttribute('fill-opacity',.72);P.setAttribute('stroke',col);E.setAttribute('fill','rgb('+c(190,255)+','+c(196,120)+','+c(204,125)+')');const x=R.on?0:Math.max(-60,Math.min(60,e.lat*45)),y=R.on?52:52-Math.max(0,Math.min(1,e.lon/4))*50;KP.setAttribute('transform','translate('+(90+x)+' '+y+') rotate('+(R.on?0:-e.ang*57.3)+')')}
    };
    R.snap();R.grp=grp;window.TRL=R;R.upd(0);
  }
  function tkSetup(){if(door3)return door3>0;if(!TK.model)return false;const m=TK.model.children[0];TK.model.updateMatrix();
  half=new T.Box3().setFromObject(TK.model).getSize(new V3())[Math.abs(Math.cos(TK.h))>.7?'z':'x']/2;
  window.TKG={ren:renderer,scn:scene,shot:()=>{renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png')},leave:()=>leave(),view:i=>{fpv=i===0;lx=ly=tt=0;if(i){const[y,p]=[[0,.15],[1.57,.15],[3.14,.15],[0,1.45],[.84,.36]][i-1];cy=TK.h+y;cp=p}},
   move:(d,dh)=>{const h=TK.h+dh,m=TK.h+dh/2,K=window.TRL?TRL.K:{x:0,z:0},rx=a=>K.x*Math.cos(a)+K.z*Math.sin(a),rz=a=>-K.x*Math.sin(a)+K.z*Math.cos(a),x=clamp(TK.x+rx(TK.h)+Math.sin(m)*d-rx(h),-160,160),z=clamp(TK.z+rz(TK.h)+Math.cos(m)*d-rz(h),-160,160);const gap=(a,b,r)=>{const dx=S.x-a,dz=S.z-b,c=Math.cos(r),q=Math.sin(r);return Math.hypot(Math.max(0,Math.abs(dx*c-dz*q)-1.4),Math.max(0,Math.abs(dx*q+dz*c)-half))};const exOff=false,g=exOff?99:gap(x,z,h);if(g<2.4&&g<gap(TK.x,TK.z,TK.h)){if(Math.abs(d)>.01)tkBump();return false}if(window.TRL&&TRL.block(x,z,h))return false;if(TV.ok){const s1=vehSteep(x,z,h);if(s1>.84&&s1>vehSteep(TK.x,TK.z,TK.h)+.02){if(Math.abs(d)>.01)tkBump();TKUI.toast('গর্ত খুব খাড়া, ট্রাক আটকে গেছে');return false}}TK.x=x;TK.z=z;TK.h=h;tkPlace();return true},
   gfx:M=>{window.__tkM=M;if(window.__applyRender)window.__applyRender()},shadow:L=>{window.__tkShL=L==null?null:L;if(window.__applyRender)window.__applyRender()}};
  door3=1;try{tkBoot(m);trlSetup(m)}catch(e){door3=-1;err(e);return false}
  nzWarm();
  m.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(a=>{if(/^Glass(_|$|\.)/.test(a.name)){a.transparent=true;a.opacity=Math.min(a.opacity,.18);a.depthWrite=false}})});return true}
 window.__tkEarly=function(){let n=0;(function go(){if(!TK.model||door3)return;if(window.tkBoot&&window.THREE){tkSetup();return}if(++n<400)setTimeout(go,25)})()};if(window.__tkReady)window.__tkEarly();
 let tside='L'; // L = ড্রাইভার সিট, R = হেল্পার সিট (ডান পাশ)
 const tkSide=()=>{if(!TK.on||!tkSetup())return'';for(const s of['L','R']){const p=TK.g.localToWorld(M(-7.55,0,s==='L'?2.1:-2.1));if(Math.hypot(p.x-pos.x,p.z-pos.z)<2.2&&Math.abs(pos.y-p.y)<1.2)return s}return''};
 const nearTk=()=>!!tkSide();
 const tkey=(t,h,yaw,lean,L,R,fl,fr)=>({t,h:M(...h),yaw,lean,hl:M(...L),hr:M(...R),gl:{p:M(...L),c:.9},gr:{p:M(...R),c:.9},fl:M(...fl),fr:M(...fr),hy:0,hp:0});
 // হেল্পার (ডান) সিট = ড্রাইভার সিটের হুবহু আয়না-প্রতিবিম্ব: z উল্টে যায়, বাম-ডান হাত/পা অদলবদল, মুখের দিক (yaw) উল্টে যায়
 const tkeyR=(t,h,yaw,lean,L,R,fl,fr)=>{const m=a=>[a[0],a[1],-a[2]];return tkey(t,m(h),-yaw,lean,m(R),m(L),m(fr),m(fl))};
 const tkK=()=>tside==='R'?tkeyR:tkey;
 const seatPoseD=()=>{const a=steer*1.6,g=s=>[-7.6,2.26-s*Math.sin(a)*.17,.763+s*Math.cos(a)*.19];return tkey(.7,[-7.22,2.08,.75],0,-.08,g(1),g(-1),[-7.66,1.68,.92],[-7.66,1.68,.6])};
 // হেল্পার সিট: কোমর ঠিক সিটের মাঝখানে (z=-.75), পিঠ হেলান দেওয়া, দুই হাত স্বাভাবিকভাবে দুই উরুর ওপর, পা মেঝেতে
 const seatPoseH=()=>{const br=Math.sin(time*1.7),H=M(-7.22,2.08+br*.002,-.75),rest=s=>{const p=H.clone().add(V(s*.13,0,.31));return{p,ax:V(1,0,0),y:V(0,0,1),n:V(0,-1,0),c:.35}},gl=rest(1),gr=rest(-1);
  return{t:.7,h:H,yaw:0,lean:-.08+br*.004,hl:gl.p,hr:gr.p,gl,gr,fl:M(-7.66,1.68,-.6),fr:M(-7.66,1.68,-.92),hy:0,hp:0}};
 const seatPose=()=>tside==='R'?seatPoseH():seatPoseD();
 const tkPath=()=>{const tkey=tkK();return[
  tkey(0,[-7.55,.95,2.1],Y,.05,[-7.8,.9,2.05],[-7.3,.9,2.05],[-7.7,0,2.1],[-7.4,0,2.1]),
  tkey(.8,[-7.55,1,1.9],Y,.22,[-7.9,1.9,1.35],[-7.25,1.8,1.3],[-7.7,0,1.8],[-7.4,0,1.8]),
  tkey(.7,[-7.6,1.3,1.75],Y,.3,[-7.9,2.1,1.35],[-7.25,2,1.3],[-7.7,0,1.8],[-7.55,.55,1.25]),
  tkey(.8,[-7.6,1.75,1.55],Y,.35,[-7.9,2.45,1.3],[-7.2,2.3,1.25],[-7.75,1,1.2],[-7.55,.55,1.25]),
  tkey(.8,[-7.55,2.15,1.4],Y,.5,[-7.9,2.55,1.25],[-7.2,2.45,1.22],[-7.75,1,1.2],[-7.55,1.65,1.05]),
  tkey(.8,[-7.3,2.25,1.05],-.7,.35,[-7.75,2.35,1.05],[-7.05,2.2,.8],[-7.6,1.68,1.05],[-7.6,1.68,.7]),
  seatPose()]};
 function board(){if(window.__MP&&window.__MP.role==='excavator')return;tside=tkSide()||'L';wasMe=me;const from=tkLocalPose();tsp.add(root);fpv=me=true;fpT=lx=ly=0;fp0.copy(camera.position);camera.getWorldDirection(look);path=[from,...tkPath()];path[1].t=.7;path=quick(path);mode='tin';seg=st=0;tv=steer=0;wa.style.display='none';document.body.classList.remove('walk')}
 function tkLocalPose(){tsp.updateWorldMatrix(true,false);const o={...pose};for(const n of['h','hl','hr','fl','fr'])o[n]=tsp.worldToLocal(pose[n].clone());let y=pose.yaw-TK.h;const Yq=tside==='R'?-Y:Y;o.yaw=Yq+Math.atan2(Math.sin(y-Yq),Math.cos(y-Yq));return o}
 function leave(){if(mode!=='tsit'||Math.abs(tv)>.4)return TKUI.toast('আগে ট্রাক থামান');TKUI.hide();document.body.classList.remove('intruck');tv=steer=0;const p=tkPath();path=[seatPose()];for(let i=p.length-2;i>=0;i--)path.push({...p[i],t:p[i+1].t});path=quick(path);mode='tout';seg=st=0;fpT=lx=ly=0;fp0.copy(camera.position);camera.getWorldDirection(look);fpv=me=wasMe;cp=fpv?.15:.28;cy=TK.h+(tside==='R'?-1.57:1.57);document.body.classList.remove('walk');wa.style.display='none'}
 // চাকা (ঘোরা + কাটা) আর বডির সাসপেনশন; চাকা মাটিতেই থাকে, শুধু বডি দোলে
 let wl=null,spin=0,rt=0,pv=0,eyeDy=0;const sus={p:0,pv:0,r:0,rv:0},bq0=new T.Quaternion(),qi=new T.Quaternion(),qy=new T.Quaternion(),qz=new T.Quaternion(),AX=V(1,0,0),AY=V(0,1,0),AZ=V(0,0,1);
 // ===== গর্ত/উঁচু মাটি অনুযায়ী ট্রাকের চাকা নামা, বডি কাত হওয়া (নরম স্প্রিং, কাঁপাকাঁপি ছাড়া) =====
 const TV={tyres:null,groups:null,dy:0,vy:0,p:0,vp:0,r:0,vr:0,init:false},TKP={p:0},tvv=new T.Vector3(),TOFF=[-.5,-.25,0,.25,.5],TRAVEL=.28;
 function tyEff(a,b,x,z,h){const c=Math.cos(h),s=Math.sin(h);let m=-1e9;for(const o of TOFF){const q=hBil(x+a*c+(b+o)*s,z-a*s+(b+o)*c)-o*o/1.1;if(q>m)m=q}return m}
 function vehSetup(){TV.tyres=[];TV.groups=[];TK.model.updateMatrix();
  for(const w of wl){if(!/^Tyre/.test(w.o.name))continue;const lp=w.p.clone().applyMatrix4(TK.model.matrix);TV.tyres.push({a:lp.x,b:lp.z,mx:w.p.x,mz:w.p.z})}
  // একই অ্যাক্সেলের একই পাশের (জোড়া) চাকা একসাথে একটি গ্রুপ
  for(const t of TV.tyres){let G=TV.groups.find(g=>Math.sign(g.a)===Math.sign(t.a)&&Math.abs(g.b-t.b)<.9);if(!G){G={a:t.a,b:t.b,mx:0,mz:0,g:0,wy:0,n:0,m:[]};TV.groups.push(G)}G.m.push(t);t.G=G}
  for(const G of TV.groups){G.mx=G.m.reduce((s,t)=>s+t.mx,0)/G.m.length;G.mz=G.m.reduce((s,t)=>s+t.mz,0)/G.m.length;G.a=G.m.reduce((s,t)=>s+t.a,0)/G.m.length;G.b=G.m.reduce((s,t)=>s+t.b,0)/G.m.length}
  for(const w of wl){let best=null,bd=1e9;for(const t of TV.tyres){const d=Math.hypot(t.mx-w.p.x,t.mz-w.p.z);if(d<bd){bd=d;best=t}}w.ty=best}
  let mb=0;for(const G of TV.groups)mb+=G.b;mb/=Math.max(1,TV.groups.length);TV.mb=mb;TV.ok=TV.groups.length>=3}
 function fitPlane(P,use){let n=0,mx=0,mz=0,my=0;for(let i=0;i<P.length;i++)if(use[i]){n++;mx+=P[i].mx;mz+=P[i].mz;my+=P[i].g}mx/=n;mz/=n;my/=n;let sxx=0,szz=0,sxz=0,sxy=0,szy=0;
  for(let i=0;i<P.length;i++)if(use[i]){const dx=P[i].mx-mx,dz=P[i].mz-mz,dy=P[i].g-my;sxx+=dx*dx;szz+=dz*dz;sxz+=dx*dz;sxy+=dx*dy;szy+=dz*dy}
  const det=sxx*szz-sxz*sxz;let b=0,c=0;if(Math.abs(det)>1e-6){b=(sxy*szz-szy*sxz)/det;c=(szy*sxx-sxy*sxz)/det}return{a:my-b*mx-c*mz,b,c}}
 const vcl=(v,a,b)=>Math.max(a,Math.min(b,v));
 function vehTerr(dt){const R0={dy:0,pitch:0,roll:0};if(!TK.model||!wl||!TK.on)return R0;if(!TV.tyres)vehSetup();if(!TV.ok)return R0;
  const S=TK.model.scale.x||1,P=TV.groups;dt=Math.min(dt,.033);
  // ১) প্রতিটি চাকার নিচের মাটির উচ্চতা (মসৃণ) — ধাপে ধাপে নরমভাবে অনুসরণ
  const kf=1-Math.exp(-dt*13);
  for(const G of P){let g=0;for(const t of G.m)g+=tyEff(t.a,t.b,TK.x,TK.z,TK.h)/G.m.length;g/=S;
   if(!TV.init)G.g=g;else{const d=(g-G.g)*kf;G.g+=vcl(d,-5*dt/S,6*dt/S)}}
  // ২) চাকাগুলোর ভেতর দিয়ে সমতল (plane) মিলিয়ে বডির লক্ষ্য অবস্থান
  let pl=fitPlane(P,P.map(()=>true));
  for(let pass=0;pass<2;pass++){let cnt=0;const u2=P.map(t=>{const ok=t.g-(pl.a+pl.b*t.mx+pl.c*t.mz)>-TRAVEL/S;if(ok)cnt++;return ok});if(cnt<3||cnt===P.length)break;pl=fitPlane(P,u2)}
  let up=0;for(const t of P)up=Math.max(up,t.g-(pl.a+pl.b*t.mx+pl.c*t.mz));if(up>.1/S)pl.a+=up-.1/S;
  const ld=Math.min(1,(TK.load||0)/(TK.cap||1)),tdy=vcl(pl.a,-3.5/S,1.5/S)-ld*.07/S,tp=vcl(Math.atan(pl.b),-.42,.42)-ld*.014,tr=vcl(-Math.atan(pl.c),-.3,.3);
  // ৩) বডিতে স্প্রিং-ড্যাম্পার: ঝাঁকুনি শুষে নরমভাবে বসে
  {const I=window.TVIMP;if(I&&TV.init){TV.vy=vcl(TV.vy+I.vy/S,-1.4/S,1.4/S);TV.vp=vcl(TV.vp+I.vp,-.6,.6);TV.vr=vcl(TV.vr+I.vr,-.6,.6)}if(I)I.vy=I.vp=I.vr=0;if(window.TVSH)TVSH.a*=Math.exp(-dt*2.2)}
  if(!TV.init){TV.dy=tdy;TV.p=tp;TV.r=tr;TV.vy=TV.vp=TV.vr=0;TV.init=true}
  else{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n,K=55,C=2*Math.sqrt(K)*(.95-.55*Math.min(1,(window.TVSH?TVSH.a:0)*2.5));for(let i=0;i<n;i++){
    TV.vy+=((tdy-TV.dy)*K-TV.vy*C)*h;TV.dy+=TV.vy*h;TV.vp+=((tp-TV.p)*K-TV.vp*C)*h;TV.p+=TV.vp*h;TV.vr+=((tr-TV.r)*K-TV.vr*C)*h;TV.r+=TV.vr*h}}
  // ৪) চাকা কখনোই বডি থেকে সাসপেনশনের সীমার বেশি দূরে যাবে না (যেন অংশ আলাদা না হয়)
  const tp_=Math.tan(TV.p),tr_=Math.tan(TV.r);
  for(const G of P){const pa=TV.dy+tp_*G.mx-tr_*G.mz;G.wy=vcl(G.g,pa-TRAVEL/S,pa+.1/S)}
  for(const w of wl)w.wy=w.ty&&w.ty.G?w.ty.G.wy:0;
  try{tireMarks()}catch(e){}return{dy:TV.dy,pitch:TV.p,roll:TV.r}}
 // ট্রাক এই জায়গায় গেলে সামনে-পেছনের চাকার উচ্চতার পার্থক্য (ঢালের খাড়াভাব)
 // ===== ট্রাক ও ডালার চাকার আসল ছাপ: টায়ারের নকশা (ট্রেড) মাটিতে স্পষ্ট বসে যায় =====
 const TKT={a:[],c:0,m:null};
 function tireStamp(x,z,ang,wid,w8,bar){const PXM=TW/60,px=(x+30)*PXM,py=(z+30)*PXM;if(px<2||py<2||px>TW-2||py>TW-2)return;
  tcx.save();tcx.translate(px,py);tcx.rotate(-ang);const W=wid*PXM,hw=W/2,sl=.04*PXM;
  tcx.fillStyle=w8>.5?'#7e6948':'#8d7757';tcx.fillRect(-hw,-sl,W,sl*2);
  tcx.fillStyle='#51402a';tcx.fillRect(-hw,-sl,.03*PXM,sl*2);tcx.fillRect(hw-.03*PXM,-sl,.03*PXM,sl*2);tcx.fillRect(-.015*PXM,-sl,.03*PXM,sl*2);
  if(bar){tcx.fillStyle='#2e2216';for(const sd of[-1,1]){tcx.save();tcx.translate(sd*hw*.5,0);tcx.rotate(sd*.55);tcx.fillRect(-hw*.55,-.018*PXM,hw*1.1,.036*PXM);tcx.restore()}}
  tcx.restore()}
 function markTire(key,wx,wz,wid,w8){const P=TKT.a[key];if(!P){TKT.a[key]={x:wx,z:wz,d:0};return false}
  const dx=wx-P.x,dz=wz-P.z,L=Math.hypot(dx,dz);if(L<.03)return false;if(L>2.5){P.x=wx;P.z=wz;return false}
  const ang=Math.atan2(dx,dz),n=Math.ceil(L/.05),sd=L/n;
  for(let k=1;k<=n;k++){const f=k/n;P.d+=sd;tireStamp(P.x+dx*f,P.z+dz*f,ang,wid,w8,Math.floor(P.d/.15)!==Math.floor((P.d-sd)/.15))}
  const kk=cell(wx,wz);if(kk>=0&&!TKT.m[kk]){TKT.m[kk]=1;setH(kk,H[kk]-.012)}
  P.x=wx;P.z=wz;return true}
 function tireMarks(){if(!TK.on||!TV.tyres)return;if(!TKT.m)TKT.m=new Uint8Array(GN*GN);
  const c=Math.cos(TK.h),s=Math.sin(TK.h),w8=Math.min(1,(TK.load||0)/(TK.cap||1));let any=false;tcx.globalCompositeOperation='darken';
  TV.tyres.forEach((t,i)=>{if(markTire(i,TK.x+t.a*c+t.b*s,TK.z-t.a*s+t.b*c,.3,w8))any=true});
  const Q=window.TRL;if(Q&&Q.tyrePts){const pts=Q.tyrePts(),lc=Math.cos(Q.h),ls=Math.sin(Q.h);pts.forEach((p,i)=>{for(const o of[-.24,.24])if(markTire(100+i*2+(o>0?1:0),p.x+o*lc,p.z-o*ls,.27,w8))any=true})}
  tcx.globalCompositeOperation='source-over';if(any&&(TKT.c++%3==0))ttex.needsUpdate=true}
 function vehSteep(x,z,h){if(!TV.groups||!TV.ok)return 0;let f=0,fn=0,r=0,rn=0,bf=0,br=0;for(const G of TV.groups){const e=tyEff(G.a,G.b,x,z,h);if(G.b>TV.mb){f+=e;bf+=G.b;fn++}else{r+=e;br+=G.b;rn++}}if(!fn||!rn)return 0;
  return Math.abs(f/fn-r/rn)/Math.max(1,bf/fn-br/rn)}
 function tkRig(dt){const SK=window.TKX&&TKX.susp!=null?TKX.susp:1;const m=TK.model.children[0];if(!wl){wl=[];const names=['TyreXF01','TyreXF02','Rim01','Rim02','TyreXD01','TyreXD02','TyreXD03','TyreXD04','Rim03','Rim04','SuspRhub'];
   for(const n of names){const o=m.getObjectByName(n);if(o)wl.push({o,p:o.position.clone(),q:o.quaternion.clone(),front:/XF|Rim0[12]$/.test(n)})}}
  const st=TKUI.state(),v=mode==='tsit'?st.v:0,on=mode==='tsit'&&st.on,acc=clamp((v-pv)/Math.max(dt,.001),-9,9),sp_=Math.min(1,Math.abs(v)/14);pv=v;rt+=dt;spin=(spin+v*dt/(.5*TKS))%(Math.PI*2)||0;if(window.TRL&&!TRL.nc){TRL.nc=1;TRL.grp.traverse(c=>c.frustumCulled=false)}
  const yaw=v/6*Math.tan(st.wa),pt=-acc*.0009,rl=clamp(-v*yaw*.0012,-.022,.022);
  sus.pv+=((pt-sus.p)*55-sus.pv*6)*dt;sus.p+=sus.pv*dt;sus.rv+=((rl-sus.r)*40-sus.rv*5)*dt;sus.r+=sus.rv*dt;
  const bump=(Math.sin(rt*13.1)*.55+Math.sin(rt*21.7+1.3)*.3+Math.sin(rt*7.3+.6)*.5)*sp_*.016,idle=on?Math.sin(rt*83)*.0022+Math.sin(rt*61)*.0015:0,jy=window.TRL?TRL.jy:0,k=1,dy=(bump+idle+jy)*k*SK;
  const roll=(sus.r+Math.sin(rt*9.4)*sp_*.0025)*k*SK,pitch=(sus.p+Math.sin(rt*11.2+2)*sp_*.0012)*k*SK;
  const G=vehTerr(dt),DY=dy+G.dy,PI_=pitch+G.pitch,RO_=roll+G.roll;TKP.p=PI_;bq0.setFromAxisAngle(AX,RO_).multiply(qz.setFromAxisAngle(AZ,PI_));m.position.set(0,DY,0);m.quaternion.copy(bq0);qi.copy(bq0).invert();
  for(const w of wl){if(!w.nc){w.nc=1;w.o.traverse(c=>c.frustumCulled=false)}w.o.visible=true;tvv.copy(w.p);tvv.y+=w.wy||0;w.o.position.copy(tvv).sub(m.position).applyQuaternion(qi);qy.setFromAxisAngle(AY,w.front&&st.wa||0);w.o.quaternion.copy(qi).multiply(qy).multiply(qz.setFromAxisAngle(AZ,spin)).multiply(w.q)}
  const cab=(DY-7.2*PI_)*.9;if(window.TRL)TRL.bob=TRL.on?(DY-3.81*PI_)*.9:0;tsp.position.y=cab;eyeDy=cab*.25+jy*.7*k*SK}
 function drive(dt){const ax=(p,n)=>(keys[p]?1:0)-(keys[n]?1:0),I={x:ax('KeyD','KeyA')||ax('ArrowRight','ArrowLeft'),f:keys.KeyW||keys.ArrowUp?1:0,b:keys.KeyS||keys.ArrowDown||keys.Space?1:0},A=window.__MP&&window.__MP.auto;
  if(A){const q=window.__MP.where(A.o);if(I.x||I.f||I.b||!q||!window.TRL)window.__MP.auto=null;else{const v=TK.g.position.clone().sub(TRL.grp.position).setY(0).normalize(),dx=q.x-TK.g.position.x,dz=q.z-TK.g.position.z,d=Math.hypot(dx,dz),ang=Math.atan2(dz*v.x-dx*v.z,dx*v.x+dz*v.z),sp=Math.abs(TKUI.state().v);
    I.x=clamp(ang*2,-1,1);if(d<18){if(sp>.3)I.b=1}else if(sp<(d>35?7:3))I.f=1}}
  const w=TKUI.drive(dt,I);steer=-w*.55;tv=TKUI.speed();draw(seatPose())}
 function tkCam(dt){tt+=dt;orbit.enabled=false;TK.g.updateMatrixWorld(true);let fov=75;
  if(fpv){const m=TK.model.children[0],w=m.localToWorld(V(-7.15+TKUI.se.x,2.62+TKUI.se.y,tside==='R'?-.76:.76)),a=TK.h+lx,p=-.15+ly;
   const tilt=m.getWorldQuaternion(new T.Quaternion()).multiply(TK.model.getWorldQuaternion(new T.Quaternion()).invert()),d=V(Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)).applyQuaternion(tilt);
   camera.position.lerp(w,Math.min(1,tt/.6));camera.up.set(0,1,0).applyQuaternion(tilt);camera.lookAt(d.add(camera.position));camera.up.set(0,1,0)}
  else{fov=58;const t=V(TK.x,2.5,TK.z),e=t.clone().add(V(Math.sin(cy)*Math.cos(cp)*17,Math.sin(cp)*17+1,Math.cos(cy)*Math.cos(cp)*17));if(TK.cl&&tt>.6)camera.position.add(V(TK.x-TK.cl[0],0,TK.z-TK.cl[1]));TK.cl=[TK.x,TK.z];camera.position.lerp(e,1-Math.exp(-dt*6));camera.lookAt(t)}
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}}
 addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat&&mode==='tsit')leave()});
 let roleTp=0;
 // মাল্টিপ্লেয়ার ভূমিকা: ট্রাক বাছলে সরাসরি ট্রাকের সিটে, এক্সকাভেটর বাছলে এক্সকাভেটরের সিটে
 function roleStep(){const r=window.__roleGo;if(!r)return;
  if(r==='truck'){
   if(mode==='sit'){exit();return}
   if(mode==='walk'){if(!roleTp){const p=TK.g.localToWorld(M(-7.55,0,2.1));pos.set(p.x,p.y,p.z);roleTp=1;return}
    if(nearTk()){window.__roleGo=null;roleTp=0;board()}else roleTp=0;return}
   if(mode==='tsit'||mode==='tin'){window.__roleGo=null;roleTp=0}
  }else if(r==='excavator'){
   if(mode==='tsit'){leave();return}
   if(mode==='walk'){if(!roleTp){const p=outPt();pos.set(p.x,hAt(p.x,p.z),p.z);roleTp=1;return}
    if(near()){window.__roleGo=null;roleTp=0;enter()}else roleTp=0;return}
   if(mode==='sit'||mode==='in'){window.__roleGo=null;roleTp=0}
  }}
 walker={get on(){return started&&mode!=='sit'},tick(dt){try{roleStep()}catch(e){err(e)}try{this.t2(dt)}catch(e){err(e)}},t2(dt){time+=dt;if(!started)return;const bl=time%4<.12?.12:1;eyes.forEach(e=>e.scale.y=bl);
   if(mode!=='sit'){grab=0;for(const k in I){I[k]=0;K[k]=0}}
   if(door3>0){if(inTk()){if(mode!=='tsit')TKUI.door(1,tside)}TKUI.anim(dt)}
    if(mode==='walk'){walk(dt)}
    else if(mode==='tsit'){if(tside==='R'){tv=steer=0;draw(seatPose())}else drive(dt)}
   else if(mode!=='sit'){st+=dt*(mode==='tin'?1.8:.9);const a=path[seg],b=path[seg+1],k=Math.min(1,st/b.t);draw(pmix(a,b,k));
    if(k===1){st=0;if(++seg===path.length-1){if(mode==='tout')TKUI.door(0,tside);if(mode==='tin'){mode='tsit';fpv=true;TKUI.door(0,tside);TKUI.show(tside==='R');document.body.classList.add('intruck');tt=lx=ly=0;cy=TK.h+Math.PI;cp=.3;document.body.classList.add('walk')}else if(mode==='in'){mode='sit';shut();setCam(fpv?0:2)}else{const o=sp();mode='walk';const w=o.localToWorld(pose.h.clone()),f=o.localToWorld(pose.h.clone().add(V(Math.sin(pose.yaw),0,Math.cos(pose.yaw)))).sub(w);yaw=Math.atan2(f.x,f.z);if(fpv)cy=yaw+Math.PI+lx;me=fpv;pos.set(w.x,w.y-.84,w.z);vy=0;spd=0;camY=pos.y;scene.add(root);document.body.classList.add('walk');shut()}}}}
   if(door3>0){tkPushStep(dt);tkRig(dt);window.TRL&&TRL.upd(dt);tkSoilStep(dt)}
   const fp=mode==='sit'&&cm===0;torso.visible=!fp;head.visible=!fp&&!(mode==='walk'?me:mode!=='sit'&&fpv);
   if(fpv&&(mode==='in'||mode==='out')&&seatW()>.5)torso.visible=false;{const ck=(mode==='sit'&&!!CAB[cm])||(mode==='tsit'&&fpv)||(fpv&&(mode==='in'||mode==='out')&&seatW()>.5);HU.t.value=(torso.visible&&!ck)?0:1;HU.h.value=(head.visible&&!ck)?0:1;HU.l.value=ck?1:0}},
  cam(dt){try{if(started&&mode==='sit')sit(dt);this.view(dt);placeBtn()}catch(e){err(e)}},
  view(dt){if(!started||mode==='sit')return;orbit.enabled=false;
    if(mode==='tsit'){tkCam(dt);return}
   if(mode==='walk'&&me){const f=cy+Math.PI,d=V(Math.sin(f),0,Math.cos(f));camY=pos.y;camera.position.copy(pose.h).addScaledVector(d,.11);camera.position.y+=.66;
    camera.lookAt(camera.position.clone().add(d.multiplyScalar(Math.cos(cp))).add(V(0,-Math.sin(cp),0)));if(camera.fov!==72){camera.fov=72;camera.updateProjectionMatrix()}return}
   if(mode!=='walk'&&fpv){eyeCam(dt);return}
   const k=1-Math.exp(-dt*(mode==='walk'?10:6));let t,e;
   const orb=()=>t.clone().add(V(Math.sin(cy)*Math.cos(cp)*3.6,Math.sin(cp)*3.6,Math.cos(cy)*Math.cos(cp)*3.6));
   if(mode==='walk'){camY+=(pos.y-camY)*Math.min(1,dt*12);t=V(pos.x,camY+1.25,pos.z)}
   else t=sp().localToWorld(pose.h.clone().add(V(0,.3,0)));
   e=orb();e.y=Math.max(e.y,hAt(e.x,e.z)+.3);
   camera.position.lerp(e,mode==='walk'?1-Math.exp(-dt*18):k);camera.lookAt(t);if(camera.fov!==58){camera.fov=58;camera.updateProjectionMatrix()}}}
}
// ক্যারেক্টার কাস্টমাইজ: রং বেছে নিলে সাথে সাথে বদলায় আর ফোনে সেভ থাকে
function setupLook(mats){const PARTS=[['hat','হেলমেট',['#f2bd16','#f4f4f4','#d92d20','#1f6fe0','#1f9d55','#17181a']],
  ['vest','সেফটি ভেস্ট (বডি)',['#e8761c','#c8e620','#f2bd16','#d92d20','#1f6fe0','#17181a']],
  ['shirt','জামা (বডি ও হাতা)',['#2f5d8a','#f4f4f4','#8d2432','#2e6b45','#6b4fa0','#22252a']],
  ['jean','প্যান্ট',['#27364d','#3d6fb0','#17181a','#8b7a55','#4a5236','#6d737b']],
  ['boot','জুতা',['#3a2a1c','#141414','#a8743a','#6d737b','#8d2432','#e8e4da']],
  ['skin','গায়ের রং',['#f1c9a5','#d9a47a','#b9805c','#9a6443','#7a4a30','#553322']],
  ['hair','চুল',['#17110d','#3b2416','#6b4424','#a5672f','#8c8c8c','#e6e6e6']]];
 const DEF=Object.fromEntries(PARTS.map(p=>[p[0],p[2][p[0]==='skin'?2:0]]));let look={...DEF};
 try{const a=JSON.parse(localStorage.getItem('exc_char'));for(const k in DEF)if(a&&/^#[0-9a-f]{6}$/i.test(a[k]))look[k]=a[k]}catch(e){}
 const box=document.getElementById('chbox'),rows={};
 const show=k=>{mats[k].color.set(look[k]).convertSRGBToLinear();document.querySelectorAll('#chprev [data-f="'+k+'"]').forEach(e=>e.setAttribute('fill',look[k]));rows[k].dots.forEach(b=>b.classList.toggle('on',b.dataset.col===look[k]));rows[k].pick.value=look[k]};
 const set=(k,c)=>{look[k]=c;show(k);try{localStorage.setItem('exc_char',JSON.stringify(look))}catch(e){}};
 box.textContent='';
 for(const[k,name,cols]of PARTS){const row=document.createElement('div');row.className='chrow';row.innerHTML='<span>'+name+'</span><div></div>';const d=row.lastChild;
  const dots=cols.map(c=>{const b=document.createElement('button');b.type='button';b.dataset.col=c;b.style.background=c;b.setAttribute('aria-label',name+' '+c);b.onclick=()=>set(k,c);d.appendChild(b);return b});
  const pick=document.createElement('input');pick.type='color';pick.setAttribute('aria-label',name+' নিজের রং');pick.oninput=()=>set(k,pick.value);d.appendChild(pick);
  box.appendChild(row);rows[k]={dots,pick};show(k)}
 document.getElementById('chrs').onclick=()=>{for(const k in DEF){look[k]=DEF[k];show(k)}try{localStorage.removeItem('exc_char')}catch(e){}}}
function setupScreen(){root.updateMatrixWorld(true);const P=[],n=new V3(),c=new V3();
 meshes().forEach(o=>{const[y,no]=pick(o,v=>{c.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3);if(c.distanceTo(SC)>.2||Math.abs(c.dot(SN)+.288)>.004)return false;n.subVectors(v[1],v[0]).cross(v[2].clone().sub(v[0])).normalize();return n.dot(SN)>.9});
  if(!y.length)return;const p=o.geometry.attributes.position;for(const i of y)P.push(new V3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).addScaledVector(SN,.003));o.geometry.setIndex(no)});
 const R=SN.clone().negate().cross(Yv).normalize(),U=SN.clone().cross(R).normalize(),a=P.map(p=>p.dot(R)),b=P.map(p=>p.dot(U)),mn=Math.min(...a),w=Math.max(...a)-mn,mb=Math.min(...b),ht=Math.max(...b)-mb,uv=[];
 P.forEach((p,i)=>uv.push((a[i]-mn)/w,(b[i]-mb)/ht));const g=new T.BufferGeometry().setFromPoints(P);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 scr=new T.Mesh(g,new T.MeshBasicMaterial({map:comp.texture,toneMapped:false,fog:false,side:T.DoubleSide}));scene.add(scr);g.computeBoundingBox();const mid=g.boundingBox.getCenter(new V3());
 const L=v=>B.Swing.worldToLocal(v.clone());scL=L(mid);scN=L(mid.clone().add(SN.clone().add(new V3(0,.3,0)).normalize())).sub(scL);scr.userData={w,h:ht};B.Swing.attach(scr);buildHousing(mid,R,U,SN);vp=VIEWS.map(v=>[L(new V3(...v[1])),L(new V3(...v[2]))]);layoutCams();drawScr()}
let lampM,spots=[],gate;
const DOOR=[v=>v[2]-.81,v=>1.84-v[2],v=>1.675+(3.14-v[1])*.1447-v[2],v=>v[1]-1.72,v=>3.31-v[1],v=>3.31-(v[2]-1.43)*.353-v[1],v=>3.25-(v[2]-1.6)*1.467-v[1]];
function split(tri){let poly=tri;const out=[];for(const f of DOOR){const a=[],b=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=f(p),dq=f(q);(dp>=0?a:b).push(p);if((dp>=0)!=(dq>=0)){const t=dp/(dp-dq),m=p.map((x,k)=>x+(q[k]-x)*t);a.push(m);b.push(m)}}if(b.length>2)out.push(b);poly=a;if(a.length<3)return[[],out]}return[[poly],out]}
function cutDoor(o){const g=o.geometry,I=g.index.array,p=g.attributes.position,names=Object.keys(g.attributes),W=[],par=[],first=new Map(),v=new V3();
 const find=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);W.push([v.x,v.y,v.z]);par[i]=i;const k=W[i].map(x=>Math.round(x*1000)).join();first.has(k)?par[find(i)]=find(first.get(k)):first.set(k,i)}
 for(let t=0;t<I.length;t+=3){par[find(I[t+1])]=find(I[t]);par[find(I[t+2])]=find(I[t])}
 const box=new Map();for(let t=0;t<I.length;t++){const r=find(I[t]),w=W[I[t]],b=box.get(r)||[9,9,9,-9,-9];box.set(r,[Math.min(b[0],w[0]),Math.min(b[1],w[1]),Math.min(b[2],w[2]),Math.max(b[3],w[1]),Math.max(b[4],w[2])])}
 const vert=i=>{const a=W[i].slice();for(const n of names){const t=g.attributes[n];for(let c=0;c<t.itemSize;c++)a.push([t.getX,t.getY,t.getZ,t.getW][c].call(t,i))}return a};
 const body=[],door=[],nb=[],nd=[],fan=(dst,polys)=>polys.forEach(q=>{for(let i=1;i<q.length-1;i++)dst.push(q[0],q[i],q[i+1])});
 for(let t=0;t<I.length;t+=3){const ids=[I[t],I[t+1],I[t+2]],b=box.get(find(ids[0])),cx=(W[ids[0]][0]+W[ids[1]][0]+W[ids[2]][0])/3,handle=b[0]>=1.695&&b[3]<2&&b[2]>1.7;
  if(cx<=1.55||cx>1.715||(b[0]>=1.695&&!handle)){body.push(...ids);continue}
  if(handle||ids.every(i=>DOOR.every(f=>f(W[i])>=0))){door.push(...ids);continue}
  if(DOOR.some(f=>ids.every(i=>f(W[i])<0))){body.push(...ids);continue}
  const[ins,outs]=split(ids.map(vert));fan(nd,ins);fan(nb,outs)}
 if(!door.length&&!nd.length)return;o.material.side=T.DoubleSide;
 const add=(geo,toDoor)=>{const m=new T.Mesh(geo,o.material);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;o.parent.add(m);m.updateMatrixWorld(true);if(toDoor)leaf.attach(m)};
 const fresh=list=>{const n=new T.BufferGeometry();let off=3;for(const k of names){const s=g.attributes[k].itemSize,a=[];for(const q of list)for(let c=0;c<s;c++)a.push(q[off+c]);n.setAttribute(k,new T.Float32BufferAttribute(a,s));off+=s}return n};
 if(door.length){const d=g.clone();d.setIndex(door);add(d,true)}if(nd.length)add(fresh(nd),true);if(nb.length)add(fresh(nb),false);g.setIndex(body)}
function setupParts(){root.updateMatrixWorld(true);const hinge=new T.Group();hinge.position.set(1.708,0,.794);scene.add(hinge);leaf=new T.Group();hinge.add(leaf);hinge.updateMatrixWorld(true);
 meshes().forEach(o=>{if(/model_0002/.test(o.name+o.parent.name))cutDoor(o)});
 B.Swing.attach(hinge);
 lampM=new T.MeshStandardMaterial({color:0x99a0a8,emissive:0xfff2c0,emissiveIntensity:0});
 [.755,.945,1.395,1.585].forEach(x=>{const m=new T.Mesh(new T.BoxGeometry(.11,.06,.012),lampM);m.position.set(x,3.34,1.887);scene.add(m);B.Swing.attach(m)});
 [.85,1.49].forEach(x=>{const s=new T.SpotLight(0xfff0cc,0,30,.55,.5),t=new T.Object3D();s.position.set(x,3.34,1.95);t.position.set(x,0,10);s.target=t;scene.add(s,t);B.Swing.attach(s);B.Swing.attach(t);spots.push(s)});
 const tip=new V3(0,2.45,5.93),b=B.Bucket;TIP=b.worldToLocal(tip.clone());const pv=wp(b);MOUTH=b.worldToLocal(pv.clone().add(new V3(0,-.45,.9))).normalize();
 const ig=new T.SphereGeometry(1,56,40),p=ig.attributes.position,v=new V3(),col=[];
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=vn(v.x*2.6,v.y*2.6,v.z*2.6),c=vn(v.x*7+9,v.y*7,v.z*7),d=vn(v.x*17,v.y*17+5,v.z*17),n=1+(a-.5)*.42+(c-.5)*.2+(d-.5)*.09,l=.62+c*.45+d*.25;col.push(l,l*.96,l*.92);v.multiplyScalar(n);p.setXYZ(i,v.x*.82,v.y*(v.y>0?.5:.38),v.z*.73)}
  ig.setAttribute('color',new T.Float32BufferAttribute(col,3));ig.computeVertexNormals();
 fill=new T.Mesh(ig,new T.MeshStandardMaterial({map:soilMap,color:0x8c6842,roughness:1,vertexColors:true}));fill.position.set(0,1.6,4.75);fill.quaternion.setFromUnitVectors(Yv,new V3(0,-.45,.9).normalize());
  {const N=170,m=new T.InstancedMesh(chunkGeo,chunkMat,N),o=new T.Object3D(),c=new T.Color();for(let i=0;i<N;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*.92,x=Math.cos(a)*r,z=Math.sin(a)*r;o.position.set(x*.8,Math.sqrt(1-r*r)*.49,z*.71);o.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);const k=.025+Math.pow(Math.random(),3)*.085;o.scale.set(k,k*.75,k);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setScalar(.7+Math.random()*.45))}m.castShadow=m.receiveShadow=true;m.frustumCulled=false;fill.add(m)}
  LAT=b.worldToLocal(tip.clone().add(new V3(1,0,0))).sub(TIP);scene.add(fill);b.attach(fill);fill.userData.s=fill.scale.clone();fill.visible=false}
function toggleLight(){lightOn=!lightOn;lampM.emissiveIntensity=lightOn?3:0;spots.forEach(s=>s.intensity=lightOn?2.5:0)}
function toggleGate(){gateOpen=!gateOpen;$('gate').classList.toggle('on',gateOpen)}
let msgT;function toast(message){if(message)$('msg').textContent=message;$('msg').style.display='block';clearTimeout(msgT);msgT=setTimeout(()=>$('msg').style.display='none',2500)}
$('gate').onclick=toggleGate;
$('mb').onclick=()=>{$('cams').classList.remove('open');$('set').classList.remove('open');$('more').classList.toggle('open')};
$('seatb').onclick=()=>{const o=$('seatp').classList.toggle('open');$('seatb').classList.toggle('on',o);if(o&&!CAB[cm])choose(0)};
$('sz').oninput=e=>seat.tz=e.target.value/100*.3;$('sy').oninput=e=>seat.ty=e.target.value/100*.18;
$('sr').onclick=()=>{$('sz').value=$('sy').value=0;seat.tz=seat.ty=0};
// সেটিংসের ট্যাব, স্লাইডারের মান, মিরর সাইজ, ক্যামেরা বাছাই, গ্রাফিক্স
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(t=>t.classList.toggle('on',t===b));document.querySelectorAll('[data-sec]').forEach(x=>x.classList.toggle('on',x.dataset.sec===b.dataset.tab));$('set').scrollTop=0});
const pct=e=>e.closest('label').querySelector('b').textContent=bnum(Math.round(e.value*100))+'%',bnum=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
for(const id of['vol','sen','lk','op','mz']){const e=$(id);e.addEventListener('input',()=>pct(e));pct(e)}
const joShow=()=>{document.body.style.setProperty('--jsz',JO.size);document.querySelectorAll('[data-jo]').forEach(e=>{const k=e.dataset.jo;e.value=JO[k];e.previousElementSibling.lastElementChild.textContent=bnum(Math.round(JO[k]*100))+'%'});
document.querySelectorAll('#jo [data-k]').forEach(b=>b.classList.toggle('on',String(JO[b.dataset.k])===b.dataset.v));document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',!!JO[b.dataset.t]))};
const joSave=()=>{joShow();try{localStorage.setItem('exc_joy',JSON.stringify(JO))}catch(e){}};
document.querySelectorAll('[data-jo]').forEach(e=>e.oninput=()=>{JO[e.dataset.jo]=+e.value;joSave()});
document.querySelectorAll('#jo [data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;JO[k]=k==='curve'?+b.dataset.v:b.dataset.v;joSave()});
let BERM=.16;try{const v=parseFloat(localStorage.getItem('exc_berm'));if(v>=.05&&v<=3)BERM=v}catch(e){}
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{JO[b.dataset.t]=!JO[b.dataset.t];joSave()});
$('jres').onclick=()=>{Object.assign(JO,JD);joSave()};joShow();
$('bh').value=BERM;$('bhs').onclick=()=>{const v=parseFloat($('bh').value);if(!(v>=.05&&v<=3)){$('bhm').textContent='০.০৫ থেকে ৩ এর মধ্যে সংখ্যা লিখুন';return}BERM=v;try{localStorage.setItem('exc_berm',v)}catch(e){}$('bhm').textContent='সেভ হয়েছে: '+bnum(v)+' মিটার'};
const setIC=c=>{document.body.classList.toggle('icol',!!c);if(c){document.body.style.setProperty('--ic',c);$('icc').value=c}document.querySelectorAll('[data-ic]').forEach(b=>b.classList.toggle('on',b.dataset.ic===c));try{c?localStorage.setItem('exc_ic',c):localStorage.removeItem('exc_ic')}catch(e){}};
document.querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>setIC(b.dataset.ic));$('icc').oninput=e=>setIC(e.target.value);$('icr').onclick=()=>setIC('');try{setIC(localStorage.getItem('exc_ic')||'')}catch(e){}
const setMZ=v=>{$('mirror').style.setProperty('--mz',v);try{localStorage.setItem('exc_mz',v)}catch(e){}};
$('mz').oninput=e=>{setMZ(e.target.value);dispatchEvent(new Event('resize'))};
try{const v=+localStorage.getItem('exc_mz');if(v){$('mz').value=v;setMZ($('mz').value);pct($('mz'))}}catch(e){}
document.querySelectorAll('[data-mc]').forEach(b=>{const i=+b.dataset.mc,show=()=>b.classList.toggle('off',!act.includes(i));show();b.onclick=()=>{act=act.includes(i)?act.filter(x=>x!==i):[...act,i].sort();if(!act.includes(cam)&&cam!==6)cam=6;show();try{localStorage.setItem('exc_moncams2',JSON.stringify(act))}catch(e){}}});
const gqShow=()=>document.querySelectorAll('[data-gq]').forEach(b=>b.classList.toggle('on',b.dataset.gq==$('gfx').value));
document.querySelectorAll('[data-gq]').forEach(b=>b.onclick=()=>{$('gfx').value=b.dataset.gq;$('gfx').onchange({target:$('gfx')})});gqShow();$('sb').addEventListener('click',gqShow);
const setJI=on=>{document.body.classList.toggle('noji',!on);$('jic').classList.toggle('off',!on);$('jic').lastElementChild.textContent='জয়স্টিক আইকন: '+(on?'চালু':'বন্ধ');try{localStorage.setItem('jic',on?'1':'0')}catch(e){}};
$('jic').onclick=()=>setJI(document.body.classList.contains('noji'));
try{if(localStorage.getItem('jic')==='0')setJI(false)}catch(e){}
const setJS=v=>{document.body.classList.toggle('round',v==='round');document.body.classList.toggle('stick3d',v==='3d');document.querySelectorAll('[data-js]').forEach(b=>b.classList.toggle('on',b.dataset.js===v));for(const i of['jl','jr'])$(i).redraw();try{localStorage.setItem('jstyle2',v)}catch(e){}};
document.querySelectorAll('[data-js]').forEach(b=>b.onclick=()=>setJS(b.dataset.js));
{let v=null;try{v=localStorage.getItem('jstyle2')||(localStorage.getItem('jstyle')==='round'?'round':null)}catch(e){}setJS(['3d','lever','round'].includes(v)?v:'3d')}
function removeGrill(){root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;const g=o.geometry,p=g.attributes.position,idx=g.index.array,n=p.count,v=new V3(),par=[],W=[],first=new Map();
 const f=a=>{while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a};
 for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);W.push(v.clone());par[i]=i;const k=Math.round(v.x*1000)+','+Math.round(v.y*1000)+','+Math.round(v.z*1000);first.has(k)?par[f(i)]=f(first.get(k)):first.set(k,i)}
 for(let t=0;t<idx.length;t+=3){par[f(idx[t+1])]=f(idx[t]);par[f(idx[t+2])]=f(idx[t])}
 const box=new Map();for(let t=0;t<idx.length;t++){const r=f(idx[t]);let b=box.get(r);if(!b)box.set(r,b=new T.Box3());b.expandByPoint(W[idx[t]])}
 const bad=new Set();box.forEach((b,r)=>{const a=b.min,z=b.max,dx=z.x-a.x,dy=z.y-a.y,dz=z.z-a.z;if(a.x>.75&&z.x<.91&&a.y>2.3&&z.y<2.37&&a.z>1.56&&z.z<1.66){bad.add(r);return}if(a.x<.7||z.x>1.66)return;
  if((a.z>1.7&&((dx<.03&&dy>1.3)||(dx>.7&&dy<.08)))||(a.y>3.4&&dx<.03&&dy<.08&&dz>.7))bad.add(r)});
 if(!bad.size)return;const keep=[];for(let t=0;t<idx.length;t+=3)if(!bad.has(f(idx[t])))keep.push(idx[t],idx[t+1],idx[t+2]);g.setIndex(keep)})}
// particles
const dot=cv(64,x=>{const g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
function pool(n,o){const a=new Float32Array(n*3).fill(-99),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const m=new T.Points(g,new T.PointsMaterial({map:dot,transparent:true,depthWrite:false,...o}));m.frustumCulled=false;scene.add(m);return{a,g,n,i:0,d:Array.from({length:n},()=>({v:new V3(),t:0,vol:0}))}}
const dust=pool(260,{size:.9,color:0xc2a57d,opacity:.3});
const hash=(x,y,z)=>{const h=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return h-Math.floor(h)};
function vn(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),L=(a,b,t)=>a+(b-a)*t,q=(j,k)=>L(hash(X,Y+j,Z+k),hash(X+1,Y+j,Z+k),u);return L(L(q(0,0),q(1,0),v),L(q(0,1),q(1,1),v),w)}
const soilMap=dirt.clone();soilMap.repeat.set(2,2);soilMap.needsUpdate=true;
const chunkGeo=new T.DodecahedronGeometry(1,0);{const p=chunkGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.6+hash(Math.round(x*50),Math.round(y*50),Math.round(z*50))*.8;p.setXYZ(i,x*k,y*k,z*k)}chunkGeo.computeVertexNormals()}
const chunkMat=new T.MeshStandardMaterial({map:soilMap,color:0x86633f,roughness:1});
function chunks(n){const m=new T.InstancedMesh(chunkGeo,chunkMat,n),z=new T.Matrix4().makeScale(0,0,0),c=new T.Color();for(let i=0;i<n;i++){m.setMatrixAt(i,z);m.setColorAt(i,c.setScalar(.65+Math.random()*.55))}m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m);return m}
const NC=2400,NR=1400,fallM=chunks(NC),restM=chunks(NR),dum=new T.Object3D(),zero=new T.Matrix4().makeScale(0,0,0),rest=Array.from({length:NR},()=>({t:0,s:0,x:0,z:0}));let ri=0,LAT;
const size=i=>i%17==0?.13+hash(i,1,2)*.075:i%5==0?.065+hash(i,3,4)*.055:.028+Math.pow(hash(i,3,4),2)*.065;
const clod={a:new Float32Array(NC*3).fill(-99),g:{attributes:{position:{}}},n:NC,i:0,d:Array.from({length:NC},()=>({v:new V3(),t:0,vol:0}))};
function land(i,x,z){const nc=clod.d[i].nc;if(!nc||Math.random()<.4){const r=rest[ri=(ri+1)%NR];r.t=5+Math.random()*5;r.s=clod.d[i].s||size(i);r.x=x+(Math.random()-.5)*(nc?.7:.34);r.z=z+(Math.random()-.5)*(nc?.7:.34)}if(Math.random()<(nc?.5:.25))emit(dust,new V3(x,hAt(x,z)+.12,z),nc?1.8:1.2,nc?1.3:.9,0)}
function drawChunks(dt){for(let i=0;i<NC;i++){const d=clod.d[i],k=i*3;if(d.t<=0){fallM.setMatrixAt(i,zero);continue}const s=d.s||size(i),a=(2-d.t)*(3+i%7);dum.position.set(clod.a[k],clod.a[k+1],clod.a[k+2]);dum.rotation.set(a+i,a*.7+i*2,i);dum.scale.set(s,s*.8,s);dum.updateMatrix();fallM.setMatrixAt(i,dum.matrix)}
 for(let i=0;i<NR;i++){const r=rest[i];if(r.t<=0){restM.setMatrixAt(i,zero);continue}r.t-=dt;const s=r.s*Math.max(0,Math.min(1,r.t));dum.position.set(r.x,hAt(r.x,r.z)+s*.35,r.z);dum.rotation.set(i,i*2.3,i*.7);dum.scale.set(s,s*.7,s);dum.updateMatrix();restM.setMatrixAt(i,dum.matrix)}
 fallM.instanceMatrix.needsUpdate=restM.instanceMatrix.needsUpdate=true}
function emit(P,p,spread,up,vol){const i=P.i=(P.i+1)%P.n,d=P.d[i],r=()=>(Math.random()-.5)*spread;if(d.t>0&&d.vol){if(d.nc)rollSoil(P.a[i*3],P.a[i*3+2],d.vol);else addSoil(P.a[i*3],P.a[i*3+2],d.vol)}P.a.set([p.x+r(),p.y+r()*.4,p.z+r()],i*3);d.v.set(r(),up*Math.random(),r());d.t=2;d.vol=vol;d.nc=0;d.s=0}
// ডাম্প ট্রাক: মাটি ভরা, ধাক্কা লাগা ও মিরর ক্যামেরা
const TKS=1.2; // ট্রাক+ট্রেলারের সাইজ গুণক (আগের চেয়ে ২০% বড়)
const TK={g:new T.Group(),x:9.2,z:.35,h:0,on:true,load:0,cap:19.8,hit:0,spill:0,full:0};
const BED={x:2.625*TKS,z0:-4.875*TKS,z1:2.375*TKS,y:2.30*TKS};
// ব্যবহারকারীর দেওয়া DAF XF 2013 সম্পূর্ণ 3D ট্রাক মডেল
const DAF_B64=window.__DAF;
{const raw=atob(DAF_B64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 new T.GLTFLoader().parse(bytes.buffer,"",gltf=>{
  for(const o of [...gltf.scene.children]){if(/^(Tr|Trailer)|^(Tyre|Rim)Tr/.test(o.name))gltf.scene.remove(o)}
  try{if(!(JSON.parse(localStorage.getItem('niazProfile')).truck.sk>0))gltf.scene.getObjectByName('CabSide').visible=false}catch(e){}
  setTimeout(()=>{if(window.nzSaved){nzSaved(gltf.scene);window.nzReVox&&nzReVox()}},8000);
  const truckWrap=new T.Group();truckWrap.add(gltf.scene);truckWrap.rotation.y=Math.PI/2;truckWrap.scale.setScalar(.90*TKS);
  truckWrap.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(truckWrap),cc=bb.getCenter(new V3());
  truckWrap.position.set(-cc.x,-bb.min.y,-cc.z);truckWrap.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;[].concat(o.material||[]).forEach(m=>{if(m){m.needsUpdate=true;if(m.map)m.map.anisotropy=4}})}});
  TK.g.add(truckWrap);TK.model=truckWrap;tkPlace();window.__tkReady=true;window.__tkEarly&&window.__tkEarly();
 },e=>{console.error("DAF truck model load failed",e)});
}
// ট্রাকের ডালার নির্দিষ্ট ড্রপ-পয়েন্ট: আলোকিত রিং ও উল্লম্ব নির্দেশক
const targetMarker=new T.Group();targetMarker.userData.noSolid=1;TK.g.add(targetMarker);targetMarker.position.set(0,7.05*TKS,-1.25*TKS);targetMarker.scale.setScalar(2.5);
{const ring=new T.Mesh(new T.TorusGeometry(.48,.055,12,48),new T.MeshStandardMaterial({color:0x39ff83,emissive:0x087a35,emissiveIntensity:1.8,metalness:.2,roughness:.25}));ring.rotation.x=-Math.PI/2;targetMarker.add(ring);
 const beam=new T.Mesh(new T.CylinderGeometry(.025,.06,1.15,12),new T.MeshBasicMaterial({color:0x39ff83,transparent:true,opacity:.55,depthWrite:false}));beam.position.y=.62;targetMarker.add(beam);
 const dot=new T.Mesh(new T.SphereGeometry(.13,16,12),new T.MeshBasicMaterial({color:0xbaffd0,emissive:0x22ff77,emissiveIntensity:2}));dot.position.y=1.25;targetMarker.add(dot)}
// ===== Dump Trailer-এর ভেতরের মাটি: উচ্চতা-গ্রিড (heightfield), বাস্তব স্তূপ, ঢাল ও ঝরে পড়া =====
const tkSoil=new T.Group();
// মাটির উচ্চতা মসৃণ (bilinear) — চাকা ধাপে ধাপে না লাফিয়ে নরমভাবে ওঠানামা করে
const hBil=(x,z)=>{const fx=(x+HALF)/CS,fz=(z+HALF)/CS,i=Math.floor(fx),j=Math.floor(fz);if(i<1||j<1||i>GN-3||j>GN-3)return 0;const u=fx-i,v=fz-j,a=H[j*GN+i],b=H[j*GN+i+1],c=H[(j+1)*GN+i],d=H[(j+1)*GN+i+1];return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v};
const TUBK=36/19.8;window.TVIMP={vy:0,vp:0,vr:0};window.TVSH={a:0};
const TUBG={g:null,rig:null,sc:1.08,inv:new T.Matrix4(),t:new V3(),t2:new V3()};
const tubFloor=(x,z)=>{const a=Math.min(.999,Math.abs(x)/1.17),bowl=2.06-.72*Math.sqrt(1-a*a),nose=z>2.6?1.24+(z-2.6)*.786:0;return Math.max(bowl,nose)};
const TB=(()=>{const NX=23,NZ=64,x0=-1.16,x1=1.16,z0=-5.28,z1=4.4,N=NX*NZ;
 return{NX,NZ,x0,x1,z0,z1,N,dx:(x1-x0)/(NX-1),dz:(z1-z0)/(NZ-1),h:new Float32Array(N),F:new Float32Array(N),bump:new Float32Array(N),shade:new Float32Array(N),acc:new Float32Array(NX),
  th:0,act:false,wasAct:false,quiet:0,itAcc:0,R:Math.tan(33*Math.PI/180),rim:3.08,maxY:3.45,mesh:null,geo:null,hd:new Float32Array(NX*NZ),chunks:null}})();
const TB_NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
{const g=new T.BufferGeometry(),pos=new Float32Array(TB.N*3),col=new Float32Array(TB.N*3),uv=new Float32Array(TB.N*2),idx=[];
 for(let j=0;j<TB.NZ;j++)for(let i=0;i<TB.NX;i++){const k=j*TB.NX+i,x=TB.x0+i*TB.dx,z=TB.z0+j*TB.dz;TB.F[k]=tubFloor(x,z);
  uv[k*2]=(x-TB.x0)*.55;uv[k*2+1]=(z-TB.z0)*.55;
  TB.bump[k]=vn(x*5+3,0,z*5)*.5+vn(x*12,1,z*12)*.3+vn(x*27,2,z*27)*.2-.5;TB.shade[k]=.68+.5*vn(x*3.3,2,z*3.3+9)*.6+.3*vn(x*9,3,z*9);pos[k*3+1]=-50}
 for(let j=0;j<TB.NZ-1;j++)for(let i=0;i<TB.NX-1;i++){const a=j*TB.NX+i,b=a+1,c=a+TB.NX,d=c+1;idx.push(a,c,b,b,c,d)}
 g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(col,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(TB.N*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);
 const tm_=soilMap.clone();tm_.wrapS=tm_.wrapT=T.RepeatWrapping;tm_.repeat.set(2.6,2.6);tm_.needsUpdate=true;
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tm_,color:0x8c6842,roughness:1,metalness:0,bumpMap:tm_,bumpScale:1.6,vertexColors:true,side:T.DoubleSide}));
 m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.visible=false;TB.mesh=m;TB.geo=g;
 // মাটির ঢেলা (বালতির মাটির মতই) স্তূপের উপরে ছড়ানো
 const NC=1100,ic=new T.InstancedMesh(chunkGeo,chunkMat,NC),cc=new T.Color();TB.cx=new Float32Array(NC);TB.cz=new Float32Array(NC);TB.cr=new Float32Array(NC*3);TB.cs=new Float32Array(NC);
 for(let n=0;n<NC;n++){TB.cx[n]=TB.x0+.04+Math.random()*(TB.x1-TB.x0-.08);TB.cz[n]=TB.z0+.1+Math.random()*(TB.z1-TB.z0-.2);TB.cr[n*3]=Math.random()*6;TB.cr[n*3+1]=Math.random()*6;TB.cr[n*3+2]=Math.random()*6;TB.cs[n]=.025+Math.pow(Math.random(),2.5)*.15;ic.setColorAt(n,cc.setScalar(.62+Math.random()*.5))}
 ic.castShadow=ic.receiveShadow=true;ic.frustumCulled=false;ic.visible=false;TB.chunks=ic;TB.dummy=new T.Object3D()}
function tubMesh(){const P=TB.geo.attributes.position.array,C=TB.geo.attributes.color.array,NX=TB.NX,NZ=TB.NZ,h=TB.h,hd=TB.hd;
 // দেখানোর জন্য উচ্চতা হালকা মসৃণ করা (প্রকৃত মাটির ঢালের মত)
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;let s=h[k]*.4,w=.4;
  for(let n=0;n<8;n++){const ni=i+TB_NB[n][0],nj=j+TB_NB[n][1];if(ni<0||nj<0||ni>=NX||nj>=NZ)continue;const q=n<4?.1:.05;s+=h[nj*NX+ni]*q;w+=q}hd[k]=h[k]>1e-4?s/w:0}
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,t=hd[k],F=TB.F[k];let z=TB.z0+j*TB.dz;
  const f=Math.min(1,t/.05),f2=f*f*(3-2*f),y=F+t+TB.bump[k]*.21*Math.min(1,t/.35)-(1-f2)*.07;
  const zr=-5.41+.238*(y-1.37);if(z<zr)z=zr;
  P[k*3]=TB.x0+i*TB.dx;P[k*3+1]=y;P[k*3+2]=z;
  const s=TB.shade[k]*(.86+.32*Math.min(1,t/.9));C[k*3]=s;C[k*3+1]=s*.94;C[k*3+2]=s*.86}
 TB.geo.attributes.position.needsUpdate=true;TB.geo.attributes.color.needsUpdate=true;TB.geo.computeVertexNormals();
 const ic=TB.chunks,d=TB.dummy;let any=false;
 for(let n=0;n<ic.count;n++){const x=TB.cx[n],z=TB.cz[n],i=clamp(Math.round((x-TB.x0)/TB.dx),0,NX-1),j=clamp(Math.round((z-TB.z0)/TB.dz),0,NZ-1),k=j*NX+i,t=hd[k];
  if(t<.12){d.scale.setScalar(0);d.position.set(0,-50,0)}else{any=true;const y=TB.F[k]+t+TB.bump[k]*.21*Math.min(1,t/.35)+TB.cs[n]*.1;d.position.set(x,y,Math.max(z,-5.41+.238*(y-1.37)+.06));d.rotation.set(TB.cr[n*3],TB.cr[n*3+1],TB.cr[n*3+2]);const sc=TB.cs[n]*Math.min(1,t/.4);d.scale.set(sc,sc*.75,sc)}
  d.updateMatrix();ic.setMatrixAt(n,d.matrix)}
 ic.instanceMatrix.needsUpdate=true;ic.visible=any}

// ===== মাটি পড়লে ছিটকে লাফিয়ে গড়িয়ে স্থির হওয়া ছোট ঢেলা (ডালার ভেতরে) =====
const TBP={N:240,i:0,x:new Float32Array(240),y:new Float32Array(240),z:new Float32Array(240),vx:new Float32Array(240),vy:new Float32Array(240),vz:new Float32Array(240),s:new Float32Array(240),t:new Float32Array(240),r:new Float32Array(720),m:null,o:new T.Object3D(),g:new V3(),on:0};
{const m=new T.InstancedMesh(chunkGeo,chunkMat,TBP.N),z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<TBP.N;i++)m.setMatrixAt(i,z);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;TBP.m=m}
function tubSurf(x,z){const NX=TB.NX,NZ=TB.NZ,i=clamp(Math.round((x-TB.x0)/TB.dx),1,NX-2),j=clamp(Math.round((z-TB.z0)/TB.dz),1,NZ-2),k=j*NX+i,S=q=>TB.F[q]+TB.hd[q];return{y:S(k),nx:-(S(k+1)-S(k-1))/(2*TB.dx),nz:-(S(k+NX)-S(k-NX))/(2*TB.dz)}}
function tubBounce(p,vl,sp){if(sp<2.2||TBP.on>TBP.N-8)return;const sc=TUBG.sc,n=Math.min(5,1+Math.floor(vl*60*sp/6));
 for(let q=0;q<n;q++){const i=TBP.i=(TBP.i+1)%TBP.N,a=Math.random()*6.283,h=(.5+Math.random()*1.3)*Math.min(1,sp/6)/sc;
  TBP.x[i]=p.x;TBP.y[i]=p.y+.06;TBP.z[i]=p.z;TBP.vx[i]=Math.cos(a)*h;TBP.vz[i]=Math.sin(a)*h;TBP.vy[i]=(.8+Math.random()*1.8)*Math.min(1,sp/6)/sc;
  TBP.s[i]=.025+Math.pow(Math.random(),2)*.07;TBP.t[i]=4;TBP.r[i*3]=Math.random()*6;TBP.r[i*3+1]=Math.random()*6;TBP.r[i*3+2]=Math.random()*6}}
function tubBounceStep(dt){if(!TBP.m)return;const sc=TUBG.sc;TBP.g.set(0,-1,0).transformDirection(TUBG.inv).multiplyScalar(9.81/sc);let any=0;const o=TBP.o;
 for(let i=0;i<TBP.N;i++){if(TBP.t[i]<=0){if(TBP.s[i]>0){TBP.s[i]=0;o.scale.setScalar(0);o.position.set(0,-50,0);o.updateMatrix();TBP.m.setMatrixAt(i,o.matrix);any+=.001}continue}
  any++;TBP.t[i]-=dt;TBP.vx[i]+=TBP.g.x*dt;TBP.vy[i]+=TBP.g.y*dt;TBP.vz[i]+=TBP.g.z*dt;TBP.x[i]+=TBP.vx[i]*dt;TBP.y[i]+=TBP.vy[i]*dt;TBP.z[i]+=TBP.vz[i]*dt;
  if(TBP.x[i]<TB.x0+.05){TBP.x[i]=TB.x0+.05;TBP.vx[i]=Math.abs(TBP.vx[i])*.3}else if(TBP.x[i]>TB.x1-.05){TBP.x[i]=TB.x1-.05;TBP.vx[i]=-Math.abs(TBP.vx[i])*.3}
  if(TBP.z[i]<TB.z0+.1){TBP.z[i]=TB.z0+.1;TBP.vz[i]=Math.abs(TBP.vz[i])*.3}else if(TBP.z[i]>TB.z1-.1){TBP.z[i]=TB.z1-.1;TBP.vz[i]=-Math.abs(TBP.vz[i])*.3}
  const sf=tubSurf(TBP.x[i],TBP.z[i]),rad=TBP.s[i];
  if(TBP.y[i]<sf.y+rad*.4){TBP.y[i]=sf.y+rad*.4;const l=Math.hypot(sf.nx,1,sf.nz),nx=sf.nx/l,ny=1/l,nz=sf.nz/l,vn=TBP.vx[i]*nx+TBP.vy[i]*ny+TBP.vz[i]*nz;
   if(vn<0){TBP.vx[i]-=1.3*vn*nx;TBP.vy[i]-=1.3*vn*ny;TBP.vz[i]-=1.3*vn*nz}
   const f=Math.exp(-dt*5);TBP.vx[i]*=f;TBP.vz[i]*=f;if(Math.hypot(TBP.vx[i],TBP.vy[i],TBP.vz[i])<.45&&TBP.t[i]>.4)TBP.t[i]=.4}
  const sz=rad*Math.min(1,TBP.t[i]/.3);o.position.set(TBP.x[i],TBP.y[i],TBP.z[i]);o.rotation.set(TBP.r[i*3]+TBP.t[i]*5,TBP.r[i*3+1]+TBP.t[i]*3,TBP.r[i*3+2]);o.scale.set(sz,sz*.8,sz);o.updateMatrix();TBP.m.setMatrixAt(i,o.matrix)}
 TBP.on=any;if(any>0)TBP.m.instanceMatrix.needsUpdate=true}
// মাটি ডালায় পড়ার ধাক্কা: ধুলো, ছিটকানো ঢেলা, আর ট্রাকের সাসপেনশনে ঝাঁকুনি
function tkImpact(p,x,y,z,vl,d){const sp=d?Math.min(11,Math.hypot(d.v.x,d.v.y,d.v.z)):3;
 if(sp>2&&Math.random()<.55)emit(dust,new V3(x,y+.1,z),.6+vl*10,.9+sp*.06,0);
 tubBounce(p,vl,sp);
 const I=window.TVIMP,H=window.TVSH;if(!I)return;
 const dv=vl*1600*Math.min(sp,9)/16000*1.7;let lz=0;
 try{const mdl=TK.model&&TK.model.children[0];if(mdl){mdl.updateWorldMatrix(true,false);lz=mdl.worldToLocal(new V3(x,y,z)).z}}catch(e){}
 I.vy-=dv;I.vp-=dv*.4*(.5+Math.random());I.vr+=dv*.45*clamp(lz/1.5,-1,1)+(Math.random()-.5)*dv*.25;
 if(H)H.a=Math.min(1,H.a+dv*.35);
 if(window.TRL&&TRL.shock)TRL.shock(-dv*.1)}
function tubAttach(g,rig,sc){TUBG.g=g;TUBG.rig=rig;TUBG.sc=sc;g.add(TB.mesh,TB.chunks,TBP.m);TB.act=true}
function tubAdd(px,pz,vw){const NX=TB.NX;let i0=clamp(Math.round((px-TB.x0)/TB.dx),0,NX-1),j0=clamp(Math.round((pz-TB.z0)/TB.dz),0,TB.NZ-1);
 // স্তূপ খুব উঁচু হলে নতুন মাটি গড়িয়ে আশেপাশের নিচু জায়গায় (বিশেষ করে ফাঁকা দিকে) চলে যায়
 {const k0=j0*NX+i0;if(TB.F[k0]+TB.h[k0]>TB.maxY-.12){let best=1e9,bi=i0,bj=j0;for(let j=Math.max(0,j0-16);j<=Math.min(TB.NZ-1,j0+16);j++)for(let i=Math.max(0,i0-4);i<=Math.min(NX-1,i0+4);i++){const k=j*NX+i,y=TB.F[k]+TB.h[k]+.012*Math.hypot(i-i0,j-j0);if(y<best){best=y;bi=i;bj=j}}i0=bi;j0=bj}}
 const vl=vw/(TUBG.sc*TUBG.sc*TUBG.sc)/(TB.dx*TB.dz);let ws=0;const q=[];
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=i0+b,j=j0+a;if(i<0||j<0||i>=NX||j>=TB.NZ)continue;const w=(!a&&!b)?.36:(!a||!b)?.12:.04;q.push([j*NX+i,w]);ws+=w}
 for(const[k,w]of q)TB.h[k]+=vl*w/ws}
// মাটি ঢালের কোণে (angle of repose) গড়িয়ে বসে; ট্রেলার উঁচু হলে পেছনের দিকে সরে যায়
function tubRelax(){const NX=TB.NX,NZ=TB.NZ,h=TB.h,F=TB.F,c=Math.cos(TB.th),s=Math.sin(TB.th),R=TB.R,dx=TB.dx,dz=TB.dz;let mv=0;
 for(let jj=0;jj<NZ;jj++){const j=TB.flip?NZ-1-jj:jj;
  for(let i=0;i<NX;i++){const k=j*NX+i,ha=h[k];if(ha<=1e-5)continue;
   const za=TB.z0+j*dz,xa=TB.x0+i*dx,Sa=F[k]+ha,Pa=Sa*c+za*s,Za=za*c-Sa*s;
   for(let n=0;n<8;n++){const ni=i+TB_NB[n][0],nj=j+TB_NB[n][1];if(ni<0||nj<0||ni>=NX||nj>=NZ)continue;
    const kb=nj*NX+ni,Sb=F[kb]+h[kb],zb=TB.z0+nj*dz,dP=Pa-(Sb*c+zb*s);if(dP<=0)continue;
    const dist=Math.hypot(TB.x0+ni*dx-xa,(zb*c-Sb*s)-Za);
    if(dP>R*dist){let m=(dP-R*dist)/(2*c)*.5;if(m>h[k])m=h[k];if(m<=0)continue;h[k]-=m;h[kb]+=m;mv+=m;if(h[k]<=1e-5)break}}}}
 TB.flip=!TB.flip;return mv}
// ডালা খুললে (৫° এর বেশি) পেছনের দিক দিয়ে মাটি ঝরে পড়ে
function tubOut(dt){if(!TUBG.rig||TUBG.rig.angle<=5||TUBG.rig.gate<.55)return 0;const th=TB.th,tn=Math.tan(th),v=.35+2.4*Math.sin(th),sc=TUBG.sc,sc3=sc*sc*sc,CH=.006;let tot=0;
 const q=new T.Quaternion();TUBG.g.getWorldQuaternion(q);const dir=new V3(0,-.12,-1).applyQuaternion(q).normalize();
 for(let i=0;i<TB.NX;i++){const h0=TB.h[i];if(h0<=.004)continue;const ex=h0-Math.max(0,TB.dz*(TB.R-tn));if(ex<=0)continue;
  let m=Math.min(ex,h0,h0*v*dt/TB.dz+.0004);TB.h[i]-=m;const vol=m*TB.dx*TB.dz;tot+=vol;TB.acc[i]+=vol;
  let n=0;while(TB.acc[i]>CH&&n++<24){TB.acc[i]-=CH;
   const lp=new V3(TB.x0+(i+Math.random()-.5)*TB.dx,TB.F[i]+Math.min(h0,.9)*Math.random()+.05,-5.55+(Math.random()-.35)*.34),wp=TUBG.g.localToWorld(lp);
   emit(clod,wp,0,0,CH*sc3);const d=clod.d[clod.i];d.nc=1;const rs=Math.random();d.s=rs<.07?.15+Math.random()*.1:rs<.3?.085+Math.random()*.08:.035+Math.random()*.05;const big=d.s>.14;d.v.copy(dir).multiplyScalar(v*sc*(big?.55+Math.random()*.3:.68+Math.random()*.55)*(1+.3*Math.sin(performance.now()*.004+i*.9)));d.v.x+=(Math.random()-.5)*(.5+.6*Math.sin(th));d.v.y+=Math.random()*.35;d.v.z+=(Math.random()-.5)*.35}}
 if(tot>0){{const nd=Math.min(9,Math.round(tot*sc3*2600));for(let q=0;q<nd;q++)emit(dust,TUBG.g.localToWorld(new V3((Math.random()-.5)*2.2,1.7+Math.random()*.9,-5.6)),1.3,1.4,0)}TK.load=Math.max(0,TK.load-tot*sc3/TUBK);if(TK.load<.25&&TUBG.rig.angle>20){TB.h.fill(0);TB.acc.fill(0);TK.load=0}}
 return tot}
function tkSoilStep(dt){if(!TUBG.g||!TB.mesh)return;dt=Math.min(dt,.05);const g=TUBG.g;g.updateWorldMatrix(true,false);TUBG.inv.copy(g.matrixWorld).invert();
 tubBounceStep(dt);const th=TUBG.rig.angle*Math.PI/180,ch=Math.abs(th-TB.th)>1e-4;TB.th=th;TB.mesh.visible=TK.load>.004;if(TK.load<=.004){TB.chunks.visible=false;TB.act=false;return}
 if(ch){TB.act=true;TB.quiet=0}
 if(TB.act){let mv=0,ran=0;TB.itAcc=Math.min(8,TB.itAcc+dt*(TUBG.rig.angle>1?36:260));while(TB.itAcc>=1){TB.itAcc-=1;mv+=tubRelax();ran++}
  const out=tubOut(dt);if(ran){if(mv>2e-5)TB.quiet=0;else TB.quiet++}if(out>0)TB.quiet=0;
  const on=TB.quiet<3;if(on||TB.wasAct)tubMesh();TB.wasAct=on;if(!on)TB.act=false}
}
function tkEmpty(){TB.h.fill(0);TB.acc.fill(0);TK.load=0;TB.act=false;tkShow()}
scene.add(TK.g);
function tkShow(){TB.mesh.visible=TK.load>.004;TB.act=true;TB.quiet=0}
function tkPlace(){TK.g.position.set(TK.x,0,TK.z);TK.g.rotation.y=TK.h;TK.g.visible=TK.on}
function truckAimStatus(){if(!TK.on||!B.Bucket||!TIP||!window.TRL||!TRL.rootLocal)return false;const tip=B.Bucket.localToWorld(TIP.clone()),p=TRL.rootLocal(tip);return Math.abs(p.x)<1.5&&p.z>-4.6&&p.z<3.6&&p.y>3.2&&p.y<12.0}
// ট্রাককে মেশিনের বাঁ পাশে আনা
function tkCome(){const c=Math.cos(S.h),s=Math.sin(S.h);TK.x=S.x+9.2*TKS*c+.875*s;TK.z=S.z-9.2*TKS*s+.875*c;TK.h=S.h;tkPlace();if(window.TRL){TRL.snap();TRL.upd(0)}}
const tkLocal=(x,z)=>{const p=window.TRL||TK,dx=x-p.x,dz=z-p.z,c=Math.cos(p.h),s=Math.sin(p.h);return[dx*c-dz*s,dx*s+dz*c]};
// পড়ন্ত মাটির কণা ট্রাকের ডালায় পড়ল কিনা
function tkCatch(x,y,z,vol,d,dt){if(!TK.on||!TUBG.g||(d&&d.nc))return false;const p=TUBG.t.set(x,y,z).applyMatrix4(TUBG.inv);
 if(p.x<TB.x0-.04||p.x>TB.x1+.04||p.z<TB.z0-.12||p.z>TB.z1+.3||p.y>TB.maxY+.5||p.y<1)return false;
 const k=clamp(Math.round((p.z-TB.z0)/TB.dz),0,TB.NZ-1)*TB.NX+clamp(Math.round((p.x-TB.x0)/TB.dx),0,TB.NX-1);
 if(p.y>TB.F[k]+TB.h[k]+.05||p.y<TB.F[k]-.6)return false; // এখনও মাটির স্তূপের উপরে বা ডালার নিচে
 if(d&&p.y<TB.rim-.1){const q=TUBG.t2.set(x-d.v.x*dt,y-d.v.y*dt,z-d.v.z*dt).applyMatrix4(TUBG.inv);if(Math.abs(q.x)>TB.x1+.1||q.z<TB.z0-.2||q.z>TB.z1+.4)return false} // পাশের দেয়াল ভেদ করে ঢোকা নয়
 if(TK.load>=TK.cap){TK.full=1.5;return true}
 const vl=Math.min(vol,TK.cap-TK.load);TK.load+=vl;tubAdd(p.x,p.z,vl*TUBK);TB.act=true;TB.quiet=0;tkImpact(p,x,y,z,vl,d);return true}
// মেশিনের কতগুলো বিন্দু ট্রাকের ভেতরে ঢুকেছে
function tkNear(x,z,r){if(Math.hypot(x-TK.x,z-TK.z)<=r)return true;const Q=window.TRL;return !!(Q&&!Q.on&&Math.hypot(x-Q.x,z-Q.z)<=r+8)}
// ট্রাক/ট্রেলারগুলোর তালিকা: নিজেরটা + মাল্টিপ্লেয়ারে অন্যদেরগুলো
let tgC=[],tgT=0;
function tkTargets(){const now=performance.now();if(now-tgT<12)return tgC;tgT=now;const out=tgC=[],Q=window.TRL;if(!Q||!Q.voxAt)return out;
 const add=(tk,grp)=>{const t={f:{},box:new THREE.Box3()};
  if(tk){tk.updateWorldMatrix(true,true);const m=tk.children[0]&&tk.children[0].children[0];if(m){t.f.tk=new THREE.Matrix4().copy(m.matrixWorld).invert();t.box.expandByObject(m)}}
  if(grp){grp.updateWorldMatrix(true,true);const at=n=>{const path=[];for(let p=n;p&&p!==Q.grp;p=p.parent)path.unshift(p.parent.children.indexOf(p));return path.reduce((o,i)=>o&&o.children[i],grp)};
   const st=at(Q.frames[0]),tu=at(Q.frames[1]);if(st){t.f.st=new THREE.Matrix4().copy(st.matrixWorld).invert();t.box.expandByObject(st)}if(tu)t.f.tu=new THREE.Matrix4().copy(tu.matrixWorld).invert()}
  if(!t.box.isEmpty()&&t.box.distanceToPoint(machine.position)<14)out.push(t)};
 if(TK.on){add(TK.g,null);add(null,Q.grp)}
 const M_=window.__MP;if(M_&&M_.others)for(const[,o]of M_.others){if(o.far||(o.d&&o.d.role==='excavator'))continue;const P=o.parts;if(P.tk)add(P.tk.g,null);if(P.tr)add(null,P.tr.g)}
 return out}
let exM=null,exT=0;const sv=new THREE.Vector3(),sb=new THREE.Box3();
// মেশিনের গায়ের কতগুলো বিন্দু কোনো ট্রাকের গায়ে ঠেকেছে (০ মানে একেবারেই ছোঁয়নি)
function tkHits(){if(window.TRL&&TRL.prep)TRL.prep();const list=tkTargets();if(!list.length)return 0;
 const now=performance.now();if(!exM||now-exT>1000){exM=NZS.meshes(machine);exT=now}
 machine.updateMatrixWorld(true);let n=0;const Q=window.TRL;
 for(const o of exM){if(o.isInstancedMesh)continue;const cells=NZS.samples(o,.08);
  for(const c of cells){sb.copy(c.box).applyMatrix4(o.matrixWorld);for(const t of list){if(!sb.intersectsBox(t.box))continue;const a=c.p;
     for(let i=0;i<a.length;i+=3){sv.set(a[i],a[i+1],a[i+2]).applyMatrix4(o.matrixWorld);if(t.box.containsPoint(sv)&&Q.voxAt(sv,t.f))n++}}}}
 return n}
const TKR={vx:0,vz:0,vh:0,last:0};
function tkBump(sp,dx,dz){if(TK.hit<=0){click(true);if(navigator.vibrate)try{navigator.vibrate(sp>1?[60,30,40]:60)}catch(e){}}TK.hit=.7;if(sp>0)try{tkReact(sp,dx,dz)}catch(e){console.error(e)}}
// ধাক্কার গতি অনুযায়ী ট্রাক/ডাম্প ট্রেলার সরে যায়, ঘোরে, কাত হয়ে দোলে
function tkReact(sp,dx,dz){if(!TK.on)return;const Q=window.TRL,now=performance.now(),pw=clamp(sp/2.4,.05,1.2);
 const dT=Math.hypot(S.x-TK.x,S.z-TK.z),canK=!!(Q&&Q.knock),dR=canK?Math.hypot(S.x-Q.x,S.z-Q.z):1e9,onTr=dR<dT,det=canK&&!Q.on;
 const cx=onTr?Q.x:TK.x,cz=onTr?Q.z:TK.z;let ux=cx-S.x,uz=cz-S.z;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;
 let hx=dx,hz=dz;if(hx==null||hz==null){hx=ux;hz=uz}else{const hl=Math.hypot(hx,hz)||1;hx/=hl;hz/=hl;if(hx*ux+hz*uz<0){hx=-hx;hz=-hz}}
 const rz=S.z-cz,rx=S.x-cx,tq=clamp(rz*hx-rx*hz,-6,6),slideT=onTr&&det;
 const pv=(slideT?1.5:onTr?.5:.8)*pw,vh=clamp(tq*pw*(slideT?.06:.03),-.35,.35);
 if(slideT)Q.slide(hx*pv,hz*pv,vh);else{if(Math.hypot(hx*pv,hz*pv)>Math.hypot(TKR.vx,TKR.vz)){TKR.vx=hx*pv;TKR.vz=hz*pv}TKR.vh=vh}
 if(now-TKR.last<220)return;TKR.last=now;
 const hh=onTr?Q.h:TK.h,lat=hx*Math.cos(hh)-hz*Math.sin(hh),lon=hx*Math.sin(hh)+hz*Math.cos(hh);
 if(!slideT){const I=window.TVIMP,H=window.TVSH;if(I){I.vy-=pw*.3;I.vp-=lon*pw*.5;I.vr+=lat*pw*.5}if(H)H.a=Math.min(1,H.a+pw*.5)}
 if(canK)Q.knock(lat,lon,pw*(slideT?1.5:onTr?1:.5))}
function tkPushStep(dt){if(Math.abs(TKR.vx)+Math.abs(TKR.vz)+Math.abs(TKR.vh)<.004){TKR.vx=TKR.vz=TKR.vh=0;return}
 TK.x=clamp(TK.x+TKR.vx*dt,-160,160);TK.z=clamp(TK.z+TKR.vz*dt,-160,160);TK.h+=TKR.vh*dt;const k=Math.exp(-dt*2.6);TKR.vx*=k;TKR.vz*=k;TKR.vh*=k;tkPlace()}
const mirCam=new T.PerspectiveCamera(38,1.6,.3,300);let mirT='';
// ===== ট্রাকের ৬টা আয়নায় লাইভ ক্যামেরা (কাচের হুবহু আকৃতিতে) =====
// c=কাচের কেন্দ্র, h=অর্ধেক মাপ, n=কাচের দিক, p=ক্যামেরা, d=দেখার দিক, f=ভিউ কোণ
const MIRS=[
 {c:[-7.78,2.65,1.36],h:[.05,.19,.1],n:[1,0,-.25],p:[-7.68,2.65,1.5],d:[1,-.1,.08],f:42},
 {c:[-7.8,2.29,1.38],h:[.05,.11,.11],n:[1,0,-.18],p:[-7.68,2.29,1.52],d:[1,-.36,.16],f:68},
 {c:[-7.78,2.65,-1.36],h:[.05,.19,.1],n:[1,0,.25],p:[-7.68,2.65,-1.5],d:[1,-.1,-.08],f:42},
 {c:[-7.8,2.29,-1.38],h:[.05,.11,.11],n:[1,0,.18],p:[-7.68,2.29,-1.52],d:[1,-.36,-.16],f:68},
 {c:[-7.35,2.82,-1.29],h:[.15,.08,.07],n:[0,-.64,.77],p:[-7.35,2.78,-1.45],d:[.05,-1,-.3],f:80,up:[-1,0,0]},
 {c:[-8.19,2.81,-.89],h:[.09,.1,.11],n:[.56,-.65,.52],p:[-8.5,2.75,-.8],d:[-.45,-1,.45],f:88,up:[-1,0,0]}];
let mirBuilt=false,mirTick=0;const tmCam=new T.PerspectiveCamera(50,1,.12,500);
function buildMirrors(){if(window.TKUI&&TKUI.atRest&&!buildMirrors.busy){buildMirrors.busy=1;try{return TKUI.atRest(buildMirrors)}finally{buildMirrors.busy=0}}const m=TK.model.children[0];TK.g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(m.matrixWorld).invert(),list=[];
 m.traverse(o=>{if(o.isMesh&&[].concat(o.material).some(x=>/^Chrome/.test(x.name)))list.push(o)});
 for(const M of MIRS){const n=new V3(...M.n).normalize(),R=new V3(0,1,0).cross(n).normalize(),U=n.clone().cross(R),found=[];
  for(const o of list){const g=o.geometry,a=g.attributes.position,I=g.index&&g.index.array,k=a.normalized?1/(a.array instanceof Int16Array?32767:65535):1,to=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),len=I?I.length:a.count;
   for(let i=0;i<len;i+=3){const loc=[0,1,2].map(j=>{const v=I?I[i+j]:i+j;return new V3(a.getX(v),a.getY(v),a.getZ(v)).multiplyScalar(k)}),w=loc.map(v=>v.clone().applyMatrix4(to)),c=w[0].clone().add(w[1]).add(w[2]).divideScalar(3);
    if([0,1,2].some(j=>Math.abs(c.getComponent(j)-M.c[j])>M.h[j]+.01))continue;
    const fn=w[1].clone().sub(w[0]).cross(w[2].clone().sub(w[0])).normalize();if(fn.dot(n)<.5)continue;found.push({o,loc,w})}}
  if(!found.length)continue;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const t of found)for(const v of t.w){const x=v.dot(R),y=v.dot(U);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const aspect=(x1-x0)/(y1-y0),H=aspect<.8?256:192,rt=new T.WebGLRenderTarget(Math.round(H*aspect),H);rt.texture.encoding=renderer.outputEncoding;
  const mat=new T.MeshBasicMaterial({map:rt.texture,toneMapped:false,fog:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  M.rt=rt;M.aspect=aspect;M.mesh=[];
  for(const o of new Set(found.map(t=>t.o))){const pos=[],uv=[],back=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld).invert(),off=n.clone().multiplyScalar(.004);
   for(const t of found)if(t.o===o)t.w.forEach(v=>{const q=v.clone().add(off).applyMatrix4(back);pos.push(q.x,q.y,q.z);uv.push(1-(v.dot(R)-x0)/(x1-x0),(v.dot(U)-y0)/(y1-y0))});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const q=new T.Mesh(g,mat);q.visible=false;o.add(q);M.mesh.push(q)}}
 mirBuilt=true}
// প্রতি ফ্রেমে ২টা (চলন্ত অবস্থায় ৪টা) আয়না আপডেট হয়; হালকা মোডে ১টা
function truckMirrors(){const on=document.body.classList.contains('intruck')&&TK.model;
 if(!on){if(mirBuilt)MIRS.forEach(M=>M.mesh&&M.mesh.forEach(q=>q.visible=false));return}
 if(!mirBuilt)buildMirrors();
 const L=MIRS.filter(M=>M.rt);if(!L.length)return;const m=TK.model.children[0],a=window.MRA||{y:0,p:0};
 m.updateMatrixWorld(true);const spd=(window.TKUI&&TKUI.speed)?TKUI.speed():0,per=Math.min(L.length,liteMode?1:(spd>.8?4:2)),au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;L.forEach(x=>x.mesh.forEach(q=>q.visible=false));
 for(let it=0;it<per;it++){const M=L[mirTick++%L.length];tmCam.fov=M.f;tmCam.aspect=M.aspect;tmCam.updateProjectionMatrix();tmCam.position.copy(m.localToWorld(new V3(...M.p)));
 const d=new V3(...M.d).normalize().applyAxisAngle(new V3(0,1,0),a.y*.5);d.y+=a.p*.5;d.transformDirection(m.matrixWorld);
 tmCam.up.set(...(M.up||[0,1,0])).transformDirection(m.matrixWorld);tmCam.lookAt(tmCam.position.clone().add(d));
 renderer.setRenderTarget(M.rt);renderer.render(scene,tmCam)}
 renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=au;
 L.forEach(x=>x.mesh.forEach(q=>q.visible=true))}
function drawMirror(dt){TK.hit=Math.max(0,TK.hit-dt);TK.spill=Math.max(0,TK.spill-dt);TK.full=Math.max(0,TK.full-dt);
 const el=$('mirror'),r=el.getBoundingClientRect();if(!r.width||!TK.on)return;
 const t=TK.hit>0?'⚠ ট্রাকে ধাক্কা লাগছে!':TK.spill>0?'⚠ মাটি বাইরে পড়ছে':TK.full>0||TK.load>=TK.cap?'ট্রাক ভর্তি':'ট্রাকে মাটি: '+bn(Math.round(TK.load/TK.cap*100))+'%';
 if(t!==mirT){mirT=t;$('mst').textContent=t;el.classList.toggle('bad',TK.hit>0);el.classList.toggle('warn',TK.hit<=0&&TK.spill>0)}
 const b=el.clientLeft*r.width/el.offsetWidth,w=r.width-b*2,h=r.height-b*2,x=r.left+b,y=innerHeight-r.bottom+b;
 mirCam.aspect=w/h;mirCam.updateProjectionMatrix();TK.g.updateMatrixWorld(true);mirCam.position.copy(TK.g.localToWorld(new V3(11.5*TKS,15*TKS,-13.5*TKS)));mirCam.lookAt(TK.g.localToWorld(new V3(-1.25*TKS,4.25*TKS,0)));
 const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.setScissorTest(true);renderer.setScissor(x,y,w,h);renderer.setViewport(x,y,w,h);renderer.render(scene,mirCam);
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.shadowMap.autoUpdate=au}
const setTK=(k,v)=>{const b=$(k==='mir'?'mirb':'trkb');if(k==='mir')document.body.classList.toggle('nomir',!v);else{TK.on=v;document.body.classList.toggle('notrk',!v);tkPlace();if(window.TRL)TRL.upd(0)}
 b.classList.toggle('off',!v);b.lastElementChild.textContent=(k==='mir'?'মিরর ক্যামেরা: ':'ডাম্প ট্রাক: ')+(v?'চালু':'বন্ধ');try{localStorage.setItem('exc_'+k,v?'1':'0')}catch(e){}};
for(const[k,id]of[['mir','mirb'],['trk','trkb']]){$(id).onclick=()=>{if(k==='trk'&&window.__MP&&window.__MP.role==='excavator')return;setTK(k,$(id).classList.contains('off'))};let v=true;try{v=localStorage.getItem('exc_'+k)!=='0'}catch(e){}setTK(k,v)}
$('trkc').onclick=tkCome;$('trke').onclick=tkEmpty;
tkPlace();
function particles(dt){for(const P of[dust,clod]){for(let i=0;i<P.n;i++){const d=P.d[i],k=i*3,a=P.a;if(d.t<=0)continue;d.t-=dt;d.v.y-=(P==clod?9:.3)*dt;a[k]+=d.v.x*dt;a[k+1]+=d.v.y*dt;a[k+2]+=d.v.z*dt;
  if(P==clod&&d.v.y<0&&(tkCatch(a[k],a[k+1],a[k+2],d.vol,d,dt)||(window.__rc&&window.__rc(a[k],a[k+1],a[k+2],d,dt)))){d.t=0;d.vol=0;a[k+1]=-99;continue}
  const hit=P==clod&&a[k+1]<=hAt(a[k],a[k+2]);if(hit&&d.vol&&!d.nc&&TK.on){const[qx,qz]=tkLocal(a[k],a[k+2]);if(Math.abs(qx)<4&&qz>-8.5&&qz<5)TK.spill=1.2}if(hit||d.t<=0){if(d.vol){if(d.nc)rollSoil(a[k],a[k+2],d.vol);else addSoil(a[k],a[k+2],d.vol)}if(hit)land(i,a[k],a[k+2]);d.t=0;a[k+1]=-99}}P.g.attributes.position.needsUpdate=true}}
const flat=()=>{machine.position.set(S.x,sus.y,S.z);machine.rotation.set(sus.p,S.h,sus.r,'YXZ');machine.updateMatrixWorld(true)};
function depth(){let m=0;const v=new V3();for(const p of bucketPts){v.copy(p).applyMatrix4(bucketMesh.matrixWorld);m=Math.max(m,hAt(v.x,v.z)-v.y)}return m}
let nT=0,pourT=0,pTip=null;
const last=new V3(),MK=new Uint8Array(GN*GN);
function level(at,dt,by){const c=cell(at.x,at.z);if(c<0)return;const ks=[];let sum=0;for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const k=c+a*GN+b;if(a*a+b*b<=25&&k>=0&&k<GN*GN){ks.push(k);sum+=H[k]}}
 let lo=1e9;for(const k of ks)lo=Math.min(lo,H[k]);const tg_=Math.max(lo,by),t=Math.min(1,dt*3.5),low=[];let ls=0;
 for(const k of ks){MK[k]=0;if(H[k]>tg_+.01)setH(k,H[k]+(tg_-H[k])*t*.6);else{low.push(k);ls+=H[k]}}
 if(low.length>1){const m=ls/low.length;for(const k of low)if(Math.abs(H[k]-m)<.12)setH(k,H[k]+(m-H[k])*t*.5)}}
MK_=k=>0;
let tkF=0;
function tracks(){if(Math.abs(sm.tl)+Math.abs(sm.tr)<.05)return;const PXM=TW/60,cH=Math.cos(S.h),sH=Math.sin(S.h);tcx.globalCompositeOperation='darken';
 for(const sd of[1,-1]){const d=dist[sd],lx=sd*1.67;
  for(let i=0;i<NL;i++){const q=((i*SP-d)%LT+LT)%LT;if(q>=L1)continue;const lz=PT.zr+q,wx=S.x+lx*cH+lz*sH,wz=S.z-lx*sH+lz*cH,px=(wx+30)*PXM,py=(wz+30)*PXM;if(px<0||py<0||px>TW||py>TW)continue;
   tcx.save();tcx.translate(px,py);tcx.rotate(-S.h);tcx.fillStyle='#8a7050';tcx.fillRect(-.31*PXM,-.1*PXM,.62*PXM,.2*PXM);tcx.fillStyle='#2c1f11';tcx.fillRect(-.30*PXM,-.075*PXM,.60*PXM,.05*PXM);tcx.fillRect(-.30*PXM,.025*PXM,.60*PXM,.05*PXM);tcx.fillStyle='#4f3c26';tcx.fillRect(-.31*PXM,-.1*PXM,.03*PXM,.2*PXM);tcx.fillRect(.28*PXM,-.1*PXM,.03*PXM,.2*PXM);tcx.restore()}
  for(let z=PT.zr;z<=PT.zf;z+=.25)for(const dx of[-.2,0,.2]){const wx=S.x+(lx+dx)*cH+z*sH,wz=S.z-(lx+dx)*sH+z*cH,k=cell(wx,wz);if(k>=0&&!MK[k]){MK[k]=1;setH(k,H[k]-.045)}}}
 tcx.globalCompositeOperation='source-over';if(tkF++%3==0)ttex.needsUpdate=true}
const sus={y:0,p:0,r:0,vy:0,vp:0,vr:0};
function suspension(dt){const at=(x,z)=>{const v=new V3(x,0,z).applyAxisAngle(Yv,S.h);return hAt(S.x+v.x,S.z+v.z)},avg=a=>a.reduce((s,x)=>s+x,0)/a.length,
 L=avg([-2,-1,0,1,2].map(z=>at(1.67,z))),R=avg([-2,-1,0,1,2].map(z=>at(-1.67,z))),F=(at(1.67,2.2)+at(-1.67,2.2))/2,B_=(at(1.67,-2.3)+at(-1.67,-2.3))/2,
 rough=Math.min(1,Math.abs(L-R)+Math.abs(F-B_)+Math.abs(F+B_-L-R)),shake=rough*Math.abs(S.v)*(Math.random()-.5);
 for(const[k,vk,target,n]of[['y','vy',(L+R)/2,.9],['p','vp',-Math.atan((F-B_)/4.5),.5],['r','vr',Math.atan((L-R)/3.34),.7]]){sus[vk]+=((target-sus[k])*90-sus[vk]*8)*dt+shake*n;sus[k]+=sus[vk]*dt}}
const CB={y:0,v:0,low:0,touch:false,p:0,wait:0};
function cabHit(dt){const low=lowest(),d=depth(),touch=d>.01,sp=Math.max(0,(CB.low-low)/Math.max(dt,.001)),t=B.Bucket.localToWorld(TIP.clone()),hard=hAt(t.x,t.z)>.05?.5:1;
 CB.wait-=dt;if(touch&&!CB.touch&&CB.wait<=0&&sp>.05){CB.v-=(.3+Math.min(sp,2)*.45)*hard;CB.wait=.35}
 CB.v-=Math.min(.12,Math.max(0,bluntP-CB.p))*4*hard;CB.p=bluntP;CB.low=low;CB.touch=touch}
function cabSpring(dt){for(let i=0;i<4;i++){CB.v+=(-170*CB.y-7*CB.v)*dt/4;CB.y+=CB.v*dt/4}CB.y=clamp(CB.y,-.12,.12)}
let prevPts=[],toothPrev=null,bluntP=0,press=null,dumping=false,refG=0,lipPrev=null,lipHalf=0;const LOADK=2;
// বালতির দাঁত মাটিতে লেগে আছে কিনা
function teeth(){const t=B.Bucket.localToWorld(TIP.clone());return t.y<hAt(t.x,t.z)+.15}
function sharp(){const t=B.Bucket.localToWorld(TIP.clone());return hAt(t.x,t.z)-t.y>.015&&t.y-lowest()<.045}
// মাটি কাটার অনুমতি: কেবল সামনের ধারালো দাঁত মাটি স্পর্শ করলে; আগের dig timer কখনো অনুমতি দেবে না
function cutOK(){return sharp()}
// পাশের মাটির ভিট: উচ্চতা সীমিত (বালতির উচ্চতার মতো); জায়গা না থাকলে বাড়তি মাটি আরও দূরে ছড়ায়

function berm(x,z,v,cap){const c=cell(x,z);if(c<0)return;const ci=c%GN,cj=c/GN|0;
 for(const R of[1,1.8,2.8,4,5.5,7]){if(v<=1e-6)return;const rc=Math.ceil(R/CS),ks=[],rm=[];let cap_v=0;
  for(let a=-rc;a<=rc;a++)for(let b=-rc;b<=rc;b++){if(Math.hypot(a,b)*CS>R)continue;const i=ci+b,j=cj+a;if(i<1||j<1||i>GN-2||j>GN-2)continue;const k=j*GN+i;if(DUG[k])continue;const f0=Math.hypot(a,b)*CS/R,room=cap*(.5+.8*hs(k+7))-BERM*.7*f0*f0-H[k];if(room>.003){ACT.add(k);ks.push(k);rm.push(room);cap_v+=room*CS*CS}}
  if(!ks.length)continue;
  if(cap_v<=v){for(let n=0;n<ks.length;n++)setH(ks[n],H[ks[n]]+rm[n]);v-=cap_v;continue}
  const f=v/cap_v;for(let n=0;n<ks.length;n++)setH(ks[n],H[ks[n]]+rm[n]*f);return}}

function soil(dt){const move=Math.abs(sm.arm)+Math.abs(sm.bucket),v=new V3(),lp=new V3(0,1e9,0),cp=new V3();let pen=0;const old=prevPts;prevPts=[];for(const p of bucketPts){v.copy(p).applyMatrix4(bucketMesh.matrixWorld);prevPts.push(v.clone());if(v.y<lp.y)lp.copy(v);const d=hAt(v.x,v.z)-v.y;if(d>pen){pen=d;cp.copy(v)}}
 const tip=B.Bucket.localToWorld(TIP.clone()),mouth=MOUTH.clone().applyQuaternion(B.Bucket.getWorldQuaternion(new T.Quaternion()));
 if(bluntP>.005){const pc=pen>.02?cp:lp,d=new V3(pc.x-S.x,0,pc.z-S.z).normalize(),O=new V3(S.x,0,S.z).addScaledVector(d,-2.2),ang=Math.asin(Math.min(.34,bluntP/(Math.hypot(pc.x-S.x,pc.z-S.z)+2.2))),q=new T.Quaternion().setFromAxisAngle(d.clone().cross(Yv).normalize(),ang);
  machine.position.sub(O).applyQuaternion(q).add(O);machine.quaternion.premultiply(q);machine.updateMatrixWorld(true)}
 if(press===null&&pen>0&&move+Math.abs(sm.boom)+Math.abs(sm.swing)+Math.abs(sm.tl)+Math.abs(sm.tr)>.05&&cutOK()){
   let got=0,g0=-1e9;
   // আসল ভেকুর মতো: শুধু বালতির সামনের ধারালো ঠোঁট (দাঁতের রেখা) মাটি কাটে।
   // বালতির ডান-বাম পাশ ও পেছনের অংশ মাটি কাটে না এবং মাটি নিজে থেকে ভেতরে ঢোকে না।
   const latW=B.Bucket.localToWorld(TIP.clone().add(LAT)).sub(tip).normalize();
   if(!lipHalf){let m=0;for(const p of prevPts)m=Math.max(m,Math.abs(new V3().subVectors(p,tip).dot(latW)));lipHalf=clamp(m*.94,.35,1.2)}
   {const NL=Math.max(3,Math.ceil(lipHalf*2/(CS*.7))+1),lipNow=[];
    for(let i=0;i<NL;i++){const off=(i/(NL-1)*2-1)*lipHalf,p=B.Bucket.localToWorld(TIP.clone().addScaledVector(LAT,off));lipNow.push(p);
     const from=lipPrev&&lipPrev.length===NL&&lipPrev[i].distanceTo(p)<1.25?lipPrev[i]:p,n=Math.max(1,Math.min(12,Math.ceil(from.distanceTo(p)/(CS*.28))));
     for(let t=1;t<=n;t++){v.lerpVectors(from,p,t/n);const k=cell(v.x,v.z);if(k>=0&&v.y<H[k]){got+=(H[k]-v.y)*CS*CS;if(H[k]>g0)g0=H[k];setH(k,v.y);DUG[k]=1}}}
    lipPrev=lipNow}
   // Five narrow tooth paths leave distinct, evenly spaced bucket-tooth impressions.
   const teethNow=[];for(let j=0;j<5;j++){const off=(j-2)*.205,p=B.Bucket.localToWorld(TIP.clone().addScaledVector(LAT,off));teethNow.push(p);const from=toothPrev&&toothPrev[j]&&toothPrev[j].distanceTo(p)<1.25?toothPrev[j]:p;const steps=Math.max(1,Math.min(12,Math.ceil(from.distanceTo(p)/(CS*.22))));
    for(let q=0;q<=steps;q++){const a=v.lerpVectors(from,p,q/steps),ci=cell(a.x,a.z);if(ci<0)continue;const rad=.105;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){const k=ci+yy*GN+xx;if(k<0||k>=H.length)continue;const wx=(k%GN)*CS-HALF,wz=(Math.floor(k/GN))*CS-HALF,dist=Math.hypot(wx-a.x,wz-a.z);if(dist<rad&&a.y<H[k]+.025){const target=a.y-.035-(1-dist/rad)*.025;if(target<H[k]){setH(k,target);DUG[k]=1}}}}
   }toothPrev=teethNow;
   if(got>.0005){digT=.32;refG=g0;for(let i=0;i<7;i++)emit(dust,lp.clone().setY(hAt(lp.x,lp.z)+.12),1.8,1.45,0);
    // মাটি বালতির ভেতরে ওঠে শুধু বালতি ভেতরের দিকে বাঁকালে (কার্ল)। না বাঁকালে ততক্ষণ শুধু মাটি কাটতেই থাকে,
    // কাটা মাটি বালতির দুই পাশে স্তূপ হয় — বালতি খালিই থাকে।
    const curling=sm.bucket<-.06;let rest=got;
    if(curling&&load<3.4){const take=Math.min(3.4-load,got*LOADK);load+=take;rest=Math.max(0,got-take/LOADK)}
    if(rest>.001){for(const side of[-1,1]){const at=tip.clone().addScaledVector(latW,side*(lipHalf+.45));berm(at.x,at.z,rest/2,Math.min(refG,0)+BERM)}}}
 }else{lipPrev=null;if(move<.02)toothPrev=null}
 {const tilt=clamp((.45-mouth.y)/1.2,0,1),unloadCmd=sm.bucket>.08&&tilt>.25;dumping=unloadCmd;if(load>0&&unloadCmd){const ramp=Math.min(1,pourT/.8),q=Math.min(load,dt*(.9+2.6*Math.pow(tilt,1.3))*(.35+.65*ramp)*Math.max(1,SPD.bucket)),o=B.Bucket.localToWorld(TIP.clone().multiplyScalar(.7)),lat=B.Bucket.localToWorld(TIP.clone().add(LAT)).sub(tip).normalize(),n=Math.max(4,Math.min(150,Math.round(dt*1100)));load-=q;pourT+=dt;
   const bp=B.Bucket.getWorldPosition(new V3()),sl=o.clone().sub(bp).normalize(),tv=pTip?tip.clone().sub(pTip).divideScalar(Math.max(dt,.004)):new V3();if(tv.length()>6)tv.setLength(6);
   for(let i=0;i<n;i++){const w=(Math.random()+Math.random()-1)*.5,at=o.clone().addScaledVector(lat,w*.82);at.y-=Math.random()*Math.random()*.22;emit(clod,at,.16,.2,q/n);const d=clod.d[clod.i];d.s=Math.random()<.09?.09+Math.random()*.1:.025+Math.random()*.045;d.v.addScaledVector(sl,(.5+1.7*tilt)*(.7+Math.random()*.6)).addScaledVector(tv,.6);d.v.y-=.2+Math.random()*.5}
   for(let i=0;i<Math.max(1,Math.round(dt*60));i++)emit(dust,o,1.1,.8,0);if(load<.015)load=0
  }else{dumping=false;pourT=0}pTip=tip.clone()}

 // Fill mound grows to the bucket's full visible capacity, with a natural irregular surface.
 fill.visible=load>.015;if(fill.visible){const s=Math.cbrt(Math.min(1,load/3.4)),u=fill.userData.s;fill.scale.set(u.x*(.92+.14*s),u.y*(.42+1.1*s),u.z*(.88+.22*s))}
 last.copy(lp);particles(dt);slump();drawChunks(dt);if(dirty&&(nT+=dt)>.065){nT=0;dirty=false;tileFlush()}}

function touchScreen(e){if(!scr||!(CAB[cm]||cm==4))return false;mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mp,camera);if(keyG&&ray.intersectObject(keyG,true).length){power();return true}const hh=ray.intersectObject(scr)[0];if(!hh)return false;
 const x=hh.uv.x*512,y=(1-hh.uv.y)*442,b=buttons().find(b=>x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]);if(b){click();hit=b;b[5]();drawScr();setTimeout(()=>{hit=null;drawScr()},150)}return true}
const ray=new T.Raycaster(),mp=new T.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{$('cams').classList.remove('open');$('set').classList.remove('open');$('more').classList.remove('open');if(touchScreen(e))return;if(CAB[cm]&&!lookLocked)drag=[e.clientX,e.clientY]});addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(CAB[cm]&&drag&&!lookLocked){lookY=clamp(lookY-(e.clientX-drag[0])*.005*lookS,-2.2,2.2);lookP=clamp(lookP-(e.clientY-drag[1])*.004*lookS,-1.1,.8);drag=[e.clientX,e.clientY]}});
// audio
let ac,snd,master,digT=0,wasOn=false,wasHyd=false,starter=null,startT=0;
// অরিজিনাল রেকর্ডিং থেকে কাটা অংশ [শুরু, শেষ] সেকেন্ডে — দরকার হলে এখানে বদলাও
const SEG={start:[0,3.8],idle:[2.5,3.8],hyd:[14.8,18],swing:[21,22.6],track:[32.4,37.4],dig:[42.9,44.5],stop:[18.45,18.95]};
function clip([a,b],loop){const src=snd.raw,r=src.sampleRate,i0=a*r|0,n=(b*r|0)-i0,x=loop?r*.15|0:r*.03|0,len=loop?n-x:n,out=ac.createBuffer(src.numberOfChannels,len,r);
 for(let c=0;c<src.numberOfChannels;c++){const d=src.getChannelData(c).subarray(i0,i0+n),o=out.getChannelData(c);o.set(d.subarray(0,len));
  for(let i=0;i<x;i++){const t=i/x;if(loop)o[i]=d[i]*Math.sin(t*1.5708)+d[len+i]*Math.cos(t*1.5708);else{o[i]*=t;o[len-1-i]*=t}}}
 return out}
function node(buf,loop,vol){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.loop=loop;g.gain.value=vol;s.connect(g);g.connect(master);s.start();return{s,g}}
function startAudio(){if(ac)return ac.state=='suspended'&&ac.resume();try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 master=ac.createGain();master.connect(ac.destination);
 const u=Uint8Array.from(atob($('sfx').textContent.trim()),c=>c.charCodeAt(0));
 ac.decodeAudioData(u.buffer,raw=>{snd={raw};for(const k in SEG)snd[k]=clip(SEG[k],!['start','stop'].includes(k));
  for(const k of['idle','hyd','swing','track','dig'])snd['n_'+k]=node(snd[k],true,0)},e=>console.error(e))}
for(const n of['pointerdown','keydown','visibilitychange'])addEventListener(n,()=>{if(ac&&ac.state!='running'&&!document.hidden)ac.resume()});
function sfx(dt,on,hyd,sw,drv){if(!snd||!snd.n_dig)return;const t=ac.currentTime,c=v=>Math.min(1,v),set=(k,v)=>snd['n_'+k].g.gain.setTargetAtTime(v,t,.09);
 master.gain.setTargetAtTime(muted?0:vol,t,.05);
 if(on&&!wasOn){starter=node(snd.start,false,1);startT=t+3.55}
 if(!on&&starter){starter.g.gain.setTargetAtTime(0,t,.1);starter.s.stop(t+.5);starter=null;startT=0}
 wasOn=on;digT=Math.max(0,digT-dt);const k=on?1:0;
 set('idle',on&&t>=startT?1:0);set('hyd',k*c(hyd));set('swing',k*c(sw*1.3));set('track',k*c(drv*.8));set('dig',digT>0?k*.9:0);
 const h=on&&hyd+sw>.25;if(wasHyd&&!h&&on&&hyd+sw<.25)node(snd.stop,false,.5);wasHyd=h}
const SV={all:1,boom:1,arm:1,bucket:1,swing:1,drive:1},SPD={boom:1,arm:1,bucket:1,swing:1,drive:1};
document.querySelectorAll('[data-s]').forEach(e=>e.oninput=()=>{const k=e.dataset.s;SV[k]=+e.value;$('v_'+k).textContent=String(+e.value).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d])+'×';for(const n in SPD)SPD[n]=SV[n]*SV.all});
function toggleSound(){muted=!muted;$('snd').lastElementChild.textContent=muted?'শব্দ বন্ধ':'শব্দ চালু';$('snd').classList.toggle('off',muted);startAudio()}
$('snd').onclick=toggleSound;$('rst').onclick=resetMachine;$('fs').onclick=fullscreen;
$('vol').oninput=e=>vol=+e.target.value;$('sen').oninput=e=>sens=+e.target.value;$('lk').oninput=e=>lookS=+e.target.value;
$('op').oninput=e=>document.querySelector('.bottom').style.opacity=e.target.value;
let deco;
let liteMode=false,liteTick=0;
const liteBtn=$('liteMode');
const liteCss=document.createElement('style');liteCss.textContent='body.lite #mirror{display:none!important}';document.head.appendChild(liteCss);
// গ্রাফিক্স/হালকা মোড বদলালে মডেল উধাও হওয়া ঠিক করা:
// আগে ছায়া চালু-বন্ধ, ছায়ার ধরন বদল আর সব মেটেরিয়ালে needsUpdate দেওয়া হত, তাতে সব মডেলের শেডার একসাথে নতুন করে কম্পাইল হয়ে ফোনে মডেল উধাও হত।
// এখন শেডার বদলায় এমন কিছু ছোঁয়া হয় না: ছায়া বন্ধ মানে ছায়ার ক্যামেরার দূরত্ব কমানো, মান বদলানো মানে শুধু রেজোলিউশন আর ছায়া-ম্যাপের সাইজ।
const MOBILE_=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
const EXC_PR=[.8,1.3,2,2.5],EXC_PX=[4e6,6e6,9e6,12e6],EXC_SH=[0,1024,2048,MOBILE_?2048:4096];
const SH_FAR=sun.shadow.camera.far||90,SH_NEAR=sun.shadow.camera.near||1;
function setShadowSize(size){
 const cam=sun.shadow.camera,on=size>0,far=on?SH_FAR:SH_NEAR+.01;
 if(cam.far!==far){cam.far=far;cam.updateProjectionMatrix()}
 const n=on?Math.min(renderer.capabilities.maxTextureSize,size):256;
 if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 renderer.shadowMap.needsUpdate=true}
function applyRender(){
 try{
  const q=+$('gfx').value||0,inT=document.body.classList.contains('intruck')&&window.__tkM;
  let pr,px,sh;
  if(inT){const M=window.__tkM;pr=Math.min(devicePixelRatio*M.k,M.cap,2.5);px=({0:4e6,1024:6e6,2048:9e6,4096:12e6,8192:14e6})[M.sh]||9e6;sh=M.sh|0;if(window.__tkShL!=null)sh=[0,1024,2048,3072,4096][window.__tkShL]||0}
  else{pr=Math.min(devicePixelRatio,EXC_PR[q]);px=EXC_PX[q];sh=EXC_SH[q]}
  if(liteMode){pr=Math.min(pr,.7);px=Math.min(px,2.5e6);sh=0}
  sh=sh?Math.min(sh,MOBILE_?2048:4096):0;
  const area=Math.max(1,innerWidth*innerHeight);if(area*pr*pr>px)pr=Math.sqrt(px/area);
  pr=Math.max(.5,pr);
  if(Math.abs(renderer.getPixelRatio()-pr)>.01)renderer.setPixelRatio(pr);
  fit();
  setShadowSize(sh);
  bgProps.visible=!liteMode;
  if(deco)deco.visible=(q==3)&&!liteMode;
  if(!liteMode)renderer.shadowMap.autoUpdate=true;
 }catch(err){console.error(err)}}
window.__applyRender=applyRender;
function styleFor(q){
 const u=q==3;
 window.__eb=u?1.14:1.05;sun.userData.b=u?2.4:1.9;window.__sc=u?0xffe6bd:0xfff1d6;renderer.toneMappingExposure=window.__eb;sun.intensity=sun.userData.b;sun.color.setHex(window.__sc);if(window.__E)window.__E.dirty=1;
 renderer.domElement.style.filter='';
 const nb=u?dirt:null;
 if(gm.bumpMap!==nb){gm.bumpMap=nb;gm.bumpScale=.12;gm.needsUpdate=true}
 const an=u?renderer.capabilities.getMaxAnisotropy():8;
 if(dirt.anisotropy!==an){dirt.anisotropy=an;dirt.needsUpdate=true}
 if(u&&!deco){deco=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x7d6a55,roughness:1,flatShading:true}),900);const o=new T.Object3D();for(let i=0;i<900;i++){let x,z;do{x=Math.random()*140-70;z=Math.random()*140-70}while(Math.abs(x)<31&&Math.abs(z)<31);const k=.06+Math.pow(Math.random(),4)*.7;o.position.set(x,k*.3,z);o.rotation.set(Math.random()*6,Math.random()*6,0);o.scale.set(k,k*.65,k);o.updateMatrix();deco.setMatrixAt(i,o.matrix)}deco.castShadow=deco.receiveShadow=true;deco.frustumCulled=false;bgProps.add(deco)}
 if(deco)deco.visible=u&&!liteMode}
$('gfx').onchange=e=>{
 try{const q=+e.target.value;styleFor(q);document.querySelectorAll('[data-gq]').forEach(b=>b.classList.toggle('on',b.dataset.gq==q))}catch(err){console.error(err)}
 applyRender()};
if(liteBtn)liteBtn.onclick=()=>{
 liteMode=!liteMode;
 document.body.classList.toggle('lite',liteMode);
 liteBtn.classList.toggle('off',!liteMode);
 liteBtn.lastElementChild.textContent='ফোন হালকা মোড: '+(liteMode?'চালু':'বন্ধ');
 applyRender()};
{let was=document.body.classList.contains('intruck');new MutationObserver(()=>{const n=document.body.classList.contains('intruck');if(n!==was){was=n;applyRender()}}).observe(document.body,{attributes:true,attributeFilter:['class']})}
applyRender();

$('cb').addEventListener('click',fullscreen);
// loop
const clock=new T.Clock(),bar=(id,v,a,b)=>$(id).style.width=clamp((v-a)/(b-a),0,1)*100+'%',bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
function frame(){const dt=Math.min(clock.getDelta(),.05);let cbY=null,cbQ;
 if(root){readKeys();walker.tick(dt);for(const k in I){const t=engine&&!(window.__MP&&window.__MP.role==='truck')?clamp((I[k]+K[k])*sens,-1,1):0;{const rate=t===0?18:Math.abs(t)>Math.abs(sm[k])+1e-4?5.5:7.5;sm[k]+=(t-sm[k])*(1-Math.exp(-dt*rate));if(t===0&&Math.abs(sm[k])<5e-4)sm[k]=0}}
  const prev={...J};
  const ms=MS[mode];suspension(dt);flat();{const o=J.swing,n=sm.swing?tkHits():0;J.swing-=sm.swing*1.1*SPD.swing*ms*dt;apply();if(sm.swing&&tkHits()>n){J.swing=o;apply();tkBump(Math.abs(sm.swing)*SPD.swing*ms*3.2)}}const pl=depth();
  const want={boom:clamp(J.boom-sm.boom*.65*SPD.boom*ms*dt,...LIM.boom),arm:clamp(J.arm-sm.arm*.95*SPD.arm*ms*dt,...LIM.arm),bucket:clamp(J.bucket-sm.bucket*1.5*SPD.bucket*ms*dt,...LIM.bucket)};
  const curl=Math.abs(sm.arm)+Math.abs(sm.bucket)>.05;
  const tp=B.Bucket.localToWorld(TIP.clone()),maxL=(Math.hypot(tp.x-S.x,tp.z-S.z)+2.2)*.33;
  for(const k in want){const old=J[k];if(want[k]===old)continue;const was=lowest(),th=tkHits();J[k]=want[k];apply();const y=lowest();if(tkHits()>th){J[k]=old;apply();tkBump(Math.abs(sm[k]||0)*2.2+.3);continue}
   // ধারালো হলে মাটি কাটে; ভোতা অবস্থায় (বুম/আর্ম/বালতি যেটাই চাপ দিক) মাটি কাটে না, ভেকু উঁচু হয়
   if(cutOK()){press=null;continue}
   if(y>=was-1e-4)continue;
   if(press!==null){if(press-y>maxL){J[k]=old;apply()}}
   else if(depth()>.02){if(y<-3||depth()>.5){J[k]=old;apply()}else press=Math.max(was,y+depth())}}
  // জয়স্টিক ছাড়লে, চললে বা ঘুরলেও উঁচু থাকে; বুম তুললে বা বালতি ধারালো করলে তবেই নামে
  if(press!==null&&(lowest()>=press||sharp()))press=null;
  bluntP+=((press===null?0:Math.max(0,press-lowest()))-bluntP)*Math.min(1,dt*9);
  if(press===null&&!curl&&Math.abs(sm.boom)<.05&&Math.abs(sm.tl)+Math.abs(sm.tr)+Math.abs(sm.swing)>.3&&!teeth()&&!sharp())for(let n=0;n<10&&depth()>.06&&!sharp();n++){J.boom=clamp(J.boom-.025,...LIM.boom);apply()}
  cabHit(dt);cabSpring(dt);
  // tracks
  const vm=1.9*SPD.drive*ms,vl=sm.tl*vm,vr=sm.tr*vm,v=(vl+vr)/2,w=(vr-vl)/3.3;
  const was={x:S.x,z:S.z,h:S.h},th=v||w?(flat(),tkHits()):0;S.h+=w*dt;S.x+=Math.sin(S.h)*v*dt;S.z+=Math.cos(S.h)*v*dt;S.x=clamp(S.x,-170,170);S.z=clamp(S.z,-170,170);S.v=v;
  flat();if((v||w)&&tkHits()>th){Object.assign(S,was);S.v=0;flat();tkBump(Math.abs(v)+Math.abs(w)*1.5,v?Math.sin(was.h)*Math.sign(v):undefined,v?Math.cos(was.h)*Math.sign(v):undefined)}if(fill){try{soil(dt);tracks()}catch(err){console.error(err);$('msg').textContent='সমস্যা: '+err.message;$('msg').style.display='block'}leaf.rotation.y+=((gateOpen?1.8:0)-leaf.rotation.y)*Math.min(1,dt*3)}
  {const tr_=window.__MP&&window.__MP.role==='truck',sx=tr_?TK.x:S.x,sz=tr_?TK.z:S.z;const E=window.__E;sun.position.set(sx+E.sd[0],E.sd[1],sz+E.sd[2]);sun.target.position.set(sx,0,sz);window.__envFrame&&window.__envFrame(dt)}
  const act=Math.abs(sm.swing)+Math.abs(sm.boom)+Math.abs(sm.arm)+Math.abs(sm.bucket),drv=Math.abs(sm.tl)+Math.abs(sm.tr);
  if(ac)sfx(dt,engine,Math.abs(sm.boom)+Math.abs(sm.arm)+Math.abs(sm.bucket),Math.abs(sm.swing),drv);
  if(scr&&(scrT+=dt)>.2){scrT=0;drawScr()}
  // wheels + chain
  dist[1]+=vl*dt;dist[-1]+=vr*dt;wheels.forEach(w=>w.m.rotation.x=dist[w.sd]/w.r);chains.forEach(c=>chainUpd(c,-dist[c.sd]));
  // camera
  cbY=B.Swing.position.y;cbQ=B.Swing.quaternion.clone();B.Swing.position.y+=CB.y;B.Swing.rotateX(-CB.y*.18);B.Swing.updateMatrixWorld(true);rainUpd(dt);cabUpd(dt);{const k=1-Math.exp(-dt*7);seat.z+=(seat.tz-seat.z)*k;seat.y+=(seat.ty-seat.y)*k;seatV.copy(seatF).multiplyScalar(seat.z).addScaledVector(seatU,seat.y)}
  if(walker.on){}else if(CAB[cm]&&eyeL[cm]){const q=new T.Quaternion();B.Swing.getWorldQuaternion(q);q.multiply(new T.Quaternion().setFromEuler(new T.Euler(lookP,Math.PI+lookY,0,'YXZ')));camera.quaternion.copy(q);camera.position.copy(B.Swing.localToWorld(eyeL[cm].clone().add(seatV)))}
  else if(cm==4&&scr){const c=B.Swing.localToWorld(scL.clone()),n=B.Swing.localToWorld(scL.clone().add(scN)).sub(c),d=Math.max(scr.userData.h/.6,scr.userData.w/(.7*camera.aspect))/(2*Math.tan(25*Math.PI/180));camera.position.copy(c).addScaledVector(n,d);camera.lookAt(c)}
  else if(!CAB[cm]){const t=follow();const dh=S.h-lastH;if(cm==2){const o=camera.position.clone().sub(orbit.target).applyAxisAngle(Yv,dh);camera.position.copy(orbit.target).add(o)}camera.position.add(t.clone().sub(orbit.target));orbit.target.copy(t);orbit.update()}
  lastH=S.h}
 walker.cam(dt);if(scr)screenPass();if(!(window.TKUI&&TKUI.studio)){if(liteMode)renderer.shadowMap.autoUpdate=false;renderer.render(scene,camera);document.body.classList.toggle('offcab',!!walker.on);if(!walker.on&&!liteMode)drawMirror(dt);try{truckMirrors()}catch(e){console.error(e)}window.TRL&&TRL.cam()}else if(window.TKUI&&TKUI.frame)TKUI.frame();if(cbY!==null){B.Swing.position.y=cbY;B.Swing.quaternion.copy(cbQ);B.Swing.updateMatrixWorld(true)}}
window.__setWalkCharacterVisible=(v)=>{if(root)root.visible=!!v};
function lowestSafe(){return lowest()}
function fit(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',fit);fit();setCam(2);camera.near=.05;camera.updateProjectionMatrix();
{
const r3=v=>Math.round(v*1000)/1000;
const pose=o=>[...o.position.toArray(),...o.quaternion.toArray()].map(r3);
const put=(o,a)=>{o.position.fromArray(a,0);o.quaternion.fromArray(a,3)};
const nodes=o=>{const l=[];o.traverse(n=>l.push(n));return l};
const world=o=>{const p=new T.Vector3(),q=new T.Quaternion(),c=new T.Vector3();o.updateWorldMatrix(true,false);o.matrixWorld.decompose(p,q,c);return{t:[...p.toArray(),...q.toArray()].map(r3),s:c.toArray()}};
// মডেলের কপি: ক্যারেক্টার, আলো ও ক্যামেরা বাদ; skinned mesh নতুন হাড়ের সাথে বাঁধা
function copy(src){const off=[];if(src!==window.__rig){const w=window.__rig;if(w&&w.parent){let p=w.parent;while(p&&p!==src)p=p.parent;if(p){off.push([w,w.parent]);w.parent.remove(w)}}}
 const c=src.clone(true);off.forEach(([w,p])=>p.add(w));
 const a=[],z=[];const walk=(x,y)=>{a.push(x);z.push(y);let j=0;x.children.forEach(k=>{if(off.some(o=>o[0]===k))return;walk(k,y.children[j++])})};walk(src,c);
 a.forEach((x,i)=>{if(x.isSkinnedMesh)z[i].bind(new T.Skeleton(x.skeleton.bones.map(n=>z[a.indexOf(n)]||n),x.skeleton.boneInverses),x.bindMatrix)});
 const bad=[];c.traverse(n=>{if(n.isLight||n.isCamera)bad.push(n);if(src===window.__rig)n.visible=true});bad.forEach(n=>n.parent&&n.parent.remove(n));return c}
window.__MP={
 state(){const d={p:TK.g.position.toArray().map(r3),h:r3(TK.g.rotation.y)};
  const t=window.TRL&&TRL.grp;if(t)d.tr={root:pose(t),n:nodes(t).slice(1).map(pose)};
  d.ex={root:pose(machine),b:Object.values(B).filter(Boolean).map(o=>[o.name,pose(o)])};
  const w=window.__rig;if(w){const x=world(w);d.ch={root:x.t,s:x.s,n:nodes(w).slice(1).map(pose)}}
  return d},
 add(d){if(!TK.model)return null;const o={parts:{},d};
  const make=(k,src)=>{const g=new T.Group(),c=copy(src);c.position.set(0,0,0);c.quaternion.identity();c.visible=true;c.scale.copy(src.scale);if(k==='ch')c.scale.set(1,1,1);g.add(c);scene.add(g);o.parts[k]={g,c}};o.make=make;
  const tg=new T.Group();tg.add(copy(TK.model));tg.position.fromArray(d.p);tg.rotation.y=d.h;scene.add(tg);o.parts.tk={g:tg};
  if(d.tr&&window.TRL&&TRL.grp)make('tr',TRL.grp);
  if(d.ex&&root)make('ex',machine);
  if(d.ch&&window.__rig)make('ch',window.__rig);
  return o},
 apply(o){const d=o.d,P=o.parts;if(o.make&&d.ch&&!P.ch&&window.__rig)o.make('ch',window.__rig);if(P.ch)P.ch.g.visible=!!d.ch;const nw=performance.now(),k=1-Math.exp(-Math.min(.25,(nw-(o.lt||nw))/1000)*14),v=new T.Vector3(),q=new T.Quaternion();
  const move=(g,a)=>{v.fromArray(a,0);q.fromArray(a,3);if(g.position.distanceTo(v)>8){g.position.copy(v);g.quaternion.copy(q)}else{g.position.lerp(v,k);g.quaternion.slerp(q,k)}};
  o.lt=nw;move(P.tk.g,[...d.p,0,Math.sin(d.h/2),0,Math.cos(d.h/2)]);
  const all=(c,a)=>{const l=nodes(c).slice(1);if(l.length===a.length)l.forEach((n,i)=>put(n,a[i]))};
  if(P.tr&&d.tr){move(P.tr.g,d.tr.root);all(P.tr.c,d.tr.n)}
  if(P.ex&&d.ex){move(P.ex.g,d.ex.root);d.ex.b.forEach(([n,a])=>{const x=P.ex.c.getObjectByName(n);if(x)put(x,a)})}
  if(P.ch&&d.ch){move(P.ch.g,d.ch.root);P.ch.g.scale.fromArray(d.ch.s);all(P.ch.c,d.ch.n)}},
 remove(o){Object.values(o.parts).forEach(p=>scene.remove(p.g))},
 shift(n){TK.x+=n;tkPlace();if(window.TRL){TRL.snap();TRL.upd(0)}S.x+=n;flat()}
};
}
// ধাক্কা, ব্রেক লাইট, শব্দ, মাটি, হেল্পার ক্যামেরা
{const M=window.__MP,add=M.add,apply=M.apply,remove=M.remove,state=M.state;let au=null,last=null,brT=0,ly=0,lp=0,px=null;
M.audio=()=>{au=au||new AudioContext();au.resume()};
const circles=c=>{const b=new T.Box3().setFromObject(c),s=b.getSize(new T.Vector3()),m=b.getCenter(new T.Vector3()),ax=s.x>s.z?'x':'z',r=Math.min(s.x,s.z)/2,L=Math.max(s.x,s.z),n=Math.max(2,Math.ceil(L/r/1.5)),o=[];
 for(let i=0;i<n;i++){const p=m.clone();p[ax]+=-L/2+r+(L-2*r)*i/(n-1);p.y=0;o.push({p,r:r*.9})}return{o,h:b.max.y}};
M.add=d=>{const o=add(d);if(!o)return o;const P=o.parts;
 o.ct=circles(P.tk.g.children[0].clone());
 if(P.tr){o.cr=circles(P.tr.c.clone());const h=new T.Group();h.scale.copy(P.tr.c.scale);P.tr.g.add(h);const mat=new T.MeshBasicMaterial({color:0x440000});o.lamp=mat;
  for(const x of[-.9,.9]){const l=new T.Mesh(new T.BoxGeometry(.3,.18,.06),mat);l.position.set(x,1.2,-5.5);h.add(l)}}
 return o};
function sound(o){if(!au)return;const d=o.d,D=window.__TKSFX;
 if(!o.eg){o.eg=au.createGain();o.eg.gain.value=0;o.eg.connect(au.destination);o.hg=au.createGain();o.hg.gain.value=0;o.hg.connect(au.destination);
  o.osc=[420,520].map(f=>{const s=au.createOscillator();s.type='square';s.frequency.value=f;s.connect(o.hg);s.start();return s});
  const raw=Uint8Array.from(atob(D.eng_idle),c=>c.charCodeAt(0));au.decodeAudioData(raw.buffer,buf=>{if(o.dead)return;const s=au.createBufferSource();s.buffer=buf;s.loop=true;s.connect(o.eg);s.start();o.src=s})}
 const near=Math.max(0,1-o.parts.tk.g.position.distanceTo(camera.position)/200);
 o.eg.gain.value=d.sp>.3?near*.6:0;o.hg.gain.value=d.hn?near*.15:0;if(o.src)o.src.playbackRate.value=1+Math.min(d.sp,20)/25}
// নিজের ট্রাক, ট্রেলার, এক্সকাভেটর অন্যদেরগুলোর ভেতরে ঢুকবে না
function collide(o){if(o.far||!window.TRL||!TRL.grp)return;const rl=o.d&&o.d.role;
 const mine=M.body||(M.body=[[TK.g,circles(TK.model.clone()),TK],[TRL.grp,circles(TRL.grp.clone()),TK]]);
 const list=(g,c)=>{if(!g||!c)return[];g.updateMatrixWorld(true);return c.o.map(a=>({p:g.localToWorld(a.p.clone()),r:a.r}))};
 const A=[];if(M.role!=='truck')A.push({p:machine.position,r:2.4,t:S});if(TK.on&&M.role!=='excavator')mine.forEach(([g,c,t])=>list(g,c).forEach(a=>A.push({...a,t})));
 const B2=rl==='excavator'?[]:[...list(o.parts.tk.g,o.ct),...list(o.parts.tr&&o.parts.tr.g,o.cr)];if(o.parts.ex&&rl!=='truck')B2.push({p:o.parts.ex.g.position,r:2.4});
 for(const a of A)for(const e of B2){const dx=a.p.x-e.p.x,dz=a.p.z-e.p.z,l=Math.hypot(dx,dz),pen=a.r+e.r-l;
  if(pen>0&&l>.01){a.t.x+=dx/l*pen;a.t.z+=dz/l*pen;a.t===S?flat():tkPlace();return}}}
// স্লট ০–৭: ট্রাক এক পাশে, এক্সকাভেটর উল্টো পাশে; মাঝে ও পাশাপাশি হাঁটার ফাঁকা জায়গা
const home={x:TK.x,z:TK.z,h:TK.h,ex:S.x,ez:S.z,eh:S.h};
M.place=n=>{const put=()=>{tkPlace();if(window.TRL){TRL.snap();TRL.upd(0)}};TK.h=home.h;TK.x=home.x;TK.z=home.z;put();
 const v=new T.Vector3(0,0,1);if(window.TRL&&TRL.grp)v.subVectors(TK.g.position,TRL.grp.position).setY(0).normalize();
 const ux=-v.z,uz=v.x,side=Math.sign((home.x-home.ex)*ux+(home.z-home.ez)*uz)||1,c=n%4,row=Math.floor(n/4);
 const at=(a,b)=>[home.ex+ux*a*side+v.x*b,home.ez+uz*a*side+v.z*b];
 [TK.x,TK.z]=at(12+c*8,row*30);put();
 [S.x,S.z]=at(-10-c*9,row*16);S.h=home.eh;S.v=0;flat()};
M.apply=o=>{apply(o);if(o.lamp)o.lamp.color.setHex(o.d.br?0xff0000:0x440000);sound(o);collide(o)};
M.remove=o=>{o.dead=true;if(o.src)o.src.stop();(o.osc||[]).forEach(s=>s.stop());remove(o)};
M.state=()=>{const d=state(),n=performance.now();if(last){const dt=(n-last.t)/1000,sp=Math.hypot(TK.x-last.x,TK.z-last.z)/Math.max(dt,.05);if(sp<last.sp-.25)brT=n+500;d.sp=Math.round(sp*10)/10}else d.sp=0;
 last={t:n,x:TK.x,z:TK.z,sp:d.sp};d.br=n<brT?1:0;d.hn=window.__horn?1:0;return d};
M.soil={start(){window.__rec=new Map()},stop(){window.__rec=null},
 take(){const r=window.__rec;if(!r||!r.size)return null;const a=[...r].slice(0,3000);a.forEach(([k])=>r.delete(k));return a},
 put(a){const r=window.__rec;window.__rec=null;a.forEach(([k,v])=>typeof k==='string'?farSet(k,v):setH(k,v));window.__rec=r;dirty=true}};
M.ride=null;
{const D={fc:0xcfd9e2,fn:60,ff:380,hc:0xdbe8ff,hg:0x6b5a45},pool=[];let H=null,RA=null,rg=null;
 const hex=(c,d)=>c==null?d:c;
 window.__envFrame=dt=>{const E=window.__E;
  if(E.dirty){E.dirty=0;H=H||scene.children.find(o=>o.isHemisphereLight);
   skyU.uSun.value.set(...E.sd).normalize();skyU.uN.value=E.n||0;skyU.uW.value=E.w||0;skyU.uO.value=E.o||0;
   scene.fog.color.setHex(hex(E.fc,D.fc));scene.fog.near=E.on?E.fn:D.fn;scene.fog.far=E.on?E.ff:D.ff;
   if(H){H.color.setHex(hex(E.hc,D.hc));H.groundColor.setHex(hex(E.hg,D.hg));H.intensity=.75*E.hi}
   sun.color.setHex(hex(E.sc,window.__sc||0xfff1d6));window.__setRain(!!E.rain);
   if(E.rain&&!RA){try{RA=new(window.AudioContext||window.webkitAudioContext)();const n=RA.sampleRate*2,b=RA.createBuffer(1,n,RA.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=RA.createBufferSource(),f=RA.createBiquadFilter(),g=RA.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=1400;g.gain.value=.09;s.connect(f);f.connect(g);g.connect(RA.destination);s.start();rg=g;addEventListener('pointerdown',()=>RA.resume())}catch(e){}}
   if(rg)rg.gain.value=E.rain?.09:0;
   if(!E.on){sun.intensity=sun.userData.b||1.9;renderer.toneMappingExposure=window.__eb||1.05}}
  if(E.on){sun.intensity=(sun.userData.b||1.9)*E.si;renderer.toneMappingExposure=(window.__eb||1.05)*E.ex}
  const M=window.__MP,L=E.lamp||0;
  if(L>0||pool.length){const ps=[];if(L>0){const w=mode==='walk'&&window.__rig;ps.push(w?w.getWorldPosition(new T.Vector3()):(M.role==='excavator'?machine:TK.g).position);
    if(M.others)for(const[,o]of M.others){const wk=o.d&&o.d.wk&&o.parts.ch,ex=o.d&&o.d.role==='excavator'&&o.parts.ex;ps.push((wk||ex||o.parts.tk).g.position)}}
   while(pool.length<Math.min(5,ps.length)){const l=new T.PointLight(0xffe2b8,0,30,1.5);scene.add(l);pool.push(l)}
   pool.forEach((l,i)=>{const p=ps[i];l.visible=!!p;if(p){l.position.set(p.x,p.y+(i||mode!=='walk'?6:3),p.z);l.intensity=L}})}};
 M.env=(t,w)=>{const E=window.__E,m=/(\d+):(\d+)\s*([ap])/i.exec(t||''),h=m?(+m[1]%12)+(m[3].toLowerCase()==='p'?12:0):16,night=!!t&&(h>=21||h<5),eve=!!t&&!night&&h>=18;
  const e={sd:[28,45,18],si:1,hi:1,ex:1,n:0,w:0,o:0,rain:0,lamp:0,sc:null,hc:null,hg:null,fc:null,fn:60,ff:380,on:0};
  if(night){Object.assign(e,{sd:[-34,40,38],si:.2,sc:0x7f9be6,hi:h===21?.4:.3,hc:0x1c2a52,hg:0x07080d,ex:1.5,n:h===21?.93:1,lamp:2.6,fc:0x05070d,fn:12,ff:190,on:1})}
  else if(eve)Object.assign(e,{sd:[75,10,22],si:.9,sc:0xff9150,hi:.55,hc:0xffc89a,hg:0x5a3d2c,fc:0xe7b58f,fn:40,ff:300,w:.85,on:1});
  if(w==='Rainy'){e.si*=.45;e.hi*=.85;if(!night){e.hc=0xa9b3bf;e.hg=0x58606a}e.o=1;e.rain=1;e.fn=Math.min(e.fn,18);e.ff=Math.min(e.ff,150);e.fc=night?0x070a10:eve?0x9a8f88:0x8e98a1;e.on=1}
  else if(w==='Foggy'){e.si*=.55;e.hi*=.9;e.o=.65;e.fn=4;e.ff=night?55:70;e.fc=night?0x0b0f18:eve?0xc9b3a2:0xc6ccd1;e.on=1}
  Object.assign(E,e);E.dirty=1}}
M.role=null;M.others=null;M.loads=new Map();
// ভূমিকা: 'truck' = শুধু ট্রাক, 'excavator' = শুধু এক্সকাভেটর, null = আগের মতো দুটোই
M.setRole=r=>{M.role=r||null;machine.visible=M.role!=='truck';
 const off=$('trkb')&&$('trkb').classList.contains('off');TK.on=M.role?M.role==='truck':!off;
 document.body.classList.toggle('notrk',M.role==='excavator'||!TK.on);tkPlace();if(window.TRL)TRL.upd(0);window.__roleGo=M.role};
// এক্সকাভেটরের বালতি থেকে পড়া মাটি অন্য খেলোয়াড়ের ট্রাকের ডালায় পড়লে ধরা হয়; ট্রাকের মালিক নিজের ডালায় মাটি তুলে নেয়
{const qv=new T.Vector3(),qv2=new T.Vector3();
window.__rc=(x,y,z,d,dt)=>{if(M.role!=='excavator'||!d||d.nc||!d.vol||!M.others||!TB.geo)return false;const now=performance.now();
 for(const[id,o]of M.others){if(!o.bed||!o.d)continue;const g=o.bed.parent;if(!g)continue;
  if(!o.binv||now-o.bt>12){g.updateWorldMatrix(true,false);o.binv=o.binv||new T.Matrix4();o.binv.copy(g.matrixWorld).invert();o.bt=now}
  const p=qv.set(x,y,z).applyMatrix4(o.binv);
  if(p.x<TB.x0-.04||p.x>TB.x1+.04||p.z<TB.z0-.12||p.z>TB.z1+.3||p.y>TB.maxY+.5||p.y<1)continue;
  const k=clamp(Math.round((p.z-TB.z0)/TB.dz),0,TB.NZ-1)*TB.NX+clamp(Math.round((p.x-TB.x0)/TB.dx),0,TB.NX-1),P=o.bed.geometry.attributes.position.array,top=Math.max(TB.F[k],o.bed.visible?P[k*3+1]:-9);
  if(p.y>top+.05||p.y<TB.F[k]-.6)continue;
  if(d.v&&p.y<TB.rim-.1){const q=qv2.set(x-d.v.x*dt,y-d.v.y*dt,z-d.v.z*dt).applyMatrix4(o.binv);if(Math.abs(q.x)>TB.x1+.1||q.z<TB.z0-.2||q.z>TB.z1+.4)continue}
  let e=M.loads.get(id);if(!e)M.loads.set(id,e=[]);if(e.length<400)e.push([Math.round(p.x*1000)/1000,Math.round(p.z*1000)/1000,Math.round(d.vol*1e5)/1e5]);
  return true}
 return false}}
M.load=c=>{if(!Array.isArray(c)||!TB.geo)return;let n=0;for(const e of c){if(!Array.isArray(e))continue;if(TK.load>=TK.cap){TK.full=1.5;break}const vl=Math.min(+e[2]||0,TK.cap-TK.load);if(vl<=0)continue;TK.load+=vl;const px=+e[0]||0,pz=+e[1]||0;tubAdd(px,pz,vl*TUBK);
  if(TUBG.g&&n++<6){const k=clamp(Math.round((pz-TB.z0)/TB.dz),0,TB.NZ-1)*TB.NX+clamp(Math.round((px-TB.x0)/TB.dx),0,TB.NX-1),w=TUBG.g.localToWorld(new V3(px,TB.F[k]+TB.h[k]+.3,pz));tkImpact(new V3(px,TB.F[k]+TB.h[k],pz),w.x,w.y,w.z,vl,{v:{x:0,y:-6,z:0}})}}TB.act=true;TB.quiet=0};
{const r0=renderer.render.bind(renderer),mc=camera.clone(),tp=o=>o.parts[o.d&&o.d.role==='excavator'?'ex':'tk']?.g.position;
 const look=(c,p)=>{c.position.set(p.x+9,p.y+6,p.z+9);c.lookAt(p.x,p.y+2,p.z);c.updateMatrixWorld()};
 renderer.render=(s,c)=>{const w=M.watch,p=s===scene&&c===camera&&w&&tp(w.o);if(p&&!w.mini){look(camera,p)}r0(s,c);
  if(p&&w.mini){const W=renderer.domElement.clientWidth,H=renderer.domElement.clientHeight;mc.copy(camera);look(mc,p);const a=renderer.autoClear;renderer.autoClear=true;renderer.setScissorTest(true);renderer.setViewport(8,H*.55,W*.32,H*.32);renderer.setScissor(8,H*.55,W*.32,H*.32);r0(s,mc);renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.autoClear=a}};
 M.me=()=>(M.role==='excavator'?machine:TK.g).position;M.where=tp;
 M.seated=()=>mode==='tsit'&&M.role!=='excavator';
 M.screenAt=q=>{const d=Math.hypot(q.x-M.me().x,q.z-M.me().z),v=M.me().clone().set(q.x,2,q.z).applyMatrix4(camera.matrixWorldInverse),back=v.z>0;v.applyMatrix4(camera.projectionMatrix);let x=back?(v.x>0?-1:1):v.x,y=back?-1:v.y;return{d,x:Math.max(-.9,Math.min(.9,x)),y:Math.max(-.8,Math.min(.8,y))}}}
M.self=el=>{const w=mode==='walk'&&window.__rig,p=w?w.getWorldPosition(new T.Vector3()):(M.role==='excavator'?machine:TK.g).position.clone(),near=p.distanceTo(camera.position)<(w?2.2:7);p.y+=w?2.3:4.8;p.project(camera);
 el.style.display=near||p.z>1?'none':'block';el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%'};
M.screen=(o,el)=>{const ex=o.d&&o.d.role==='excavator'&&o.parts.ex,wk=o.d&&o.d.wk&&o.parts.ch,p=(wk?wk.g:ex?ex.g:o.parts.tk.g).position.clone();p.y+=wk?2.3:(ex?4:(o.ct?o.ct.h:4))+.8;const far=p.distanceTo(camera.position)>200;p.project(camera);
 el.style.display=far||p.z>1?'none':'block';el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%'};
// দরজা, হেডলাইট, বালতির মাটি, ঝরা মাটি: যা বদলায় শুধু সেটুকু পাঠানো হয়
{const sent=new Map(),r=v=>Math.round(v*1000)/1000;
const each=(o,f,path)=>{f(o,path);o.children.forEach((c,i)=>{if(!c.userData.walker)each(c,f,path+'.'+i)})};
const snap=n=>{const e={v:n.visible?1:0,t:[...n.position.toArray(),...n.quaternion.toArray(),...n.scale.toArray()].map(r)},m=n.material,g=n.geometry;
 if((n.isSpotLight||n.isPointLight)&&!(n.isPointLight&&n.distance&&n.distance<3)){let q=[0,0,0];if(n.isSpotLight){n.updateWorldMatrix(true,false);n.target.updateWorldMatrix(true,false);q=n.worldToLocal(n.target.getWorldPosition(new T.Vector3())).toArray().map(r)}
  e.l=[n.isSpotLight?1:0,n.color.getHex(),n.visible?r(n.intensity):0,n.distance,n.angle||0,n.penumbra||0,n.decay,...q]}
 if(m&&m.emissive)e.m=[m.emissive.getHex(),r(m.emissiveIntensity),r(m.opacity)];
 if(n.isInstancedMesh){e.c=n.count;if(n.count<=400&&n.instanceMatrix.version)e.im=Array.from(n.instanceMatrix.array.slice(0,n.count*16),r)}
 else if(g&&g!==TB.geo&&g.attributes.position&&g.attributes.position.version&&g.attributes.position.count<6000)e.p=Array.from(g.attributes.position.array,r);
 return e};
M.mirror={reset(){sent.clear()},take(){const out={};
 for(const[k,o]of[['tk',TK.model],['ex',machine]]){if(!o)continue;each(o,(n,path)=>{const e=snap(n),s=JSON.stringify(e),id=k+':'+path;if(sent.get(id)!==s){sent.set(id,s);(out[k]||(out[k]={}))[path]=e}},'r')}
 const c=[];for(let i=0;i<clod.d.length&&c.length<240;i++)if(clod.d[i].t>0)c.push(r(clod.a[i*3]),r(clod.a[i*3+1]),r(clod.a[i*3+2]));
 if(c.length||sent.get('fall'))out.fall=c;sent.set('fall',c.length>0);return Object.keys(out).length?out:null},
put(o,d){for(const k of['tk','ex']){const part=o.parts[k];if(!part||!d[k])continue;
  const root_=k==='tk'?part.g.children[0]:part.c,map={};each(root_,(n,p)=>map[p]=n,'r');
  for(const[p,e]of Object.entries(d[k])){if(e.l){const id=k+p,L=o.lights||(o.lights={});let l=L[id];
    if(!l){const par=map[p.slice(0,p.lastIndexOf('.'))]||root_,a=e.l;l=a[0]?new T.SpotLight(a[1],0,a[3],a[4],a[5],a[6]):new T.PointLight(a[1],0,a[3],a[6]);if(a[0]){l.add(l.target);l.target.position.fromArray(a,7)}par.add(l);L[id]=l}
    l.position.fromArray(e.t,0);l.quaternion.fromArray(e.t,3);l.color.setHex(e.l[1]);l.intensity=e.l[2];l.visible=e.v>0&&e.l[2]>0;continue}
   const n=map[p];if(!n)continue;n.visible=!!e.v;
   if(p!=='r'){n.position.fromArray(e.t,0);n.quaternion.fromArray(e.t,3);n.scale.fromArray(e.t,7)}
   if(e.m&&n.material&&n.material.emissive){if(!n.userData.own){n.material=n.material.clone();n.userData.own=1}n.material.emissive.setHex(e.m[0]);n.material.emissiveIntensity=e.m[1];n.material.opacity=e.m[2]}
   if(n.isInstancedMesh){if(!n.userData.own){n.instanceMatrix=n.instanceMatrix.clone();n.userData.own=1}n.count=Math.min(e.c,n.instanceMatrix.count);n.frustumCulled=false;if(e.im){n.instanceMatrix.array.set(e.im);n.instanceMatrix.needsUpdate=true}}
   if(e.p&&n.geometry&&n.geometry.attributes.position.array.length===e.p.length){if(!n.userData.geo){n.geometry=n.geometry.clone();n.userData.geo=1}n.geometry.attributes.position.array.set(e.p);n.geometry.attributes.position.needsUpdate=true;n.frustumCulled=false}}}
 if(d.fall){if(!o.fall){o.fall=new T.InstancedMesh(chunkGeo,chunkMat,80);o.fall.frustumCulled=false;scene.add(o.fall)}
  const q=new T.Object3D();o.fall.count=d.fall.length/3;for(let i=0;i<o.fall.count;i++){q.position.fromArray(d.fall,i*3);q.scale.setScalar(.09);q.rotation.set(i,i*2,i*3);q.updateMatrix();o.fall.setMatrixAt(i,q.matrix)}o.fall.instanceMatrix.needsUpdate=true}}};
const rm=M.remove;M.remove=o=>{if(o.fall)scene.remove(o.fall);rm(o)};
}
// ২০০ মিটারের বাইরে থাকলে দেখা ও শোনা বন্ধ
{const ap=M.apply;M.apply=o=>{ap(o);const see=o.parts.tk.g.position.distanceTo(camera.position)<=200;
 o.far=!see;const rl=o.d&&o.d.role;Object.entries(o.parts).forEach(([k,p])=>p.g.visible=see);if(o.fall)o.fall.visible=see;if(!see&&o.eg)o.eg.gain.value=o.hg.gain.value=0}}
// ট্রাকের ডালার মাটি
let bedKey='',bedT=0;const st2=M.state;
M.state=()=>{const d=st2();d.role=M.role||null;d.wk=mode==='walk'?1:0;if(TB.mesh){const a=TB.geo.attributes.position.array,p=Array.from(a,v=>Math.round(v*100)),v=TB.mesh.visible?1:0,key=v+':'+p.reduce((s,x,i)=>(s+x*(i%97+1))|0,0),n=performance.now();
 if(key!==bedKey||n-bedT>3000){bedKey=key;bedT=n;d.bed={v,p}}}return d};
M.bed=(o,b)=>{if(!o.parts.tr||!TB.geo)return;if(!o.bed){o.parts.tr.c.traverse(n=>{if(n.geometry===TB.geo){n.geometry=TB.geo.clone();o.bed=n}else if(n.isInstancedMesh&&TB.chunks&&n.instanceMatrix===TB.chunks.instanceMatrix)n.visible=false})}
 const m=o.bed;if(!m)return;const P=m.geometry.attributes.position;if(P.array.length!==b.p.length)return;b.p.forEach((x,i)=>P.array[i]=x/100);P.needsUpdate=true;m.geometry.computeVertexNormals();m.frustumCulled=false;m.visible=!!b.v};
addEventListener('pointerdown',e=>{px=[e.clientX,e.clientY]});addEventListener('pointerup',()=>px=null);
addEventListener('pointermove',e=>{if(!px||!M.ride)return;ly-=(e.clientX-px[0])*.005;lp=clamp(lp-(e.clientY-px[1])*.004,-.8,.8);px=[e.clientX,e.clientY]});
scene.onBeforeRender=(r,s,cam)=>{const o=M.ride;if(!o||cam!==camera||!o.parts.tr)return;const t=o.parts.tk.g.position,b=o.parts.tr.g.position,f=Math.atan2(t.x-b.x,t.z-b.z),H=o.ct.h,a=f+ly;
 const eye=o.parts.tk.g.localToWorld(o.ct.o.reduce((v,c)=>v.add(c.p),new T.Vector3()).divideScalar(o.ct.o.length));
 camera.position.set(eye.x+Math.sin(f)*2.2,H*.75,eye.z+Math.cos(f)*2.2);camera.lookAt(camera.position.x+Math.sin(a),camera.position.y+lp,camera.position.z+Math.cos(a));camera.updateMatrixWorld()};
}
/* ===== ফোন হালকা মোড: ৩০ FPS, কাছের কুয়াশা, ছায়ার বদলে কালো ছাপ, দূরের গাড়ি সহজ ===== */
const nzBlob=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,6,32,32,32);
 g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.65,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),geo=new T.PlaneGeometry(1,1),
  pool=[],sizes=new Map(),e=new T.Euler(),q=new T.Quaternion(),p=new T.Vector3(),sc=new T.Vector3();let used=0;
 const put=(px,pz,yaw,w,l)=>{let m=pool[used];if(!m){m=pool[used]=new T.Mesh(geo,mat);scene.add(m)}used++;m.visible=true;m.position.set(px,hAt(px,pz)+.04,pz);m.rotation.set(-Math.PI/2,0,yaw);m.scale.set(w,l,1)};
 // গাড়ির নিজের মাপ একবার বের করা হয়
 const size=root=>{let s=sizes.get(root);if(s)return s;root.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),box=new T.Box3(),b=new T.Box3(),m=new T.Matrix4();
  for(const o of NZS.meshes(root)){if(o.isInstancedMesh)continue;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.union(b.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv,o.matrixWorld)))}
  if(box.isEmpty())return null;s={c:box.getCenter(new T.Vector3()),s:box.getSize(new T.Vector3())};sizes.set(root,s);return s};
 const under=root=>{const s=size(root);if(!s)return;root.matrixWorld.decompose(p,q,sc);e.setFromQuaternion(q,'YXZ');const c=s.c.clone().applyMatrix4(root.matrixWorld);put(c.x,c.z,e.y,s.s.x*sc.x*1.15,s.s.z*sc.z*1.1)};
 return{update(on){used=0;if(on){const M_=window.__MP;
   if(TK.on){under(TK.g);if(window.TRL&&TRL.grp&&TRL.grp.visible)under(TRL.grp)}
   if(machine.visible)put(machine.position.x,machine.position.z,S.h,4.6,6);
   if(window.__feet&&performance.now()-window.__feetT<200)put(window.__feet.x,window.__feet.z,0,.8,.8);
   if(M_&&M_.others)for(const[,o]of M_.others){if(o.far)continue;const rl=o.d&&o.d.role,P=o.parts;if(rl!=='excavator'){if(P.tk)under(P.tk.g);if(P.tr)under(P.tr.g)}if(P.ex&&rl!=='truck'){e.setFromQuaternion(P.ex.g.quaternion,'YXZ');put(P.ex.g.position.x,P.ex.g.position.z,e.y,4.6,6)}}}
  for(let i=used;i<pool.length;i++)pool[i].visible=false}}})();
// দূরের অন্য খেলোয়াড়ের গাড়ি: ছায়া আর ছোট অংশ বাদ (layer বদলানো হয়, তাই সংঘর্ষ ঠিক থাকে)
const nzLod=(()=>{const st=new WeakMap();let t=-1e9;
 const set=(part,far)=>{let s=st.get(part);if(!s){s={far:false,list:null};st.set(part,s)}if(s.far===far)return;s.far=far;
  if(!s.list){s.list=[];part.g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();o.updateWorldMatrix(true,false);
    s.list.push({o,sh:o.castShadow,small:g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<.3})})}
  for(const m of s.list){m.o.castShadow=far?false:m.sh;if(m.small)m.o.layers.set(far?1:0)}};
 return on=>{const now=performance.now();if(now-t<400)return;t=now;const M_=window.__MP;if(!M_||!M_.others)return;
  for(const[,o]of M_.others)for(const k of['tk','tr','ex']){const part=o.parts[k];if(!part)continue;const s=st.get(part),d=part.g.position.distanceTo(camera.position);set(part,on&&d>(s&&s.far?30:36))}}})();
const nzFog={n:0,f:0,bn:60,bf:380};
function nzLite(){const f=scene.fog;if(f.near!==nzFog.n||f.far!==nzFog.f){nzFog.bn=f.near;nzFog.bf=f.far}
 const n=liteMode?Math.min(nzFog.bn,45):nzFog.bn,far=liteMode?Math.min(nzFog.bf,130):nzFog.bf;f.near=nzFog.n=n;f.far=nzFog.f=far;
 const cf=liteMode?far+10:900;if(camera.far!==cf){camera.far=cf;camera.updateProjectionMatrix()}
 nzBlob.update(liteMode);nzLod(liteMode)}
// সংঘর্ষের হিসাব লোডিং-এর সময়ই তৈরি
window.nzReVox=()=>{try{window.TRL&&TRL.revox()}catch(e){console.error(e)}};
function nzWarm(n=0){if(!window.TRL||!bucketMesh){if(n<200)setTimeout(()=>nzWarm(n+1),100);return}
 try{TRL.prep();const roots=[machine,TK.g,TRL.grp];for(const r of roots){r.updateMatrixWorld(true);for(const o of NZS.meshes(r)){NZS.bvh(o.geometry);if(r===machine&&!o.isInstancedMesh)NZS.samples(o,.08)}}}catch(e){console.error('warm',e)}}
let frameErr=0,nzLast=0;renderer.setAnimationLoop(now=>{if(liteMode){if(now-nzLast<31)return;nzLast=now-Math.min(33.3,(now-nzLast)%33.33)}try{nzLite();frame();frameErr=0}catch(e){if(frameErr++<3)console.error(e);try{renderer.setRenderTarget(null);renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.shadowMap.autoUpdate=!liteMode}catch(_){}}});

// control customizer
{const ids=['jl','lL','lR','jr','horn','cb','mb','sb','mirror','lb'],KEY='exc_controls',bar=$('czbar'),body=document.body;
let saved={},draft=null,sel=null,drag=null;
try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
ids.forEach(i=>$(i).classList.add('czi'));
const mid=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
function place(id){const el=$(id),c=(draft||saved)[id];el.style.translate=el.style.scale='';if(!c)return;el.style.scale=c.s;const m=mid(el);if(!m.w)return;
 const x=clamp(c.x*innerWidth,m.w/2,innerWidth-m.w/2),y=clamp(c.y*innerHeight,m.h/2,innerHeight-m.h/2);el.style.translate=`${x-m.x}px ${y-m.y}px`}
const all=()=>ids.forEach(place);
const entry=id=>{if(!draft[id]){const m=mid($(id));draft[id]={x:m.x/innerWidth,y:m.y/innerHeight,s:1}}return draft[id]};
const select=id=>{sel=id;ids.forEach(i=>$(i).classList.toggle('czsel',i===id))};
const close=()=>{draft=drag=null;select(null);body.classList.remove('cz');all()};
$('czb').onclick=()=>{['set','cams','more','seatp'].forEach(i=>$(i).classList.remove('open'));draft=JSON.parse(JSON.stringify(saved));body.classList.add('cz');all()};
bar.onclick=e=>{const c=e.target.dataset.c;if(!c)return;
 if(c==='save'){saved=draft;let ok=true;try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(err){ok=false}close();$('msg').textContent=ok?'কন্ট্রোল সেভ হয়েছে':'এই ব্রাউজারে স্থায়ী সেভ হলো না';toast();setTimeout(()=>$('msg').textContent='মনিটর ক্যামেরা থেকে ইঞ্জিন চালু করুন',2600)}
 else if(c==='cancel')close();else if(c==='reset'){draft={};select(null);all()}
 else if(sel){const d=entry(sel);d.s=clamp(d.s+(c==='plus'?.1:-.1),.6,1.6);place(sel)}};
const block=e=>{if(!draft||bar.contains(e.target))return false;e.stopPropagation();e.preventDefault();return true};
addEventListener('pointerdown',e=>{if(!block(e))return;const el=e.target.closest&&e.target.closest('.czi');if(!el)return;select(el.id);entry(el.id);const m=mid(el);drag={id:el.id,p:e.pointerId,dx:m.x-e.clientX,dy:m.y-e.clientY}},true);
addEventListener('pointermove',e=>{if(!block(e)||!drag||e.pointerId!==drag.p)return;const d=draft[drag.id];d.x=clamp((e.clientX+drag.dx)/innerWidth,0,1);d.y=clamp((e.clientY+drag.dy)/innerHeight,0,1);place(drag.id)},true);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(block(e))drag=null},true);
addEventListener('click',block,true);
addEventListener('resize',()=>setTimeout(all,100));new MutationObserver(all).observe(body,{attributes:true,attributeFilter:['class']});all()}
})();
