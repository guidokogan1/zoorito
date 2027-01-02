import {TILE_M,TILE_M2,m2Of} from './scale.js';
import {strings} from './content/strings.js';
import {SP,GROUP_MIN,goodAreaM2,bestAreaM2} from './animal-catalog.js';
const AREA=strings.area;
// La misma escala se usa en la ficha, la economía y los objetivos.
// Los umbrales son de juego: describen hábitats construibles, no estándares zoológicos.
const HABITAT={
 caballo:['run','pista libre para galopar','pasto'],
 burro:['pasto','pradera continua','tierra'],
 alpaca:['roca','loma rocosa continua','pasto'],
 ciervo:['pasto','claro de pasto continuo','trees',2],
 zorro:['trees','cobertura de árboles','roca'],
 real:['pasto','claro amplio y continuo','trees',3],
 lobo:['run','recorrido libre para la manada','roca'],
 vaca:['pasto','pastizal continuo','trees',2],
 oveja:['pasto','pastizal continuo','trees',2],
 cerdo:['tierra','suelo continuo para hozar','mud'],
 cabra:['roca','rocas continuas para explorar','pasto'],
 camello:['arena','extensión de arena','trees',1],
 cebra:['run','recorrido libre para correr','pasto'],
 mono:['roca','zona rocosa para explorar','toys',2],
 oso:['pool','laguna continua','trees',3],
 jirafa:['trees','árboles dentro del corral','pasto'],
 rinoceronte:['tierra','suelo continuo para revolcarse','mud'],
 hipopotamo:['agua','laguna continua','shore'],
 leon:['roca','zona rocosa de observación','trees',2],
 tigre:['pool','laguna continua','trees',3],
 elefante:['pool','laguna para bañarse','mud'],
 panda:['trees','árboles dentro del corral','pasto'],
 guepardo:['run','recorrido largo para correr','pasto'],
 osopolar:['pool','laguna fría continua','roca'],
 bisonte:['pasto','pastizal continuo','trees',1],
 gacela:['run','pradera libre para correr','pasto'],
 nu:['run','pradera libre para la manada','pasto'],
 gorila:['trees','árboles dentro del corral','toys',2],
 carpincho:['agua','laguna continua','pasto'],
 tapir:['pool','laguna continua','trees',2],
 ciervopantano:['agua','laguna con orilla de pasto','pasto'],
 reno:['pasto','pastizal continuo','roca'],
 jaguar:['pool','laguna continua','trees',3],
 cocodrilo:['agua','laguna continua','shore'],
 tortuga:['pasto','pastizal continuo','arena'],
 komodo:['tierra','suelo continuo para cavar','trees',2],
 avestruz:['run','recorrido largo para correr','arena'],
 flamenco:['agua','laguna baja continua','shore'],
 pinguino:['pool','agua continua para nadar','roca'],
 pony:['pasto','pradera continua','trees',1],
 llama:['roca','loma rocosa continua','pasto'],
 canguro:['run','pista larga para saltar','arena'],
 lemur:['trees','árboles dentro del corral','toys',2],
 mapache:['trees','árboles para trepar','shore'],
 pandarojo:['trees','árboles para trepar','toys',1],
 koala:['trees','árboles para dormir y comer','pasto'],
 gallina:['tierra','tierra continua para rascar','trees',1],
 conejo:['pasto','pradera continua','trees',1],
 puma:['roca','zona rocosa para trepar','trees',2],
 ibice:['altura','escalones para trepar','roca'],
 okapi:['trees','árboles dentro del corral','pasto'],
 pangolin:['tierra','suelo continuo para escarbar','trees',1],
 lince:['trees','árboles para acechar','roca'],
 irbis:['altura','escalones para vigilar','trees',2],
 suricata:['arena','arenal continuo para cavar','roca'],
 hormiguero:['tierra','suelo continuo para escarbar','trees',2],
 puercoespin:['tierra','suelo continuo para cavar','trees',1],
 pavoreal:['pasto','claro de pasto para lucirse','trees',2],
 lobomarino:['pool','agua continua para nadar','roca'],
 nessie:['agua','laguna honda y continua','trees',3]
};
const tilesUp=m2=>Math.ceil(m2/TILE_M2-1e-9)*TILE_M2;
const metersUp=m=>Math.ceil(m/TILE_M-1e-9)*TILE_M;
const metersNear=m=>Math.max(1,Math.round(m/TILE_M))*TILE_M;
const TREES=[2,4];
const STEPS=[9,15];
function targets(kind,good,best){
 if(kind==='trees')return TREES;
 if(kind==='altura')return STEPS;
 if(kind==='run')return [metersNear(1.2*Math.sqrt(good)),metersNear(1.5*Math.sqrt(best))];
 if(kind==='pool')return [tilesUp(.15*good),tilesUp(.2*best)];
 return [tilesUp(.5*good),tilesUp(.6*best)];
}
function extraTarget(kind,best,count){
 if(count)return count;
 if(kind==='shore'||kind==='mud')return metersUp(Math.sqrt(best));
 return tilesUp(.3*best);
}
export const IDEALS=Object.fromEntries(Object.entries(HABITAT).map(([id,[kind,label,extra,count]])=>{
 const n=GROUP_MIN[id]||1,good=goodAreaM2(id,n),best=bestAreaM2(id,n),[nine,ten]=targets(kind,good,best);
 return [id,{kind:kind==='pool'?'agua':kind,nine,ten,extra:[extra,extraTarget(extra,best,count)],label}];
}));
if(Object.keys(IDEALS).length!==Object.keys(SP).length)throw new Error('Falta hábitat ideal');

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

