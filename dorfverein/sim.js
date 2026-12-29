// Tempo-Test: node sim.js. Ein Bot spielt mit typischen Tagespausen und meldet, wann er aufsteigt.
const L=require('./logic.js'),D=require('./data.js');let sd=+process.argv[2]||1;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const G=L.neu();L.season(G,r);let t=0,act=0,sess=0,ready=0,log=[[0,0]],lastLg=0,done=0;
const SESS=20*60; // 20 Minuten spielen
const gaps=[1,1.5,3,2,2,10.5].map(h=>h*3600);let gi=0;
while(t<14*86400&&!done){
 const dt=1;L.gain(G,dt);t++;act++;sess++;
 if(t%2==0){let best=null;for(const i of L.ST){if(G.lv[i]>=L.maxL(G)||G.lg<L.DEF[i].ab)continue;const c=L.cost(G,i),a=L.income(G);G.lv[i]++;let g=L.income(G)-a;G.lv[i]--;if(L.DEF[i].t==='cap'&&L.flow(G).eng===i)g=Math.max(g,a*.08);if(i==='rasen')g=a*.05;if(g<=0)continue;const s=g/c;if(!best||s>best[1])best=[i,s]}if(best)L.buy(G,best[0]);
  while(G.packs>0){G.packs--;L.pack(G,r)}if(G.heart>=L.trainCost(G)&&L.trainCost(G)<L.packCost(G)*.7){G.heart-=L.trainCost(G);G.train++}else if(G.heart>=L.packCost(G)){G.heart-=L.packCost(G);L.pack(G,r)}}
 if(t>=ready){const[a,b]=L.play(G,1.05,r);const e=L.finish(G,a,b,r);t+=22;act+=22;sess+=22;L.gain(G,22);ready=t+L.cool(G);if(e.end){if(G.lg>lastLg){lastLg=G.lg;G.perks.push(D.perks[Math.floor(r()*6)].id);log.push([G.lg+" "+L.team(G)+"/"+Math.round(L.oppBase(G.lg))+" lv"+Math.min(...Object.values(G.lv))+"-"+L.maxL(G),t,act])}if(e.end.champ){done=1;log.push(['Weltmeister',t,act])}}}
 if(sess>=(t<5400?5400:SESS)){sess=0;const g=gaps[gi++%gaps.length];L.gain(G,Math.min(g,L.offMax(G)*3600));t+=g}}
for(const[l,t,a]of log)console.log(String(l).padEnd(26),(t/3600).toFixed(2)+' h real',((a||0)/60).toFixed(0)+' min aktiv');console.log(G.lv,'Stärke',L.team(G),'Gegner',Math.round(L.oppBase(G.lg)),'Sticker',Object.keys(G.st).length,'train',G.train,'max',L.maxL(G));
