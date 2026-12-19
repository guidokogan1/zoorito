import test from 'node:test';
import assert from 'node:assert/strict';
import {IDEALS,assessWelfare,largestPatch,runwayOf,idealUnit} from '../look-test/welfare.js';
import {minAreaM2} from '../look-test/animal-catalog.js';
import {TILE_M,TILE_M2} from '../look-test/scale.js';

const horse=(w,h,options={})=>assessWelfare({
 key:'caballo',e:{c0:0,r0:0,w,h},need:minAreaM2('caballo',2),critical:options.critical||[],
 comfort:[{ok:options.comfort!==false,text:'Pasto 60%'}],
 tile:()=> 'pasto',blocked:(c,r)=>!!options.blocked?.has(c+','+r),trees:0,toys:0
});

test('dos caballos necesitan 150 m² y lo cómodo es una vez y media',()=>{
 assert.equal(minAreaM2('caballo',2),150);
 assert.equal(horse(7,8).stages[1][0].target,225);
 assert.match(horse(7,8).stages[1][0].text,/224\/225 m²/);
});

test('bienestar básico gana con 6 y un corral apenas por debajo de lo cómodo vale 7',()=>{
 assert.equal(horse(7,8,{comfort:false}).score,6);
 assert.equal(horse(7,8).score,7);
 assert.equal(horse(8,8).score,8);
 assert.equal(horse(7,8,{critical:[{txt:'Sin agua'}]}).score,4);
});

test('el 10 del caballo exige largo y ancho, no solo superficie',()=>{
 assert.equal(horse(16,16).score,8);
 assert.equal(horse(30,2).score,9);
 assert.equal(horse(42,2).score,9);
 assert.equal(horse(42,3).score,10);
 assert.ok(horse(30,2).next.some(goal=>/\/84 m$/.test(goal.text)));
});

test('un obstáculo que corta los dos carriles impide galopar',()=>{
 const blocked=new Set(['21,0','21,1','21,2']);
 assert.equal(runwayOf({c0:0,r0:0,w:42,h:2},()=> 'pasto',(c,r)=>blocked.has(c+','+r)).value,21);
 assert.equal(horse(42,3,{blocked}).score,8);
});

test('la laguna requiere agua conectada y las metas están en unidades reales',()=>{
 const e={c0:0,r0:0,w:4,h:3},tiles=new Set(['0,0','1,0','0,1','1,1','3,2']);
 assert.equal(largestPatch(e,'agua',(c,r)=>tiles.has(c+','+r)?'agua':'pasto'),4);
 assert.equal(Object.keys(IDEALS).length,22);
 for(const [species,goal] of Object.entries(IDEALS))assert.ok(goal.ten>goal.nine&&goal.extra[1]>0,species);
 assert.equal(idealUnit('agua'),TILE_M2);
 assert.equal(idealUnit('run'),TILE_M);
 assert.equal(idealUnit('trees'),1);
});

test('el desafío del panda admite un hábitat excepcional construible',()=>{
 const score=assessWelfare({key:'panda',e:{c0:0,r0:0,w:11,h:10},need:minAreaM2('panda',1),critical:[],comfort:[{ok:true,text:'Pasto y cobertura'}],tile:()=> 'pasto',blocked:()=>false,trees:4,toys:0});
 assert.equal(score.score,10);
});

test('el hipopótamo necesita orillas libres alrededor de la laguna',()=>{
 const e={c0:0,r0:0,w:15,h:14},tile=(c,r)=>c>=2&&c<=13&&r>=2&&r<=11?'agua':'pasto';
 const habitat=blocked=>assessWelfare({key:'hipopotamo',e,need:minAreaM2('hipopotamo',2),critical:[],comfort:[{ok:true,text:'Agua y pasto'}],tile,blocked,trees:0,toys:0});
 assert.equal(habitat(()=>false).score,10);
 assert.equal(habitat((c,r)=>tile(c,r)==='pasto'&&r!==0).score,9);
});

test('los gigantes usan la mitad del mínimo real y el resto el valor publicado',()=>{
 assert.equal(minAreaM2('elefante',2),1000);
 assert.equal(minAreaM2('elefante',5),1250);
 assert.equal(minAreaM2('oso',1),750);
 assert.equal(minAreaM2('jirafa',4),500);
 assert.equal(minAreaM2('rinoceronte',3),575);
 assert.equal(minAreaM2('tigre',1),200);
 assert.equal(minAreaM2('leon',3),300);
 assert.equal(minAreaM2('mono',6),43);
});
