// Baukasten: sammelt einfache Körper und verschmilzt sie zu wenigen Netzen (Farbe, Kontur, Leuchten).
const Bau=(()=>{
const T=THREE,cache={},INK=.1;
const g=(k,f)=>cache[k]||(cache[k]=(()=>{let q=f();if(q.index)q=q.toNonIndexed();q.computeBoundingBox();q.userData.s=q.boundingBox.getSize(new T.Vector3());return q})());
const grad=(()=>{const d=new Uint8Array(12);[150,232,255,255].forEach((v,i)=>d.fill(v,i*3,i*3+3));const t=new T.DataTexture(d,4,1,T.RGBFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const MAT={toon:new T.MeshToonMaterial({vertexColors:true,gradientMap:grad}),ink:new T.MeshBasicMaterial({color:0x1d1a16,side:T.BackSide}),glow:new T.MeshBasicMaterial({vertexColors:true})};
const tx={};
function textur(txt,bg,fg,w,h){const k=[txt,bg,fg,w,h].join();if(tx[k])return tx[k];const c=document.createElement('canvas');c.height=96;c.width=Math.min(768,Math.round(96*w/h));const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,96);x.strokeStyle='#1d1a16';x.lineWidth=7;x.strokeRect(3,3,c.width-6,90);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=62;do{x.font=s+"px 'Alfa Slab One',serif";s-=3}while(x.measureText(txt).width>c.width-26&&s>14);x.fillText(txt,c.width/2,52);const t=new T.CanvasTexture(c);t.anisotropy=4;return tx[k]=t}
class Bk{
constructor(club){this.l=[];this.m=new T.Matrix4();this.pl=[];this.seats=[];this.club=club;this.r=1;}
rnd(){this.r=(this.r*16807+11)%2147483647;return this.r/2147483647}
put(q,c,x,y,z,o={}){const e=new T.Euler(o.rx||0,o.ry||0,o.rz||0),s=o.s||[1,1,1];const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(e),new T.Vector3(...s)).premultiply(this.m);this.l.push({q,c:new T.Color(c),m,f:o.flat||o.glow,g:o.glow,s})}
at(x,y,z,ry,f){const a=this.m;this.m=a.clone().multiply(new T.Matrix4().makeRotationY(ry||0).setPosition(x,y,z));f(this);this.m=a}
box(w,h,d,c,x,y,z,o){this.put(g('b'+[w,h,d],()=>new T.BoxGeometry(w,h,d)),c,x,y,z,o)}
flat(w,d,c,x,y,z,o){this.box(w,.04,d,c,x,y,z,{...o,flat:1})}
cyl(a,b,h,c,x,y,z,o){this.put(g('c'+[a,b,h],()=>new T.CylinderGeometry(a,b,h,12)),c,x,y,z,o)}
sph(r,c,x,y,z,o){this.put(g('s'+r,()=>new T.SphereGeometry(r,12,9)),c,x,y,z,o)}
roof(w,h,d,c,x,y,z,ry){this.put(g('r'+[w,h,d],()=>{const s=new T.Shape([new T.Vector2(-d/2,0),new T.Vector2(d/2,0),new T.Vector2(0,h)]),q=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});q.translate(0,-h/2,-w/2);q.rotateY(Math.PI/2);return q}),c,x,y+h/2,z,{ry})}
tube(p,r,c,x,y,z,o){this.put(g('t'+p+r,()=>{const q=new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),12,r,8);q.center();return q}),c,x,y,z,o)}
torus(R,r,c,x,y,z,o){this.put(g('o'+[R,r],()=>new T.TorusGeometry(R,r,8,24)),c,x,y,z,o)}
text(t,x,y,z,w,h,ry=0,bg='#fff6dc',fg='#1d1a16'){this.pl.push({t:()=>textur(t,bg,fg,w,h),x,y,z,w,h,ry,m:this.m.clone()})}
crest(x,y,z,s,ry=0,rx=0){this.pl.push({crest:1,x,y,z,w:s,h:s*1.18,ry,rx,m:this.m.clone()})}
mesh(crestTex){const G=new T.Group();
 const bake=(L,ink,mat)=>{if(!L.length)return;let n=0;L.forEach(p=>n+=p.q.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),K=ink?null:new Float32Array(n*3);let o=0;const v=new T.Vector3(),nm=new T.Matrix3(),mm=new T.Matrix4();
  for(const p of L){const a=p.q.attributes.position,b=p.q.attributes.normal,s=p.q.userData.s;mm.copy(p.m);if(ink)mm.multiply(new T.Matrix4().makeScale(1+INK/Math.max(.01,s.x*p.s[0]),1+INK/Math.max(.01,s.y*p.s[1]),1+INK/Math.max(.01,s.z*p.s[2])));nm.getNormalMatrix(p.m);
   for(let i=0;i<a.count;i++,o+=3){v.fromBufferAttribute(a,i).applyMatrix4(mm);P[o]=v.x;P[o+1]=v.y;P[o+2]=v.z;v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();N[o]=v.x;N[o+1]=v.y;N[o+2]=v.z;if(K){K[o]=p.c.r;K[o+1]=p.c.g;K[o+2]=p.c.b}}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N,3));if(K)q.setAttribute('color',new T.BufferAttribute(K,3));const m=new T.Mesh(q,mat);m.frustumCulled=true;G.add(m);return m};
 const a=bake(this.l.filter(p=>!p.g&&!p.f),0,MAT.toon),f=bake(this.l.filter(p=>p.f&&!p.g),0,MAT.toon);if(a)a.castShadow=a.receiveShadow=true;if(f)f.receiveShadow=true;
 bake(this.l.filter(p=>!p.f),1,MAT.ink);bake(this.l.filter(p=>p.g),0,MAT.glow);
 for(const p of this.pl){const m=new T.Mesh(new T.PlaneGeometry(p.w,p.h),new T.MeshBasicMaterial({map:p.crest?crestTex:p.t(),transparent:!!p.crest,alphaTest:p.crest?.3:0}));m.applyMatrix4(new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),new T.Quaternion().setFromEuler(new T.Euler(p.rx||0,p.ry,0,'YXZ')),new T.Vector3(1,1,1)).premultiply(p.m));m.userData.own=1;G.add(m)}
 return G}
