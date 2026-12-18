// La misma escala se usa en la ficha, la economía y los objetivos.
// Los umbrales son de juego: describen hábitats construibles, no estándares zoológicos.
export const IDEALS={
 caballo:{kind:'run',nine:10,ten:14,extra:['pasto',12],label:'pista libre para galopar'},
 burro:{kind:'pasto',nine:6,ten:11,extra:['tierra',4],label:'pradera continua'},
 alpaca:{kind:'roca',nine:5,ten:9,extra:['pasto',8],label:'loma rocosa continua'},
 ciervo:{kind:'pasto',nine:8,ten:14,extra:['trees',2],label:'claro de pasto continuo'},
 zorro:{kind:'trees',nine:2,ten:4,extra:['roca',5],label:'cobertura de árboles'},
 real:{kind:'pasto',nine:10,ten:16,extra:['trees',3],label:'claro amplio y continuo'},
 lobo:{kind:'run',nine:8,ten:12,extra:['roca',7],label:'recorrido libre para la manada'},
 vaca:{kind:'pasto',nine:8,ten:15,extra:['trees',2],label:'pastizal continuo'},
 oveja:{kind:'pasto',nine:8,ten:13,extra:['trees',2],label:'pastizal continuo'},
 cerdo:{kind:'tierra',nine:7,ten:13,extra:['mud',4],label:'suelo continuo para hozar'},
 cabra:{kind:'roca',nine:5,ten:10,extra:['pasto',6],label:'rocas continuas para explorar'},
 camello:{kind:'arena',nine:10,ten:18,extra:['trees',1],label:'extensión de arena'},
 cebra:{kind:'run',nine:9,ten:13,extra:['pasto',12],label:'recorrido libre para correr'},
 mono:{kind:'roca',nine:5,ten:10,extra:['toys',2],label:'zona rocosa para explorar'},
 oso:{kind:'agua',nine:3,ten:7,extra:['trees',3],label:'laguna continua'},
 jirafa:{kind:'trees',nine:2,ten:4,extra:['pasto',10],label:'árboles dentro del corral'},
 rinoceronte:{kind:'tierra',nine:9,ten:17,extra:['mud',5],label:'suelo continuo para revolcarse'},
 hipopotamo:{kind:'agua',nine:6,ten:12,extra:['shore',8],label:'laguna continua'},
 leon:{kind:'roca',nine:5,ten:10,extra:['trees',2],label:'zona rocosa de observación'},
 tigre:{kind:'agua',nine:4,ten:8,extra:['trees',3],label:'laguna continua'},
 elefante:{kind:'agua',nine:5,ten:10,extra:['mud',8],label:'laguna para bañarse'},
 panda:{kind:'trees',nine:2,ten:4,extra:['pasto',12],label:'árboles dentro del corral'}
};

const around=[[1,0],[-1,0],[0,1],[0,-1]];
const pos=(c,r)=>c+','+r;
export function largestPatchCells(e, kind, tile) {
  const seen = new Set();
  let best = [];
  for (let c = e.c0; c < e.c0 + e.w; c++) {
    for (let r = e.r0; r < e.r0 + e.h; r++) {
      if (seen.has(pos(c,r)) || tile(c,r) !== kind) continue;
      const cells = [[c,r]];
      seen.add(pos(c,r));
      for (let i = 0; i < cells.length; i++) {
        for (const [dc,dr] of around) {
          const x = cells[i][0] + dc, y = cells[i][1] + dr;
          if (x < e.c0 || x >= e.c0 + e.w || y < e.r0 || y >= e.r0 + e.h) continue;
          if (seen.has(pos(x,y)) || tile(x,y) !== kind) continue;
          seen.add(pos(x,y));
          cells.push([x,y]);
        }
      }
      if (cells.length > best.length) best = cells;
    }
  }
  return best;
}
export const largestPatch = (e, kind, tile) => largestPatchCells(e, kind, tile).length;

// Cuenta dos carriles paralelos y libres; un corral grande pero cuadrado no equivale a una pista larga.
export function runwayOf(e,tile,blocked){let best={value:0,ends:null};const clear=(c,r)=>tile(c,r)!=='agua'&&!blocked(c,r);for(const vertical of [false,true]){const lanes=vertical?e.w:e.h,long=vertical?e.h:e.w;for(let lane=0;lane<lanes-1;lane++){let start=0;for(let i=0;i<=long;i++){const ok=i<long&&(vertical?clear(e.c0+lane,e.r0+i)&&clear(e.c0+lane+1,e.r0+i):clear(e.c0+i,e.r0+lane)&&clear(e.c0+i,e.r0+lane+1));if(ok)continue;const len=i-start;if(len>best.value){const a=vertical?[e.c0+lane+.5,e.r0+start]:[e.c0+start,e.r0+lane+.5],b=vertical?[e.c0+lane+.5,e.r0+i-1]:[e.c0+i-1,e.r0+lane+.5];best={value:len,ends:[a,b]};}start=i+1;}}}return best;}

export function assessWelfare({key,e,need,critical,comfort,tile,blocked,trees,toys}){const cfg=IDEALS[key];if(!cfg)throw new Error('Falta hábitat ideal: '+key);const patch={};const edge=kind=>{let n=0;for(let c=e.c0;c<e.c0+e.w;c++)for(let r=e.r0;r<e.r0+e.h;r++){const t=tile(c,r);if(t==='agua'||blocked(c,r)||(kind==='mud'&&t!=='tierra'))continue;if(around.some(([dc,dr])=>{const x=c+dc,y=r+dr;return x>=e.c0&&x<e.c0+e.w&&y>=e.r0&&y<e.r0+e.h&&tile(x,y)==='agua';}))n++;}return n;};const metric=kind=>{if(kind==='run')return runwayOf(e,tile,blocked).value;if(kind==='trees')return trees;if(kind==='toys')return toys;if(kind==='shore'||kind==='mud')return edge(kind);return patch[kind]??(patch[kind]=largestPatch(e,kind,tile));};const unit=kind=>kind==='run'?'casillas de largo, con dos carriles libres':kind==='trees'?'árboles dentro del corral':kind==='toys'?'juguetes':kind==='shore'?'casillas de orilla junto al agua':kind==='mud'?'casillas de tierra junto al agua':`casillas conectadas de ${kind}`;const goal=(label,value,target)=>({label,value,target,ok:value>=target,text:`${label}: ${value}/${target}`});
 const stages=[
  comfort,
  [goal('Espacio cómodo',e.w*e.h,Math.ceil(need*1.5))],
  [goal(cfg.label+' ('+unit(cfg.kind)+')',metric(cfg.kind),cfg.nine)],
  [goal('Espacio excepcional',e.w*e.h,Math.ceil(need*2)),goal(cfg.label+' ('+unit(cfg.kind)+')',metric(cfg.kind),cfg.ten),goal('Además, '+unit(cfg.extra[0]),metric(cfg.extra[0]),cfg.extra[1])]
 ];
 if(critical.length)return {score:Math.max(0,6-2*critical.length),stages,next:critical.map(p=>({label:p.txt,ok:false,text:p.txt})),runway:null};
 let score=6;for(const stage of stages){if(stage.every(g=>g.ok))score++;else break;}
 return {score,stages,next:score===10?[]:stages[score-6].filter(g=>!g.ok),runway:cfg.kind==='run'&&score>=9?runwayOf(e,tile,blocked):null};
}
