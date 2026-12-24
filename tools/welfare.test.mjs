import test from 'node:test';
import assert from 'node:assert/strict';
import {IDEALS,assessWelfare,largestPatch,runwayOf,idealUnit} from '../look-test/welfare.js';
import {minAreaM2,goodAreaM2,bestAreaM2,GROUP_MIN} from '../look-test/animal-catalog.js';
import {TILE_M,TILE_M2} from '../look-test/scale.js';

const horse=(w,h,options={})=>assessWelfare({
 key:'caballo',e:{c0:0,r0:0,w,h},need:minAreaM2('caballo',2),critical:options.critical||[],
 comfort:[{ok:options.comfort!==false,text:'Pasto 60%'}],
 tile:()=> 'pasto',blocked:(c,r)=>!!options.blocked?.has(c+','+r),trees:0,toys:0
});

test('dos caballos necesitan 150 m² (5 cuadraditos) y lo cómodo es una vez y media',()=>{
 assert.equal(minAreaM2('caballo',2),150);
 assert.equal(horse(2,3).stages[1][0].target,225);
 assert.match(horse(2,3).stages[1][0].text,/6\/7\scuadraditos/);
});

test('bienestar básico gana con 6 y un corral apenas por debajo de lo cómodo vale 7',()=>{
 assert.equal(horse(2,3,{comfort:false}).score,6);
 assert.equal(horse(2,3).score,7);
 assert.equal(horse(3,3,{blocked:new Set(['1,1'])}).score,8);
 assert.equal(horse(2,3,{critical:[{txt:'Sin agua'}]}).score,4);
});

test('el 9 y el 10 del caballo piden pista larga además de superficie',()=>{
 assert.equal(horse(3,3).score,9);
 assert.ok(horse(3,3).next.some(goal=>/\/24 m$/.test(goal.text)));
 assert.equal(horse(2,4).score,9);
 assert.equal(horse(4,4).score,10);
 assert.equal(horse(5,2).score,10);
});

test('un obstáculo que corta los dos carriles impide galopar',()=>{
 const blocked=new Set(['3,0','3,1']);
 assert.equal(runwayOf({c0:0,r0:0,w:6,h:2},()=> 'pasto',(c,r)=>blocked.has(c+','+r)).value,3);
 assert.equal(horse(6,2).score,10);
 assert.equal(horse(6,2,{blocked}).score,9);
});

test('los hábitats ideales entran en el corral excepcional y no son triviales',()=>{
 for(const [species,goal] of Object.entries(IDEALS)){
  const n=GROUP_MIN[species]||1,good=goodAreaM2(species,n),best=bestAreaM2(species,n);
  if(['pasto','roca','tierra','arena','agua'].includes(goal.kind)){
   assert.ok(goal.ten<=best,species);
   assert.ok(goal.nine>=.15*good-TILE_M2,species);
  }
  if(goal.kind==='run'){
   assert.ok(goal.nine>Math.sqrt(good),species);
   assert.ok(goal.ten*2*TILE_M<=best,species);
  }
 }
});

test('la laguna requiere agua conectada y las metas están en unidades reales',()=>{
 const e={c0:0,r0:0,w:4,h:3},tiles=new Set(['0,0','1,0','0,1','1,1','3,2']);
 assert.equal(largestPatch(e,'agua',(c,r)=>tiles.has(c+','+r)?'agua':'pasto'),4);
 assert.equal(Object.keys(IDEALS).length,45);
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
