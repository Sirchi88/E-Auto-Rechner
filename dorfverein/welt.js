// 3D-Welt: Gelände, Umgebung je Standort, Menschen, Spieltag, Kamera
const Welt=(()=>{
const T=THREE,{Bk,MAT}=Bau,D2=Math.PI/180,PZ=-9;
const POS={wurst:[-9.5,1.5],bier:[-2.5,1.5],shop:[4.5,1.5],heim:[11.5,1.5],kasse:[-2,7.5],park:[0,15],trib:[0,PZ],rasen:[0,PZ]};
const MARK={wurst:[-9.5,3.6,1.5],bier:[-2.5,3.6,1.5],shop:[4.5,3.6,1.5],heim:[11.5,3.6,1.5],kasse:[-2,3,7.5],park:[-3,1.6,15],trib:[0,3.6,-16.5],rasen:[0,.6,-9]};
const BODEN=[0xc4ab7e,0x9dbb52,0x9fc058,0xa6bf68,0xb9bd85,0xc4bb96,0xc9c0a2],PLATZ=[0xdccba0,0xe6cf96,0xf0dba4,0xecdcb4,0xe9ddc4,0xeee3d0,0xf4ead8];
let ren,sc,cam,sun,amb,flut,club={a:'#d8432f',b:'#ffffff'},crest,st={},env,plat,ground,pools=[],crowd=[],fans=[],plys=[],conf=[],cars=[],ball,W=1,H=1,last=0,cheer=0,lv={},ven=0,flow={fill:.5,eng:'',n:14},spiel=null,onPop=()=>{};
const v3=new T.Vector3(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),S1=new T.Vector3();
const K={x:-3,z:-1,w:24,off:0,ya:40*D2,pi:38*D2,tya:40*D2,tpi:38*D2,tx:-3,tz:-1,tw:24,toff:0};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function drop(o){if(!o)return;sc.remove(o);o.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.userData.own){m.material.dispose()}}})}
// ---- Menschen als Instanzen ----
class Pool{constructor(geos,n){this.i=0;this.n=n;this.ms=geos.map(([g,mat,sh])=>{const m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=sh;m.count=0;sc.add(m);return m})}
 begin(){this.i=0}put(x,y,z,ry,s=1,rz=0){if(this.i>=this.n)return;E.set(0,ry,rz);Q.setFromEuler(E);M.compose(v3.set(x,y,z),Q,S1.set(s,s,s));for(const m of this.ms)m.setMatrixAt(this.i,M);this.i++}
 end(){for(const m of this.ms){m.count=this.i;m.instanceMatrix.needsUpdate=true}}
 kill(){this.ms.forEach(m=>{sc.remove(m);m.geometry.dispose()})}}
function manGeo(sh,kind,seed,lo){const b=new Bk(club);b.r=seed;if(lo){const sk=[0xf6c9a0,0xe0a878,0x9a6442,0xffd9b8][seed%4],ha=[0x3a2618,0xd9a441,0x1c1c22,0xb5532a,0xe8e8e8][seed%5];const g=(r)=>{const q=new T.SphereGeometry(r,8,6).toNonIndexed();q.userData.s=new T.Vector3(r*2,r*2,r*2);return q},c=new T.CylinderGeometry(.21,.31,.75,7).toNonIndexed();c.userData.s=new T.Vector3(.6,.75,.6);b.put(c,sh,0,.5,0);b.put(g(.34),sk,0,1.13,0);b.put(g(.35),kind=='cap'?sh:ha,0,1.23,-.07);if(kind=='fan')b.box(.6,.14,.6,club.b,0,.84,0);[-.12,.12].forEach(a=>b.box(.08,.1,.05,0x1c1c22,a,1.14,.33,{flat:1}))}else b.man(0,0,sh,kind);
 const g=b.mesh(null);return g.children.map(m=>[m.geometry,m.material,!lo&&m.material===MAT.toon&&m.castShadow])}
function people(gc){pools.forEach(p=>p.kill());const a=club.a,C=[a,0xf2b705,0x3f9a92,0xfff6dc,a];
 pools=[];for(let i=0;i<8;i++)pools.push(new Pool(manGeo(i%2?C[(i>>1)+1]:a,['fan','cap','opa','fan','','fan','cap','fan'][i],i*3+2,0),26));
 for(let i=0;i<8;i++)pools.push(new Pool(manGeo(i%3==2?C[(i%4)+1]:a,i%3?'fan':'cap',i+3,1),60));
 pools.push(new Pool(manGeo(a,'ply',5),8),new Pool(manGeo(gc||0x3a6ea5,'ply',9),8))}
