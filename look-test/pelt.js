import * as THREE from "three";
import { lockMap } from "./locks.js";

const NOISE = `
float ph31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 ph33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float pn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(ph31(i),ph31(i+vec3(1,0,0)),f.x),mix(ph31(i+vec3(0,1,0)),ph31(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph31(i+vec3(0,0,1)),ph31(i+vec3(1,0,1)),f.x),mix(ph31(i+vec3(0,1,1)),ph31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){return pn(p)*.6+pn(p*2.1)*.28+pn(p*4.3)*.12;}
vec3 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 h=ph33(i+g);vec3 r=g+.15+h*.7-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h.x;}else if(d<b)b=d;}
return vec3(sqrt(a),sqrt(b),id);}
vec3 cells2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=vec2(x,y);vec3 h=ph33(vec3(i+g,3.));vec2 r=g+.14+h.xy*.72-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h.z;}else if(d<b)b=d;}
return vec3(sqrt(a),sqrt(b),id);}
float ink(float edge,float v){float w=max(fwidth(v),.0001);return smoothstep(edge-w,edge+w,v);}
`;

const PRINTS = {
  tigre: `
  float wob=fbm3(p*3.1+seed)-.5;
  float wrap=abs(p.z)-p.y;
  float line=sin(p.x*46.+wob*9.+wrap*3.+sin(wrap*8.+seed)*.9);
  float gap=fbm3(vec3(p.x*3.,wrap*8.,seed*2.));
  float leg=smoothstep(.6,.48,p.y);
  line=mix(line,sin(p.y*50.+wob*6.),leg);
  float taper=.1+.75*smoothstep(.95,.48,p.y)*(1.-leg)+gap*.62-leg*.02;
  c=mix(c,vec3(.022,.013,.01),ink(taper,line)*mask);`,
  cebra: `
  float w=fbm3(p*2.6+seed)*1.5;
  float rump=smoothstep(-.05,-.5,p.x)*smoothstep(.55,.8,p.y);
  float v=sin(mix(p.x*31.,(p.x*.55-p.y*.95)*25.,rump)+w*2.6+p.y*rump*2.);
  float leg=smoothstep(.74,.6,p.y);v=mix(v,sin(p.y*47.+w*1.4),leg);
  float neck=smoothstep(.42,.62,p.x)*smoothstep(.95,1.1,p.y);v=mix(v,sin((p.y*.86+p.x*.5)*34.+w*2.),neck);
  c=mix(c,vec3(.014,.012,.013),ink(.02+.35*smoothstep(-.4,-1.,rn.y),v)*mask);`,
  jirafa: `
  vec2 q=vec2(p.x+abs(p.z)*.35*abs(rn.x),abs(p.z)-p.y)+.045*vec2(fbm3(p*5.),fbm3(p*5.+4.));
  vec3 k=cells2(q*vec2(5.4,4.9)+seed*3.);
  float gap=k.y-k.x+(fbm3(p*22.)-.5)*.07;
  vec3 patch_=mix(vec3(.29,.085,.022),vec3(.17,.045,.012),k.z)*(.8+.5*smoothstep(.1,.5,gap));
  c=mix(c,patch_,ink(.12,gap)*mask);`,
  jaguar: `
  vec2 q=vec2(p.x+abs(p.z)*.6*abs(rn.x),abs(p.z)-p.y);
  float small=smoothstep(.56,.44,p.y);
  vec3 k=cells2(q*mix(8.8,13.,small)+seed*3.);
  float r=k.x+(fbm3(p*24.)-.5)*.26;
  float in_=ink(-.42,-r);
  float ring=in_*ink(.25,r)*ink(.4,pn(p*19.+seed));
  float core=ink(-.09,-r)*step(.4,k.z);
  c=mix(c,c*vec3(.66,.52,.4),in_*(1.-small)*mask);
  c=mix(c,vec3(.022,.013,.01),mix(max(ring,core),ink(-.27,-r),small)*mask);`,
  irbis: `
  vec2 q=vec2(p.x+abs(p.z)*.6*abs(rn.x),abs(p.z)-p.y);
  float small=smoothstep(.54,.42,p.y);
  vec3 k=cells2(q*mix(7.4,12.,small)+seed*3.);
  float r=k.x+(fbm3(p*22.)-.5)*.3;
  float in_=ink(-.4,-r);
  float ring=in_*ink(.27,r)*ink(.42,pn(p*15.+seed));
  c=mix(c,c*vec3(.72,.7,.69),in_*(1.-small)*mask);
  c=mix(c,vec3(.05,.044,.04),mix(ring,ink(-.24,-r),small)*.88*mask);`,
  okapi: `
  float w=(fbm3(p*3.4+seed)-.5);
  float back_=ink(.5,smoothstep(-.06,-.34,p.x+w*.22)*smoothstep(1.16,1.0,p.y+w*.1));
  float front_=smoothstep(.12,.2,p.x)*ink(.5,smoothstep(.8,.68,p.y+w*.12));
  float line=sin(mix(p.y*62.+p.x*13.,p.y*62.,step(0.,p.x))+w*3.4);
  float low=step(.4,p.y);
  c=mix(c,vec3(.9,.84,.75),ink(-.05+.5*smoothstep(.6,1.1,p.y),line)*max(back_,front_)*low*mask);
  c=mix(c,vec3(.022,.013,.011),ink(-.024,-abs(p.y-.335))*mask);`,
  lince: `
  vec2 q=vec2(p.x+abs(p.z)*.6*abs(rn.x),(abs(p.z)-p.y)*.8);
  float small=smoothstep(.56,.42,p.y);
  vec3 k=cells2(q*mix(11.,16.,small)+seed*3.);
  c=mix(c,vec3(.032,.022,.017),ink(-.27-.09*k.z,-k.x-(fbm3(p*26.)-.5)*.18)*.9*mask);`,
  guepardo: `
  vec2 q=vec2(p.x+abs(p.z)*.6*abs(rn.x),abs(p.z)-p.y);
  vec3 k=cells2(q*17.+seed*3.);
  c=mix(c,vec3(.026,.016,.012),ink(-.29-.05*k.z,-k.x-(fbm3(p*30.)-.5)*.14)*mask);`,
  vaca: `
  float v=fbm3(p*vec3(2.5,2.9,2.6)+seed*3.7+vec3(1.3,.4,2.));
  c=mix(c,vec3(.024,.02,.024),ink(.545,v)*mask);`,
  nu: `
  float v=sin(p.x*41.+(fbm3(p*4.)-.5)*5.);
  c=mix(c,c*.42,ink(.35,v)*mask);`,
  ciervo: `
  vec2 q=vec2(p.x,abs(p.z)*.9-p.y)*vec2(9.5,10.5);
  vec3 k=cells2(q+seed*3.);
  c=mix(c,vec3(.93,.84,.7),ink(-.27,-k.x)*mask);`,
  hide: `
  vec3 k=cells(p*13.);
  float crack=smoothstep(0.,.2,k.y-k.x);
  c*=mix(.955,1.01,crack);c*=.88+.24*fbm3(p*3.);`,
  pinto: `
  float v=fbm3(p*vec3(2.1,2.3,2.4)+seed*2.9+vec3(4.3,1.4,.6));
  c=mix(c,vec3(.33,.13,.055),ink(.53,v)*mask);`,
  nessie: `
  vec3 k=cells(p*vec3(15.,17.,17.));
  c*=mix(.78,1.05,smoothstep(0.,.28,k.y-k.x))*(.88+.24*k.z);
  vec3 z=cells2(vec2(p.x,abs(p.z)*.8-p.y)*4.6+seed);
  float dot_=ink(-.17-.17*z.z,-z.x);
  c=mix(c,vec3(.3,.78,.6),dot_*mask*.8);
  c=mix(c,vec3(.02,.13,.15),dot_*ink(.0,z.x-.08-.1*z.z)*0.);`,
  scales: `
  vec3 k=cells(p*vec3(24.,28.,28.));
  vec3 s=c*mix(.62,1.08,smoothstep(0.,.3,k.y-k.x));s*=.82+.36*k.z;s*=.86+.3*pn(p*6.);c=mix(c,s,mask);`,
  feathers: `
  vec3 q=p*vec3(15.,24.,17.);q.x+=floor(q.y)*.5;vec2 w=fract(q.xy);
  float arc=length(vec2(w.x-.5,w.y*.8));
  c*=mix(1.,mix(.76,1.09,smoothstep(.62,.3,arc)),mask);`,
};

