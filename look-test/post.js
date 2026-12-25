import * as THREE from "three";
import { whenCompiled } from "./warm.js";

const QUAD = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const GRADE = `uniform float sat,contrast;uniform vec3 tint,lift;
vec3 grade(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=max((c-.5)*contrast+.5,0.);return c*tint+lift*(1.-smoothstep(0.,.5,l));}`;
const SPACE = `uniform sampler2D tDepth;uniform mat4 unproject;uniform vec2 span;uniform float depthRange,persp;
float farAt(vec2 uv){float d=texture2D(tDepth,uv).r;return persp>0.?persp*(persp+depthRange)/(persp+depthRange-d*depthRange):d*depthRange;}
vec3 viewAt(vec2 uv){float z=farAt(uv);return vec3((uv-.5)*span*(persp>0.?z:1.),-z);}`;

const AO_FRAGMENT = `varying vec2 vUv;uniform vec2 texel;uniform float radius;
${SPACE}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec3 p=viewAt(vUv);
 vec3 r=viewAt(vUv+vec2(texel.x,0.))-p,l=p-viewAt(vUv-vec2(texel.x,0.));
 vec3 u=viewAt(vUv+vec2(0.,texel.y))-p,d=p-viewAt(vUv-vec2(0.,texel.y));
 vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(u.z)<abs(d.z)?u:d;
 vec3 n=normalize(cross(dx,dy));
 float turn=ign(gl_FragCoord.xy)*6.2831853,sum=0.;
 for(int i=0;i<SAMPLES;i++){
  float k=(float(i)+.5)/float(SAMPLES),a=turn+float(i)*2.3999632;
  vec2 at=vUv+vec2(cos(a),sin(a))*radius*k*k/(span*(persp>0.?-p.z:1.));
  vec3 v=viewAt(at)-p;
  float reach=dot(v,v),up=dot(v,n);
  float near=max(0.,1.-reach/(radius*radius));
  sum+=near*max(0.,up-.02)/sqrt(reach+.0004);
 }
 float ao=clamp(1.-sum*2.1/float(SAMPLES),0.,1.);
 float z=-p.z/depthRange;
 gl_FragColor=vec4(ao,z,0.,1.);
}`;
const AO_BLUR = `varying vec2 vUv;uniform sampler2D tAo;uniform vec2 step1;uniform float depthRange;
void main(){vec2 c=texture2D(tAo,vUv).rg;float sum=c.r,w=1.;
 for(int i=-3;i<=3;i++){if(i==0)continue;vec2 s=texture2D(tAo,vUv+step1*float(i)).rg;float k=exp(-abs(s.g-c.g)*depthRange*2.2)*(1.-abs(float(i))*.18);sum+=s.r*k;w+=k;}
 gl_FragColor=vec4(sum/w,c.g,0.,1.);}`;
const LENS = `varying vec2 vUv;uniform sampler2D tColor,tAo;uniform vec2 texel;uniform float focus,blur,aoPower,reach;uniform vec3 shade;
${SPACE}
vec3 seen(vec2 uv){return min(texture2D(tColor,uv).rgb,vec3(8.))*mix(shade,vec3(1.),pow(texture2D(tAo,uv).r,aoPower));}
float circle(float z){return clamp(abs(z-focus)/z*blur,0.,1.)*reach;}
void main(){
 float z=farAt(vUv),own=circle(z),turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;vec3 sum=seen(vUv);float w=1.;
 for(int i=1;i<TAPS;i++){
  float k=sqrt(float(i)/float(TAPS)),a=turn+float(i)*2.3999632;float d=k*reach;
  vec2 at=vUv+vec2(cos(a),sin(a))*d*texel;
  float sz=farAt(at),sc=circle(sz);if(sz>z)sc=min(sc,own*1.2);
  float m=smoothstep(d-1.5,d+1.5,sc);vec3 c=seen(at);float shine=1.+2.5*smoothstep(.9,2.2,max(c.r,max(c.g,c.b)));
  sum+=c*m*shine;w+=m*shine;
 }
 gl_FragColor=vec4(sum/w,1.);}`;
const BRIGHT = `varying vec2 vUv;uniform sampler2D tColor;uniform vec2 texel;uniform float threshold;
void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(tColor,vUv+o*texel).rgb,vec3(6.));}
 c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(threshold,threshold+.9,l),1.);}`;
