import test from 'node:test';
import assert from 'node:assert/strict';
import {IDEALS,assessWelfare,largestPatch,runwayOf} from '../look-test/welfare.js';

const horse=(w,h,options={})=>assessWelfare({
 key:'caballo',e:{c0:0,r0:0,w,h},need:10,critical:options.critical||[],
 comfort:[{ok:options.comfort!==false,text:'Pasto 60%'}],
 tile:()=> 'pasto',blocked:(c,r)=>!!options.blocked?.has(c+','+r),trees:0,toys:0
});

test('bienestar básico gana con 6 y el corral cómodo actual vale 7',()=>{
 assert.equal(horse(4,3,{comfort:false}).score,6);
 assert.equal(horse(4,3).score,7);
 assert.equal(horse(4,3,{critical:[{txt:'Sin agua'}]}).score,4);
});

test('el 10 del caballo exige largo y ancho, no solo superficie',()=>{
 assert.equal(horse(5,3).score,8);
 assert.equal(horse(10,2).score,9);
 assert.equal(horse(14,2).score,10);
 assert.equal(horse(8,8).score,8);
 assert.match(horse(10,2).next[0].text,/14/);
});

test('un obstáculo que corta los dos carriles impide galopar',()=>{
 const blocked=new Set(['7,0','7,1']);
 assert.equal(runwayOf({c0:0,r0:0,w:14,h:2},()=> 'pasto',(c,r)=>blocked.has(c+','+r)).value,7);
 assert.equal(horse(14,2,{blocked}).score,8);
});

test('la laguna requiere agua conectada',()=>{
 const e={c0:0,r0:0,w:4,h:3},tiles=new Set(['0,0','1,0','0,1','1,1','3,2']);
 assert.equal(largestPatch(e,'agua',(c,r)=>tiles.has(c+','+r)?'agua':'pasto'),4);
 assert.equal(Object.keys(IDEALS).length,22);
 for(const [species,goal] of Object.entries(IDEALS))assert.ok(goal.ten>goal.nine&&goal.extra[1]>0,species);
});

test('el desafío del panda admite un hábitat excepcional construible',()=>{
 const score=assessWelfare({key:'panda',e:{c0:0,r0:0,w:4,h:4},need:7,critical:[],comfort:[{ok:true,text:'Pasto y cobertura'}],tile:()=> 'pasto',blocked:()=>false,trees:4,toys:0});
 assert.equal(score.score,10);
});

test('el hipopótamo necesita orillas libres alrededor de la laguna',()=>{
 const e={c0:0,r0:0,w:7,h:6},tile=(c,r)=>c>=2&&c<=4&&r>=1&&r<=4?'agua':'pasto';
 const habitat=blocked=>assessWelfare({key:'hipopotamo',e,need:20,critical:[],comfort:[{ok:true,text:'Agua y pasto'}],tile,blocked,trees:0,toys:0});
 assert.equal(habitat(()=>false).score,10);
 assert.equal(habitat((c,r)=>tile(c,r)==='pasto'&&r!==0).score,9);
});
