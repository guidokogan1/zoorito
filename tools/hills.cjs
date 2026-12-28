const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});const c=await b.newContext({...devices['iPhone 14 Pro'],deviceScaleFactor:1});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.addInitScript(()=>{const q={};for(let i=0;i<70;i++)q[i]=3;localStorage['zoorito-v5-prog']=JSON.stringify({seen:true,stars:q});localStorage['zoorito-v5-news']='2812r';});
await p.goto(process.argv[2]+'/index.html?dev&calidad=media');await p.waitForFunction(()=>window.__zoo&&getComputedStyle(document.getElementById('load')).display==='none',null,{timeout:60000});await p.evaluate(()=>__zoo.goLevel('free',true));await p.waitForTimeout(900);for(const q of ['#mNext1','#mGo'])await p.evaluate(q=>document.querySelector(q)?.click(),q),await p.waitForTimeout(250);
await p.evaluate(()=>{const z=__zoo;z.S().money=9e5;z.play.pen(6,4,6,6);for(let i=0;i<3;i++)z.play.paint(8,6,10,8,'subir');z.lookCell(9,7);z.refresh();});await p.waitForTimeout(1500);
let bien=0,mal=[];for(const [c0,r0] of [[9,7],[8,8],[10,6],[10,8]]){await p.evaluate(()=>{__zoo.setTool('o:agua')});await p.waitForTimeout(500);
const at=await p.evaluate(([c,r])=>{const z=__zoo;const [x,y]=z.screenOf(c,r);for(let dy=-140;dy<=10;dy+=2){const t=z.tileAt?.(x,y+dy);if(t&&t[0]===c&&t[1]===r)return [x,y+dy+4];}return null},[c0,r0]);
if(!at){console.log('sin punto');break;}
const n=await p.evaluate(()=>__zoo.S().objs.length);await p.touchscreen.tap(...at);await p.waitForTimeout(500);
if(await p.evaluate(()=>__zoo.S().objs.length)===n)await p.touchscreen.tap(...at);await p.waitForTimeout(500);const o=await p.evaluate(n=>{const o=__zoo.S().objs[n];return o&&[o.c,o.r]},n);if(o&&o[0]===c0&&o[1]===r0)bien++;else mal.push([c0,r0,'->',o]);}
await b.close();if(bien!==4){console.log('falla: sobre la loma, el toque cae en otro lado',JSON.stringify(mal));process.exit(1);}console.log('OK — tocar sobre una loma pone las cosas donde se ve');})();