const GLOW = `varying vec2 vUv;uniform sampler2D tColor;uniform vec2 step1;
void main(){vec3 c=texture2D(tColor,vUv).rgb*.227;
 c+=(texture2D(tColor,vUv+step1*1.385).rgb+texture2D(tColor,vUv-step1*1.385).rgb)*.316;
 c+=(texture2D(tColor,vUv+step1*3.231).rgb+texture2D(tColor,vUv-step1*3.231).rgb)*.0703;
 gl_FragColor=vec4(c,1.);}`;
const PUDDLES = `uniform float wet,pouring;uniform vec3 upward,heaven;
float toss(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 ripple(vec2 p){vec2 push=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(1.35+float(k)*.5)+float(k)*7.3,cell=floor(q);float beat=time*1.5+toss(cell+float(k))*9.,turn=floor(beat),age=fract(beat);
 vec2 away=fract(q)-.5-(vec2(toss(cell+turn),toss(cell-turn))-.5)*.5;float d=length(away),wave=d-age*.5;push+=away/max(d,.02)*sin(wave*46.)*exp(-wave*wave*420.)*(1.-age)*smoothstep(.5,.4,d);}return push;}
vec3 soak(vec3 c,vec3 spot,vec3 at,vec3 face){
 float flatness=smoothstep(.93,.985,abs(face.y))*smoothstep(.42,.36,at.y)*smoothstep(-.16,-.06,at.y)*(1.-step(.085,at.y)*step(at.y,.15)*smoothstep(.0,.06,c.b-c.r));
 if(flatness*wet<.01)return c;
 float rough=texture2D(tCloud,at.xz/19.).r*.7+texture2D(tCloud,at.zx/7.3+.37).r*.3;
 float edge=mix(.9,.635,sqrt(wet)),pool=smoothstep(edge,edge+.03,rough)*flatness,rim=smoothstep(edge-.07,edge,rough)*flatness;
 c*=1.-flatness*wet*.2-rim*.16*wet;
 if(pool<.01)return c;
 vec3 eye=persp>0.?normalize(spot):vec3(0.,0.,-1.);
 vec2 push=ripple(at.xz)*pouring;
 vec3 side=normalize(cross(upward,vec3(0.,0.,1.))),deep=cross(side,upward);
 vec3 ray=reflect(eye,normalize(upward+(side*push.x+deep*push.y)*.22));
 vec3 seen=heaven;float stride=.16,far=.1;
 for(int i=0;i<16;i++){far+=stride;stride*=1.17;vec3 q=spot+ray*far;vec2 uv=q.xy/(span*(persp>0.?-q.z:1.))+.5;
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)break;float gap=-q.z-farAt(uv);
  if(gap>.02&&gap<stride*2.2+.25){seen=mix(min(texture2D(tColor,uv).rgb,vec3(3.)),heaven,smoothstep(3.,9.,far)*.7);break;}}
 float graze=pow(1.-clamp(dot(-eye,upward),0.,1.),3.);
 float glint=clamp(push.x*.5+push.y*.5,0.,1.)*.35;
 return mix(c,mix(c*.5,seen,.5+.4*graze)+glint*heaven,pool*.92);}`;
const FINAL = `varying vec2 vUv;uniform sampler2D tColor,tAo,tGlow,tCloud;uniform float exposure,aoPower,glow,clouds,time,vignette,flash;uniform vec3 shade;
${SPACE}
${GRADE}
${PUDDLES}
vec3 aces(vec3 c){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 c=a*(c*exposure/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(b*c,0.,1.);}
vec3 srgb(vec3 c){return mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
void main(){
 vec3 c=texture2D(tColor,vUv).rgb;
 float ao=texture2D(tAo,vUv).r;
 c*=mix(shade,vec3(1.),pow(ao,aoPower));
 vec3 spot=viewAt(vUv),at=(unproject*vec4(spot,1.)).xyz;
 vec3 face=normalize(cross(dFdx(at),dFdy(at)));
 if(wet>0.)c=soak(c,spot,at,face);
 vec2 drift=at.xz/92.+vec2(time*.0042,time*.0026);
 float cover=texture2D(tCloud,drift).r*.68+texture2D(tCloud,drift*2.3-time*.001).r*.32;
 c*=1.-clouds*smoothstep(.5,.66,cover)*vec3(.27,.235,.17);
 c+=texture2D(tGlow,vUv).rgb*glow;
 c*=1.+flash*vec3(.75,.8,1.05);
 c=grade(srgb(aces(c)));
 vec2 q=vUv-.5;c*=1.-vignette*smoothstep(.16,.62,dot(q,q)*1.3);
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 gl_FragColor=vec4(c+grain/255.,1.);}`;
const PLAIN = `varying vec2 vUv;uniform sampler2D tColor;uniform float flash;
${GRADE}
void main(){gl_FragColor=vec4(grade(texture2D(tColor,vUv).rgb)*(1.+flash*vec3(.34,.36,.46)),1.);}`;

