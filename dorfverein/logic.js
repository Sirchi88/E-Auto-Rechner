// Spielregeln ohne Darstellung, dadurch einzeln testbar.
const L=(D=>{
const ST=['wurst','trib','kasse','park','bier','rasen','heim','shop'];
// typ: cap = Durchlass für Fans, val = Ausgaben pro Fan, str = Teamstärke; ab = Liga, ab der gebaut werden darf
const DEF={wurst:{n:'Bratwurst',t:'val',c:12,v:1,ab:0},trib:{n:'Tribüne',t:'cap',c:22,v:1.1,ab:0},kasse:{n:'Eingang',t:'cap',c:16,v:1.05,ab:0},park:{n:'Parkplatz',t:'cap',c:19,v:1,ab:0},bier:{n:'Getränke',t:'val',c:45,v:1.2,ab:0},rasen:{n:'Platz und Training',t:'str',c:40,v:1,ab:0},heim:{n:'Vereinsheim',t:'val',c:160,v:2,ab:1},shop:{n:'Fanshop',t:'val',c:420,v:3,ab:2}};
const KCOST=2.3,KCAP=1.32,KVAL=1.36,MAX=28;
const neu=()=>({v:1,name:'SV Hinterdorf',cr:{sh:0,pa:0,sy:0,a:'#d8432f',b:'#ffffff'},money:30,heart:30,lv:{wurst:1,trib:1,kasse:1,park:1,bier:0,rasen:0,heim:0,shop:0},st:{'0-0':1,'0-1':1,'0-2':1,'0-3':1,'0-4':1},train:0,lg:0,tab:null,rd:0,next:0,perks:[],trips:[],packs:1,ruhm:0,wins:0,plays:0,quest:0,ev:0,t:Date.now(),mute:false,best:0});
const pk=(G,k)=>G.perks.reduce((a,id)=>{const p=D.perks.find(p=>p.id===id);return p&&p.k===k?a*p.v:a},1);
const venue=G=>G.lg>>1;
const maxL=G=>Math.min(MAX,4*(venue(G)+1));
const cost=(G,i)=>Math.round(DEF[i].c*Math.pow(KCOST,G.lv[i])*pk(G,'cost'));
const cap=(G,i)=>10*DEF[i].v*Math.pow(KCAP,G.lv[i]-1);
const flow=G=>{const c=['trib','kasse','park'].map(i=>[i,cap(G,i)]).sort((a,b)=>a[1]-b[1]);return{fans:c[0][1],eng:c[0][0]}};
const spend=G=>['wurst','bier','heim','shop'].reduce((a,i)=>a+(G.lv[i]?DEF[i].v*Math.pow(KVAL,G.lv[i]-1):0),0);
const seiten=G=>D.sticker.filter((p,t)=>p.every((_,i)=>G.st[t+'-'+i])).length; // volle Albumseiten: je +10 % Einnahmen
const income=G=>(1+.1*seiten(G))*flow(G).fans*spend(G)*.1*pk(G,'inc')*(1+.5*G.ruhm);
const heartRate=G=>.10*Math.pow(1.32,venue(G))*(1+flow(G).fans/(40*Math.pow(3,venue(G))))*pk(G,'heart');
const base=(t,i)=>10*Math.pow(1.8,t)*(.88+i*.035+(i===7?.25:0));
const val=(G,id)=>{const[t,i]=id.split('-').map(Number);return base(t,i)*(1+.12*(Math.min(G.st[id],20)-1))};
const elf=G=>Object.keys(G.st).map(id=>[id,val(G,id)]).sort((a,b)=>b[1]-a[1]).slice(0,11);
const team=G=>Math.round(elf(G).reduce((a,e)=>a+e[1],0)*Math.pow(1.045,G.lv.rasen)*(1+.04*G.train)*pk(G,'str'));
const packCost=G=>Math.round(24*Math.pow(1.42,venue(G))*pk(G,'pack'));
const trainCost=G=>Math.round(18*Math.pow(1.17,G.train));
const oppBase=l=>45*Math.pow(1.78,l);
function pack(G,r=Math.random){const v=venue(G),out=[];for(let k=0;k<3;k++){const x=r(),t=x<.66?v:x<.9?Math.max(0,v-1):Math.min(6,v+1);const i=r()<.07?7:Math.floor(r()*7),id=t+'-'+i,neu=!G.st[id];G.st[id]=(G.st[id]||0)+1;out.push({id,neu,n:G.st[id]})}return out}
function season(G,r=Math.random){G.rd=0;const o=D.gegner[venue(G)].map((n,i)=>({n,s:oppBase(G.lg)*(.78+i*.055+r()*.05),p:0,g:0}));G.tab=[{me:1,p:0,g:0},...o]}
function goals(m,r){let k=0,p=Math.exp(-m),q=1;do{k++;q*=r()}while(q>p);return Math.min(9,k-1)}
const xg=(a,b)=>[Math.min(5,1.45*Math.pow(a/b,1.35)),Math.min(5,1.35*Math.pow(b/a,1.35))];
const pairs=rd=>{const a=[1,2,3,4,5,6,7],n=7,rot=a.map((_,i)=>a[(i+rd)%n]),l=[0,...rot];return[0,1,2,3].map(i=>[l[i],l[7-i]])};
const opp=G=>G.tab[pairs(G.rd).find(p=>p[0]===0)[1]];
function play(G,bonus=1,r=Math.random){const o=opp(G),x=xg(team(G)*bonus,o.s);return[goals(x[0],r),goals(x[1],r)]}
function chance(G){const x=xg(team(G)*1.05,opp(G).s),p=m=>{const a=[Math.exp(-m)];for(let i=1;i<10;i++)a.push(a[i-1]*m/i);return a},A=p(x[0]),B=p(x[1]);let w=0,d=0;for(let i=0;i<10;i++)for(let j=0;j<10;j++){if(i>j)w+=A[i]*B[j];if(i===j)d+=A[i]*B[j]}return[w,d]}
function finish(G,a,b,r=Math.random){const put=(t,x,y)=>{t.g+=x-y;t.p+=x>y?3:x===y?1:0};
 for(const[i,j]of pairs(G.rd)){const A=G.tab[i],B=G.tab[j];if(i===0){put(A,a,b);put(B,b,a)}else{const x=xg(A.s,B.s),u=goals(x[0],r),w=goals(x[1],r);put(A,u,w);put(B,w,u)}}
 G.rd++;G.plays++;const w=a>b,d=a===b;if(w)G.wins++;
 const res={w,d,money:Math.round(income(G)*(w?45:d?25:15)+(w?20:8)),heart:Math.round((w?16:d?10:7)*Math.pow(1.35,venue(G))),pack:w&&G.wins%2===1?1:0,end:null};
 G.money+=res.money;G.heart+=res.heart;G.packs+=res.pack;
 if(G.rd>=7){const pl=rank(G).findIndex(t=>t.me)+1;res.end={pl,up:pl<=2&&G.lg<13,champ:G.lg===13&&pl===1};G.packs+=pl<=2?2:1;if(!res.end.up&&!res.end.champ)G.train+=2;if(res.end.up){G.lg++;G.best=Math.max(G.best,G.lg)}season(G,r)}
 return res}
const rank=G=>[...G.tab].sort((a,b)=>b.p-a.p||b.g-a.g||(a.me?-1:b.me?1:0));
const cool=G=>[8,15,25,40,60,80,110,140,170,200,240,270,300,300][G.lg]; // Sekunden bis zum nächsten Spieltag
const offMax=G=>8+2*G.perks.filter(p=>p==='dauer').length;
function buy(G,i){const c=cost(G,i);if(G.money<c||G.lv[i]>=maxL(G)||G.lg<DEF[i].ab)return false;G.money-=c;G.lv[i]++;return true}
function gain(G,s){const m=income(G)*s,h=heartRate(G)*s;G.money+=m;G.heart+=h;return[m,h]}
return{ST,DEF,MAX,neu,venue,maxL,cost,cap,flow,spend,income,heartRate,val,elf,team,packCost,trainCost,oppBase,pack,season,opp,play,chance,seiten,finish,rank,cool,offMax,buy,gain,xg,pk}
})(typeof DATA!=='undefined'?DATA:require('./data.js'));
if(typeof module!=='undefined')module.exports=L;