// ---- Umgebung ----
function umgebung(v){drop(env);drop(plat);ven=v;const b=new Bk(club);b.r=77+v;const r=()=>b.rnd(),pick=a=>a[r()*a.length|0];
 ground.material.color.set(BODEN[v]);sc.background=new T.Color(BODEN[v]);
 const p=new Bk(club);p.flat(29.5,8.8,PLATZ[v],1,.0,1.3);p.flat(4.4,7,PLATZ[v],-2,.005,8.5);if(v>1)for(let i=0;i<14;i++)p.flat(.05,8.6,new T.Color(PLATZ[v]).offsetHSL(0,0,-.07).getHex(),-12.6+i*2.1,.012,1.3);
 p.flat(240,3.6,v?0x8c8474:0xa8987a,0,.0,24);for(let i=-26;i<27;i++)p.flat(1.6,.14,0xfff8e0,i*4,.012,24);p.flat(5,3,v?0x8c8474:0xa8987a,3,.006,21);if(v>1){p.flat(240,.9,0xe8dcc0,0,.02,26.4);p.flat(240,.9,0xe8dcc0,0,.02,21.7+.2)}
 plat=p.mesh(crest);sc.add(plat);
 const WA=[0xfff1cc,0xf3c8a0,0xf0d48a,0xcfe0c8,0xe9a88c,0xd6e2e6],DA=[0xb5522b,0x3f9a92,0x8f5a3a,0x5a6f7f];
 const hoch=(x,z,w,d,h,c,glas)=>{b.box(w,h,d,c,x,h/2,z);b.box(w+.3,.4,d+.3,pick(DA),x,h+.2,z);const n=Math.floor(w/1.6),f=Math.floor(h/2.1);if(glas){for(let j=1;j<=f;j++)b.box(w+.12,.9,d+.12,j%6==0?0xffe9a0:new T.Color(c).offsetHSL(0,-.05,-.09).getHex(),x,j*2.1-.6,z,{flat:1})}else for(let j=0;j<f;j++){for(let i=0;i<n;i++)b.box(.8,1,.1,r()<.2?0xffe9a0:0xbfe6ee,x+(i-(n-1)/2)*w/n,j*2.1+1.4,z+d/2+.04,{flat:1});for(let i=0;i<Math.floor(d/1.8);i++)b.box(.1,1,.8,0xbfe6ee,x+w/2+.04,j*2.1+1.4,z+(i-(Math.floor(d/1.8)-1)/2)*1.8,{flat:1})}};
 const haus=(x,z,k=1,ry=0)=>b.haus((4+r()*1.6)*k,(2.2+(r()<.4?2:0))*k,3.6*k,pick(WA),pick(DA),x,z,{ry,rh:1.9*k});
 const slots=[];for(const z of[-33,-41,-49])for(let x=-44;x<=46;x+=8)slots.push([x+r()*2,z+r()*2,1]);for(const x of[-23,-31,-39])for(let z=-25;z<20;z+=8)slots.push([x+r(),z+r()*2,1]);for(const x of[26,34,42])for(let z=-25;z<20;z+=8)slots.push([x+r(),z+r()*2,0]);for(const z of[31,39,47])for(let x=-38;x<=44;x+=8)slots.push([x+r()*2,z,0]);
 if(v===0){for(let i=0;i<11;i++){const x=-19+i*3.9;b.box(3.7,2.6,4,i%2?0xd9b48a:0xcfa57a,x,1.3,-27);b.box(2.8,1.9,.1,[0x7f9a8c,0xb5522b,0xe8dcc0][i%3],x,1,-24.96);b.box(3.9,.2,4.3,0x7d7060,x,2.7,-27)}
  for(let i=0;i<9;i++)b.box(.4,1.8,4.6,0xb8674a,-17.6,.9,-22+i*4.7);for(let i=0;i<8;i++)b.box(.4,1.3,4.6,0xb8674a,20,.65,-22+i*4.7);
  b.cyl(.08,.08,3,0xc98742,-16,1.5,4);b.cyl(.08,.08,3,0xc98742,-16,1.5,14);[5,6.6,8.2,9.8,11.4,13].forEach((z,i)=>b.box(.06,1.1,.9,[0xfff8e8,0xd8432f,0xf2b705,0x3f9a92][i%4],-16,2.3,z));b.box(.04,.04,10,0x555555,-16,2.9,9);
  [[17,-3],[18.2,-3]].forEach(q=>{b.box(.9,1.2,.9,0x5a7a4a,q[0],.6,q[1]);b.box(1,.15,1,0x3a5a3a,q[0],1.25,q[1])});slots.forEach(s=>s[2]?hoch(s[0],s[1]-3,6.6,5,8+r()*4,pick([0xd9a07a,0xe0b890,0xc98f6a])):r()<.5?haus(s[0]+2,s[1]):b.baum(s[0],s[1],1.3))}
 else slots.forEach(([x,z,h],i)=>{const n=r();
  if(v===1){if(n<.28)haus(x,z);else{b.baum(x,z,1.2+r()*.5);b.baum(x+3,z+2,1+r()*.4)}}
  if(v===2){if(n<.55)haus(x,z);else b.baum(x,z,1.4);if(i%2)b.baum(x+3.6,z+1,1)}
  if(v===3){if(n<.75)h?hoch(x,z,5.5,4.5,5+r()*3,pick(WA)):haus(x,z,1.1);else b.baum(x,z,1.4);if(i%2)b.baum(x+4,z+1,1)}
  if(v===4){h?hoch(x,z,6,5,8+r()*7,pick(WA)):n<.7?hoch(x,z,5.5,4.5,3.5+r()*2,pick(WA)):b.baum(x,z,1.4);if(i%3==0)b.baum(x+4.2,z+2,1.1)}
  if(v===5){h?hoch(x,z,6,5.4,13+r()*12,pick([...WA,0x8fb8c8]),n<.5):hoch(x,z,5.6,4.6,4+r()*3,pick(WA),n<.3);if(i%3==0)b.baum(x+4.2,z+2,1.1)}
  if(v===6){h?hoch(x,z,5.6+r(),5.4,20+r()*22,pick([0x8fb8c8,0x7f9ec0,0xe9e2d0,0xe9a88c,0x3f9a92]),n<.75):hoch(x,z,5.8,4.8,5+r()*4,pick(WA),n<.5);if(h&&n>.7)b.cyl(.06,.3,6,0xd8432f,x,40,z);if(i%3==0)b.palme(x+4.2,z+2)}});
 if(v===1){b.box(4,5,7,0xfff1cc,-27,2.5,-22);b.roof(7.4,3,4.6,0xb5522b,-27,5,-22,Math.PI/2);b.box(3,10,3,0xfff1cc,-27,5,-16.6);b.cyl(.05,2.3,5,0x3f9a92,-27,12.5,-16.6);b.box(.15,1.4,.15,0xf2b705,-27,15.6,-16.6);b.box(.8,.15,.15,0xf2b705,-27,15.7,-16.6);
  [[23,-8],[26,-4],[22,2]].forEach(q=>b.at(q[0],0,q[1],r()*6,b=>{b.box(1,.9,1.8,0xffffff,0,1,0);b.box(1.04,.5,.6,0x3a3038,0,1.1,.3);b.box(.6,.6,.6,0xffffff,0,1.4,1.2);b.box(.5,.25,.2,0xf3b0a0,0,1.25,1.55);[-.3,.3].forEach(a=>[-.6,.6].forEach(e=>b.cyl(.1,.1,.6,0xffffff,a,.3,e)))}));[[-19,12],[-20,15],[21,10]].forEach(q=>b.cyl(.9,.9,1.2,0xe8c04a,q[0],.9,q[1],{rx:Math.PI/2}))}
 if(v>=1)for(const[x,z]of[[-15,-3],[-15.6,3],[-14.8,9],[17,-3.5],[17.2,3.5],[18,12],[-15,17],[-16,-17],[16.5,-17]])b.baum(x,z,.9+r()*.3);
 if(v>=4){b.box(240,.5,1.2,0xbfb6a0,0,5.5,-25.5);for(let i=-9;i<10;i++)b.box(.8,5.4,.8,0xcfc6b0,i*12,2.7,-25.5);b.box(12,1.8,1.4,0xf2b705,-8,6.7,-25.5);for(let i=0;i<6;i++)b.box(1.3,.8,1.45,0xcfeaf5,-13+i*2,6.9,-25.5)}
 if(v>=5){b.sph(2.6,club.a,-14,24,-22,{s:[2,1,1]});b.box(2.4,.8,1,0xfff1cc,-14,21.2,-22);b.crest(-14,24,-19.2,3)}
 env=b.mesh(crest);env.children.forEach(m=>{if(m.material===MAT.ink&&v>4)m.visible=true});sc.add(env)}
