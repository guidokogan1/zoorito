import * as THREE from "three";
import { boltPath, flashAt, planStrikes, rainbowAt, wetter } from "./storm-plan.js";

const DROPS = 900;
const SPLASHES = 260;
const CEILING = 34;
const CHANCE = "float chance(float n){return fract(sin(n*91.3458)*47453.5453);}";

const RAIN_VERTEX = `attribute float seed;uniform float now,span,thick;uniform vec3 around;varying float vAlong,vNear;${CHANCE}
void main(){vec2 spot=(vec2(chance(seed),chance(seed+.37))-.5)*2.*span;float speed=30.+14.*chance(seed+.71);
 float drop=${CEILING.toFixed(1)}*(1.-fract(chance(seed+.13)+now*speed/${CEILING.toFixed(1)}));
 spot=mod(spot-around.xz+span,2.*span)-span;vec3 foot=vec3(around.x+spot.x-drop*.13,drop,around.z+spot.y);
 vec4 at=viewMatrix*vec4(foot+vec3(.13,-1.,0.)*(position.y*(1.1+chance(seed+.9))),1.);vec3 lean=normalize((viewMatrix*vec4(.13,-1.,0.,0.)).xyz);
 vec2 side=normalize(vec2(-lean.y,lean.x)+vec2(1e-5));at.xy+=side*position.x*thick;vAlong=position.y;vNear=isOrthographic?1.:smoothstep(2.5,6.,-at.z);gl_Position=projectionMatrix*at;}`;
const RAIN_FRAGMENT = "varying float vAlong,vNear;uniform float strength;void main(){gl_FragColor=vec4(.86,.92,.97,vNear*strength*(.18+.5*vAlong));}";

const SPLASH_VERTEX = `attribute float seed;uniform float now,span;uniform vec3 around;varying vec2 vAt;varying float vAge;${CHANCE}
void main(){float beat=now*2.4+chance(seed)*7.,turn=floor(beat);vAge=fract(beat);
 vec2 spot=vec2(chance(seed+turn*.173),chance(seed+turn*.311+.5));spot=(spot-.5)*2.*span;
 vAt=position.xy*2.;gl_Position=projectionMatrix*viewMatrix*vec4(around.x+spot.x+position.x*.62,.07,around.z+spot.y+position.y*.62,1.);}`;
const SPLASH_FRAGMENT = `varying vec2 vAt;varying float vAge;uniform float strength;void main(){float d=length(vAt),r=.15+.8*vAge;
 float ring=smoothstep(.17,.02,abs(d-r));gl_FragColor=vec4(.93,.97,1.,ring*(1.-vAge)*(1.-vAge)*.62*strength);}`;

