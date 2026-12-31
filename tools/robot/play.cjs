const {chromium}=require('playwright');const builds=require(process.env.PLAN==='b'?'./other-way.js':'./builds.js');
const list=process.argv[2].split(',').map(Number),MAXG=+(process.argv[3]||1500);
(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});
for(const n of list){const p=await b.newPage({viewport:{width:420,height:320}});const errs=[];
p.on('pageerror',e=>errs.push(e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push('C '+m.text().slice(0,200));});
await p.addInitScript(()=>{for(const m of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[m]=()=>{};const q={};for(let i=0;i<72;i++)q[i]=3;localStorage['zoorito-v5-prog']=JSON.stringify({seen:true,stars:q});});
try{
await p.goto(''+(process.env.HOST||'http://127.0.0.1:5420')+'/index.html?dev&calidad=minima',{waitUntil:'commit'});await p.waitForFunction(()=>window.__zoo&&getComputedStyle(document.getElementById('load')).display==='none',null,{timeout:90000,polling:200});
await p.evaluate(n=>__zoo.goLevel(n,true),n-1);await p.waitForTimeout(900);
for(const q of ['#mNext1','#mGo'])await p.evaluate(q=>{document.querySelector(q)?.click()},q),await p.waitForTimeout(250);
const key=await p.evaluate(()=>__zoo.level().key);
const built=await p.evaluate(async({spec})=>{
 const {SP,needM2,goodAreaM2,bestAreaM2}=await import('/animal-catalog.js');const care=await import('/content/care.js');const {TILE_M2,tilesFor}=await import('/scale.js');const {gives,barredAt}=await import('/fixed-cells.js');const {noisySides,sidesOf,STAND_REACH}=await import('/calm-rules.js');const STANDS=['puesto','bebidas','banos','paraguas'];
 const z=__zoo,S=()=>z.S(),P=z.play,log=[];let L=z.level();window.__say=[];window.__acts=0;
  const NEEDS={paint:a=>(['subir','bajar'].includes(a[4])?'h:':'p:')+a[4],obj:a=>'o:'+a[2],deco:a=>'d:'+a[2],path:()=>'camino',erase:()=>'borrar',pen:()=>'recinto',animal:a=>'a:'+a[1],grow:()=>'grow',resize:()=>'grow'};window.__refused={};
  for(const [name,tool] of Object.entries(NEEDS)){const real=P[name];P[name]=(...args)=>{const k=tool(args);if(z.canUse(k))return real(...args);__refused[k]=(__refused[k]||0)+1;return false;};}
 for(const name of ['paint','obj','deco','path','erase','pen','sell','animal','grow','resize','move','send','remove','buyLot']){const real=P[name];P[name]=(...args)=>{const done=real(...args);if(done)window.__acts++;return done;};}
 const penAt=id=>S().encs.findIndex(e=>e.id===id);
 for(const [from,k,to] of spec.send||[])if(!P.send(penAt(from),k,penAt(to)))log.push('no muda '+k);
 for(const id of spec.remove||[])if(!P.remove(penAt(id)))log.push('no quita el corral '+id);
 for(const leg of spec.lane||[])P.path(...leg);
 for(const [c,r] of spec.clear||[])if(!P.erase(c,r))log.push('no quita '+c+','+r);
 for(const [id,c0,r0,w,h] of spec.resize||[])if(!P.resize(S().encs.findIndex(e=>e.id===id),{c0,r0,w,h}))log.push('no cambia '+id);
 for(const [id,c0,r0] of spec.move||[])if(!P.move(S().encs.findIndex(e=>e.id===id),c0,r0))log.push('no mueve '+id);
 for(const [from,k,to] of spec.late||[])if(!P.send(penAt(from),k,penAt(to)))log.push('no muda '+k);for(const leg of spec.path||[])if(!P.path(...leg))log.push('sin camino '+leg);
 const has=t=>L.tools.includes(t);
 const raiseAll=e=>{for(let c=e.c0;c<e.c0+e.w;c++)for(let r=e.r0;r<e.r0+e.h;r++)if(!(S().hgt||{})[c+','+r]&&!P.paint(c,r,c,r,'subir'))log.push('no sube '+c+','+r);};
 for(const id of spec.lift||[]){(window.__raised=window.__raised||new Set()).add(id);raiseAll(S().encs.find(e=>e.id===id));}
 for(const [c,r,t] of spec.plant||[])if(!P.deco(c,r,t))log.push('no planta '+t+' '+c+','+r);for(const [c,r] of spec.pool||[])if(!P.paint(c,r,c,r,'agua'))log.push('no pinta agua '+c+','+r);for(const [c,r] of spec.hill||[])if(!P.paint(c,r,c,r,'subir'))log.push('no sube '+c+','+r);
 for(const [c,r] of spec.undig||[])if(!P.erase(c,r))log.push('no tapa '+c+','+r);for(const [t,legs] of [['canal',spec.dig],['toldo',spec.awning]])for(const [c0,r0,c1=c0,r1=r0] of legs||[])for(let c=c0;c<=c1;c++)for(let r=r0;r<=r1;r++)if(!P.deco(c,r,t))log.push('no pone '+t+' '+c+','+r);
 for(const [c,r] of spec.ditch||[])if(!P.deco(c,r,'zanja'))log.push('no cava '+c+','+r);
 new MutationObserver(ms=>{for(const m of ms)for(const x of m.addedNodes){const t=(x.textContent||'').trim();if(t&&t.length<220&&x.nodeType===1&&!x.classList?.contains('plus')&&!x.classList?.contains('tag'))__say.push(t);}}).observe(document.body,{childList:true,subtree:false});
 for(let i=0;i<(spec.lots||0);i++){P.speed(0);const touch=(a,b)=>(a.r0===b.r0&&(a.c0+a.w===b.c0||b.c0+b.w===a.c0))||(a.c0===b.c0&&(a.r0+a.h===b.r0||b.r0+b.h===a.r0));const l=P.lots().filter(l=>l.state==='buy').sort((a,b)=>(b.last&&0)||(window.__l0?touch(window.__l0,b)-touch(window.__l0,a):0)||a.cost-b.cost);window.__l0=l[0];let ok=false;if(l.length){z.lotSel(l[0].id);const own=S().money;z.buyLot();ok=S().money<own;}log.push('lote '+ok+' '+(l[0]?.cost));}
 P.closeLand?.();
 const free=(c,r)=>!barredAt(L,c,r)&&!(S().deco||[]).some(d=>d.c===c&&d.r===r)&&!S().objs.some(o=>o.c===c&&o.r===r);
 const paved=(c,r)=>!!S().paths[c+','+r],stand=(c,r)=>(S().deco||[]).some(d=>d.c===c&&d.r===r&&STANDS.includes(d.t)),noise={paved,stand};const calmPens=()=>S().encs.filter(e=>S().anims.some(a=>a.enc===e.id&&SP[a.sp].calm));
 const nearCalm=(c,r)=>calmPens().some(e=>c>=e.c0-STAND_REACH&&c<e.c0+e.w+STAND_REACH&&r>=e.r0-STAND_REACH&&r<e.r0+e.h+STAND_REACH);
 const reaches=gone=>{const at=k=>S().paths[k]&&!gone.has(k),seen=new Set([L.W/2-1,L.W/2].map(c=>c+','+(L.H-1)).filter(at)),q=[...seen];while(q.length){const [c,r]=q.pop().split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(c+a)+','+(r+b);if(at(k)&&!seen.has(k)){seen.add(k);q.push(k);}}}return S().encs.filter(e=>S().anims.some(a=>a.enc===e.id)).every(e=>Object.values(sidesOf(e)).flat().some(([c,r,x,y])=>seen.has((c+x)+','+(r+y))));};
 const hush=()=>{if(!z.level().tools.includes('borrar'))return;for(const e of calmPens()){if(noisySides(e,noise).length<2)continue;for(const d of [...(S().deco||[])])if(STANDS.includes(d.t)&&d.c>=e.c0-STAND_REACH&&d.c<e.c0+e.w+STAND_REACH&&d.r>=e.r0-STAND_REACH&&d.r<e.r0+e.h+STAND_REACH)P.erase(d.c,d.r);const loud=noisySides(e,noise);if(loud.length<2)continue;const sides=sidesOf(e);const plans=[...loud,null].map(keep=>new Set(loud.filter(s=>s!==keep).flatMap(s=>sides[s]).map(([c,r,x,y])=>(c+x)+','+(r+y)).filter(k=>S().paths[k]))).filter(reaches).sort((a,b)=>a.size-b.size);if(!plans.length){log.push('no logra silencio en '+e.id);continue;}for(const k of plans[0])P.erase(...k.split(',').map(Number));}};
 const spot=(w,h,calm,shore)=>{let best=null;for(let c=-14;c<L.W+14;c++)for(let r=-14;r<L.H+14;r++){const q=z.penPlan(c,r,w,h);if(q.ok){const road=!L.gaze||Object.keys(S().paths).some(k=>{const [a,b]=k.split(',').map(Number);return Math.max(c-a,a-c-w+1,r-b,b-r-h+1)===1;});const v=(road?0:9e3)+(L.thaw?.ice.some(([a,b,x,y])=>c<a+x&&a<c+w&&r<b+y&&b<r+h)?8e3:0)+(calm?Math.max(0,noisySides({c0:c,r0:r,w,h},noise).length-1)*5e3:0)+q.cost+(q.remove?.length||0)*10+(shore?c*40:0)+Math.abs(c-L.W/2)*.01+Math.abs(r-L.H/2)*.01;if(!best||v<best.v)best={v,c,r};}}return best;};
 const mine=new Set((spec.pens||[]).map(q=>q.use).filter(Boolean));const auto=S().encs.filter(e=>!mine.has(e.id)&&z.groups().some((g,gi)=>g.mood!=='feliz')).map(e=>({use:e.id,animals:{}})).filter(q=>S().anims.some(a=>a.enc===q.use));
 const build=list=>{L=z.level();for(const sp of list){let e=sp.use&&S().encs.find(e=>e.id===sp.use);const had=e?S().anims.filter(a=>a.enc===e.id):[];const counts={};had.forEach(a=>counts[a.sp]=(counts[a.sp]||0)+1);for(const [k,v] of [...Object.entries(sp.animals),...Object.entries(sp.keep||{})])counts[k]=(counts[k]||0)+v;
  const sps=Object.entries(counts),water=care.waterNeed(counts),lake=!!sp.lake;
  const target=sp.comfy?sps.reduce((t,[k,v])=>t+(sp.best?bestAreaM2:goodAreaM2)(k,v),0):needM2(counts);
  const things=(lake?1:water)+sps.reduce((t,[k,v])=>t+Math.ceil(v/SP[k].food),0)+2+(sp.trees||0);
  if(!e&&sp.at){if(!P.pen(...sp.at)){log.push('no entra en '+sp.at);continue;}e=S().encs.at(-1);}if(!e){const tiles=Math.max(9,sp.tiles||tilesFor(target),things);const opts=[];for(let w=3;w<=12;w++){const h=Math.max(3,Math.ceil(tiles/w));if(h<=12)opts.push([w*h+Math.abs(w-h)*.1,w,h]);}opts.sort((a,b)=>a[0]-b[0]);let ok=false;for(const [,w,h] of opts){const s=spot(w,h,sps.some(([k])=>SP[k].calm),L.flood&&sps.some(([k])=>(SP[k].terr.agua||0)>=.3));if(s&&P.pen(s.c,s.r,w,h)){ok=true;break;}}if(!ok){log.push('SIN LUGAR '+JSON.stringify(sp.animals)+' '+tiles+' plata '+Math.round(S().money));continue;}e=S().encs.at(-1);}
  const i=S().encs.indexOf(e);
  for(const k of Object.keys(sp.keep||{})){const from=S().encs.findIndex(q=>q!==e&&S().anims.some(a=>a.enc===q.id&&a.sp===k));if(from<0||!P.send(from,k,i))log.push('no mudó '+k);}
  while(!sp.fixed&&e.w*e.h*TILE_M2<target||(sp.grow&&e.w*e.h<sp.grow)){if(!P.grow(i)){log.push('no agranda');break;}}
  const spare=()=>{let n=0;for(let c=e.c0;c<e.c0+e.w;c++)for(let r=e.r0;r<e.r0+e.h;r++)if(free(c,r)&&S().terr[c+','+r]!=='agua')n++;return n;};if(sp.use&&S().stage)while(spare()<5&&P.grow(i));
  const cells=[];for(let c=e.c0;c<e.c0+e.w;c++)for(let r=e.r0;r<e.r0+e.h;r++)cells.push([c,r]);
  const terr=(c,r)=>S().terr[c+','+r]||'tierra';
  const floor={};for(const k of Object.keys(counts))for(const [t,q] of sp.comfy?Object.entries(SP[k].terr):Object.entries(SP[k].terr).sort((a,b)=>b[1]-a[1]).slice(0,1).filter(([t])=>__zoo.level().tools.includes('p:'+t)))floor[t]=Math.max(floor[t]||0,q);Object.assign(floor,sp.paint||{});
  if(L.marsh||gives(L,e).water&&!sp.comfy&&!L.thaw)delete floor.agua;else if(lake&&!floor.agua)floor.agua=.1;const taken=new Set();
  const lim=L.limits&&L.limits.laguna!=null;
  for(const [t,q] of Object.entries(floor).sort((a,b)=>(b[0]==='agua')-(a[0]==='agua'))){let need=t==='agua'&&lim?1:Math.ceil(q*cells.length-1e-9);need-=cells.filter(([c,r])=>terr(c,r)===t).length;for(const [c,r] of cells){if(need<=0)break;if(t==='tierra'&&!has('p:tierra'))break;if(taken.has(c+','+r)||terr(c,r)===t||(t!=='tierra'&&!free(c,r))||(terr(c,r)==='agua')||(terr(c,r)!=='tierra'&&terr(c,r) in floor&&t!=='agua'&&cells.filter(([a,b])=>terr(a,b)===terr(c,r)).length<=Math.ceil(floor[terr(c,r)]*cells.length-1e-9)))continue;if(P.paint(c,r,c,r,t)){need--;taken.add(c+','+r);}else{log.push('no pinta '+t);break;}}if(need>0&&t!=='tierra')log.push('falta pintar '+t+' '+need);}
  for(let up=0,lap=0;up<(sp.steps||0)&&lap<3;lap++)for(const [c,r] of cells){if(up>=sp.steps)break;const top=()=>(S().hgt||{})[c+','+r]||0;while(terr(c,r)!=='agua'&&top()<3&&up<sp.steps){if(!P.paint(c,r,c,r,'subir')){log.push('no sube '+c+','+r);break;}up++;}}
  if(sp.tower){const top=cells.find(([c,r])=>free(c,r)&&terr(c,r)!=='agua');for(let up=0;up<3;up++)if(!top||!P.paint(top[0],top[1],top[0],top[1],'subir'))log.push('no levanta la torre');}
  const put=(kind,t,n)=>{for(let k=0;k<n;k++){let ok=false;for(const [c,r] of [...cells].reverse()){if(!free(c,r)||terr(c,r)==='agua')continue;ok=kind==='o'?P.obj(c,r,t):P.deco(c,r,t);if(ok)break;break;}if(!ok)log.push('no puso '+t+' $'+Math.round(S().money));}};
  for(const [k,v] of Object.entries(sp.animals))for(let j=0;j<v;j++)if(!P.animal(i,k))log.push('no compra '+k+' $'+Math.round(S().money));
  if(sp.raise)(window.__raised=window.__raised||new Set()).add(e.id);
  if(window.__raised?.has(e.id))raiseAll(e);
  const cnt=t=>S().objs.filter(o=>o.t===t&&o.c>=e.c0&&o.c<e.c0+e.w&&o.r>=e.r0&&o.r<e.r0+e.h).length;
  const near=gives(L,e),hasWater=!!L.marsh&&sps.every(([k])=>(SP[k].terr.agua||0)>=.3)||!!near.water||cells.some(([c,r])=>terr(c,r)==='agua');
  if(!hasWater)put('o','agua',water-cnt('agua'));put('o','comida',sps.reduce((t,[k,v])=>t+Math.ceil(v/SP[k].food),0)-cnt('comida'));
  if(L.wx==='calor'&&!near.shade)put('o','sombra',sps.reduce((t,[k,v])=>t+(SP[k].heat?Math.ceil(v/SP[k].heat):0),0)-cnt('sombra'));
  if(sps.some(([k])=>SP[k].toy)&&has('o:juguete'))put('o','juguete',1-cnt('juguete'));
  put('d','arbol',sp.trees||0);if(sps.some(([k])=>SP[k].browse)&&!sp.trees)put('d','arbol',1);
  if(sp.comfy&&!sp.trees&&sps.some(([k])=>SP[k].shy))put('d','arbusto',1);
 }
 hush();};build([...auto,...(spec.pens||[])]);
 for(const [c,r,t] of spec.things||[])if(!P.obj(c,r,t))log.push('no pone '+t);
 for(const [c0,r0,c1,r1] of spec.turf||[])P.paint(c0,r0,c1,r1,'pasto');for(const [c,r] of spec.mound||[])if(!P.paint(c,r,c,r,'subir'))log.push('no sube '+c+','+r);
 for(const [c0,r0,c1=c0,r1=r0] of spec.deepen||[])for(let c=c0;c<=c1;c++)for(let r=r0;r<=r1;r++)if(!P.deco(c,r,'canal'))log.push('no cava '+c+','+r);
 window.__clearShore=()=>{const i=S().encs.findIndex(e=>e.c0<6&&!(window.__raised||new Set()).has(e.id));for(let c=L.W-4;i>=0&&c>5;c--)for(let r=0;r<L.H-2;r++)if(P.move(i,c,r))return;};
 window.__bell=spec.bell||0;window.__relift=()=>{for(const id of window.__raised||[])raiseAll(S().encs.find(e=>e.id===id));log.length=0;};
 const fix=(min,all)=>S().encs.filter(e=>z.groups().some(g=>g.pen===e.id&&(g.mood!=='feliz'||all&&g.score<min))).map(e=>({use:e.id,animals:{},comfy:!!all,best:!!all}));
 const roomy=await Promise.all([import('/animal-catalog.js'),import('/scale.js')]).then(([cat,scale])=>({tiles:(k,n)=>scale.tilesFor(cat.minAreaM2(k,n))}));
 window.__part=part=>{L=z.level();if(part.out){S().encs.forEach((e,i)=>{while(P.sell(i,part.out));});}
  if(part.wants)for(const [k,n] of Object.entries(part.wants)){const shared=L.marsh&&(SP[k].terr.agua||0)>=.3&&S().encs.find(e=>S().anims.some(a=>a.enc===e.id&&a.sp!==k&&SP[a.sp].hab===SP[k].hab&&(SP[a.sp].terr.agua||0)>=.3));const empty=shared||S().encs.find(e=>!S().anims.some(a=>a.enc===e.id)&&(!L.swim||e.w*e.h>=roomy.tiles(k,n)));const home=S().encs.find(e=>S().anims.some(a=>a.enc===e.id&&a.sp===k));const lack=n-S().anims.filter(a=>a.sp===k).length;const lake=/laguna/.test(SP[k].d)||(SP[k].terr.agua||0)>0;if(lack>0)build([{...(home||empty?{use:(home||empty).id}:{}),animals:{[k]:lack},lake,trees:SP[k].shy?2:0}]);}
  build(fix(part.min||0,part.kind==='well'||part.kind==='goal'&&!!part.kinds).filter(q=>!part.kinds||S().anims.some(a=>a.enc===q.use&&part.kinds.includes(a.sp))));return log.splice(0);};
 if(S().lv===3){for(const leg of [[5,5,5,8],[5,5,9,5],[9,4,9,4]])P.path(...leg);}
 for(const role of spec.hire||[])P.hire(role);
 const N=L.night?await import('/night-rules.js'):null;const placeLamp=()=>{const P=Object.keys(S().paths).map(k=>k.split(',').map(Number));const dark=P.filter(([c,r])=>!N.isLit(c,r,N.lampsOf(S().deco)));if(!dark.length)return true;const spots=[];for(let c=-1;c<=L.W;c++)for(let r=-1;r<=L.H;r++)if(free(c,r))spots.push([dark.filter(([a,b])=>Math.hypot(a-c,b-r)<=N.LAMP_REACH).length,c,r]);spots.sort((a,b)=>b[0]-a[0]);return spots.slice(0,60).some(([v,c,r])=>v&&P.length&&z.play.deco(c,r,'farol'));};
 const placeOut=(t,n)=>{for(let k=0;k<n;k++){let ok=false;if(t==='farol'&&N){if(!placeLamp())log.push('sin farol');continue;}const byRoad=(c,r)=>t!=='zanahorias'||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>paved(c+a,r+b));for(let c=-1;c<=L.W&&!ok;c++)for(let r=-1;r<=L.H&&!ok;r++)if(free(c,r)&&byRoad(c,r)&&!(STANDS.includes(t)&&nearCalm(c,r))&&!S().encs.some(e=>c>=e.c0&&c<e.c0+e.w&&r>=e.r0&&r<e.r0+e.h))ok=P.deco(c,r,t);if(!ok)log.push('no puso afuera '+t+' $'+Math.round(S().money));}};
 for(const [t,n] of Object.entries(spec.deco||{}))placeOut(t,n);
 window.__out=placeOut;window.__later=spec.later;
 return {log,spent:Math.round(S().spent),money:Math.round(S().money),groups:z.groups().filter(g=>g.mood!=='feliz').map(g=>g.k+':'+g.P.join('/')),goals:L.goals.map(g=>[g.t.slice(0,40),!!g.budget])};
},{spec:(process.env.ALT&&eval('('+process.env.ALT+')'))||builds[key]||{}});
await p.evaluate(()=>{const z=__zoo,L=z.level(),P0=z.play;P0.speed(24);window.__t=setInterval(()=>{const S=z.S();S.objs.forEach(o=>{if(o.f!=null&&o.f<.5)o.f=1;});if(S.dung?.length)S.dung=[];S.anims.forEach(a=>{if(a.sick)a.sick=0;});
 const fee=L.goals.findIndex(g=>g.ticket);const own=L.goals.findIndex(g=>g.own);if(own>=0&&!S.got[own]&&S.price==null)z.play.price(8);if(fee>=0)z.play.price(S.got[fee]?null:L.goals[fee].ticket);
 if(window.__later&&S.money>4000){const wants=__later;window.__later=null;(window.__parts=window.__parts||{}).later={gt:Math.round(S.gt),log:__part({wants})};}
  if(L.flood&&!P0.rising()&&document.querySelector('.modal').style.display!=='grid'){const up=S.tide?.up,n=S.tide?.n||0,high=['dry','ditch','island','wharf'],blooms=z.stage?.()?.asks==='bloom',left=[...L.goals.filter((g,j)=>!S.got[j]&&!g.budget),...(z.stage?.()?[z.stage()]:[])],needs=left.some(g=>high.includes(g.asks))||n<1||!!L.swim&&S.anims.some(a=>a.sp===L.swim.sp&&S.encs.find(e=>e.id===a.enc).c0<L.swim.shore)||z.groups().some(g=>g.P.some(t=>/que el río|falta agua/.test(t)));if(up&&(blooms||n<__bell||!needs)||!up&&(blooms?Object.keys(S.bloom||{}).length<18:needs||n<__bell)){if(blooms&&window.__clearShore)__clearShore();P0.river();}}
 if((L.marsh?.rain||L.thaw)&&!P0.rising()&&document.querySelector('.modal').style.display!=='grid'){const up=!!S.tide?.up,n=S.tide?.n||0,left=[...L.goals.filter((g,j)=>!S.got[j]&&!g.budget),...(z.stage?.()?[z.stage()]:[])],asks=k=>left.some(g=>g.asks===k),ring=Math.max(1,...left.map(g=>g.ring||0)),wantUp=asks('dry')||asks('ice')||asks('both')&&!S.proof,wantDown=!wantUp&&(asks('calm')||asks('both')||z.groups().some(g=>/deshielo|inund|hizo agua/.test(g.P.join()))),since=window.__rung?S.gt-__rung:99;if(since>30&&(wantUp&&(!up||n<ring)||wantDown&&up||!wantUp&&!wantDown&&!up&&z.groups().some(g=>/tercio/.test(g.P.join())))){window.__rung=S.gt;P0.river();}}
 if((L.flood||L.marsh)&&S.money>300)__relift();
 const part=z.stage?.();const open=document.querySelector('.modal').style.display==='grid',go=open&&document.querySelector('#mStage,#cGo');if(go){go.click();return;}if(part&&!S.tell){const tag=S.stage+(part.kind==='crowd'||part.kind==='beauty'?'':'|'+Math.floor(S.gt/40));if(window.__tag!==tag){window.__tag=tag;(window.__parts=window.__parts||{})[S.stage+' '+part.t]={gt:Math.round(S.gt),log:__part(part).slice(0,4)};}}
 const cap=!S.stage&&L.goals.find(g=>g.budget);const room=Math.min(S.money-150,cap?(S.got[L.goals.indexOf(cap)]&&S.won?1e9:cap.budget-S.spent):1e9);
 const snap=part?part.snap:L.goals.find((g,j)=>g.snap&&!S.got[j])?.snap;if(snap&&z.groups().some(g=>g.k===snap&&g.mood==='feliz')){const hit=q=>document.querySelector(q)?.click();hit('#fotoB');hit('#pNear[aria-pressed="false"]');hit('#pShot');hit('.zu-dialog-actions button:not(#zDl)');hit('#pOut');}
 const asks=new Set([...L.goals.filter((g,j)=>!S.got[j]),...(part?[part]:[])].map(g=>g.asks)),calm=z.groups().every(g=>g.mood==='feliz');
 if(['strolling','met','loose'].some(a=>asks.has(a)))S.encs.forEach(e=>{for(const a of S.anims)if(a.enc===e.id&&!e.stroll?.[a.sp])e.stroll={...e.stroll,[a.sp]:1};});
 if(part?.asks==='feeding'){document.querySelector('#coachOpen')?.click();const go=document.querySelector('#coach button.zk-btn,.zu-coach button');if(/camino|^Hacer/.test(go?.textContent||''))go.click();}
 const hit=q=>document.querySelector(q)?.click();if(asks.has('hand')&&calm&&z.groups().length>=(L.goals.find(g=>g.asks==='hand')?.n||1)){if(!window.__onFoot){window.__onFoot=true;z.walk.open();}else if(!z.giving().on){const beat=window.__beat=((window.__beat||0)+1)%6;if(beat===1)hit('#pNext');if(beat===4&&!document.querySelector('#pFeed').hidden)hit('#pFeed');}}else if(window.__onFoot){window.__onFoot=false;hit('#pOut');}
 const i=L.goals.findIndex((g,j)=>!S.got[j]&&(['beauty','crowd'].includes(g.asks)||/contenta|contentos/.test(g.t)));
 if(i>=0||part&&['beauty','crowd'].includes(part.asks)){const T=[...(z.canUse('d:tacho')?['tacho']:[]),...L.tools.filter(t=>t.startsWith('d:')).map(t=>t.slice(2))];const cost={tacho:40,puesto:200,bebidas:180,banos:250,arbol:40,arbusto:20,flores:20,banco:30,fuente:300};const n=t=>(S.deco||[]).filter(d=>d.t===t).length;const pick=['tacho','flores','arbol','arbusto','banco','fuente','puesto','bebidas','banos'].filter(t=>T.includes(t)&&cost[t]<=room&&n(t)<(['tacho','puesto','bebidas','banos'].includes(t)?1:12)).sort((a,b)=>n(a)-n(b))[0];if(pick)__out(pick,1);}
 window.__seen=window.__seen||{};z.peeps().filter(q=>q.neg).forEach(q=>{__seen[q.t]=(__seen[q.t]||0)+1;});const co=document.querySelector('#coach,.zu-coach');if(co&&co.offsetParent){const t=co.innerText.trim();if(t&&!/^Para ganar|Tres estrellas/.test(t))(window.__coach=window.__coach||{})[t]=(__coach[t]||0)+1;}
 window.__at=window.__at||{};S.got.forEach((g,j)=>{if(g&&__at[j]==null)__at[j]=Math.round(S.gt);});if(S.stage&&!window.__first)window.__first={gt:Math.round(S.gt),spent:Math.round(S.settled??S.spent),money:Math.round(S.money),rate:z.rates().in,acts:__acts};
},500);});
const t0=Date.now();let st;do{await p.waitForTimeout(1500);st=await p.evaluate(()=>{const S=__zoo.S();document.querySelector('#mKeep')?.click();return {gt:Math.round(S.gt),got:S.got,failed:S.failed||null,won:S.won};});}while(!(st.won&&st.got.every(Boolean))&&!st.failed&&st.gt<MAXG&&Date.now()-t0<+(process.env.WALL||240000));
await p.waitForTimeout(1200);
const end=await p.evaluate(()=>{const S=__zoo.S(),L=__zoo.level();return {peak:S.peak,bel:document.getElementById('bel').textContent,sc:__zoo.groups().map(g=>g.k+g.cnt+':'+g.score).join(' '),at:window.__at,first:window.__first,acts:window.__acts,stars:S.got.filter(Boolean).length,rate:__zoo.rates().in,money:Math.round(S.money),spent:Math.round(S.spent),earned:Math.round(S.earned),prog:L.goals.map((g,i)=>S.got[i]?'ok':(g.t.slice(0,45)+' -> '+(g.budget?S.spent+'/'+g.budget:g.prog?g.prog(S):''))),sad:__zoo.groups().filter(g=>g.mood!=='feliz').map(g=>g.k+g.cnt+':'+g.P.join('/')),seen:window.__seen,coach:window.__coach,say:[...new Set(window.__say)].slice(0,30)};});
console.log(JSON.stringify({n,key,ok:st.won&&st.got.every(Boolean),parts:await p.evaluate(()=>window.__parts||{}),at:await p.evaluate(()=>__zoo.stage()?.prog(__zoo.S())),failed:st.failed,gt:st.gt,built,end,refused:await p.evaluate(()=>window.__refused||{}),errs:[...new Set(errs)]}));
}catch(e){console.log(JSON.stringify({n,crash:e.message.slice(0,300),errs}));}
await p.close();}
await b.close();})();