// ---- Station neu zeichnen ----
function station(id,l,pop){drop(st[id]);lv[id]=l;const b=new Bk(club);b.r=id.length*131+7;if(id==='rasen')STUFEN.platz(b,l);
 STUFEN[id].forEach(([n,f,bis],i)=>{b.r=(i+1)*977+id.length;if(i<l&&!(bis&&l>bis))f(b)});
 if(l===0&&id!=='rasen'){b.box(5,.1,3.6,0xc9a56a,0,.03,0);[-2.4,2.4].forEach(x=>[-1.7,1.7].forEach(z=>b.cyl(.06,.06,.7,0xc98742,x,.35,z)));[-1.7,1.7].forEach(z=>b.box(4.8,.06,.05,0xd8432f,0,.6,z));b.text('BAUPLATZ',0,1.3,.2,2.8,.7);[-1,1].forEach(a=>b.cyl(.05,.05,1.2,0xc98742,a,.6,.1))}
 const g=b.mesh(crest);g.position.set(POS[id][0],0,POS[id][1]);g.userData.pop=pop&&!calm?1:0;st[id]=g;sc.add(g);if(id==='trib'){crowd=b.seats.map((s,i)=>({x:s[0],y:s[1],z:s[2]+PZ,r:s[3],p:8+(i*7+i%5)%8,h:(i*2.399)%6.28,q:((i*37)%100)/100}))}}