const ARC_VERTEX = "varying vec2 vAt;void main(){vAt=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const ARC_FRAGMENT = `varying vec2 vAt;uniform float strength;
vec3 band(float t){return clamp(vec3(1.5-abs(t-.95)*4.2+smoothstep(.2,.0,t)*.55,1.35-abs(t-.55)*4.,1.4-abs(t-.2)*4.4),0.,1.);}
void main(){float r=length(vAt),t=(r-.84)/.16;float soft=smoothstep(0.,.22,t)*smoothstep(1.,.78,t);
 float foot=smoothstep(0.,.3,vAt.y);gl_FragColor=vec4(mix(band(t),vec3(1.),.24)*1.05,soft*foot*strength*.58);}`;

const BOLT_VERTEX = "attribute float edge;varying float vEdge;void main(){vEdge=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const BOLT_FRAGMENT = "varying float vEdge;uniform float strength;void main(){float k=1.-abs(vEdge);float core=smoothstep(.72,.95,k);gl_FragColor=vec4(mix(vec3(.55,.5,1.),vec3(1.),core)*(core*4.+k*k*.55)*strength,1.);}";

const seeds = (count) => new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => (i * 0.61803) % 97), 1);

function scatter(count, corners, vertexShader, fragmentShader, uniforms) {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute("seed", seeds(count));
  geometry.instanceCount = count;
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  return mesh;
}

function ribbon(paths) {
  const position = [];
  const edge = [];
  for (const { points, width } of paths)
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const quad = [[ax - width, ay, -1], [ax + width, ay, 1], [bx - width, by, -1], [bx - width, by, -1], [ax + width, ay, 1], [bx + width, by, 1]];
      for (const [x, y, side] of quad) {
        position.push(x, y, 0);
        edge.push(side);
      }
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("edge", new THREE.Float32BufferAttribute(edge, 1));
  return geometry;
}

export function createStorm({ calm = () => false, random = Math.random, onStrike = () => {} } = {}) {
  const group = new THREE.Group();
  const shared = { now: { value: 0 }, span: { value: 24 }, around: { value: new THREE.Vector3() }, thick: { value: 0.035 }, strength: { value: 0 } };
  const rain = scatter(DROPS, [-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], RAIN_VERTEX, RAIN_FRAGMENT, shared);
  const splashes = scatter(SPLASHES, [-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0], SPLASH_VERTEX, SPLASH_FRAGMENT, shared);
  const arc = new THREE.Mesh(
    new THREE.RingGeometry(0.84, 1, 96, 1, 0, Math.PI),
    new THREE.ShaderMaterial({ uniforms: { strength: { value: 0 } }, vertexShader: ARC_VERTEX, fragmentShader: ARC_FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  );
  const bolt = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.ShaderMaterial({ uniforms: { strength: { value: 0 } }, vertexShader: BOLT_VERTEX, fragmentShader: BOLT_FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
  );
  for (const mesh of [arc, bolt]) {
    mesh.frustumCulled = false;
    mesh.visible = false;
  }
  group.add(rain, splashes, arc, bolt);

  const ahead = new THREE.Vector3();
  let world = null;
  let wet = 0;
  let fell = false;
  let rainTime = 0;
  let sinceRain = Infinity;
  let sinceStrike = Infinity;
  let strikes = [];
  let planted = null;
  let hidden = false;

  const place = (mesh, camera, from, away, side, size) => {
    camera.getWorldDirection(ahead).setY(0).normalize();
    mesh.position.set(from.x + ahead.x * away - ahead.z * side, 0, from.z + ahead.z * away + ahead.x * side);
    mesh.rotation.y = Math.atan2(-ahead.x, -ahead.z);
    mesh.scale.setScalar(size);
  };
  const outside = ({ x, z }, [width, depth]) => Math.abs(x) > width + 3 || Math.abs(z) > depth + 3;
  const strike = ({ delay = 0.8 }, { camera, at, zoom, aspect, half }) => {
    const { trunk, forks } = boltPath(random);
    const thin = camera.isPerspectiveCamera ? 0.016 : Math.max(0.008, Math.min(0.016, zoom * 0.0006));
    bolt.geometry.dispose();
    bolt.geometry = ribbon([{ points: trunk, width: thin }, ...forks.map((points) => ({ points, width: thin / 2 }))]);
    let clear = true;
    if (camera.isPerspectiveCamera) place(bolt, camera, camera.position, 62, (random() - 0.5) * 50, 52);
    else {
      clear = false;
      for (let i = 0; i < 24 && !clear; i++) {
        place(bolt, camera, at, zoom * (random() * 1.5 - 0.2), zoom * aspect * (random() * 1.3 - 0.65), 46);
        clear = outside(bolt.position, half);
      }
    }
    hidden = !clear;
    sinceStrike = 0;
    onStrike(delay);
  };

  return {
    group,
    get wet() {
      return wet;
    },
    get raining() {
      return fell;
    },
    get flash() {
      return flashAt(sinceStrike);
    },
    get rainbow() {
      return rainbowAt(sinceRain);
    },
    strike,
    frame(dt, view) {
      const { key, raining, puddles, rainbow, camera, at, zoom, half } = view;
      if (world !== key) {
        world = key;
        wet = 0;
        fell = false;
        sinceRain = sinceStrike = Infinity;
      }
      if (raining && !fell) {
        rainTime = 0;
        sinceRain = Infinity;
        strikes = calm() ? [] : planStrikes(random);
      }
      if (!raining && fell) sinceRain = rainbow ? 0 : Infinity;
      fell = raining;
      sinceStrike += dt;
      if (raining) {
        rainTime += dt;
        if (strikes.length && rainTime >= strikes[0].at) strike(strikes.shift(), view);
      } else sinceRain += dt;
      wet = puddles ? wetter(wet, raining, dt) : 0;
      shared.now.value = (shared.now.value + dt) % 600;
      shared.strength.value = Math.max(0, Math.min(1, shared.strength.value + (raining ? dt : -dt) / 1.6));
      shared.around.value.set(at.x, 0, at.z);
      shared.span.value = Math.max(12, zoom * 1.9);
      shared.thick.value = camera.isPerspectiveCamera ? 0.016 : zoom * 0.0026;
      rain.visible = splashes.visible = !calm() && shared.strength.value > 0;
      const glow = rainbowAt(sinceRain);
      arc.visible = glow > 0;
      arc.material.uniforms.strength.value = glow;
      if (arc.visible) {
        if (planted !== camera) {
          planted = camera;
          if (camera.isPerspectiveCamera) place(arc, camera, camera.position, 90, 0, 52);
          else place(arc, camera, at, zoom * 0.2, 0, Math.max(zoom * 0.92, Math.max(...half) * 0.6));
        }
      } else planted = null;
      const flash = flashAt(sinceStrike);
      bolt.visible = flash > 0 && !hidden;
      bolt.material.uniforms.strength.value = flash;
    },
  };
}

export function playThunder(context, delay = 0.8, volume = 0.1, output = context.destination) {
  const seconds = 3.6;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
  const data = buffer.getChannelData(0);
  let drift = 0;
  for (let i = 0; i < data.length; i++) {
    const at = i / data.length;
    drift = (drift + (Math.random() * 2 - 1) * 0.05) / 1.012;
    data[i] = drift * 3.2 * (0.65 + 0.35 * Math.sin(at * 34 + Math.sin(at * 13) * 4));
  }
  const start = context.currentTime + delay;
  const source = context.createBufferSource();
  const muffle = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  muffle.type = "lowpass";
  muffle.frequency.setValueAtTime(480, start);
  muffle.frequency.exponentialRampToValueAtTime(110, start + seconds * 0.8);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.5);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(muffle).connect(gain).connect(output);
  source.start(start);
}