// ---- Fertigteile ----
man(x,z,sh,kind='',ry=0,y=0){const sk=[0xf6c9a0,0xe0a878,0x9a6442,0xffd9b8][this.rnd()*4|0],ha=kind=='opa'?0xe8e8e8:[0x3a2618,0xd9a441,0x1c1c22,0xb5532a][this.rnd()*4|0],fat=kind=='opa'?.36:.29;
 this.at(x,y,z,ry,b=>{[-.13,.13].forEach(a=>b.cyl(.09,.09,.36,kind=='ply'?0xffffff:0x3b4a66,a,.18,0));b.cyl(.21,fat,.62,sh,0,.62,0);[-1,1].forEach(a=>b.cyl(.07,.07,.4,sh,a*.31,.68,0,{rz:a*.45}));b.sph(.34,sk,0,1.2,0);b.sph(.35,ha,0,1.28,-.08,{s:[1,.85,.95]});[-.11,.11].forEach(a=>b.sph(.045,0x1c1c22,a,1.22,.32,{flat:1}));
 if(kind=='cap'){b.cyl(.33,.35,.16,sh,0,1.5,0);b.box(.42,.05,.3,sh,0,1.44,.36)}if(kind=='koch'){b.cyl(.36,.28,.4,0xffffff,0,1.68,0)}if(kind=='opa'){b.cyl(.33,.37,.18,0x6a5a48,0,1.48,0);b.box(.44,.05,.3,0x6a5a48,0,1.42,.34)}
 if(kind=='fan'||kind=='opa'){b.cyl(.28,.3,.14,b.club.b,0,.95,0);b.box(.14,.42,.08,b.club.a,.12,.76,.28)}})}