function alles(G,cr,c){club=c;crest=cr;for(const k in POS)station(k,G.lv[k]);umgebung(L.venue(G));people();build()}
function build(){if(!cars.length){[[0xd8432f],[0xf2b705],[0x3f9a92],[0xfff6dc],[0x6b7fb5]].forEach(([c],i)=>{const b=new Bk(club);b.auto(c,0,0,0);const g=b.mesh(null);sc.add(g);cars.push(g)});const b=new Bk(club);b.ball(0,0,0,.27);ball=b.mesh(null);sc.add(ball)}}
// ---- Fans laufen: Parkplatz, Kasse, Bude, Tribüne ----
const BUD=['wurst','bier','shop','heim'],LUE={wurst:-6,bier:1,shop:8,heim:8};
function route(f){const o=BUD.filter(k=>lv[k]>0),k=o[Math.random()*o.length|0]||'wurst',s=Math.random()<.5?-1:1,j=()=>Math.random()*1.4-.7;f.k=k;f.i=0;f.w=0;f.r=[[-9+Math.random()*12,12.6],[-2+j()*.8,11],[-2+j()*.7,6.6],[POS[k][0]+j()*1.6,5+j()*.4],[LUE[k]+j()*.2,4.6],[LUE[k]+j()*.2,-2.1],[s*8.9,-2.6]];f.x=f.r[0][0];f.z=f.r[0][1]}
function fansN(n){while(fans.length<n){const f={p:fans.length%8,s:fans.length%7==4?.7:.95+Math.random()*.14,h:Math.random()*6,v:1.7+Math.random()*.9};route(f);f.i=1+Math.random()*5|0;f.x=f.r[f.i-1][0];f.z=f.r[f.i-1][1];fans.push(f)}fans.length=n}
function init(cv,tap){ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;sc=new T.Scene();
 amb=new T.AmbientLight(0xffffff,.74);sun=new T.DirectionalLight(0xfffaf0,.36);sun.position.set(20,34,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.001;sun.shadow.normalBias=.04;Object.assign(sun.shadow.camera,{left:-30,right:30,top:34,bottom:-34,near:1,far:110});flut=new T.PointLight(0xf4ffe0,0,34);flut.position.set(0,12,PZ);sc.add(amb,sun,flut);
 ground=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshToonMaterial({color:0xaed05f,gradientMap:MAT.toon.gradientMap}));ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.receiveShadow=true;sc.add(ground);
 cam=new T.OrthographicCamera(-1,1,1,-1,1,400);for(let i=0;i<12;i++)plys.push({t:i<6?0:1,x:(i<6?-1:1)*(6.2-(i%6>0?2.6:0)-(i%6>3?3:0)),z:[0,-3.4,0,3.4,-2,2][i%6],h:i*1.7,px:0,pz:0});
 const P=new Map();let mv=0,pd=0;cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1)mv=0});
 cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/d);pd=d;mv=99}else{mv+=Math.abs(dx)+Math.abs(dy);if(mv>6)pan(dx,dy)}});
 const up=e=>{P.delete(e.pointerId);pd=0;if(e.type==='pointerup'&&mv<=6&&!P.size)tap(e.offsetX,e.offsetY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.91)},{passive:false})}