const realUnit={run:TILE_M,shore:TILE_M,mud:TILE_M,trees:1,toys:1,altura:1};
const counted=kind=>kind==='trees'||kind==='toys'||kind==='altura';
export const idealUnit=kind=>kind in realUnit?realUnit[kind]:TILE_M2;
export const idealName=kind=>AREA.units[kind]||AREA.units.patch(kind);
export const idealAmount=(kind,value)=>counted(kind)?String(value):kind in realUnit?AREA.tiles(value/TILE_M):AREA.m2(value);
const progress=(kind,value,target)=>counted(kind)?value+'/'+target:kind in realUnit?Math.floor(value/TILE_M+1e-9)+'/'+idealAmount(kind,target):Math.floor(value/TILE_M2+1e-9)+'/'+idealAmount(kind,target);

export function assessWelfare({key,e,need,critical,comfort,tile,blocked,trees,toys,steps=0,extra=0}){const cfg=IDEALS[key];if(!cfg)throw new Error('Falta hábitat ideal: '+key);const area=m2Of(e.w*e.h+extra);const patch={};const edge=kind=>{let n=0;for(let c=e.c0;c<e.c0+e.w;c++)for(let r=e.r0;r<e.r0+e.h;r++){const t=tile(c,r);if(t==='agua'||blocked(c,r)||(kind==='mud'&&t!=='tierra'))continue;if(around.some(([dc,dr])=>{const x=c+dc,y=r+dr;return x>=e.c0&&x<e.c0+e.w&&y>=e.r0&&y<e.r0+e.h&&tile(x,y)==='agua';}))n++;}return n;};const count=kind=>{if(kind==='run')return runwayOf(e,tile,blocked).value;if(kind==='trees')return trees;if(kind==='toys')return toys;if(kind==='altura')return steps;if(kind==='shore'||kind==='mud')return edge(kind);return patch[kind]??(patch[kind]=largestPatch(e,kind,tile));};const metric=kind=>count(kind)*idealUnit(kind);const goal=(label,kind,value,target)=>({label,kind,joined:kind!=='area',value,target,ok:value>=target,text:label[0].toUpperCase()+label.slice(1)+': '+progress(kind,value,target)});
 const stages=[
  comfort,
  [goal(AREA.comfortable,'area',area,Math.round(need*1.5))],
  [goal(cfg.label,cfg.kind,metric(cfg.kind),cfg.nine)],
  [goal(AREA.exceptional,'area',area,need*2),goal(cfg.label,cfg.kind,metric(cfg.kind),cfg.ten),goal(AREA.also+idealName(cfg.extra[0]),cfg.extra[0],metric(cfg.extra[0]),cfg.extra[1])]
 ];
 if(critical.length)return {score:Math.max(0,6-2*critical.length),stages,next:critical.map(p=>({label:p.txt,ok:false,text:p.txt})),runway:null};
 let score=6;for(const stage of stages){if(stage.every(g=>g.ok))score++;else break;}
 const after=stages.findIndex((stage,i)=>i>score-6&&!stage.every(g=>g.ok)),reach=6+(after<0?stages.length:after);
 return {score,reach,stages,next:score===10?[]:stages[score-6].filter(g=>!g.ok),runway:cfg.kind==='run'&&score>=9?runwayOf(e,tile,blocked):null};
}