stall(c,x,z,w=2.8,o={}){this.at(x,0,z,o.ry||0,b=>{b.box(w,1,1.5,o.wall||0xfff1cc,0,.5,0);b.box(w+.2,.14,1.7,0xc98742,0,1.05,0);[-1,1].forEach(a=>[-.65,.65].forEach(e=>b.cyl(.06,.06,1.3,0xc98742,a*(w/2-.1),1.7,e)));const n=Math.round(w/.55),q=(w+.3)/n;for(let i=0;i<n;i++)b.box(q,.12,2,i%2?0xfff8e8:c,-(w+.3)/2+q*(i+.5),2.4,0,{rx:.16})})}
haus(w,h,d,c,r,x,z,o={}){this.at(x,0,z,o.ry||0,b=>{b.box(w,h,d,c,0,h/2,0);if(o.flach)b.box(w+.3,.25,d+.3,r,0,h+.12,0);else b.roof(w+.5,o.rh||1.3,d+.6,r,0,h,0);const n=Math.max(1,Math.floor(w/1.25)),f=Math.max(1,Math.round(h/2.2));for(let j=0;j<f;j++)for(let i=0;i<n;i++){const X=(i-(n-1)/2)*w/n;if(!j&&i==(o.tuer??n>>1))b.box(.75,1.35,.1,o.tf||0x8a4a2a,X,.68,d/2+.03);else b.box(.65,.75,.08,o.glas||0xbfe6ee,X,j*2.2+1.35,d/2+.03);if(j||i)b.box(.08,.75,.65,o.glas||0xbfe6ee,w/2+.03,j*2.2+1.35,Math.max(-d/2+.6,Math.min(d/2-.6,-X*.6)))}})}
tisch(x,z,ry=0){this.at(x,0,z,ry,b=>{b.box(1.7,.1,.6,0xf0a030,0,.8,0);[-.65,.65].forEach(a=>b.box(.1,.8,.5,0x6a6a6a,a,.4,0));[-.6,.6].forEach(a=>b.box(1.7,.1,.28,0xf0a030,0,.45,a))})}
steh(x,z,c=0xffffff){this.cyl(.45,.45,.08,c,x,1,z);this.cyl(.06,.06,1,0x777777,x,.5,z);this.cyl(.3,.32,.06,0x555555,x,.04,z)}
schirm(x,z,c,h=2.4){this.cyl(.05,.05,h,0xf0e8d8,x,h/2,z);this.cyl(.06,1.25,.55,c,x,h,z);this.cyl(.05,.62,.3,0xfff8e8,x,h+.2,z)}
fahne(x,z,c,h=3.6){this.cyl(.06,.07,h,0xe8e8e8,x,h/2,z);this.box(1.1,.66,.05,c,x+.6,h-.4,z);this.box(1.12,.2,.06,this.club.b,x+.6,h-.4,z)}
lampe(x,z,h=2.8){this.cyl(.06,.09,h,0x3c4650,x,h/2,z);this.sph(.24,0xffe9a0,x,h+.1,z,{glow:1});this.cyl(.1,.3,.14,0x3c4650,x,h+.36,z)}
kette(x0,x1,y,z,wimpel){const n=9;[x0,x1].forEach(x=>this.cyl(.05,.05,y+.2,0xc98742,x,(y+.2)/2,z));for(let i=0;i<=n;i++){const f=i/n,X=x0+(x1-x0)*f,Y=y-.5*Math.sin(f*Math.PI);if(wimpel)this.box(.3,.34,.05,[this.club.a,0xfff8e8,0xf2b705][i%3],X,Y-.12,z,{rz:.78,s:[.8,.8,1]});else this.sph(.12,[0xffe27a,0xff9a7a,0x9fe8c0][i%3],X,Y,z,{glow:1})}}
topf(x,z,c=0xe86a8a){this.cyl(.34,.26,.45,0xb8653a,x,.22,z);this.sph(.36,0x5c8f3e,x,.6,z);[[-.18,.1],[.2,.05],[0,-.18]].forEach(p=>this.sph(.13,c,x+p[0],.86,z+p[1]))}
busch(x,z,w=1.4){this.box(w,.8,.6,0x5c8f3e,x,.4,z)}
baum(x,z,k=1,c){const l=c||[0x5c8f3e,0x7ca544,0x6b9a40][this.rnd()*3|0];this.at(x,0,z,this.rnd()*6,b=>{b.cyl(.16*k,.22*k,1.1*k,0xa8703a,0,.55*k,0);b.sph(.95*k,l,0,1.8*k,0);b.sph(.65*k,l,.6*k,1.5*k,.2*k);b.sph(.6*k,l,-.45*k,2.3*k,.1*k)})}
palme(x,z){for(let i=0;i<4;i++)this.cyl(.13,.17,.75,0xb98048,x+i*i*.03,.36+i*.7,z);for(let i=0;i<6;i++)this.box(1.4,.08,.4,0x5c9f3e,x+.3+Math.cos(i*1.05)*.6,2.95,z+Math.sin(i*1.05)*.6,{ry:-i*1.05,rz:-.35})}
auto(c,x,z,ry=0,o={}){this.at(x,0,z,ry,b=>{const L=o.l||2.2;b.box(1.15,.5,L,c,0,.5,0);b.box(1,.45,L*.55,0xcfeaf5,0,.95,-.1);b.box(1.02,.1,L*.5,c,0,1.2,-.1);[-.52,.52].forEach(a=>[-L*.32,L*.32].forEach(e=>b.cyl(.25,.25,.2,0x26262c,a,.26,e,{rz:Math.PI/2})));if(o.taxi)b.box(.5,.2,.2,0xfff6dc,0,1.35,-.1)})}
bus(c,x,z,ry=0){this.at(x,0,z,ry,b=>{b.box(1.7,1.9,5,c,0,1.3,0);[-1.7,-.6,.5,1.6].forEach(e=>[-.86,.86].forEach(a=>b.box(.06,.7,.85,0xcfeaf5,a,1.65,e)));b.box(1.4,.8,.08,0xcfeaf5,0,1.6,2.52);b.box(1.74,.25,5.04,b.club.b,0,.85,0);[-.8,.8].forEach(a=>[-1.6,1.6].forEach(e=>b.cyl(.4,.4,.25,0x26262c,a,.4,e,{rz:Math.PI/2})))})}
truck(c,x,z,txt,ry=0){this.at(x,0,z,ry,b=>{b.box(3,1.9,1.6,c,0,1.35,0);b.box(1,1.4,1.5,0xfff1cc,2,1.1,0);b.box(.08,.6,1.2,0xcfeaf5,2.52,1.4,0);b.box(1.9,.8,.08,0x3a3038,-.2,1.6,.81);b.box(2.1,.1,.8,b.club.a,-.2,2.15,1.1,{rx:.25});[-1,1.9].forEach(a=>[-.7,.7].forEach(e=>b.cyl(.36,.36,.25,0x26262c,a,.36,e,{rx:Math.PI/2})));b.text(txt,-.2,2.65,.6,2.4,.55)})}
wurst(x,y,z,k=1,c=0xb5522b,o={}){this.tube([[-.9,.2,0],[-.45,-.1,0],[.45,-.1,0],[.9,.2,0]],.24,c,x,y,z,{s:[k,k,k],...o})}
krug(x,y,z,k=1,c=0xf5b52a){this.cyl(.36*k,.33*k,.8*k,c,x,y,z);this.cyl(.42*k,.4*k,.22*k,0xffffff,x,y+.48*k,z);this.box(.14*k,.48*k,.3*k,c,x+.46*k,y,z)}
ball(x,y,z,r){this.sph(r,0xffffff,x,y,z);[[0,0,1],[1,0,0],[0,1,0],[-1,0,0],[.6,.6,.6],[-.6,.5,.6],[.55,-.55,.65],[-.55,-.6,.6]].forEach(p=>{const n=Math.hypot(...p);this.sph(r*.3,0x1d1a16,x+p[0]/n*r*.78,y+p[1]/n*r*.78,z+p[2]/n*r*.78,{flat:1})})}
pokal(x,y,z,k=1,c=0xf2b705){this.box(.7*k,.4*k,.7*k,0x5b3218,x,y+.2*k,z);this.cyl(.1*k,.2*k,.5*k,c,x,y+.65*k,z);this.cyl(.5*k,.2*k,.8*k,c,x,y+1.25*k,z);[-1,1].forEach(a=>this.torus(.26*k,.06*k,c,x+a*.52*k,y+1.3*k,z))}
statue(x,z,c=0xb0a890){this.box(1.2,.9,1.2,0xe8dcc0,x,.45,z);this.at(x,.9,z,0,b=>{b.cyl(.13,.13,.6,c,-.15,.3,0);b.cyl(.13,.13,.6,c,.3,.45,.15,{rx:-.9,rz:.3});b.cyl(.3,.24,.9,c,0,1,0);b.sph(.34,c,0,1.75,0);[-1,1].forEach(a=>b.cyl(.09,.09,.8,c,a*.5,1.4,0,{rz:-a*.8}));b.sph(.26,c,.45,.4,.7)})}
}
const tx0=()=>{for(const k in tx)delete tx[k]};
return{Bk,MAT,tx0}})();