function pan(dx,dy){const s=K.w/W,a=-dx*s,b=-dy*s/Math.sin(K.pi),YAW=K.ya;K.tx=Math.max(-20,Math.min(20,K.tx+a*Math.cos(YAW)+b*Math.sin(YAW)));K.tz=Math.max(-24,Math.min(20,K.tz-a*Math.sin(YAW)+b*Math.cos(YAW)));K.x=K.tx;K.z=K.tz}
function zoom(f){K.tw=Math.max(9,Math.min(70,K.tw*f))}
function focus(id,off=0,w){let m=MARK[id];if(!m)return;if(id==='rasen'&&!w&&[7,9,13,14,16,17,19,21,22,24,25,27].includes(lv.rasen)){m=[12,0,8.6];w=15}const e=W<700?-.9:0;K.tx=m[0]+e*Math.cos(K.tya);K.tz=m[2]-e*Math.sin(K.tya);K.tw=(w||{park:27,trib:27,rasen:27,kasse:17}[id]||13)*Math.max(1,Math.min(1.7,W/H*1.4));K.toff=off}
function home(){const p=W<H;K.tx=p?-6:-2;K.tz=p?.6:-2;K.tw=p?30:Math.min(64,34*W/H);K.toff=0}
function size(w,h){W=w;H=h;ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.setSize(w,h,false)}
function look(){const k=calm?1:.11;for(const a of['x','z','w','off','ya','pi'])K[a]+=(K['t'+a]-K[a])*k;const h=K.w*H/W;cam.left=-K.w/2;cam.right=K.w/2;cam.top=h/2-K.off*h;cam.bottom=-h/2-K.off*h;const YAW=K.ya,PIT=K.pi;cam.position.set(K.x+Math.sin(YAW)*Math.cos(PIT)*130,Math.sin(PIT)*130,K.z+Math.cos(YAW)*Math.cos(PIT)*130);cam.lookAt(K.x,0,K.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function proj(id){const m=MARK[id];let y=m[1];if(!['park','rasen','trib','kasse'].includes(id))y=lv[id]<1?2.2:lv[id]<13?4.3:lv[id]<21?5.4:8;v3.set(m[0],y,m[2]).project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]}
function nacht(n){amb.intensity=n?.5:.74;amb.color.set(n?0x9fb4e0:0xffffff);sun.intensity=n?.16:.36;flut.intensity=n?.75:0;const c=new T.Color(BODEN[ven]);if(n)c.multiply(new T.Color(.42,.47,.72));sc.background=c}
function match(on,abend,gc){K.tya=(on?18:40)*D2;K.tpi=(on?60:38)*D2;if(on){spiel={g:null};if(gc)gast(gc);nacht(abend)}else{spiel=null;nacht(false)}}
function gast(c){const i=17;pools[i].kill();pools[i]=new Pool(manGeo(c,'ply',9),8)}
function tor(s){if(spiel)spiel.g={s,t:0};if(s>0){cheer=3;setTimeout(party,500)}}
const cg=new T.BoxGeometry(.3,.05,.4);function party(){if(calm)return;for(let i=0;i<80;i++){const m=new T.Mesh(cg,new T.MeshBasicMaterial({color:[club.a,0xfff6dc,0xf2b705][i%3]}));m.position.set(Math.random()*18-9,4+Math.random()*4,PZ-6+Math.random()*10);m.userData.v=[Math.random()*6-3,5+Math.random()*6,Math.random()*6-1];sc.add(m);conf.push(m)}cheer=3}
function frame(now){const t=now/1000,dt=Math.max(0,Math.min(.05,t-last));last=t;cheer=Math.max(0,cheer-dt);look();pools.forEach(p=>p.begin());
 fansN(flow.n);
 for(const f of fans){if(f.w>0){f.w-=dt;if(f.w<=0)f.i++;pools[f.p].put(f.x,0,f.z,Math.PI,f.s);continue}const q=f.r[f.i];if(!q){route(f);f.i=1;continue}const dx=q[0]-f.x,dz=q[1]-f.z,d=Math.hypot(dx,dz);if(d<.12){if(f.i===3){f.w=.8+Math.random();onPop(f.k)}else f.i++;pools[f.p].put(f.x,0,f.z,f.ry||0,f.s);continue}const s=Math.min(d,f.v*dt);f.x+=dx/d*s;f.z+=dz/d*s;f.ry=Math.atan2(dx,dz);pools[f.p].put(f.x,Math.abs(Math.sin(t*8+f.h))*.13,f.z,f.ry,f.s,Math.sin(t*8+f.h)*.09)}
 if(flow.eng==='kasse')for(let i=0;i<9;i++)pools[i%8].put(-1.4+Math.sin(i*2.2)*.35,cheer?.2:0,9.4+i*.72,Math.PI,.95,Math.sin(t*2+i)*.05);
 for(const c of crowd){if(c.q>(spiel?.98:flow.fill))continue;const e=cheer?Math.abs(Math.sin(t*10+c.h))*.7:Math.abs(Math.sin(t*(spiel?5:2.2)+c.h))*(spiel?.16:.06);pools[c.p].put(c.x,c.y+e,c.z,c.r,.92)}
 let bx=Math.sin(t*.7)*6,bz=Math.sin(t*1.13)*4,by=.3+Math.abs(Math.sin(t*2.6))*.7;
 if(spiel&&spiel.g){const g=spiel.g;g.t+=dt;if(g.t<.6){const k=g.t/.6;bx=g.s*(3+5.4*k);bz=Math.sin(k*3)*1.2;by=.3+Math.sin(k*3.1)*1.2}else{bx=g.s*8.4;bz=.4;by=.28}if(g.t>2.2)spiel.g=null}
 if(ball){ball.position.set(bx,by,bz+PZ);ball.rotation.x=t*5;ball.rotation.z=t*3}
 for(const p of plys){const tx=p.x*(p.z||Math.abs(p.x)<6?1:1)+(bx-p.x)*(Math.abs(p.x)>6?.05:.42)+Math.sin(t+p.h)*.5,tz=p.z+(bz-p.z)*.4+Math.cos(t*.9+p.h)*.5;p.px+=(tx-p.px)*dt*2;p.pz+=(tz-p.pz)*dt*2;const cel=cheer&&p.t===0;pools[16+p.t].put(p.px,Math.abs(Math.sin(t*(cel?11:9)+p.h))*(cel?.7:.12),p.pz+PZ,Math.atan2(bx-p.px,bz-p.pz),1,Math.sin(t*9+p.h)*.09)}
 pools.forEach(p=>p.end());
 cars.forEach((c,i)=>{const LL=70,s=(3.5+i*.6)*(flow.eng==='park'?.35:1),x=((t*s+i*31)%(2*LL))-LL;c.position.set(i%2?-x:x,0,i%2?23.2:24.9);c.rotation.y=i%2?-Math.PI/2:Math.PI/2});
 for(const k in st){const g=st[k];if(g.userData.pop>0){g.userData.pop=Math.max(0,g.userData.pop-dt*2.2);const w=Math.sin(g.userData.pop*Math.PI*2)*.09*g.userData.pop;g.scale.set(1-w,1+w*2,1-w)}else g.scale.set(1,1,1)}
 for(let i=conf.length;i--;){const m=conf[i],v=m.userData.v;v[1]-=dt*10;m.position.x+=v[0]*dt;m.position.y+=v[1]*dt;m.position.z+=v[2]*dt;m.rotation.x+=dt*8;m.rotation.y+=dt*5;if(m.position.y<0){sc.remove(m);m.material.dispose();conf.splice(i,1)}}
 ren.render(sc,cam)}
return{init,alles,station,umgebung,people,focus,home,size,frame,proj,match,tor,party,POS,setFlow:f=>flow=f,pop:f=>onPop=f,info:()=>ren.info.render,K,get W(){return W}}})();