function cloudTexture() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  const lattice = (cells, salt) => {
    const grid = Array.from({ length: cells * cells }, (_, i) => Math.abs(Math.sin(i * 127.1 + salt * 311.7) * 43758.5453) % 1);
    return (x, y) => {
      const u = (x / size) * cells;
      const v = (y / size) * cells;
      const i = Math.floor(u);
      const j = Math.floor(v);
      const smooth = (t) => t * t * (3 - 2 * t);
      const a = smooth(u - i);
      const b = smooth(v - j);
      const cell = (p, q) => grid[(p % cells) + (q % cells) * cells];
      return (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b;
    };
  };
  const octaves = [[4, 0.55], [8, 0.27], [16, 0.18]].map(([cells, weight], salt) => [lattice(cells, salt + 1), weight]);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const value = octaves.reduce((total, [noise, weight]) => total + noise(x, y) * weight, 0);
      data.set([value * 255, value * 255, value * 255, 255], (x + y * size) * 4);
    }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const TIERS = {
  alta: { samples: 14, ratio: 2, pixels: 4.6e6, shadowEvery: 2 },
  media: { samples: 8, ratio: 1.5, pixels: 2.8e6, shadowEvery: 2 },
  simple: { samples: 0, ratio: 1.5, pixels: 2.2e6, shadowEvery: 3 },
  minima: { samples: 0, ratio: 1, pixels: 1.1e6, shadowEvery: 4 },
};
export const pixelRatioFor = (tier, width, height, device) => Math.min(device, TIERS[tier].ratio, Math.sqrt(TIERS[tier].pixels / (width * height)));
const ORDER = Object.keys(TIERS);
const SLOW_FRAME = 1 / 40;
const CRAWLING = 1 / 20;
const HICCUP = 0.4;
const WINDOW = 80;
const WINDOW_SECONDS = 2.5;

