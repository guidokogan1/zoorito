const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');const SCENES=JSON.parse(fs.readFileSync(path.join(__dirname,'scenes.json'),'utf8'));const OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});const BASE=process.env.ZOO_URL||'http://127.0.0.1:5420/';
const only=process.argv[2]&&process.argv[2]!=='all'?process.argv[2]:'';const size=+(process.argv[3]||1024);const dsf=+(process.argv[4]||1);
(async()=>{const b=await chromium.launch();
for(const sc of SCENES){if(only&&sc.id!==only)continue;
const vw=sc.cover?Math.round(size*16/9):size,vh=size;
const ctx=await b.newContext({viewport:{width:Math.round(vw/dsf),height:Math.round(vh/dsf)},deviceScaleFactor:dsf});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',sc.id,e.message));
await p.goto(BASE+'index.html?dev&calidad=alta');await p.waitForTimeout(6000);
await p.evaluate(lv=>window.__zoo.goLevel(lv,true),sc.level);await p.waitForTimeout(2500);
const r=await p.evaluate(sc=>{const z=window.__zoo,S=z.S(),L=z.level();document.getElementById('mGo')?.click();S.money=1e8;
let seed=sc.seed||7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const made=[];
for(const pen of sc.pens){let ok=false;
 const cands=[];for(let r0=0;r0<=L.H-pen.h;r0++)for(let c0=0;c0<=L.W-pen.w;c0++){const pm=made.filter(Array.isArray);if(pm.some(m=>c0<m[0]+m[2]+1&&c0+pen.w+1>m[0]&&r0<m[1]+m[3]+1&&r0+pen.h+1>m[1]))continue;cands.push([c0,r0]);}if(sc.tight)for(let r0=0;r0<=L.H-pen.h;r0++)for(let c0=0;c0<=L.W-pen.w;c0++)cands.push([c0,r0]);const gx=L.W*(sc.fx||.5),gy=L.H*(sc.fy||.45);cands.sort((A,B)=>Math.hypot(A[0]+pen.w/2-gx,(A[1]+pen.h/2-gy)*1.3)-Math.hypot(B[0]+pen.w/2-gx,(B[1]+pen.h/2-gy)*1.3));
 if(pen.at)cands.unshift(pen.at);
 for(const [c0,r0] of cands){if(z.makeEnc(c0,r0,pen.w,pen.h)){ok=[c0,r0];break;}}
 if(!ok){made.push('nopen');continue;}
 const [c0,r0]=ok;const cells=[];for(let r=r0;r<r0+pen.h;r++)for(let c=c0;c<c0+pen.w;c++)cells.push([c,r]);
 for(const [c,r] of cells)z.paintAt(c,r,pen.floor||'pasto',true);
 if(pen.pond)for(const [dc,dr] of pen.pond)z.paintAt(c0+dc,r0+dr,'agua',true);
 const free=()=>cells.filter(([c,r])=>!S.objs.some(o=>o.c===c&&o.r===r)&&S.terr[c+','+r]!=='agua');
 for(const o of (pen.objs||['comida','agua'])){const f=free();const k=f[Math.floor(rnd()*f.length)];if(k)z.placeObj(k[0],k[1],o);}
 for(const sp of pen.sp)for(let i=0;i<(pen.n||2);i++){const f=cells[Math.floor(rnd()*cells.length)];z.addAnimal(f[0],f[1],sp);}
 made.push([c0,r0,pen.w,pen.h]);}
const decoTry=(t,n)=>{let put=0;for(let k=0;k<400&&put<n;k++){const c=Math.floor(rnd()*L.W),r=Math.floor(rnd()*L.H);if(made.some(m=>Array.isArray(m)&&c>=m[0]-1&&c<m[0]+m[2]+1&&r>=m[1]-1&&r<m[1]+m[3]+1))continue;try{if(z.placeDeco(c,r,t))put++;}catch(e){}}return put;};
const dec={};for(const [t,n] of Object.entries(sc.deco||{}))dec[t]=decoTry(t,n);
z.refresh();if(z.play?.speed)z.play.speed(3);
const pm=made.filter(Array.isArray);const ctr=pm.length?[pm.reduce((t,m)=>t+m[0]+m[2]/2,0)/pm.length,pm.reduce((t,m)=>t+m[1]+m[3]/2,0)/pm.length]:[L.W/2,L.H/2];window.__ctr=ctr;return {ctr,W:L.W,H:L.H,made,dec,anims:S.anims.length,money:S.money};},sc);
console.log(sc.id,JSON.stringify(r));
await p.waitForTimeout(sc.wait||25000);
await p.addStyleTag({content:'.photo,#photo,#toast,.zk-toast,#needs,#tags,.bub,.bubble{display:none!important}'});
await p.evaluate(sc=>{const z=window.__zoo,S=z.S();document.body.classList.add('photoing');
 if(sc.light&&sc.light!=='dia'){const b=document.getElementById('pMode');const order=['dia','tarde','noche'];for(let i=0;i<order.indexOf(sc.light);i++)b.click();}
 {const cc=sc.cam&&sc.cam.length===3?sc.cam:[window.__ctr[0]-.5+(sc.dx||0),window.__ctr[1]-.5+(sc.dy||0),sc.span||12];const [x,zz]=z.tw(cc[0],cc[1]);z.look(x,zz,cc[2]);}
 if(z.play?.speed)z.play.speed(1);},sc);
await p.waitForTimeout(2500);
await p.screenshot({path:path.join(OUT,sc.id+'.png')});await ctx.close();}
await b.close();})();
