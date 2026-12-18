// Comprueba el resultado dentro del juego con un perfil aislado de Chrome.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

const base=process.argv[2]||'http://127.0.0.1:3000/';
const state=(objects,level='free')=>({lv:level,W:level==='free'?20:10,H:level==='free'?14:8,money:10000,spent:0,earned:0,wx:'sol',encs:[{id:1,c0:1,r0:1,w:level==='free'?14:4,h:level==='free'?4:3}],terr:Object.fromEntries(Array.from({length:level==='free'?56:0},(_,i)=>[(1+i%14)+','+(1+Math.floor(i/14)),'pasto'])),objs:objects,deco:[],paths:{},anims:[{id:11,sp:'caballo',enc:1},{id:12,sp:'caballo',enc:1}],nid:12,got:[false,false,false],won:false});

async function main(){const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});try{
 const open=async(save,level='free')=>{const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(({save,level})=>{localStorage.setItem('zoorito-v5-'+(level==='free'?'s-free-zoo-1':'s-0'),JSON.stringify(save));if(level==='free'){localStorage.setItem('zoorito-v5-free-slots',JSON.stringify([{id:'zoo-1',name:'Prueba'}]));localStorage.setItem('zoorito-v5-free-active',JSON.stringify('zoo-1'));}}, {save,level});await page.goto(new URL(level==='free'?'?free-test':'',base).href);await page.waitForSelector('.tag .score');assert.deepEqual(errors,[]);return {page,context};};
 const food=[{t:'comida',c:1,r:1},{t:'agua',c:2,r:1}];
 {const {page,context}=await open(state(food));assert.deepEqual(await page.locator('.tag .score').allTextContents(),['10','10']);await page.locator('.tag .score').first().evaluate(el=>el.parentElement.click());assert.match(await page.locator('#sheet').innerText(),/10\/10 · hábitat excepcional/);await page.locator('[data-guide="caballo"]').first().click();assert.match(await page.locator('.guide').innerText(),/14 casillas de largo/);await context.close();}
 {const {page,context}=await open(state([...food,{t:'juguete',c:8,r:2},{t:'juguete',c:8,r:3}]));assert.deepEqual(await page.locator('.tag .score').allTextContents(),['8','8']);await context.close();}
 {const {page,context}=await open(state([{t:'comida',c:1,r:1}],0),0);assert.deepEqual(await page.locator('.tag .score').allTextContents(),['4','4']);await context.close();}
 {const {page,context}=await open(state([{t:'comida',c:1,r:1},{t:'agua',c:2,r:1}],0),0);assert.deepEqual(await page.locator('.tag .score').allTextContents(),['6','6']);assert.match(await page.locator('#hap').innerText(),/6\.0\/10/);await page.locator('#goal').evaluate(el=>el.click());assert.ok(await page.locator('.gl li').first().evaluate(el=>el.classList.contains('done')));await context.close();}
 console.log('OK — 6/10 supera necesidades básicas; 10/10 y pista de caballos visibles en el juego');
}finally{await browser.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