export function createPost(renderer, { start = "alta", locked = false, onTier = () => {} } = {}) {
  const grade = { sat: { value: 1 }, contrast: { value: 1 }, tint: { value: new THREE.Color(1, 1, 1) }, lift: { value: new THREE.Color(0, 0, 0) } };
  const look = { clouds: { value: 1 }, glow: { value: 0.5 }, time: { value: 0 }, shade: { value: new THREE.Color(0.3, 0.25, 0.34) } };
  const storm = { wet: { value: 0 }, pouring: { value: 0 }, flash: { value: 0 }, heaven: { value: new THREE.Color(0.7, 0.8, 0.9) } };
  const upward = { value: new THREE.Vector3(0, 1, 0) };
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const stage = new THREE.Scene().add(quad);
  const space = { tDepth: { value: null }, unproject: { value: new THREE.Matrix4() }, span: { value: new THREE.Vector2() }, depthRange: { value: 1 }, persp: { value: 0 } };
  const pass = (fragmentShader, uniforms, defines = {}) =>
    new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false });
  const texel = () => ({ value: new THREE.Vector2() });
  const ao = pass(AO_FRAGMENT, { ...space, texel: texel(), radius: { value: 1.7 } }, { SAMPLES: 14 });
  const blur = pass(AO_BLUR, { tAo: { value: null }, step1: texel(), depthRange: space.depthRange });
  const bright = pass(BRIGHT, { tColor: { value: null }, texel: texel(), threshold: { value: 1.05 } });
  const soften = pass(GLOW, { tColor: { value: null }, step1: texel() });
  const final = pass(FINAL, {
    ...space, ...grade, ...look, ...storm, upward, tColor: { value: null }, tAo: { value: null }, tGlow: { value: null }, tCloud: { value: cloudTexture() },
    exposure: { value: 1 }, aoPower: { value: 1.25 }, vignette: { value: 0.16 },
  });
  const lens = pass(LENS, { ...space, tColor: { value: null }, tAo: { value: null }, shade: look.shade, texel: texel(), focus: { value: 10 }, blur: { value: 1 }, reach: { value: 20 }, aoPower: { value: 1.25 } }, { TAPS: 96 });
  const plain = pass(PLAIN, { ...grade, flash: storm.flash, tColor: { value: null } });
  const size = new THREE.Vector2();
  const origin = new THREE.Vector2();
  let tier = ORDER.includes(start) ? start : "alta";
  let targets = null;
  let copy = null;
  let clock = 0;
  let frames = 0;
  let last = null;
  let switching = false;
  let drawn = 0;

  const gl = renderer.getContext();
  const canHdr = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
  if (!canHdr && TIERS[tier].samples) tier = "simple";

  const draw = (material, target) => {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(stage, camera);
  };
  const flat = (w, h, type) => new THREE.WebGLRenderTarget(w, h, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const drop = () => {
    if (targets) for (const target of Object.values(targets)) { target.depthTexture?.dispose(); target.dispose(); }
    targets = null;
  };
  const build = () => {
    drop();
    const half = [Math.ceil(size.x / 2), Math.ceil(size.y / 2)];
    const quarter = [Math.ceil(size.x / 4), Math.ceil(size.y / 4)];
    const color = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    color.depthTexture = new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType);
    targets = { color, aoA: flat(...half, THREE.HalfFloatType), aoB: flat(...half, THREE.HalfFloatType), glowA: flat(...quarter, THREE.HalfFloatType), glowB: flat(...quarter, THREE.HalfFloatType) };
  };
  const fit = () => {
    const ratio = pixelRatioFor(tier, innerWidth, innerHeight, devicePixelRatio);
    if (Math.abs(ratio - renderer.getPixelRatio()) > 0.001) renderer.setPixelRatio(ratio);
  };
  const applyTier = () => {
    fit();
    if (TIERS[tier].samples) {
      ao.defines.SAMPLES = TIERS[tier].samples;
      ao.needsUpdate = true;
    } else drop();
    onTier(tier);
  };

  const renderRich = (scene, cam, shot) => {
    if (!targets || targets.color.width !== size.x || targets.color.height !== size.y) build();
    const { color, aoA, aoB, glowA, glowB } = targets;
    renderer.setRenderTarget(color);
    renderer.render(scene, cam);
    space.tDepth.value = color.depthTexture;
    const wide = cam.isPerspectiveCamera;
    space.persp.value = wide ? cam.near : 0;
    if (wide) {
      const tall = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
      space.span.value.set(tall * cam.aspect, tall);
    } else space.span.value.set((cam.right - cam.left) / cam.zoom, (cam.top - cam.bottom) / cam.zoom);
    space.depthRange.value = cam.far - cam.near;
    space.unproject.value.copy(cam.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0, 0, wide ? 0 : -cam.near));
    upward.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse);
    const shadows = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    ao.uniforms.texel.value.set(1 / aoA.width, 1 / aoA.height);
    draw(ao, aoA);
    blur.uniforms.tAo.value = aoA.texture;
    blur.uniforms.step1.value.set(1 / aoA.width, 0);
    draw(blur, aoB);
    blur.uniforms.tAo.value = aoB.texture;
    blur.uniforms.step1.value.set(0, 1 / aoA.height);
    draw(blur, aoA);
    let picture = color.texture;
    const lensed = !!shot?.blur;
    if (lensed) {
      targets.lens ??= flat(size.x, size.y, THREE.HalfFloatType);
      lens.uniforms.tColor.value = color.texture;
      lens.uniforms.tAo.value = aoA.texture;
      lens.uniforms.texel.value.set(1 / size.x, 1 / size.y);
      lens.uniforms.focus.value = shot.focus;
      lens.uniforms.blur.value = shot.blur;
      lens.uniforms.reach.value = size.y * 0.022;
      draw(lens, targets.lens);
      picture = targets.lens.texture;
    }
    bright.uniforms.tColor.value = picture;
    bright.uniforms.texel.value.set(1 / size.x, 1 / size.y);
    draw(bright, glowA);
    for (const reach of [1, 2.4]) {
      soften.uniforms.tColor.value = glowA.texture;
      soften.uniforms.step1.value.set(reach / glowA.width, 0);
      draw(soften, glowB);
      soften.uniforms.tColor.value = glowB.texture;
      soften.uniforms.step1.value.set(0, reach / glowA.height);
      draw(soften, glowA);
    }
    final.uniforms.tColor.value = picture;
    final.uniforms.aoPower.value = lensed ? 0 : 1.25;
    const drifting = look.clouds.value;
    if (shot) look.clouds.value = 0;
    final.uniforms.tAo.value = aoA.texture;
    final.uniforms.tGlow.value = glowA.texture;
    final.uniforms.exposure.value = renderer.toneMappingExposure;
    draw(final, null);
    look.clouds.value = drifting;
    renderer.shadowMap.autoUpdate = shadows;
  };
  const renderPlain = (scene, cam) => {
    renderer.setRenderTarget(null);
    renderer.render(scene, cam);
    if (!copy || copy.image.width !== size.x || copy.image.height !== size.y) {
      copy?.dispose();
      copy = new THREE.FramebufferTexture(size.x, size.y);
      plain.uniforms.tColor.value = copy;
    }
    renderer.copyFramebufferToTexture(origin, copy);
    const clear = renderer.autoClear;
    renderer.autoClear = false;
    draw(plain, null);
    renderer.autoClear = clear;
  };

  const passes = () => (TIERS[tier].samples ? [ao, blur, bright, soften, final] : [plain]);
  const compile = (wanted, scene, cam) => {
    const rich = !!TIERS[wanted].samples;
    const before = renderer.getRenderTarget();
    if (rich && !targets) {
      renderer.getDrawingBufferSize(size);
      build();
    }
    renderer.setRenderTarget(rich ? targets.color : null);
    renderer.compile(scene, cam);
    renderer.setRenderTarget(before);
  };
  const compilePasses = () => {
    const before = renderer.getRenderTarget();
    for (const material of passes()) {
      quad.material = material;
      renderer.setRenderTarget(material === final || material === plain ? null : targets.aoA);
      renderer.compile(stage, camera);
    }
    renderer.setRenderTarget(before);
  };
  const stepDown = async (scene, cam, slowness) => {
    switching = true;
    const at = ORDER.indexOf(tier);
    const next = ORDER[Math.min(ORDER.length - 1, at + (slowness > CRAWLING ? 2 : 1))];
    if (!!TIERS[next].samples !== !!TIERS[tier].samples) {
      compile(next, scene, cam);
      await whenCompiled(renderer);
    }
    tier = next;
    applyTier();
    clock = frames = 0;
    switching = false;
  };

  applyTier();
  return {
    prepare(scene, cam) {
      compile(tier, scene, cam);
      compilePasses();
      return whenCompiled(renderer);
    },
    grade,
    look,
    storm,
    fit,
    get tier() {
      return tier;
    },
    render(scene, cam, shot = null) {
      renderer.getDrawingBufferSize(size);
      renderer.shadowMap.autoUpdate = !!shot?.blur || drawn++ % TIERS[tier].shadowEvery === 0;
      (TIERS[tier].samples ? renderRich : renderPlain)(scene, cam, shot);
      renderer.shadowMap.autoUpdate = true;
    },
    rest() {
      last = null;
    },
    pace(dt, live, scene, cam) {
      if (live) look.time.value += dt;
      const now = performance.now() / 1000;
      const took = last === null ? 0 : Math.min(HICCUP, now - last);
      last = now;
      if (!took || locked || switching || document.visibilityState !== "visible") return;
      clock += took;
      if (++frames < WINDOW && clock < WINDOW_SECONDS) return;
      const slowness = clock / frames;
      clock = frames = 0;
      if (slowness > SLOW_FRAME && tier !== ORDER.at(-1)) stepDown(scene, cam, slowness);
    },
  };
}