const TUFTS = `
uniform sampler2D locks;
vec2 lay(vec3 p){float s=abs(p.z)*.9-p.y;return vec2(p.x*.93+abs(p.z)*.3+s*.34,s*.94-p.x*.4)*1.15;}
`;
let strands;
function strand() {
  if (strands) return strands;
  const size = 256,
    c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  x.fillStyle = "#808080";
  x.fillRect(0, 0, size, size);
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 9000; i++) {
    const a = r() * size,
      b = r() * size,
      l = 7 + r() * 15,
      dy = (r() - 0.5) * 5;
    x.strokeStyle = r() < 0.5 ? "rgba(255,255,255,.2)" : "rgba(0,0,0,.2)";
    x.lineWidth = 0.7 + r();
    for (const ox of [0, -size])
      for (const oy of [0, -size]) {
        x.beginPath();
        x.moveTo(a + ox, b + oy);
        x.quadraticCurveTo(a + ox + l / 2, b + oy + dy, a + ox + l, b + oy + dy * 1.6);
        x.stroke();
      }
  }
  strands = new THREE.CanvasTexture(c);
  strands.wrapS = strands.wrapT = THREE.RepeatWrapping;
  strands.anisotropy = 4;
  return strands;
}

const cache = new Map();
export function pelt(print = "", variant = 0, fur = 1) {
  const key = print + variant + ":" + fur;
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 });
  m.color.setRGB(...[[1, 1, 1], [0.95, 0.92, 0.88], [1.05, 1.03, 0.98]][variant % 3]);
  m.customProgramCacheKey = () => "pelt" + print + fur;
  m.onBeforeCompile = (s) => {
    s.uniforms.strands = { value: strand() };
    s.uniforms.locks = { value: lockMap() };
    s.uniforms.seed = { value: variant * 1.73 + 0.4 };
    s.vertexShader = "attribute vec2 pelt;attribute float shag;varying float vShag;varying vec2 vPelt;varying vec3 vRest,vRestN;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest=position;vRestN=normal;vPelt=pelt;vShag=shag;");
    s.fragmentShader =
      "varying float vShag;varying vec2 vPelt;varying vec3 vRest,vRestN;uniform sampler2D strands;uniform float seed;\n" +
      NOISE +
      TUFTS +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          {vec3 c=diffuseColor.rgb,p=vRest,rn=normalize(vRestN);float mask=vPelt.x;
          ${PRINTS[print] || ""}
          vec3 a=abs(rn);a=a*a;a/=a.x+a.y+a.z;
          float f=texture2D(strands,p.xy*vec2(1.7,1.9)).r*a.z+texture2D(strands,p.xz*vec2(1.7,1.9)).r*a.y+texture2D(strands,p.yz*vec2(1.7,1.9)).r*a.x-.5;
          float cloud=pn(p*4.3+seed)-.5;
          c*=1.+f*mask*${(fur * 0.62).toFixed(2)}+cloud*.2*mask;
          if(vShag>.01){float h=texture2D(locks,lay(p)).b;c*=mix(1.,.62+.95*h,vShag);}
          diffuseColor.rgb=c;}`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
          if(vShag>.01){vec2 st=lay(vRest),d=(texture2D(locks,st).rg-.5)*2.*vShag*1.5;
          vec3 e0=dFdx(-vViewPosition),e1=dFdy(-vViewPosition);vec2 s0=dFdx(st),s1=dFdy(st);
          vec3 q0=cross(e1,normal),q1=cross(normal,e0),tu=q0*s0.x+q1*s1.x,tv=q0*s0.y+q1*s1.y;
          float m=max(dot(tu,tu),dot(tv,tv));if(m>0.){tu*=inversesqrt(m);tv*=inversesqrt(m);normal=normalize(normal+tu*d.x+tv*d.y);}}`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(roughness,.16,vPelt.y);")
        .replace(
          "#include <opaque_fragment>",
          `float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);
          outgoingLight+=rim*(diffuseColor.rgb*.42+vec3(.05,.036,.022))*(.55+.45*normal.y)*(1.-vPelt.y);
          #include <opaque_fragment>`,
        );
  };
  cache.set(key, m);
  return m;
}
