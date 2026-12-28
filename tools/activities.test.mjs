import assert from 'node:assert/strict';
import test from 'node:test';
import {activities,activityRoute} from '../look-test/activities.js';
import {IDEALS,largestPatchCells} from '../look-test/welfare.js';

test('las 22 especies llegan al recurso de su hábitat sin cruzar objetos', () => {
  assert.deepEqual(Object.keys(activities).sort(),Object.keys(IDEALS).sort());
  const e={c0:0,r0:0,w:16,h:6};
  const inside=(x,y)=>x>=0 && x<e.w && y>=0 && y<e.h;
  const item=(x,y)=>y===3 && x===4?'arbol':y===2 && x===6?'juguete':undefined;
  for(const [species,[feature]] of Object.entries(activities)) {
    const ground=(x,y)=>y===5?'agua':y===4?'tierra':IDEALS[species].kind==='agua'?'pasto':IDEALS[species].kind;
    if(feature==='cima') continue;
    const passable=(x,y)=>!item(x,y) && (feature==='agua'||ground(x,y)!=='agua');
    const route=activityRoute({species,start:[0,0],inside,ground,item,passable,
      runway:{ends:[[0,.5],[15,.5]]},random:()=>.47,
      patch:new Set(largestPatchCells(e,IDEALS[species].kind,ground).map(String))});
    assert.ok(route,species);
    const last=route.path.at(-1) || [0,0];
    for(const [x,y] of route.path) assert.ok(inside(x,y) && passable(x,y),species);
    if(feature==='pista') assert.deepEqual(route.sprint,[15,.5]);
    else if(feature==='árbol'||feature==='claro') assert.equal(item(...route.face),'arbol');
    else if(feature==='juguete') assert.equal(item(...route.face),'juguete');
    else if(feature==='barro') {
      assert.equal(ground(...last),'tierra');
      assert.equal(ground(...route.face),'agua');
    } else assert.equal(ground(...last),feature,species);
  }
});

test('un animal conserva su rutina si el acceso al juguete está cerrado', () => {
  const route=activityRoute({species:'mono',start:[0,0],inside:(x,y)=>x>=0&&x<5&&y>=0&&y<3,
    ground:()=>'roca',item:(x,y)=>x===4&&y===1?'juguete':undefined,passable:x=>x!==2});
  assert.equal(route,null);
});
